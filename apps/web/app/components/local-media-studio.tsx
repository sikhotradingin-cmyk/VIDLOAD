'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ClientProcessorError,
  fetchAuthorizedMediaForProcessing,
  runClientProcessingJob,
  saveProcessedBlob,
  terminateClientProcessor,
  type ClientOperation,
} from '../lib/client-processor';
import {
  detectDeviceCapabilities,
  formatMegabytes,
  type DeviceCapabilities,
} from '../lib/device-capabilities';
import { AlertIcon, DownloadIcon, ShieldIcon } from './platform-icons';

export interface LocalMediaStudioProps {
  defaultOpen?: boolean;
  initialSourceUrl?: string;
  initialOperation?: ClientOperation;
}

type StudioPhase =
  | 'idle'
  | 'preparing'
  | 'processing'
  | 'completed'
  | 'incompatible'
  | 'cancelled'
  | 'error';

interface ProcessedEntry {
  id: string;
  sourceName: string;
  outputName: string;
  mime: string;
  blob: Blob;
  previewUrl: string;
  isAudio: boolean;
  durationMs: number;
  inputBytes: number;
  outputBytes: number;
  fallbackUsed: boolean;
}

const OPERATION_LABELS: Record<ClientOperation, string> = {
  'remux-mp4': 'Remux to MP4 (lossless)',
  'extract-audio-m4a': 'Extract Audio (M4A)',
  'extract-audio-mp3': 'Extract Audio (MP3)',
  'merge-av': 'Merge Video + Audio',
};

const PHASE_TEXT: Record<StudioPhase, string> = {
  idle: 'Ready for local files',
  preparing: 'Preparing download',
  processing: 'Processing on your device',
  completed: 'Processing completed',
  incompatible: 'Browser compatibility issue',
  cancelled: 'Cancelled',
  error: 'Unable to complete processing',
};

export function LocalMediaStudio({
  defaultOpen = false,
  initialSourceUrl,
  initialOperation = 'remux-mp4',
}: LocalMediaStudioProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [caps, setCaps] = useState<DeviceCapabilities | null>(null);
  const [operation, setOperation] = useState<ClientOperation>(initialOperation);
  const [files, setFiles] = useState<File[]>([]);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<StudioPhase>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [percent, setPercent] = useState<number | null>(null);
  const [queueIndex, setQueueIndex] = useState(0);
  const [queueTotal, setQueueTotal] = useState(0);
  const [outputs, setOutputs] = useState<ProcessedEntry[]>([]);
  const [hiddenWarning, setHiddenWarning] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const createdUrlsRef = useRef<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const isActive = phase === 'preparing' || phase === 'processing';

  function revokeAllUrls() {
    for (const url of createdUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    createdUrlsRef.current = [];
  }

  useEffect(() => {
    const detected = detectDeviceCapabilities();
    setCaps(detected);
    if (!detected.supportsClientProcessing) {
      setPhase('incompatible');
    }
  }, []);

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden && (phase === 'preparing' || phase === 'processing')) {
        setHiddenWarning(true);
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [phase]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      for (const url of createdUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
      createdUrlsRef.current = [];
      terminateClientProcessor();
    };
  }, []);

  function resetStudio() {
    abortRef.current?.abort();
    abortRef.current = null;
    revokeAllUrls();
    setOutputs([]);
    setFiles([]);
    setAudioFile(null);
    setErrorMessage('');
    setStatusMessage('');
    setPercent(null);
    setQueueIndex(0);
    setQueueTotal(0);
    setHiddenWarning(false);
    setPhase(caps && !caps.supportsClientProcessing ? 'incompatible' : 'idle');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (audioInputRef.current) audioInputRef.current.value = '';
  }

  function cancelActiveJob() {
    abortRef.current?.abort();
    abortRef.current = null;
    terminateClientProcessor();
    setPhase('cancelled');
    setPercent(null);
    setStatusMessage('Cancelled. Temporary worker memory released.');
    setHiddenWarning(false);
  }

  function handleFileSelection(list: FileList | null) {
    if (!list || list.length === 0) {
      setFiles([]);
      return;
    }
    const selected = Array.from(list);
    setFiles(selected);
    setErrorMessage('');
    if (phase === 'error' || phase === 'cancelled' || phase === 'completed') {
      setPhase('idle');
    }
  }

  async function processSequentialQueue(overrideFiles?: File[]) {
    const queue = overrideFiles ?? files;
    if (isActive) return;

    if (!caps?.supportsClientProcessing) {
      setPhase('incompatible');
      setErrorMessage(
        'Browser compatibility issue: WebAssembly, Web Workers, and Blob support are required to process files on this device.',
      );
      return;
    }

    if (queue.length === 0) {
      setErrorMessage('Choose at least one local video or audio file first.');
      return;
    }

    if (operation === 'merge-av' && !audioFile) {
      setErrorMessage('Choose a separate audio file to merge with your video.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    revokeAllUrls();
    setOutputs([]);
    setErrorMessage('');
    setHiddenWarning(false);
    setPercent(null);
    setQueueTotal(queue.length);
    setQueueIndex(0);
    setPhase('preparing');

    const nextOutputs: ProcessedEntry[] = [];

    try {
      // Strictly sequential processing: one heavy job at a time to protect mobile memory.
      for (let i = 0; i < queue.length; i += 1) {
        const currentFile = queue[i];
        setQueueIndex(i + 1);
        setPercent(null);
        setStatusMessage(
          queue.length > 1
            ? `File ${i + 1} of ${queue.length}: ${currentFile.name}`
            : `Preparing ${currentFile.name}`,
        );

        const jobResult = await runClientProcessingJob({
          operation,
          file: currentFile,
          filename: currentFile.name,
          audioFile: operation === 'merge-av' ? (audioFile ?? undefined) : undefined,
          audioFilename: operation === 'merge-av' ? audioFile?.name : undefined,
          maxBytes: caps.maxRecommendedFileBytes,
          signal: controller.signal,
          onProgress: event => {
            if (controller.signal.aborted) return;
            if (event.stage === 'loading-engine' || event.stage === 'preparing') {
              setPhase('preparing');
            } else {
              setPhase('processing');
            }
            setPercent(event.percent);
            setStatusMessage(event.message);
          },
        });

        const previewUrl = URL.createObjectURL(jobResult.blob);
        createdUrlsRef.current.push(previewUrl);

        nextOutputs.push({
          id: `${Date.now()}-${i}-${jobResult.filename}`,
          sourceName: currentFile.name,
          outputName: jobResult.filename,
          mime: jobResult.mime,
          blob: jobResult.blob,
          previewUrl,
          isAudio: jobResult.mime.startsWith('audio/'),
          durationMs: jobResult.durationMs,
          inputBytes: jobResult.inputBytes,
          outputBytes: jobResult.outputBytes,
          fallbackUsed: jobResult.fallbackUsed,
        });
        setOutputs([...nextOutputs]);
      }

      if (!controller.signal.aborted) {
        setPhase('completed');
        setPercent(100);
        setHiddenWarning(false);
        setStatusMessage(
          nextOutputs.length === 1
            ? 'Processing completed on your device.'
            : `Processing completed for ${nextOutputs.length} files.`,
        );
      }
    } catch (error) {
      if (error instanceof ClientProcessorError) {
        if (error.code === 'CANCELLED') {
          setPhase('cancelled');
          setStatusMessage('Cancelled.');
          setPercent(null);
          return;
        }
        if (error.code === 'UNSUPPORTED_BROWSER') {
          setPhase('incompatible');
        } else {
          setPhase('error');
        }
        setErrorMessage(error.message);
        setPercent(null);
        return;
      }
      setPhase('error');
      setPercent(null);
      setErrorMessage('Processing failed unexpectedly. Try a smaller file or a different format.');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setHiddenWarning(false);
    }
  }

  async function loadFromInitialUrl() {
    if (!initialSourceUrl || isActive) return;
    if (!caps?.supportsClientProcessing) {
      setPhase('incompatible');
      setErrorMessage('Browser compatibility issue: on-device processing is unavailable in this browser.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setErrorMessage('');
    setPhase('preparing');
    setStatusMessage('Preparing download from authorized link…');
    setPercent(null);

    try {
      const fetched = await fetchAuthorizedMediaForProcessing(
        initialSourceUrl,
        caps.maxRecommendedFileBytes,
        controller.signal,
      );
      const localFile = new File([fetched.blob], fetched.filename, { type: fetched.mime });
      setFiles([localFile]);
      abortRef.current = null;
      await processSequentialQueue([localFile]);
    } catch (error) {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      if (error instanceof ClientProcessorError && error.code === 'CANCELLED') {
        setPhase('cancelled');
        setStatusMessage('Cancelled.');
        return;
      }
      setPhase('error');
      setErrorMessage(
        error instanceof ClientProcessorError
          ? error.message
          : 'Unable to fetch this link for on-device processing.',
      );
    }
  }

  async function handleSave(entry: ProcessedEntry) {
    try {
      await saveProcessedBlob(entry.blob, entry.outputName);
    } catch {
      setErrorMessage('Unable to save the file. Try the browser download option in the preview player.');
    }
  }

  if (!open) {
    return (
      <div className="studio-wrap">
        <button
          type="button"
          className="studio-toggle"
          onClick={() => setOpen(true)}
          aria-expanded={false}
        >
          <ShieldIcon size={15} />
          <span>Process your own video on this device</span>
        </button>
      </div>
    );
  }

  const maxMb = caps ? Math.round(caps.maxRecommendedFileBytes / (1024 * 1024)) : 150;

  return (
    <section className="studio-wrap" aria-label="On-device media studio">
      <div className="studio-card">
        <div className="studio-head">
          <div>
            <h2 className="studio-title">On-Device Media Studio</h2>
            <p className="studio-sub">
              Files stay in your browser using single-threaded WebAssembly. Nothing is uploaded to VIDLOAD servers.
            </p>
          </div>
          {!defaultOpen && (
            <button
              type="button"
              className="studio-close"
              onClick={() => {
                if (isActive) cancelActiveJob();
                setOpen(false);
              }}
              aria-label="Hide on-device media studio"
            >
              Hide
            </button>
          )}
        </div>

        <div className="studio-cap-row">
          <span className={`status-pill ${caps?.supportsClientProcessing === false ? 'tone-warn' : 'tone-ready'}`}>
            {PHASE_TEXT[phase]}
          </span>
          <span className="studio-cap-note">
            {caps === null
              ? 'Checking browser support…'
              : caps.supportsClientProcessing
                ? `${caps.isMobile ? 'Mobile' : 'Desktop'} safe mode · 1 file at a time · up to ${maxMb} MB`
                : 'WebAssembly + Worker support required'}
          </span>
        </div>

        {hiddenWarning && isActive && (
          <div className="studio-banner tone-warn" role="status">
            <AlertIcon size={15} />
            <span>Keep this tab open on mobile until processing completes so your browser does not pause it.</span>
          </div>
        )}

        <div className="studio-grid">
          <label className="studio-field">
            <span className="studio-label">Operation</span>
            <select
              value={operation}
              disabled={isActive}
              onChange={e => setOperation(e.target.value as ClientOperation)}
            >
              {(Object.keys(OPERATION_LABELS) as ClientOperation[]).map(op => (
                <option key={op} value={op}>
                  {OPERATION_LABELS[op]}
                </option>
              ))}
            </select>
          </label>

          <label className="studio-field">
            <span className="studio-label">Local media file(s)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,audio/*,.mp4,.webm,.mov,.m4a,.mp3,.wav,.ogg"
              multiple
              disabled={isActive}
              onChange={e => handleFileSelection(e.target.files)}
            />
          </label>

          {operation === 'merge-av' && (
            <label className="studio-field studio-field-full">
              <span className="studio-label">Audio track to merge</span>
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*,.m4a,.mp3,.wav,.ogg,.opus"
                disabled={isActive}
                onChange={e => setAudioFile(e.target.files?.[0] ?? null)}
              />
            </label>
          )}
        </div>

        {files.length > 0 && (
          <ul className="studio-file-list" aria-label="Selected files">
            {files.map(file => (
              <li key={`${file.name}-${file.size}-${file.lastModified}`}>
                <span className="studio-file-name">{file.name}</span>
                <span className="studio-file-size">{formatMegabytes(file.size)}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="studio-actions">
          <button
            type="button"
            className="primary-cta studio-run-btn"
            disabled={isActive || files.length === 0 || caps?.supportsClientProcessing === false}
            onClick={() => void processSequentialQueue()}
          >
            {isActive
              ? queueTotal > 1
                ? `Processing ${queueIndex}/${queueTotal}…`
                : 'Processing…'
              : 'Process on this device'}
          </button>

          {initialSourceUrl && (
            <button
              type="button"
              className="reset-link"
              disabled={isActive || caps?.supportsClientProcessing === false}
              onClick={() => void loadFromInitialUrl()}
            >
              Load from link
            </button>
          )}

          {isActive && (
            <button type="button" className="cancel-btn" onClick={cancelActiveJob}>
              Cancel
            </button>
          )}

          {(phase === 'error' || phase === 'cancelled') && files.length > 0 && !isActive && (
            <button
              type="button"
              className="reset-link"
              onClick={() => void processSequentialQueue()}
            >
              Retry
            </button>
          )}

          {(outputs.length > 0 || files.length > 0 || phase === 'error' || phase === 'cancelled') && !isActive && (
            <button type="button" className="reset-link" onClick={resetStudio}>
              Process another
            </button>
          )}
        </div>

        {(isActive || (statusMessage && phase !== 'idle')) && (
          <div className="studio-progress" aria-live="polite">
            <p className="studio-status-text">
              {statusMessage || PHASE_TEXT[phase]}
              {isActive && percent !== null ? ` (${percent}%)` : ''}
            </p>
            {isActive && percent !== null && (
              <progress max={100} value={percent} aria-label="On-device processing progress" />
            )}
          </div>
        )}

        {errorMessage && (
          <div className="message error studio-error" role="alert">
            <div className="error-content">
              <AlertIcon size={16} />
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        {outputs.length > 0 && (
          <section className="studio-outputs" aria-label="Processed files">
            {outputs.map(entry => (
              <article key={entry.id} className="studio-output-item">
                <div className="studio-output-head">
                  <div>
                    <h3 className="studio-output-name">{entry.outputName}</h3>
                    <p className="studio-output-meta">
                      {formatMegabytes(entry.outputBytes)} · {(entry.durationMs / 1000).toFixed(1)}s on device
                      {entry.fallbackUsed ? ' · AAC re-encode fallback' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="download-btn"
                    onClick={() => void handleSave(entry)}
                  >
                    <DownloadIcon size={15} />
                    <span>Save file</span>
                  </button>
                </div>

                {entry.isAudio ? (
                  <audio className="preview-audio" controls preload="none" src={entry.previewUrl}>
                    <track kind="captions" />
                  </audio>
                ) : (
                  <video
                    className="preview-video"
                    controls
                    playsInline
                    preload="none"
                    src={entry.previewUrl}
                  >
                    <track kind="captions" />
                  </video>
                )}
              </article>
            ))}
          </section>
        )}
      </div>
    </section>
  );
}
