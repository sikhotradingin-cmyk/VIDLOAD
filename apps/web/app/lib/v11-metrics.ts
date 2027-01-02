/**
 * Privacy-safe, in-memory V11 session metrics tracker.
 * Never stores raw URLs, tokens, headers, filenames, or personal data.
 */

export interface V11MetricsSnapshot {
  totalAttempts: number;
  directSourceResolutions: number;
  clientProcessingAttempts: number;
  clientProcessingSuccesses: number;
  downloadStarts: number;
  failedAttempts: number;
  unsupportedLinks: number;
  lastProcessingDurationMs: number | null;
  /** Estimated bytes avoided on the server via direct-source or on-device processing. */
  estimatedServerBytesSaved: number;
  /** Measured bytes reported by server-side resolution responses when available. */
  measuredServerBytes: number;
}

export type V11MetricEvent =
  | { type: 'attempt' }
  | { type: 'direct_source_resolution'; estimatedBytesSaved?: number }
  | { type: 'client_processing_attempt' }
  | { type: 'client_processing_success'; durationMs: number; estimatedBytesSaved?: number }
  | { type: 'download_start' }
  | { type: 'failed_attempt' }
  | { type: 'unsupported_link' }
  | { type: 'server_bytes_measured'; bytes: number };

function createEmptySnapshot(): V11MetricsSnapshot {
  return {
    totalAttempts: 0,
    directSourceResolutions: 0,
    clientProcessingAttempts: 0,
    clientProcessingSuccesses: 0,
    downloadStarts: 0,
    failedAttempts: 0,
    unsupportedLinks: 0,
    lastProcessingDurationMs: null,
    estimatedServerBytesSaved: 0,
    measuredServerBytes: 0,
  };
}

let state: V11MetricsSnapshot = createEmptySnapshot();

function safeNonNegativeNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
}

export function recordV11Metric(event: V11MetricEvent): void {
  switch (event.type) {
    case 'attempt':
      state.totalAttempts += 1;
      break;
    case 'direct_source_resolution':
      state.directSourceResolutions += 1;
      state.estimatedServerBytesSaved += safeNonNegativeNumber(event.estimatedBytesSaved);
      break;
    case 'client_processing_attempt':
      state.clientProcessingAttempts += 1;
      break;
    case 'client_processing_success':
      state.clientProcessingSuccesses += 1;
      state.lastProcessingDurationMs = safeNonNegativeNumber(event.durationMs);
      state.estimatedServerBytesSaved += safeNonNegativeNumber(event.estimatedBytesSaved);
      break;
    case 'download_start':
      state.downloadStarts += 1;
      break;
    case 'failed_attempt':
      state.failedAttempts += 1;
      break;
    case 'unsupported_link':
      state.unsupportedLinks += 1;
      break;
    case 'server_bytes_measured':
      state.measuredServerBytes += safeNonNegativeNumber(event.bytes);
      break;
  }
}

export function getV11MetricsSnapshot(): V11MetricsSnapshot {
  return { ...state };
}

export function resetV11Metrics(): void {
  state = createEmptySnapshot();
}
