import { checkStorageQuota, detectDeviceCapabilities } from './device-capabilities';
import { validateDirectMediaUrl } from './download-orchestrator';
import { recordV11Metric } from './v11-metrics';

export type ClientOperation = 'remux-mp4' | 'extract-audio-m4a' | 'extract-audio-mp3' | 'merge-av';

export type ClientProcessorErrorCode =
  | 'UNSUPPORTED_BROWSER'
  | 'BUSY'
  | 'FILE_TOO_LARGE'
  | 'LOW_STORAGE'
  | 'CANCELLED'
  | 'CORS_BLOCKED'
  | 'FETCH_FAILED'
  | 'INVALID_INPUT'
  | 'ENGINE_LOAD_FAILED'
  | 'PROCESSING_FAILED';

export class ClientProcessorError extends Error {
  readonly code: ClientProcessorErrorCode;

  constructor(code: ClientProcessorErrorCode, message: string) {
    super(message);
    this.name = 'ClientProcessorError';
    this.code = code;
  }
}

export interface ProcessProgressEvent {
  stage: 'loading-engine' | 'preparing' | 'processing' | 'finalizing';
  /** Genuine 0-100 progress reported by FFmpeg, or null when indeterminate. */
  percent: number | null;
  message: string;
}

export type ProcessProgressCallback = (event: ProcessProgressEvent) => void;

export interface ProcessJobInput {
  operation: ClientOperation;
  file: File | Blob;
  filename: string;
  audioFile?: File | Blob;
  audioFilename?: string;
  maxBytes?: number;
  signal?: AbortSignal;
  onProgress?: ProcessProgressCallback;
}

export interface ProcessJobResult {
  blob: Blob;
  filename: string;
  mime: string;
  operation: ClientOperation;
  durationMs: number;
  inputBytes: number;
  outputBytes: number;
  fallbackUsed: boolean;
}

interface FFmpegLike {
  load(config?: { coreURL?: string; wasmURL?: string }): Promise<boolean>;
  exec(args: string[]): Promise<number>;
  writeFile(path: string, data: Uint8Array): Promise<boolean>;
  readFile(path: string): Promise<Uint8Array | string>;
  deleteFile(path: string): Promise<boolean>;
  terminate(): void;
  on(event: 'progress', callback: (payload: { progress: number; time?: number }) => void): void;
  off(event: 'progress', callback: (payload: { progress: number; time?: number }) => void): void;
}

const PRIMARY_CORE_BASE_URL =
  process.env.NEXT_PUBLIC_FFMPEG_CORE_URL || 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd';
const FALLBACK_CORE_BASE_URL = 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd';

let ffmpegInstance: FFmpegLike | null = null;
let ffmpegLoaded = false;
let activeCoreBlobUrl = '';
let activeWasmBlobUrl = '';
let jobActive = false;

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new ClientProcessorError('CANCELLED', 'Cancelled.');
  }
}

function getSafeExtension(rawName: string, fallback: string): string {
  const base = rawName.split(/[/\\]/).pop() ?? '';
  const dot = base.lastIndexOf('.');
  if (dot <= 0 || dot === base.length - 1) return fallback;
  const ext = base.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!ext || ext.length > 8) return fallback;
  const blocked = new Set(['exe', 'msi', 'apk', 'dmg', 'sh', 'bat', 'cmd', 'scr', 'js', 'mjs', 'html', 'htm', 'svg', 'php', 'ps1', 'vbs', 'jar']);
  return blocked.has(ext) ? fallback : ext;
}

export function sanitizeOutputFilename(rawName: string, safeExt: 'mp4' | 'm4a' | 'mp3'): string {
  const base = rawName.split(/[/\\]/).pop() ?? 'media';
  const withoutExt = base.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt
    .replace(/\.{2,}/g, '-')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `${cleaned || 'vidload-output'}.${safeExt}`;
}

function outputSpecForOperation(
  operation: ClientOperation,
  inputFilename: string,
): { ext: 'mp4' | 'm4a' | 'mp3'; mime: string; filename: string } {
  switch (operation) {
    case 'extract-audio-m4a':
      return {
        ext: 'm4a',
        mime: 'audio/mp4',
        filename: sanitizeOutputFilename(`${inputFilename}-audio`, 'm4a'),
      };
    case 'extract-audio-mp3':
      return {
        ext: 'mp3',
        mime: 'audio/mpeg',
        filename: sanitizeOutputFilename(`${inputFilename}-audio`, 'mp3'),
      };
    case 'merge-av':
      return {
        ext: 'mp4',
        mime: 'video/mp4',
        filename: sanitizeOutputFilename(`${inputFilename}-merged`, 'mp4'),
      };
    default:
      return {
        ext: 'mp4',
        mime: 'video/mp4',
        filename: sanitizeOutputFilename(`${inputFilename}-remux`, 'mp4'),
      };
  }
}

/**
 * Terminates the active or idle FFmpeg worker and frees memory immediately.
 */
export function terminateClientProcessor(): void {
  const instance = ffmpegInstance;
  ffmpegInstance = null;
  ffmpegLoaded = false;
  if (activeCoreBlobUrl) {
    URL.revokeObjectURL(activeCoreBlobUrl);
    activeCoreBlobUrl = '';
  }
  if (activeWasmBlobUrl) {
    URL.revokeObjectURL(activeWasmBlobUrl);
    activeWasmBlobUrl = '';
  }
  if (instance) {
    try {
      instance.terminate();
    } catch {
      // Ignore termination errors from already-closed workers.
    }
  }
}

let ffmpegScriptPromise: Promise<void> | null = null;

function loadFFmpegRuntimeScript(): Promise<void> {
  const g = globalThis as unknown as { FFmpegWASM?: { FFmpeg?: new () => FFmpegLike } };
  if (g.FFmpegWASM?.FFmpeg) return Promise.resolve();
  if (ffmpegScriptPromise) return ffmpegScriptPromise;
  ffmpegScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/vendor/ffmpeg/ffmpeg.js';
    script.async = true;
    script.onload = () => {
      if (g.FFmpegWASM?.FFmpeg) {
        resolve();
      } else {
        ffmpegScriptPromise = null;
        reject(new Error('FFmpeg runtime did not initialize.'));
      }
    };
    script.onerror = () => {
      ffmpegScriptPromise = null;
      reject(new Error('Failed to load on-device FFmpeg runtime script.'));
    };
    document.head.appendChild(script);
  });
  return ffmpegScriptPromise;
}

async function urlToBlobURL(url: string, mimeType: string, signal?: AbortSignal): Promise<string> {
  const resp = await fetch(url, { signal });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} loading media engine asset`);
  }
  const buf = await resp.arrayBuffer();
  return URL.createObjectURL(new Blob([buf], { type: mimeType }));
}

async function ensureFFmpegLoaded(
  signal?: AbortSignal,
  onProgress?: ProcessProgressCallback,
): Promise<FFmpegLike> {
  if (ffmpegInstance && ffmpegLoaded) {
    return ffmpegInstance;
  }

  throwIfAborted(signal);
  onProgress?.({
    stage: 'loading-engine',
    percent: null,
    message: 'Preparing on-device media engine…',
  });

  // Strict lazy loading: tiny official MIT UMD wrapper + same-origin worker (0 B in initial Next.js bundle).
  await loadFFmpegRuntimeScript();
  const FFmpegCtor = (globalThis as unknown as { FFmpegWASM?: { FFmpeg?: new () => FFmpegLike } }).FFmpegWASM?.FFmpeg;
  if (!FFmpegCtor) {
    throw new ClientProcessorError('ENGINE_LOAD_FAILED', 'On-device media engine failed to initialize.');
  }

  throwIfAborted(signal);

  const candidates =
    PRIMARY_CORE_BASE_URL === FALLBACK_CORE_BASE_URL
      ? [PRIMARY_CORE_BASE_URL]
      : [PRIMARY_CORE_BASE_URL, FALLBACK_CORE_BASE_URL];

  let lastError: unknown;
  for (const baseUrl of candidates) {
    throwIfAborted(signal);
    const trimmedBase = baseUrl.replace(/\/$/, '');
    const instance = new FFmpegCtor();
    let coreURL = '';
    let wasmURL = '';
    try {
      [coreURL, wasmURL] = await Promise.all([
        urlToBlobURL(`${trimmedBase}/ffmpeg-core.js`, 'text/javascript', signal),
        urlToBlobURL(`${trimmedBase}/ffmpeg-core.wasm`, 'application/wasm', signal),
      ]);
      throwIfAborted(signal);
      await instance.load({ coreURL, wasmURL });
      activeCoreBlobUrl = coreURL;
      activeWasmBlobUrl = wasmURL;
      ffmpegInstance = instance;
      ffmpegLoaded = true;
      return instance;
    } catch (error) {
      if (coreURL) URL.revokeObjectURL(coreURL);
      if (wasmURL) URL.revokeObjectURL(wasmURL);
      lastError = error;
      try {
        instance.terminate();
      } catch {
        // Ignore cleanup errors.
      }
      if (signal?.aborted) {
        throw new ClientProcessorError('CANCELLED', 'Cancelled.');
      }
    }
  }

  const detail = lastError instanceof Error ? lastError.message : 'Unable to load media core.';
  throw new ClientProcessorError(
    'ENGINE_LOAD_FAILED',
    `Could not load the on-device processing engine (${detail}). Check your connection and retry.`,
  );
}

async function safeDelete(ffmpeg: FFmpegLike, path: string): Promise<void> {
  try {
    await ffmpeg.deleteFile(path);
  } catch {
    // Best-effort cleanup of virtual filesystem files.
  }
}

/**
 * Fetches an authorized direct HTTPS media file with CORS checks and streaming byte caps.
 * Never bypasses CORS or reads private/local network hosts.
 */
export async function fetchAuthorizedMediaForProcessing(
  rawUrl: string,
  maxBytes?: number,
  signal?: AbortSignal,
): Promise<{ blob: Blob; filename: string; mime: string }> {
  const validation = validateDirectMediaUrl(rawUrl);
  if (!validation.valid) {
    throw new ClientProcessorError('INVALID_INPUT', validation.reason);
  }

  const caps = detectDeviceCapabilities();
  const limit = maxBytes ?? caps.maxRecommendedFileBytes;
  throwIfAborted(signal);

  let response: Response;
  try {
    response = await fetch(validation.normalizedUrl, {
      mode: 'cors',
      credentials: 'omit',
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ClientProcessorError('CANCELLED', 'Cancelled.');
    }
    if (error instanceof TypeError) {
      throw new ClientProcessorError(
        'CORS_BLOCKED',
        'Cross-origin processing is blocked by the source host (CORS). Open or save the file directly first, then load it in the on-device studio.',
      );
    }
    throw new ClientProcessorError(
      'FETCH_FAILED',
      'Unable to read the media file for on-device processing.',
    );
  }

  if (!response.ok) {
    throw new ClientProcessorError(
      'FETCH_FAILED',
      `Source returned HTTP ${response.status}. Open or save the file directly instead.`,
    );
  }

  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  if (contentType.includes('text/html') || contentType.includes('application/xhtml+xml')) {
    throw new ClientProcessorError(
      'INVALID_INPUT',
      'The link returned a web page instead of a media file.',
    );
  }

  const contentLengthHeader = response.headers.get('content-length');
  if (contentLengthHeader) {
    const declared = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declared) && declared > limit) {
      throw new ClientProcessorError(
        'FILE_TOO_LARGE',
        `This file is larger than the recommended ${(limit / (1024 * 1024)).toFixed(0)} MB limit for on-device processing.`,
      );
    }
  }

  const body = response.body;
  if (!body) {
    const blob = await response.blob();
    if (blob.size > limit) {
      throw new ClientProcessorError(
        'FILE_TOO_LARGE',
        `This file is larger than the recommended ${(limit / (1024 * 1024)).toFixed(0)} MB limit for on-device processing.`,
      );
    }
    return {
      blob,
      filename: validation.filename,
      mime: contentType.split(';')[0]?.trim() || validation.mime,
    };
  }

  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      throwIfAborted(signal);
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > limit) {
        await reader.cancel().catch(() => undefined);
        throw new ClientProcessorError(
          'FILE_TOO_LARGE',
          `This file exceeds the recommended ${(limit / (1024 * 1024)).toFixed(0)} MB limit for on-device processing.`,
        );
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof ClientProcessorError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ClientProcessorError('CANCELLED', 'Cancelled.');
    }
    throw new ClientProcessorError('FETCH_FAILED', 'Download stream interrupted before completion.');
  } finally {
    reader.releaseLock();
  }

  const mime = contentType.split(';')[0]?.trim() || validation.mime;
  return {
    blob: new Blob(chunks as BlobPart[], { type: mime }),
    filename: validation.filename,
    mime,
  };
}

/**
 * Executes a single on-device FFmpeg.wasm job with strict single-job locking,
 * memory guards, genuine progress reporting, cancellation, and VFS cleanup.
 */
export async function runClientProcessingJob(input: ProcessJobInput): Promise<ProcessJobResult> {
  const caps = detectDeviceCapabilities();
  if (!caps.supportsClientProcessing) {
    throw new ClientProcessorError(
      'UNSUPPORTED_BROWSER',
      'Browser compatibility issue: WebAssembly, Web Workers, and Blob support are required for on-device processing.',
    );
  }

  if (jobActive) {
    throw new ClientProcessorError(
      'BUSY',
      'Another file is currently processing on this device. Wait for it to finish or cancel it first.',
    );
  }

  const maxBytes = input.maxBytes ?? caps.maxRecommendedFileBytes;
  const audioBytes = input.operation === 'merge-av' && input.audioFile ? input.audioFile.size : 0;
  const totalInputBytes = input.file.size + audioBytes;

  if (totalInputBytes <= 0) {
    throw new ClientProcessorError('INVALID_INPUT', 'The selected file is empty.');
  }

  if (input.operation === 'merge-av' && !input.audioFile) {
    throw new ClientProcessorError('INVALID_INPUT', 'Select a separate audio file to merge with the video.');
  }

  if (totalInputBytes > maxBytes) {
    throw new ClientProcessorError(
      'FILE_TOO_LARGE',
      `Selected media (${(totalInputBytes / (1024 * 1024)).toFixed(1)} MB) exceeds the recommended ${(maxBytes / (1024 * 1024)).toFixed(0)} MB limit for this device.`,
    );
  }

  const storage = await checkStorageQuota(totalInputBytes * 2);
  if (!storage.ok) {
    throw new ClientProcessorError(
      'LOW_STORAGE',
      storage.reason ?? 'Low browser storage detected for this file.',
    );
  }

  jobActive = true;
  recordV11Metric({ type: 'client_processing_attempt' });
  const startedAt = performance.now();

  let ffmpeg: FFmpegLike | null = null;
  let progressListener: ((payload: { progress: number; time?: number }) => void) | null = null;
  const tempFiles: string[] = [];
  let abortedDuringRun = false;

  const onAbort = () => {
    abortedDuringRun = true;
    terminateClientProcessor();
  };

  if (input.signal) {
    if (input.signal.aborted) {
      jobActive = false;
      throw new ClientProcessorError('CANCELLED', 'Cancelled.');
    }
    input.signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    ffmpeg = await ensureFFmpegLoaded(input.signal, input.onProgress);
    throwIfAborted(input.signal);

    input.onProgress?.({
      stage: 'preparing',
      percent: null,
      message: 'Preparing download and local workspace…',
    });

    const jobSuffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const inExt = getSafeExtension(input.filename, 'mp4');
    const inName = `in-${jobSuffix}.${inExt}`;
    const outSpec = outputSpecForOperation(input.operation, input.filename);
    const outName = `out-${jobSuffix}.${outSpec.ext}`;
    tempFiles.push(inName, outName);

    const inBytes = new Uint8Array(await input.file.arrayBuffer());
    throwIfAborted(input.signal);
    await ffmpeg.writeFile(inName, inBytes);

    let audioName: string | null = null;
    if (input.operation === 'merge-av' && input.audioFile) {
      const aExt = getSafeExtension(input.audioFilename ?? 'audio.m4a', 'm4a');
      audioName = `aud-${jobSuffix}.${aExt}`;
      tempFiles.push(audioName);
      const aBytes = new Uint8Array(await input.audioFile.arrayBuffer());
      throwIfAborted(input.signal);
      await ffmpeg.writeFile(audioName, aBytes);
    }

    progressListener = ({ progress }) => {
      if (abortedDuringRun) return;
      const validPercent =
        typeof progress === 'number' && Number.isFinite(progress) && progress > 0 && progress <= 1
          ? Math.round(progress * 100)
          : null;
      input.onProgress?.({
        stage: 'processing',
        percent: validPercent,
        message: 'Processing on your device…',
      });
    };
    ffmpeg.on('progress', progressListener);

    input.onProgress?.({
      stage: 'processing',
      percent: null,
      message: 'Processing on your device…',
    });

    let exitCode = 1;
    let fallbackUsed = false;

    if (input.operation === 'remux-mp4') {
      exitCode = await ffmpeg.exec(['-i', inName, '-c', 'copy', '-movflags', '+faststart', outName]);
    } else if (input.operation === 'extract-audio-m4a') {
      exitCode = await ffmpeg.exec(['-i', inName, '-vn', '-c:a', 'copy', outName]);
      if (exitCode !== 0 && !abortedDuringRun) {
        await safeDelete(ffmpeg, outName);
        fallbackUsed = true;
        exitCode = await ffmpeg.exec(['-i', inName, '-vn', '-c:a', 'aac', '-b:a', '128k', outName]);
      }
    } else if (input.operation === 'extract-audio-mp3') {
      exitCode = await ffmpeg.exec(['-i', inName, '-vn', '-c:a', 'libmp3lame', '-q:a', '2', outName]);
    } else if (input.operation === 'merge-av' && audioName) {
      exitCode = await ffmpeg.exec([
        '-i',
        inName,
        '-i',
        audioName,
        '-c',
        'copy',
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-shortest',
        '-movflags',
        '+faststart',
        outName,
      ]);
    }

    if (abortedDuringRun || input.signal?.aborted) {
      throw new ClientProcessorError('CANCELLED', 'Cancelled.');
    }

    if (exitCode !== 0) {
      throw new ClientProcessorError(
        'PROCESSING_FAILED',
        `Processing failed (exit code ${exitCode}). The input codec may not be compatible with this container operation.`,
      );
    }

    input.onProgress?.({
      stage: 'finalizing',
      percent: 100,
      message: 'Finalizing file…',
    });

    const outputRaw = await ffmpeg.readFile(outName);
    const outputBytes =
      outputRaw instanceof Uint8Array
        ? outputRaw
        : new TextEncoder().encode(outputRaw);

    if (outputBytes.byteLength === 0) {
      throw new ClientProcessorError('PROCESSING_FAILED', 'Output file was empty.');
    }

    const blob = new Blob([outputBytes as BlobPart], { type: outSpec.mime });
    const durationMs = Math.max(1, Math.round(performance.now() - startedAt));

    recordV11Metric({
      type: 'client_processing_success',
      durationMs,
      estimatedBytesSaved: totalInputBytes,
    });

    return {
      blob,
      filename: outSpec.filename,
      mime: outSpec.mime,
      operation: input.operation,
      durationMs,
      inputBytes: totalInputBytes,
      outputBytes: blob.size,
      fallbackUsed,
    };
  } catch (error) {
    if (abortedDuringRun || input.signal?.aborted) {
      throw new ClientProcessorError('CANCELLED', 'Cancelled.');
    }
    if (error instanceof ClientProcessorError) {
      recordV11Metric({ type: 'failed_attempt' });
      throw error;
    }
    recordV11Metric({ type: 'failed_attempt' });
    const msg = error instanceof Error ? error.message : 'Unexpected processing error.';
    throw new ClientProcessorError('PROCESSING_FAILED', `Processing failed: ${msg}`);
  } finally {
    if (input.signal) {
      input.signal.removeEventListener('abort', onAbort);
    }
    if (ffmpeg && ffmpegInstance === ffmpeg) {
      if (progressListener) {
        try {
          ffmpeg.off('progress', progressListener);
        } catch {
          // Ignore detach failures.
        }
      }
      for (const path of tempFiles) {
        await safeDelete(ffmpeg, path);
      }
    }
    jobActive = false;
  }
}

interface SaveFilePickerHandle {
  createWritable(): Promise<{
    write(data: Blob): Promise<void>;
    close(): Promise<void>;
  }>;
}

/**
 * Saves a processed Blob using the File System Access API when available,
 * falling back to an object URL anchor download with delayed revocation.
 */
export async function saveProcessedBlob(
  blob: Blob,
  filename: string,
): Promise<{ saved: boolean; cancelled: boolean; method: 'picker' | 'anchor' }> {
  const win = window as unknown as {
    showSaveFilePicker?: (options?: {
      suggestedName?: string;
    }) => Promise<SaveFilePickerHandle>;
  };

  if (typeof win.showSaveFilePicker === 'function') {
    try {
      const handle = await win.showSaveFilePicker({ suggestedName: filename });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      recordV11Metric({ type: 'download_start' });
      return { saved: true, cancelled: false, method: 'picker' };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return { saved: false, cancelled: true, method: 'picker' };
      }
      // Fall through to standard anchor download if picker fails unexpectedly.
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 10_000);
  recordV11Metric({ type: 'download_start' });
  return { saved: true, cancelled: false, method: 'anchor' };
}
