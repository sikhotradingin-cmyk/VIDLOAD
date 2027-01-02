export interface DeviceCapabilities {
  hasWebAssembly: boolean;
  hasWorker: boolean;
  hasWebCodecs: boolean;
  hasStreams: boolean;
  hasBlob: boolean;
  hasFileSystemAccess: boolean;
  hardwareConcurrency: number | null;
  deviceMemoryGb: number | null;
  isMobile: boolean;
  maxRecommendedFileBytes: number;
  maxConcurrentJobs: number;
  supportsClientProcessing: boolean;
  canProcessSingleThreaded: boolean;
}

export interface DeviceCapabilityOverrides {
  mobileMaxBytes?: number;
  desktopMaxBytes?: number;
}

export interface StorageQuotaResult {
  ok: boolean;
  availableBytes: number | null;
  reason?: string;
}

const DEFAULT_MOBILE_MAX_BYTES = 150 * 1024 * 1024;
const DEFAULT_DESKTOP_MAX_BYTES = 350 * 1024 * 1024;
const STORAGE_SAFETY_MULTIPLIER = 1.35;

/**
 * Detects browser capabilities relevant to safe, single-threaded on-device media processing.
 * Optional hints such as navigator.deviceMemory are never relied on exclusively.
 */
export function detectDeviceCapabilities(overrides?: DeviceCapabilityOverrides): DeviceCapabilities {
  const mobileMax = overrides?.mobileMaxBytes ?? DEFAULT_MOBILE_MAX_BYTES;
  const desktopMax = overrides?.desktopMaxBytes ?? DEFAULT_DESKTOP_MAX_BYTES;

  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      hasWebAssembly: false,
      hasWorker: false,
      hasWebCodecs: false,
      hasStreams: false,
      hasBlob: false,
      hasFileSystemAccess: false,
      hardwareConcurrency: null,
      deviceMemoryGb: null,
      isMobile: false,
      maxRecommendedFileBytes: desktopMax,
      maxConcurrentJobs: 1,
      supportsClientProcessing: false,
      canProcessSingleThreaded: false,
    };
  }

  const hasWebAssembly = typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function';
  const hasWorker = typeof Worker === 'function';
  const hasWebCodecs = typeof (globalThis as { VideoDecoder?: unknown }).VideoDecoder !== 'undefined';
  const hasStreams = typeof ReadableStream !== 'undefined';
  const hasBlob = typeof Blob !== 'undefined';
  const hasFileSystemAccess =
    typeof (window as unknown as { showSaveFilePicker?: unknown }).showSaveFilePicker === 'function';

  const hwRaw = navigator.hardwareConcurrency;
  const hardwareConcurrency =
    typeof hwRaw === 'number' && Number.isFinite(hwRaw) && hwRaw > 0 ? Math.floor(hwRaw) : null;

  const memRaw = (navigator as unknown as { deviceMemory?: unknown }).deviceMemory;
  const deviceMemoryGb =
    typeof memRaw === 'number' && Number.isFinite(memRaw) && memRaw > 0 ? memRaw : null;

  const ua = navigator.userAgent ?? '';
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(ua);
  const coarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const narrowViewport = window.innerWidth > 0 && window.innerWidth <= 900;
  const isMobile = uaMobile || (coarsePointer && narrowViewport);

  const canProcessSingleThreaded = hasWebAssembly && hasWorker && hasBlob;
  const supportsClientProcessing = canProcessSingleThreaded;

  return {
    hasWebAssembly,
    hasWorker,
    hasWebCodecs,
    hasStreams,
    hasBlob,
    hasFileSystemAccess,
    hardwareConcurrency,
    deviceMemoryGb,
    isMobile,
    maxRecommendedFileBytes: isMobile ? mobileMax : desktopMax,
    maxConcurrentJobs: 1,
    supportsClientProcessing,
    canProcessSingleThreaded,
  };
}

/**
 * Checks approximate free browser storage before allocating large temporary media buffers.
 * Missing or restricted storage estimate APIs degrade gracefully as allowed.
 */
export async function checkStorageQuota(requiredBytes: number): Promise<StorageQuotaResult> {
  if (typeof navigator === 'undefined' || typeof navigator.storage?.estimate !== 'function') {
    return { ok: true, availableBytes: null };
  }
  const safeRequired = Number.isFinite(requiredBytes) && requiredBytes > 0 ? requiredBytes : 0;
  try {
    const estimate = await navigator.storage.estimate();
    const quota = typeof estimate.quota === 'number' && Number.isFinite(estimate.quota) ? estimate.quota : null;
    const usage = typeof estimate.usage === 'number' && Number.isFinite(estimate.usage) ? estimate.usage : 0;
    if (quota === null) {
      return { ok: true, availableBytes: null };
    }
    const availableBytes = Math.max(0, quota - usage);
    const minimumNeeded = Math.ceil(safeRequired * STORAGE_SAFETY_MULTIPLIER);
    if (safeRequired > 0 && availableBytes < minimumNeeded) {
      return {
        ok: false,
        availableBytes,
        reason: 'Your device appears low on temporary browser storage for this file size.',
      };
    }
    return { ok: true, availableBytes };
  } catch {
    return { ok: true, availableBytes: null };
  }
}

export function formatMegabytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return mb >= 10 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`;
}
