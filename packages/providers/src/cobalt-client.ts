import { isIP } from 'node:net';
import { isPublicAddress } from '@vidload/media-core';
import { MediaError, type ResolveOptions } from '@vidload/shared';

export type CobaltInfo = {
  version: string;
  url: string;
  startTime: string;
  services: string[];
  gitCommit?: string;
  gitBranch?: string;
};

export type CobaltTunnelOrRedirectResponse = {
  status: 'tunnel' | 'redirect';
  url: string;
  filename: string;
};

export type CobaltPickerItem = {
  type: 'photo' | 'video' | 'gif';
  url: string;
  thumb?: string;
};

export type CobaltPickerResponse = {
  status: 'picker';
  audio?: string;
  audioFilename?: string;
  picker: CobaltPickerItem[];
};

export type CobaltLocalProcessingResponse = {
  status: 'local-processing';
  type: string;
  service: string;
  tunnel: string[];
  output: { type: string; filename: string };
  isHLS?: boolean;
};

export type CobaltErrorResponse = {
  status: 'error';
  error: { code: string; context?: { service?: string; limit?: number } };
};

export type CobaltResponse =
  | CobaltTunnelOrRedirectResponse
  | CobaltPickerResponse
  | CobaltLocalProcessingResponse
  | CobaltErrorResponse;

export type CobaltCircuitState = 'closed' | 'open';

export type CobaltDiagnostics = {
  configured: boolean;
  circuitState: CobaltCircuitState;
  consecutiveFailures: number;
  requestsTotal: number;
  successTotal: number;
  failureTotal: number;
  timeoutTotal: number;
  lastLatencyMs: number | null;
  lastErrorCode: string | null;
};

export type CobaltClientConfig = {
  baseUrl: string;
  apiKey?: string;
  allowRemoteHttps?: boolean;
  timeoutMs?: number;
  maxRetries?: number;
  circuitFailureThreshold?: number;
  circuitResetMs?: number;
  fetchImpl?: typeof fetch;
};

export type CobaltClient = {
  readonly baseOrigin: string;
  readonly apiKey?: string;
  info(): Promise<CobaltInfo>;
  resolveMedia(url: string, options?: ResolveOptions): Promise<Exclude<CobaltResponse, CobaltErrorResponse>>;
  diagnostics(): CobaltDiagnostics;
  validateDestinationUrl(rawUrl: string, allowTunnel: boolean): { url: URL; isCobaltTunnel: boolean };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function assertAllowedBaseUrl(raw: string, allowRemoteHttps = false): URL {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new Error('COBALT_URL must be a valid HTTP/HTTPS URL.');
  }
  if (u.username || u.password || u.hash) {
    throw new Error('COBALT_URL must not contain embedded credentials or fragments.');
  }
  const hostname = u.hostname.toLowerCase();
  const isLoopback = hostname === '127.0.0.1' || hostname === 'localhost';
  if (u.protocol === 'http:' && isLoopback) {
    return u;
  }
  if (allowRemoteHttps && u.protocol === 'https:') {
    if (u.port && u.port !== '443') {
      throw new Error('Remote HTTPS COBALT_URL must use default port 443.');
    }
    if (isLoopback || hostname.endsWith('.localhost') || hostname.endsWith('.local')) {
      throw new Error('Remote HTTPS COBALT_URL must not target loopback or local hosts.');
    }
    const bareIp = hostname.replace(/^\[|\]$/g, '');
    if (isIP(bareIp) && !isPublicAddress(bareIp)) {
      throw new Error('Remote HTTPS COBALT_URL must not target private or reserved IPs.');
    }
    return u;
  }
  throw new Error(
    allowRemoteHttps
      ? 'COBALT_URL must be loopback HTTP or a public HTTPS URL on port 443.'
      : 'COBALT_URL must be restricted to loopback (http://127.0.0.1:<port> or http://localhost:<port>).',
  );
}

export function mapCobaltErrorCode(code: string): MediaError {
  if (code.includes('rate_exceeded') || code.includes('rate_limit')) {
    return new MediaError('RATE_LIMITED', 'The media engine is temporarily busy. Please try again in a moment.', 429);
  }
  if (code.includes('link.unsupported') || code.includes('service.unsupported') || code.includes('service.disabled')) {
    return new MediaError('UNSUPPORTED_URL', 'This link or platform feature is not currently supported.', 400);
  }
  if (code.includes('link.invalid')) {
    return new MediaError('INVALID_URL', 'Enter a valid media URL from a supported platform.', 400);
  }
  if (code.includes('content.video.private') || code.includes('content.post.private') || code.includes('login') || code.includes('auth.required')) {
    return new MediaError('RESTRICTED_MEDIA', 'This media appears private or requires login. VIDLOAD only processes accessible permitted media.', 403);
  }
  if (code.includes('content.video.unavailable') || code.includes('content.post.unavailable') || code.includes('content.empty') || code.includes('fetch.empty')) {
    return new MediaError('UNAVAILABLE_MEDIA', 'No downloadable media was found for this link. It may be removed, restricted, or temporarily unavailable.', 404);
  }
  if (code.includes('too_long') || code.includes('too_big') || code.includes('content.too_long')) {
    return new MediaError('RESOURCE_TOO_LARGE', 'This media exceeds the maximum allowed size or duration.', 413);
  }
  if (code.includes('api.auth')) {
    return new MediaError('PROVIDER_FAILURE', 'The local media engine rejected internal authentication. Verify local Cobalt configuration.', 502);
  }
  if (code.includes('timeout')) {
    return new MediaError('PROVIDER_TIMEOUT', 'The media engine timed out while checking this link. Try again shortly.', 504);
  }
  if (code.includes('fetch.fail') || code.includes('fetch.critical') || code.includes('critical')) {
    return new MediaError('PROVIDER_FAILURE', 'The upstream platform did not return media for this link right now.', 502);
  }
  return new MediaError('PROVIDER_FAILURE', 'The media engine could not resolve this link right now.', 502);
}

export function validateCobaltResponse(payload: unknown): CobaltResponse {
  if (!isRecord(payload) || typeof payload.status !== 'string') {
    throw new MediaError('PROVIDER_FAILURE', 'Received an invalid response from the media engine.', 502);
  }
  const status = payload.status;
  if (status === 'tunnel' || status === 'redirect') {
    if (typeof payload.url !== 'string' || !payload.url || typeof payload.filename !== 'string' || !payload.filename) {
      throw new MediaError('PROVIDER_FAILURE', 'Received an incomplete media response from the engine.', 502);
    }
    return { status, url: payload.url, filename: payload.filename };
  }
  if (status === 'picker') {
    if (!Array.isArray(payload.picker) || payload.picker.length === 0 || payload.picker.length > 50) {
      throw new MediaError('PROVIDER_FAILURE', 'Received an invalid multi-media picker response.', 502);
    }
    const items: CobaltPickerItem[] = [];
    for (const rawItem of payload.picker) {
      if (
        !isRecord(rawItem) ||
        (rawItem.type !== 'photo' && rawItem.type !== 'video' && rawItem.type !== 'gif') ||
        typeof rawItem.url !== 'string' ||
        !rawItem.url
      ) {
        throw new MediaError('PROVIDER_FAILURE', 'Received a malformed item in multi-media response.', 502);
      }
      const thumb = typeof rawItem.thumb === 'string' && rawItem.thumb ? rawItem.thumb : undefined;
      items.push({ type: rawItem.type, url: rawItem.url, ...(thumb ? { thumb } : {}) });
    }
    const audio = typeof payload.audio === 'string' && payload.audio ? payload.audio : undefined;
    const audioFilename = typeof payload.audioFilename === 'string' && payload.audioFilename ? payload.audioFilename : undefined;
    return {
      status: 'picker',
      picker: items,
      ...(audio ? { audio } : {}),
      ...(audioFilename ? { audioFilename } : {}),
    };
  }
  if (status === 'local-processing') {
    if (
      typeof payload.type !== 'string' ||
      typeof payload.service !== 'string' ||
      !Array.isArray(payload.tunnel) ||
      payload.tunnel.some(x => typeof x !== 'string' || !x) ||
      !isRecord(payload.output) ||
      typeof payload.output.type !== 'string' ||
      typeof payload.output.filename !== 'string'
    ) {
      throw new MediaError('PROVIDER_FAILURE', 'Received an invalid local-processing response.', 502);
    }
    return {
      status: 'local-processing',
      type: payload.type,
      service: payload.service,
      tunnel: payload.tunnel as string[],
      output: { type: payload.output.type, filename: payload.output.filename },
      ...(typeof payload.isHLS === 'boolean' ? { isHLS: payload.isHLS } : {}),
    };
  }
  if (status === 'error') {
    const err = isRecord(payload.error) ? payload.error : {};
    const code = typeof err.code === 'string' ? err.code : 'error.api.unknown';
    const ctx = isRecord(err.context)
      ? {
          ...(typeof err.context.service === 'string' ? { service: err.context.service } : {}),
          ...(typeof err.context.limit === 'number' ? { limit: err.context.limit } : {}),
        }
      : undefined;
    return { status: 'error', error: { code, ...(ctx ? { context: ctx } : {}) } };
  }
  throw new MediaError('PROVIDER_FAILURE', 'Received an unsupported response status from the media engine.', 502);
}

export function createCobaltClient(config: CobaltClientConfig): CobaltClient {
  const base = assertAllowedBaseUrl(config.baseUrl, config.allowRemoteHttps ?? false);
  const baseOrigin = base.origin;
  const timeoutMs = config.timeoutMs ?? 20_000;
  const maxRetries = Math.min(Math.max(config.maxRetries ?? 1, 0), 1);
  const circuitFailureThreshold = config.circuitFailureThreshold ?? 5;
  const circuitResetMs = config.circuitResetMs ?? 30_000;
  const fetchFn = config.fetchImpl ?? fetch;

  let consecutiveFailures = 0;
  let circuitOpenUntil = 0;
  let requestsTotal = 0;
  let successTotal = 0;
  let failureTotal = 0;
  let timeoutTotal = 0;
  let lastLatencyMs: number | null = null;
  let lastErrorCode: string | null = null;

  const isCircuitOpen = () => {
    if (circuitOpenUntil === 0) return false;
    if (Date.now() >= circuitOpenUntil) {
      circuitOpenUntil = 0;
      consecutiveFailures = 0;
      return false;
    }
    return true;
  };

  const recordFailure = (code: string, transient: boolean) => {
    failureTotal++;
    lastErrorCode = code;
    if (code === 'PROVIDER_TIMEOUT') timeoutTotal++;
    if (transient) {
      consecutiveFailures++;
      if (consecutiveFailures >= circuitFailureThreshold) {
        circuitOpenUntil = Date.now() + circuitResetMs;
      }
    }
  };

  const recordSuccess = (latencyMs: number) => {
    successTotal++;
    consecutiveFailures = 0;
    circuitOpenUntil = 0;
    lastLatencyMs = Math.round(latencyMs * 100) / 100;
    lastErrorCode = null;
  };

  const validateDestinationUrl = (rawUrl: string, allowTunnel: boolean): { url: URL; isCobaltTunnel: boolean } => {
    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      throw new MediaError('UNSAFE_DESTINATION', 'The media engine returned an invalid destination URL.', 502);
    }
    if (parsed.username || parsed.password || parsed.hash) {
      throw new MediaError('UNSAFE_DESTINATION', 'The media destination was rejected for safety.', 502);
    }
    // Check if this is a Cobalt tunnel URL matching our exact loopback instance origin.
    if (allowTunnel && parsed.origin === baseOrigin && parsed.pathname.startsWith('/tunnel')) {
      return { url: parsed, isCobaltTunnel: true };
    }
    // External direct URLs must be public HTTPS only on default port 443.
    if (parsed.protocol !== 'https:' || (parsed.port && parsed.port !== '443')) {
      throw new MediaError('UNSAFE_DESTINATION', 'Non-HTTPS or custom-port media destinations are blocked.', 502);
    }
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === 'localhost' || hostname.endsWith('.localhost') || hostname.endsWith('.local')) {
      throw new MediaError('UNSAFE_DESTINATION', 'Private network media destinations are blocked.', 502);
    }
    const bareIp = hostname.replace(/^\[|\]$/g, '');
    if (isIP(bareIp) && !isPublicAddress(bareIp)) {
      throw new MediaError('UNSAFE_DESTINATION', 'Private or reserved IP media destinations are blocked.', 502);
    }
    return { url: parsed, isCobaltTunnel: false };
  };

  const info = async (): Promise<CobaltInfo> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(timeoutMs, 5000));
    timer.unref?.();
    try {
      const response = await fetchFn(`${baseOrigin}/`, {
        method: 'GET',
        headers: { Accept: 'application/json', 'User-Agent': 'VIDLOAD-API/3.0' },
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new MediaError('PROVIDER_FAILURE', 'The local Cobalt instance did not respond with healthy status.', 502);
      }
      const data = (await response.json()) as unknown;
      if (!isRecord(data) || !isRecord(data.cobalt)) {
        throw new MediaError('PROVIDER_FAILURE', 'Invalid Cobalt instance info payload.', 502);
      }
      const cobalt = data.cobalt;
      const git = isRecord(data.git) ? data.git : {};
      return {
        version: typeof cobalt.version === 'string' ? cobalt.version : 'unknown',
        url: typeof cobalt.url === 'string' ? cobalt.url : baseOrigin,
        startTime: typeof cobalt.startTime === 'string' ? cobalt.startTime : '',
        services: Array.isArray(cobalt.services) ? cobalt.services.filter((s): s is string => typeof s === 'string') : [],
        ...(typeof git.commit === 'string' ? { gitCommit: git.commit } : {}),
        ...(typeof git.branch === 'string' ? { gitBranch: git.branch } : {}),
      };
    } catch (error) {
      if (error instanceof MediaError) throw error;
      if (controller.signal.aborted) {
        throw new MediaError('PROVIDER_TIMEOUT', 'Cobalt health check timed out.', 504);
      }
      throw new MediaError('PROVIDER_FAILURE', 'Unable to reach local Cobalt service.', 502);
    } finally {
      clearTimeout(timer);
    }
  };

  const resolveMedia = async (
    url: string,
    options?: ResolveOptions,
  ): Promise<Exclude<CobaltResponse, CobaltErrorResponse>> => {
    if (isCircuitOpen()) {
      failureTotal++;
      lastErrorCode = 'CIRCUIT_OPEN';
      throw new MediaError('PROVIDER_FAILURE', 'The media engine is temporarily paused after repeated errors. Try again shortly.', 503);
    }

    requestsTotal++;
    const body = {
      url,
      videoQuality: options?.videoQuality ?? '1080',
      downloadMode: options?.downloadMode ?? 'auto',
      filenameStyle: 'basic',
      alwaysProxy: false,
      localProcessing: 'disabled',
    };

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'VIDLOAD-API/3.0',
      ...(config.apiKey ? { Authorization: `Api-Key ${config.apiKey}` } : {}),
    };

    const started = performance.now();
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      timer.unref?.();
      try {
        const response = await fetchFn(`${baseOrigin}/`, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        const text = await response.text();
        if (text.length > 131_072) {
          throw new MediaError('PROVIDER_FAILURE', 'The media engine response exceeded safety limits.', 502);
        }
        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(text);
        } catch {
          if (response.status >= 500 && attempt < maxRetries) continue;
          const err = new MediaError('PROVIDER_FAILURE', 'The media engine returned an unreadable response.', 502);
          recordFailure(err.code, response.status >= 500);
          throw err;
        }
        const validated = validateCobaltResponse(parsedJson);
        if (validated.status === 'error') {
          const mapped = mapCobaltErrorCode(validated.error.code);
          // Never retry rate limits or permanent platform/content restrictions.
          const isTransientHttp = response.status === 502 || response.status === 503 || response.status === 504;
          recordFailure(mapped.code, isTransientHttp);
          throw mapped;
        }
        // Validate every destination URL returned before handing it upstream.
        if (validated.status === 'tunnel') {
          validateDestinationUrl(validated.url, true);
        } else if (validated.status === 'redirect') {
          validateDestinationUrl(validated.url, false);
        } else if (validated.status === 'picker') {
          for (const item of validated.picker) {
            validateDestinationUrl(item.url, true);
            if (item.thumb) validateDestinationUrl(item.thumb, true);
          }
          if (validated.audio) validateDestinationUrl(validated.audio, true);
        } else if (validated.status === 'local-processing') {
          for (const tunnelUrl of validated.tunnel) {
            validateDestinationUrl(tunnelUrl, true);
          }
        }
        recordSuccess(performance.now() - started);
        return validated;
      } catch (error) {
        if (error instanceof MediaError) {
          // If it wasn't already recorded by the error branch above, record it safely.
          if (error.code === 'UNSAFE_DESTINATION') recordFailure(error.code, false);
          throw error;
        }
        if (controller.signal.aborted) {
          if (attempt < maxRetries) continue;
          const timeoutErr = new MediaError('PROVIDER_TIMEOUT', 'The media engine timed out while resolving this link.', 504);
          recordFailure(timeoutErr.code, true);
          throw timeoutErr;
        }
        if (attempt < maxRetries) continue;
        const netErr = new MediaError('PROVIDER_FAILURE', 'Could not reach the local media engine.', 502);
        recordFailure(netErr.code, true);
        throw netErr;
      } finally {
        clearTimeout(timer);
      }
    }
    throw new MediaError('PROVIDER_FAILURE', 'The media engine could not complete this request.', 502);
  };

  return {
    baseOrigin,
    ...(config.apiKey ? { apiKey: config.apiKey } : {}),
    info,
    resolveMedia,
    validateDestinationUrl,
    diagnostics: () => ({
      configured: true,
      circuitState: isCircuitOpen() ? 'open' : 'closed',
      consecutiveFailures,
      requestsTotal,
      successTotal,
      failureTotal,
      timeoutTotal,
      lastLatencyMs,
      lastErrorCode,
    }),
  };
}
