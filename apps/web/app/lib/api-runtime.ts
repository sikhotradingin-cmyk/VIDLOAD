import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import {
  type LocalProcessingDescriptor,
  type LocalProcessingStream,
  MediaError,
  type MediaFormat,
  type MediaPickerItem,
  type MediaResult,
  type Platform,
  type ProviderHealth,
  type ResolveOptions,
} from '@vidload/shared';
import { getServerFeatureFlags } from './feature-flags';

type GrantPayload = {
  targetUrl: string;
  filename: string;
  mime: string;
  isCobaltTunnel: boolean;
  expiresAtMs: number;
};

const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 30;
const MAX_BUCKETS = 1024;
const DEFAULT_TTL_MS = 90_000;
const DEFAULT_MAX_STREAM_BYTES = 100 * 1024 * 1024;

const buckets = new Map<string, { count: number; expires: number }>();

const SUPPORTED_HOSTS: Record<string, Platform> = {
  'instagram.com': 'instagram',
  'www.instagram.com': 'instagram',
  'm.instagram.com': 'instagram',
  'facebook.com': 'facebook',
  'www.facebook.com': 'facebook',
  'm.facebook.com': 'facebook',
  'web.facebook.com': 'facebook',
  'fb.watch': 'facebook',
  'snapchat.com': 'snapchat',
  'www.snapchat.com': 'snapchat',
  'story.snapchat.com': 'snapchat',
  't.snapchat.com': 'snapchat',
  'youtube.com': 'youtube',
  'www.youtube.com': 'youtube',
  'm.youtube.com': 'youtube',
  'youtu.be': 'youtube',
  'media.vidload.test': 'owned-test',
};

function isPublicIp(addr: string): boolean {
  const ip = addr.replace(/^\[|\]$/g, '').toLowerCase();
  const mapped = ip.startsWith('::ffff:') ? ip.slice(7) : ip;
  if (isIP(mapped) === 4) {
    const parts = mapped.split('.').map(Number);
    if (parts.length !== 4 || parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return false;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a >= 224) return false;
    return true;
  }
  if (isIP(ip) === 6) {
    if (ip === '::' || ip === '::1') return false;
    if (ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe8') || ip.startsWith('fe9') || ip.startsWith('fea') || ip.startsWith('feb') || ip.startsWith('ff')) {
      return false;
    }
    return true;
  }
  return false;
}

function safeFilename(name: string, fallbackExt = 'mp4'): string {
  const cleaned = name
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (!cleaned) return `vidload-media.${fallbackExt}`;
  return cleaned.includes('.') ? cleaned : `${cleaned}.${fallbackExt}`;
}

function validateRemoteHttps(raw: string): URL {
  const u = new URL(raw);
  if (u.username || u.password || u.hash) throw new Error('credentials/hash rejected');
  if (u.protocol !== 'https:' || (u.port && u.port !== '443')) throw new Error('https:443 required');
  const h = u.hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local')) throw new Error('local host blocked');
  const bare = h.replace(/^\[|\]$/g, '');
  if (isIP(bare) && !isPublicIp(bare)) throw new Error('non-public ip blocked');
  return u;
}

const MAX_PICKER_ITEMS = 20;
const TRANSIENT_HTTP_STATUSES = new Set([502, 503, 504]);
const TRANSIENT_RETRY_DELAY_MS = 400;
const TRACKING_PARAMS = new Set(['igsh', 'igshid', 'fbclid', 'si', 'ref', 'mibextid']);

function detectPlatformUrl(raw: string): { platform: Platform; url: string } {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new MediaError('INVALID_URL', 'Please enter a valid HTTPS link.', 400);
  }
  if (u.username || u.password || u.protocol !== 'https:' || (u.port && u.port !== '443')) {
    throw new MediaError('UNSAFE_DESTINATION', 'Only standard HTTPS links without credentials are allowed.', 400);
  }
  const host = u.hostname.toLowerCase();
  const platform = SUPPORTED_HOSTS[host];
  if (!platform) {
    throw new MediaError('UNSUPPORTED_PLATFORM', 'This source is not supported. Use an Instagram, Facebook, or Snapchat link.', 400);
  }
  // Strip known tracking parameters while preserving media-identifying parameters (e.g. Facebook v=).
  for (const key of [...u.searchParams.keys()]) {
    const lower = key.toLowerCase();
    if (lower.startsWith('utm_') || TRACKING_PARAMS.has(lower)) {
      u.searchParams.delete(key);
    }
  }
  u.hash = '';
  return { platform, url: u.toString() };
}

function guessMime(filename: string, mode?: ResolveOptions['downloadMode']): { mime: string; ext: string; type: 'video' | 'image' | 'audio' } {
  const ext = filename.split('.').at(-1)?.toLowerCase() ?? '';
  if (ext === 'mp4' || ext === 'm4v') return { mime: 'video/mp4', ext: 'mp4', type: 'video' };
  if (ext === 'webm') return { mime: 'video/webm', ext: 'webm', type: 'video' };
  if (ext === 'mp3') return { mime: 'audio/mpeg', ext: 'mp3', type: 'audio' };
  if (ext === 'm4a') return { mime: 'audio/mp4', ext: 'm4a', type: 'audio' };
  if (ext === 'jpg' || ext === 'jpeg') return { mime: 'image/jpeg', ext: 'jpg', type: 'image' };
  if (ext === 'png') return { mime: 'image/png', ext: 'png', type: 'image' };
  if (ext === 'webp') return { mime: 'image/webp', ext: 'webp', type: 'image' };
  if (mode === 'audio') return { mime: 'audio/mpeg', ext: 'mp3', type: 'audio' };
  return { mime: 'video/mp4', ext: 'mp4', type: 'video' };
}

export function makeRequestId(): string {
  return randomUUID().slice(0, 12);
}

export function baseApiHeaders(requestId: string): Record<string, string> {
  return {
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Request-Id': requestId,
  };
}

export function jsonError(code: string, message: string, status: number, requestId: string, extraHeaders?: Record<string, string>): Response {
  return new Response(
    JSON.stringify({ error: { code, message, requestId } }),
    {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        ...baseApiHeaders(requestId),
        ...(extraHeaders ?? {}),
      },
    },
  );
}

export function checkRateLimit(request: Request, requestId: string): Response | null {
  const fwd = request.headers.get('x-forwarded-for') ?? '';
  const clientIp = fwd.split(',')[0]?.trim() || request.headers.get('x-real-ip')?.trim() || 'unknown';
  const now = Date.now();
  for (const [key, b] of buckets) {
    if (b.expires < now) buckets.delete(key);
  }
  let bucket = buckets.get(clientIp);
  if (!bucket) {
    if (buckets.size >= MAX_BUCKETS) {
      return jsonError('RATE_LIMITED', 'The service is busy. Please try again shortly.', 429, requestId);
    }
    bucket = { count: 0, expires: now + RATE_WINDOW_MS };
    buckets.set(clientIp, bucket);
  }
  if (++bucket.count > RATE_LIMIT_MAX) {
    const retryAfter = String(Math.max(1, Math.ceil((bucket.expires - now) / 1000)));
    return jsonError('RATE_LIMITED', 'Too many requests. Please wait a moment before trying again.', 429, requestId, { 'Retry-After': retryAfter });
  }
  return null;
}

function getConfig() {
  const flags = getServerFeatureFlags();
  const cobaltEnabled = flags.serverProcessingEnabled && process.env.COBALT_ENABLED === 'true';
  const rawUrl = (process.env.COBALT_URL ?? '').trim();
  const apiKey = process.env.COBALT_API_KEY?.trim() || undefined;
  const allowDirectRedirect = process.env.COBALT_DIRECT_REDIRECT === 'true';
  const secretRaw = process.env.VIDLOAD_DELIVERY_SECRET?.trim() || '';
  const timeoutMs = Number(process.env.COBALT_TIMEOUT_MS ?? 20_000);
  const maxStreamBytes = Number(process.env.MAX_STREAM_BYTES ?? DEFAULT_MAX_STREAM_BYTES);
  const allowedPlatforms = new Set(
    (process.env.COBALT_ALLOWED_PLATFORMS ?? 'instagram,facebook,snapchat')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean),
  );

  let cobaltOrigin: string | undefined;
  if (cobaltEnabled && rawUrl) {
    try {
      cobaltOrigin = validateRemoteHttps(rawUrl).origin;
    } catch {
      cobaltOrigin = undefined;
    }
  }
  const deliveryKey = secretRaw ? createHash('sha256').update(secretRaw).digest() : randomBytes(32);

  return {
    flags,
    cobaltOrigin,
    apiKey,
    allowDirectRedirect,
    deliveryKey,
    allowedPlatforms,
    timeoutMs: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 20_000,
    maxStreamBytes: Number.isFinite(maxStreamBytes) && maxStreamBytes > 0 ? maxStreamBytes : DEFAULT_MAX_STREAM_BYTES,
    mode: cobaltOrigin ? ('vercel-nextjs-cobalt' as const) : ('vercel-nextjs-fail-closed' as const),
  };
}

function buildProviderHealth(
  cobaltConfigured: boolean,
  cobaltReachable: boolean,
  serverProcessingEnabled: boolean,
  checkedAt = new Date().toISOString(),
): ProviderHealth[] {
  const ready = serverProcessingEnabled && cobaltConfigured && cobaltReachable;
  const reason = !serverProcessingEnabled
    ? 'Social link resolution requires an active backend server, which is disabled on this deployment.'
    : ready
      ? 'Media engine connected; live authorized verification pending.'
      : cobaltConfigured
        ? 'Media engine is currently unreachable; service is paused safely.'
        : 'Media download engine is not active in this deployment yet.';
  return [
    {
      platform: 'instagram',
      status: ready ? 'available' : 'blocked',
      verified: false,
      reason,
      checkedAt,
    },
    {
      platform: 'facebook',
      status: ready ? 'available' : 'blocked',
      verified: false,
      reason,
      checkedAt,
    },
    {
      platform: 'snapchat',
      status: ready ? 'available' : 'blocked',
      verified: false,
      reason,
      checkedAt,
    },
    {
      platform: 'youtube',
      status: 'unsupported',
      verified: false,
      reason: 'Use YouTube Studio or Google Takeout for your own uploads.',
      checkedAt,
    },
  ];
}

export async function handleHealthRequest(): Promise<Response> {
  const requestId = makeRequestId();
  const checkedAt = new Date().toISOString();
  const cfg = getConfig();
  let cobalt: { configured: boolean; reachable: boolean; version?: string; servicesCount?: number } = {
    configured: false,
    reachable: false,
  };
  if (cfg.cobaltOrigin) {
    try {
      const r = await fetch(`${cfg.cobaltOrigin}/`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(4000),
      });
      if (r.ok) {
        const data = (await r.json()) as { cobalt?: { version?: string; services?: unknown[] } };
        cobalt = {
          configured: true,
          reachable: true,
          version: typeof data.cobalt?.version === 'string' ? data.cobalt.version : 'unknown',
          servicesCount: Array.isArray(data.cobalt?.services) ? data.cobalt.services.length : 0,
        };
      } else {
        cobalt = { configured: true, reachable: false };
      }
    } catch {
      cobalt = { configured: true, reachable: false };
    }
  }
  return new Response(
    JSON.stringify({
      status: 'ok',
      mode: cfg.mode,
      productionReady: false,
      verifiedMedia: false,
      requestId,
      liveness: { ok: true, checkedAt },
      readiness: { ok: cobalt.reachable, mode: cfg.mode },
      providers: buildProviderHealth(cobalt.configured, cobalt.reachable, cfg.flags.serverProcessingEnabled, checkedAt),
      flags: cfg.flags,
      cobalt,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...baseApiHeaders(requestId) },
    },
  );
}

const VALID_QUALITIES = new Set(['max', '1080', '720', '480', '360']);
const VALID_MODES = new Set(['auto', 'audio']);

function registerStatelessGrant(cfg: ReturnType<typeof getConfig>, payload: Omit<GrantPayload, 'expiresAtMs'>) {
  const expiresAtMs = Date.now() + DEFAULT_TTL_MS;
  const full: GrantPayload = { ...payload, expiresAtMs };
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', cfg.deliveryKey, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(full), 'utf8'), cipher.final()]);
  const token = Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
  const sig = createHmac('sha256', cfg.deliveryKey).update(`${token}\n${expiresAtMs}`).digest('hex');
  const base = `/api/v1/stream/s?t=${encodeURIComponent(token)}&expires=${expiresAtMs}&sig=${sig}`;
  return {
    expiresAt: new Date(expiresAtMs).toISOString(),
    previewUrl: `${base}&mode=preview`,
    downloadUrl: `${base}&mode=download`,
  };
}

export async function handleResolveRequest(request: Request): Promise<Response> {
  const requestId = makeRequestId();
  const limited = checkRateLimit(request, requestId);
  if (limited) return limited;

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonError('INVALID_REQUEST', 'Could not read the request body.', 400, requestId);
  }
  if (!rawBody || rawBody.length > 4096) {
    return jsonError('INVALID_REQUEST', 'The request body is missing or too large.', 400, requestId);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonError('INVALID_REQUEST', 'The request body must be valid JSON.', 400, requestId);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return jsonError('INVALID_REQUEST', 'Invalid request format.', 400, requestId);
  }

  const body = parsed as Record<string, unknown>;
  const allowedKeys = new Set(['url', 'permissionConfirmed', 'videoQuality', 'downloadMode']);
  for (const k of Object.keys(body)) {
    if (!allowedKeys.has(k)) {
      return jsonError('INVALID_REQUEST', 'Unexpected request parameter.', 400, requestId);
    }
  }
  if (typeof body.url !== 'string' || body.url.length < 1 || body.url.length > 2048) {
    return jsonError('INVALID_URL', 'Please enter a valid media link.', 400, requestId);
  }
  if (body.permissionConfirmed !== true) {
    return jsonError('PERMISSION_REQUIRED', 'Permission confirmation is required.', 403, requestId);
  }
  if (body.videoQuality !== undefined && (typeof body.videoQuality !== 'string' || !VALID_QUALITIES.has(body.videoQuality))) {
    return jsonError('INVALID_REQUEST', 'Unsupported video quality option.', 400, requestId);
  }
  if (body.downloadMode !== undefined && (typeof body.downloadMode !== 'string' || !VALID_MODES.has(body.downloadMode))) {
    return jsonError('INVALID_REQUEST', 'Unsupported download mode option.', 400, requestId);
  }

  let detected: { platform: Platform; url: string };
  try {
    detected = detectPlatformUrl(body.url);
  } catch (err) {
    if (err instanceof MediaError) return jsonError(err.code, err.message, err.status, requestId);
    return jsonError('INVALID_URL', 'Please enter a valid HTTPS link.', 400, requestId);
  }

  if (detected.platform === 'youtube') {
    return jsonError('INTEGRATION_BLOCKED', 'YouTube downloading is unavailable. Use YouTube Studio or Google Takeout for your uploads.', 422, requestId);
  }
  if (detected.platform === 'owned-test') {
    return jsonError('INTEGRATION_BLOCKED', 'Local test fixtures are disabled in production.', 422, requestId);
  }

  const cfg = getConfig();
  if (!cfg.flags.serverProcessingEnabled || !cfg.cobaltOrigin || !cfg.allowedPlatforms.has(detected.platform)) {
    return jsonError(
      'INTEGRATION_BLOCKED',
      'Server-side social link resolution is not enabled on this deployment.',
      422,
      requestId,
    );
  }

  const quality = (body.videoQuality as ResolveOptions['videoQuality']) ?? '1080';
  const mode = (body.downloadMode as ResolveOptions['downloadMode']) ?? 'auto';
  const started = performance.now();
  const deadline = Date.now() + cfg.timeoutMs;
  const cobaltHeaders: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'User-Agent': 'VIDLOAD-WEB/8.0',
    ...(cfg.apiKey ? { Authorization: `Api-Key ${cfg.apiKey}` } : {}),
  };
  const cobaltPayload = JSON.stringify({
    url: detected.url,
    videoQuality: quality,
    downloadMode: mode,
    filenameStyle: 'basic',
    alwaysProxy: false,
    localProcessing: 'disabled',
  });

  try {
    let resp: Response | undefined;
    for (let attempt = 0; attempt <= 1; attempt++) {
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) {
        const timeoutErr = new Error('timeout');
        timeoutErr.name = 'TimeoutError';
        throw timeoutErr;
      }
      resp = await fetch(`${cfg.cobaltOrigin}/`, {
        method: 'POST',
        headers: cobaltHeaders,
        body: cobaltPayload,
        signal: AbortSignal.timeout(remainingMs),
      });
      if (!TRANSIENT_HTTP_STATUSES.has(resp.status) || attempt === 1) {
        break;
      }
      await resp.body?.cancel().catch(() => {});
      const postRemainingMs = deadline - Date.now();
      if (postRemainingMs <= TRANSIENT_RETRY_DELAY_MS + 50) {
        break;
      }
      await new Promise(resolve => setTimeout(resolve, TRANSIENT_RETRY_DELAY_MS));
    }
    if (!resp) {
      return jsonError('PROVIDER_FAILURE', 'The media service is temporarily unavailable.', 502, requestId);
    }

    const txt = await resp.text();
    if (txt.length > 131_072) {
      return jsonError('PROVIDER_FAILURE', 'The media engine returned an oversized response.', 502, requestId);
    }
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(txt) as Record<string, unknown>;
    } catch {
      return jsonError('PROVIDER_FAILURE', 'The media engine returned an unreadable response.', 502, requestId);
    }

    if (data.status === 'error') {
      return jsonError('PROVIDER_FAILURE', 'This media could not be resolved right now. It may be private, expired, or unavailable.', 422, requestId);
    }
    if (data.status === 'redirect' && typeof data.url === 'string' && typeof data.filename === 'string') {
      const dest = validateRemoteHttps(data.url);
      const isTunnel = dest.origin === cfg.cobaltOrigin && dest.pathname.startsWith('/tunnel');
      const info = guessMime(data.filename, mode);
      const safeName = safeFilename(data.filename, info.ext);
      const resolveMs = Math.round((performance.now() - started) * 100) / 100;

      if (!isTunnel && cfg.flags.directDownloadEnabled) {
        const directUrl = dest.toString();
        const result: MediaResult = {
          platform: detected.platform,
          title: `${detected.platform.charAt(0).toUpperCase() + detected.platform.slice(1)} media`,
          permission: 'Authorized direct source',
          fixture: false,
          engine: 'cobalt',
          deliveryMode: 'direct-source',
          mediaType: info.type,
          previewType: info.type,
          formats: [{
            id: 'primary',
            label: `${info.ext.toUpperCase()} (${quality})`,
            mediaType: info.type,
            mime: info.mime,
            extension: info.ext,
            bytes: null,
            downloadUrl: directUrl,
            previewUrl: directUrl,
            previewEligible: true,
            downloadEligible: true,
            method: 'direct-authorized',
            expiresAt: new Date(Date.now() + DEFAULT_TTL_MS).toISOString(),
          }],
          previewUrl: directUrl,
          cacheHit: false,
          measurements: { resolveMs, sourceBytes: 0 },
        };
        return new Response(JSON.stringify({ ...result, requestId }), {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8', ...baseApiHeaders(requestId) },
        });
      }

      if (!cfg.flags.mediaProxyEnabled) {
        return jsonError(
          'MEDIA_PROXY_DISABLED',
          'This source requires server media proxying, which is disabled on this deployment.',
          422,
          requestId,
        );
      }

      const grant = registerStatelessGrant(cfg, {
        targetUrl: dest.toString(),
        filename: safeName,
        mime: info.mime,
        isCobaltTunnel: isTunnel,
      });
      const result: MediaResult = {
        platform: detected.platform,
        title: `${detected.platform.charAt(0).toUpperCase() + detected.platform.slice(1)} media`,
        permission: 'Authorized stream via Cobalt engine',
        fixture: false,
        engine: 'cobalt',
        deliveryMode: 'server-processing',
        mediaType: info.type,
        previewType: info.type,
        formats: [{
          id: 'primary',
          label: `${info.ext.toUpperCase()} (${quality})`,
          mediaType: info.type,
          mime: info.mime,
          extension: info.ext,
          bytes: null,
          downloadUrl: grant.downloadUrl,
          previewUrl: grant.previewUrl,
          previewEligible: true,
          downloadEligible: true,
          method: 'cobalt-stream',
          expiresAt: grant.expiresAt,
        }],
        previewUrl: grant.previewUrl,
        cacheHit: false,
        measurements: { resolveMs, sourceBytes: 0 },
      };
      return new Response(JSON.stringify({ ...result, requestId }), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...baseApiHeaders(requestId) },
      });
    }
    if (data.status === 'tunnel' && typeof data.url === 'string' && typeof data.filename === 'string') {
      const dest = validateRemoteHttps(data.url);
      if (!cfg.flags.mediaProxyEnabled) {
        return jsonError(
          'MEDIA_PROXY_DISABLED',
          'This source requires server media proxying, which is disabled on this deployment.',
          422,
          requestId,
        );
      }
      const isTunnel = dest.origin === cfg.cobaltOrigin && dest.pathname.startsWith('/tunnel');
      const info = guessMime(data.filename, mode);
      const safeName = safeFilename(data.filename, info.ext);
      const resolveMs = Math.round((performance.now() - started) * 100) / 100;
      const grant = registerStatelessGrant(cfg, {
        targetUrl: dest.toString(),
        filename: safeName,
        mime: info.mime,
        isCobaltTunnel: isTunnel,
      });
      const result: MediaResult = {
        platform: detected.platform,
        title: `${detected.platform.charAt(0).toUpperCase() + detected.platform.slice(1)} media`,
        permission: 'Authorized stream via Cobalt engine',
        fixture: false,
        engine: 'cobalt',
        deliveryMode: 'server-processing',
        mediaType: info.type,
        previewType: info.type,
        formats: [{
          id: 'primary',
          label: `${info.ext.toUpperCase()} (${quality})`,
          mediaType: info.type,
          mime: info.mime,
          extension: info.ext,
          bytes: null,
          downloadUrl: grant.downloadUrl,
          previewUrl: grant.previewUrl,
          previewEligible: true,
          downloadEligible: true,
          method: 'cobalt-stream',
          expiresAt: grant.expiresAt,
        }],
        previewUrl: grant.previewUrl,
        cacheHit: false,
        measurements: { resolveMs, sourceBytes: 0 },
      };
      return new Response(JSON.stringify({ ...result, requestId }), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...baseApiHeaders(requestId) },
      });
    }
    if (data.status === 'local-processing') {
      const output =
        data.output && typeof data.output === 'object' && !Array.isArray(data.output)
          ? (data.output as Record<string, unknown>)
          : undefined;
      if (
        typeof data.type !== 'string' ||
        !data.type ||
        !Array.isArray(data.tunnel) ||
        data.tunnel.length === 0 ||
        data.tunnel.length > 10 ||
        data.tunnel.some(entry => typeof entry !== 'string' || !entry) ||
        !output ||
        typeof output.filename !== 'string' ||
        !output.filename ||
        typeof output.type !== 'string' ||
        !output.type
      ) {
        return jsonError('PROVIDER_FAILURE', 'The media engine returned an invalid local-processing descriptor.', 502, requestId);
      }

      const validatedStreams = (data.tunnel as string[]).map(rawStreamUrl => {
        const dest = validateRemoteHttps(rawStreamUrl);
        const isTunnel = dest.origin === cfg.cobaltOrigin && dest.pathname.startsWith('/tunnel');
        return { dest, isTunnel };
      });
      const requiresTunnel = validatedStreams.some(s => s.isTunnel);
      if (requiresTunnel && !cfg.flags.mediaProxyEnabled) {
        return jsonError(
          'MEDIA_PROXY_DISABLED',
          'This media requires server media proxying for processing streams, which is disabled on this deployment.',
          422,
          requestId,
        );
      }
      if (!cfg.flags.clientProcessingEnabled) {
        return jsonError(
          'BROWSER_COMPATIBILITY',
          'Client-side media processing is disabled on this deployment.',
          422,
          requestId,
        );
      }

      const streams: LocalProcessingStream[] = validatedStreams.map((stream, idx) => {
        if (stream.isTunnel) {
          const grant = registerStatelessGrant(cfg, {
            targetUrl: stream.dest.toString(),
            filename: safeFilename(`${detected.platform}-part-${idx + 1}.bin`, 'bin'),
            mime: 'application/octet-stream',
            isCobaltTunnel: true,
          });
          return { url: grant.downloadUrl, isTunnel: true };
        }
        return { url: stream.dest.toString(), isTunnel: false };
      });

      const info = guessMime(output.filename, mode);
      const safeName = safeFilename(output.filename, info.ext);
      const localProcessing: LocalProcessingDescriptor = {
        type: data.type,
        outputFilename: safeName,
        outputMime: output.type,
        streams,
        requiresTunnel,
        ...(typeof data.isHLS === 'boolean' ? { isHLS: data.isHLS } : {}),
      };
      const resolveMs = Math.round((performance.now() - started) * 100) / 100;
      const result: MediaResult = {
        platform: detected.platform,
        title: `${detected.platform.charAt(0).toUpperCase() + detected.platform.slice(1)} media`,
        permission: 'Client-side processing descriptor via Cobalt engine',
        fixture: false,
        engine: 'cobalt',
        deliveryMode: 'client-processing',
        localProcessing,
        mediaType: info.type,
        previewType: 'unsupported',
        formats: [],
        previewUrl: '',
        cacheHit: false,
        measurements: { resolveMs, sourceBytes: 0 },
      };
      return new Response(JSON.stringify({ ...result, requestId }), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...baseApiHeaders(requestId) },
      });
    }
    if (data.status === 'picker' && Array.isArray(data.picker)) {
      const capped = data.picker.slice(0, MAX_PICKER_ITEMS);
      const items: MediaPickerItem[] = [];
      const itemMethods: Array<'direct-authorized' | 'cobalt-stream'> = [];
      let sawBlockedTunnel = false;
      let usedProxy = false;
      const directExpiresAt = new Date(Date.now() + DEFAULT_TTL_MS).toISOString();
      for (const rawItem of capped) {
        if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) continue;
        const entry = rawItem as Record<string, unknown>;
        if ((entry.type !== 'photo' && entry.type !== 'video' && entry.type !== 'gif') || typeof entry.url !== 'string' || !entry.url) {
          continue;
        }
        const dest = validateRemoteHttps(entry.url);
        const isTunnel = dest.origin === cfg.cobaltOrigin && dest.pathname.startsWith('/tunnel');
        const ext = entry.type === 'video' ? 'mp4' : entry.type === 'gif' ? 'gif' : 'jpg';
        const mime = entry.type === 'video' ? 'video/mp4' : entry.type === 'gif' ? 'image/gif' : 'image/jpeg';
        const idx = items.length;
        const filename = safeFilename(`${detected.platform}-item-${idx + 1}.${ext}`, ext);

        if (!isTunnel && cfg.flags.directDownloadEnabled && !cfg.flags.mediaProxyEnabled) {
          const directUrl = dest.toString();
          let thumbUrl: string | undefined;
          if (typeof entry.thumb === 'string' && entry.thumb) {
            const thumbDest = validateRemoteHttps(entry.thumb);
            const thumbIsTunnel = thumbDest.origin === cfg.cobaltOrigin && thumbDest.pathname.startsWith('/tunnel');
            if (!thumbIsTunnel) {
              thumbUrl = thumbDest.toString();
            }
          }
          items.push({
            index: idx,
            mediaType: entry.type === 'photo' ? 'image' : entry.type,
            previewUrl: directUrl,
            downloadUrl: directUrl,
            ...(thumbUrl ? { thumbUrl } : {}),
            filename,
            mime,
            expiresAt: directExpiresAt,
          });
          itemMethods.push('direct-authorized');
          continue;
        }

        if (!cfg.flags.mediaProxyEnabled) {
          sawBlockedTunnel = true;
          continue;
        }

        usedProxy = true;
        const grant = registerStatelessGrant(cfg, {
          targetUrl: dest.toString(),
          filename,
          mime,
          isCobaltTunnel: isTunnel,
        });
        let thumbUrl: string | undefined;
        if (typeof entry.thumb === 'string' && entry.thumb) {
          const thumbDest = validateRemoteHttps(entry.thumb);
          const thumbIsTunnel = thumbDest.origin === cfg.cobaltOrigin && thumbDest.pathname.startsWith('/tunnel');
          const thumbGrant = registerStatelessGrant(cfg, {
            targetUrl: thumbDest.toString(),
            filename: safeFilename(`${detected.platform}-thumb-${idx + 1}.jpg`, 'jpg'),
            mime: 'image/jpeg',
            isCobaltTunnel: thumbIsTunnel,
          });
          thumbUrl = thumbGrant.previewUrl;
        }
        items.push({
          index: idx,
          mediaType: entry.type === 'photo' ? 'image' : entry.type,
          previewUrl: grant.previewUrl,
          downloadUrl: grant.downloadUrl,
          ...(thumbUrl ? { thumbUrl } : {}),
          filename,
          mime,
          expiresAt: grant.expiresAt,
        });
        itemMethods.push('cobalt-stream');
      }
      if (items.length === 0) {
        if (sawBlockedTunnel) {
          return jsonError(
            'MEDIA_PROXY_DISABLED',
            'This media requires server media proxying, which is disabled on this deployment.',
            422,
            requestId,
          );
        }
        return jsonError('PROVIDER_FAILURE', 'The media engine returned an empty multi-media response.', 502, requestId);
      }
      const formats: MediaFormat[] = items.map((item, idx) => ({
        id: `item-${item.index}`,
        label: `Item ${item.index + 1} (${item.mediaType.toUpperCase()})`,
        mediaType: item.mediaType === 'video' ? 'video' : 'image',
        mime: item.mime,
        extension: item.filename.split('.').at(-1) ?? 'bin',
        bytes: null,
        downloadUrl: item.downloadUrl,
        previewUrl: item.previewUrl,
        previewEligible: true,
        downloadEligible: true,
        method: itemMethods[idx],
        expiresAt: item.expiresAt,
      }));
      if (typeof data.audio === 'string' && data.audio) {
        const audioDest = validateRemoteHttps(data.audio);
        const audioIsTunnel = audioDest.origin === cfg.cobaltOrigin && audioDest.pathname.startsWith('/tunnel');
        if (!audioIsTunnel && cfg.flags.directDownloadEnabled && !cfg.flags.mediaProxyEnabled) {
          const directAudioUrl = audioDest.toString();
          formats.push({
            id: 'background-audio',
            label: 'Background audio (MP3)',
            mediaType: 'audio',
            mime: 'audio/mpeg',
            extension: 'mp3',
            bytes: null,
            downloadUrl: directAudioUrl,
            previewUrl: directAudioUrl,
            previewEligible: true,
            downloadEligible: true,
            method: 'direct-authorized',
            expiresAt: directExpiresAt,
          });
        } else if (cfg.flags.mediaProxyEnabled) {
          usedProxy = true;
          const audioName = safeFilename(typeof data.audioFilename === 'string' ? data.audioFilename : `${detected.platform}-audio.mp3`, 'mp3');
          const audioGrant = registerStatelessGrant(cfg, {
            targetUrl: audioDest.toString(),
            filename: audioName,
            mime: 'audio/mpeg',
            isCobaltTunnel: audioIsTunnel,
          });
          formats.push({
            id: 'background-audio',
            label: 'Background audio (MP3)',
            mediaType: 'audio',
            mime: 'audio/mpeg',
            extension: 'mp3',
            bytes: null,
            downloadUrl: audioGrant.downloadUrl,
            previewUrl: audioGrant.previewUrl,
            previewEligible: true,
            downloadEligible: true,
            method: 'cobalt-stream',
            expiresAt: audioGrant.expiresAt,
          });
        }
      }
      const first = items[0];
      const resolveMs = Math.round((performance.now() - started) * 100) / 100;
      const label = `${detected.platform.charAt(0).toUpperCase() + detected.platform.slice(1)} media (${items.length} items)`;
      const result: MediaResult = {
        platform: detected.platform,
        title: label,
        permission: usedProxy ? 'Authorized stream via Cobalt engine' : 'Authorized direct source',
        fixture: false,
        engine: 'cobalt',
        deliveryMode: usedProxy ? 'server-processing' : 'direct-source',
        mediaType: 'carousel',
        previewType: first.mediaType === 'video' ? 'video' : 'image',
        items,
        formats,
        previewUrl: first.thumbUrl ?? first.previewUrl,
        cacheHit: false,
        measurements: { resolveMs, sourceBytes: 0 },
      };
      return new Response(JSON.stringify({ ...result, requestId }), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...baseApiHeaders(requestId) },
      });
    }
    return jsonError('UNSUPPORTED_URL', 'This media response type is not supported yet.', 422, requestId);
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError');
    return jsonError(
      isTimeout ? 'PROVIDER_TIMEOUT' : 'PROVIDER_FAILURE',
      isTimeout ? 'The media service timed out. Please try again.' : 'The media service is temporarily unavailable.',
      isTimeout ? 504 : 502,
      requestId,
    );
  }
}

export async function handleStreamRequest(request: Request): Promise<Response> {
  const requestId = makeRequestId();
  const cfg = getConfig();
  if (!cfg.flags.mediaProxyEnabled) {
    return jsonError('MEDIA_PROXY_DISABLED', 'Server media proxying is disabled on this deployment.', 403, requestId);
  }
  const reqUrl = new URL(request.url);
  const token = reqUrl.searchParams.get('t') ?? '';
  const expiresRaw = reqUrl.searchParams.get('expires') ?? '';
  const sigRaw = reqUrl.searchParams.get('sig') ?? '';
  const mode = reqUrl.searchParams.get('mode') === 'preview' ? 'preview' : 'download';

  const expiryMs = Number(expiresRaw);
  if (!token || !Number.isInteger(expiryMs) || expiryMs <= Date.now()) {
    return jsonError('EXPIRED_MEDIA', 'This download link has expired. Please try again.', 403, requestId);
  }
  const expectedHex = createHmac('sha256', cfg.deliveryKey).update(`${token}\n${expiryMs}`).digest('hex');
  const providedBuf = Buffer.from(sigRaw, 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return jsonError('PERMISSION_REQUIRED', 'Invalid download signature.', 403, requestId);
  }

  let grant: GrantPayload;
  try {
    const raw = Buffer.from(token, 'base64url');
    if (raw.length < 29) throw new Error('short token');
    const decipher = createDecipheriv('aes-256-gcm', cfg.deliveryKey, raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const decoded = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8')) as Partial<GrantPayload>;
    if (
      typeof decoded.targetUrl !== 'string' ||
      typeof decoded.filename !== 'string' ||
      typeof decoded.mime !== 'string' ||
      typeof decoded.isCobaltTunnel !== 'boolean' ||
      decoded.expiresAtMs !== expiryMs
    ) {
      throw new Error('malformed payload');
    }
    grant = decoded as GrantPayload;
  } catch {
    return jsonError('PERMISSION_REQUIRED', 'Invalid or tampered download token.', 403, requestId);
  }

  let target: URL;
  try {
    target = validateRemoteHttps(grant.targetUrl);
  } catch {
    return jsonError('UNSAFE_DESTINATION', 'Rejected unsafe media destination.', 502, requestId);
  }
  if (grant.isCobaltTunnel && (!cfg.cobaltOrigin || target.origin !== cfg.cobaltOrigin || !target.pathname.startsWith('/tunnel'))) {
    return jsonError('UNSAFE_DESTINATION', 'Rejected unexpected tunnel origin.', 502, requestId);
  }
  try {
    const records = await lookup(target.hostname, { all: true, verbatim: true });
    if (!records.length || records.some(r => !isPublicIp(r.address))) {
      return jsonError('UNSAFE_DESTINATION', 'Private or reserved addresses are blocked.', 502, requestId);
    }
  } catch {
    return jsonError('UNAVAILABLE_MEDIA', 'Media source host could not be resolved.', 502, requestId);
  }

  const headers: Record<string, string> = {
    'User-Agent': 'VIDLOAD-WEB/8.0',
    'Accept-Encoding': 'identity',
    ...(grant.isCobaltTunnel && cfg.apiKey ? { Authorization: `Api-Key ${cfg.apiKey}` } : {}),
  };
  const range = request.headers.get('range');
  if (range && /^bytes=\d*-\d*$/.test(range.trim()) && range.length <= 64) {
    headers.Range = range.trim();
  }

  try {
    const upstream = await fetch(target.toString(), {
      method: 'GET',
      redirect: 'error',
      headers,
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });
    if (upstream.status !== 200 && upstream.status !== 206) {
      return jsonError('PROVIDER_FAILURE', 'The media source could not be downloaded right now.', 502, requestId);
    }
    const contentLength = Number(upstream.headers.get('content-length'));
    if (Number.isFinite(contentLength) && contentLength > cfg.maxStreamBytes) {
      return jsonError('RESOURCE_TOO_LARGE', 'This media exceeds the maximum allowed size.', 413, requestId);
    }
    const rawType = (upstream.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
    if (rawType === 'text/html' || rawType === 'application/xhtml+xml') {
      return jsonError('INVALID_MEDIA', 'The source returned HTML instead of valid media.', 422, requestId);
    }
    const finalMime = rawType && rawType !== 'application/octet-stream' ? rawType : grant.mime;
    const respHeaders = new Headers({
      'Content-Type': finalMime,
      'Content-Disposition': `${mode === 'preview' ? 'inline' : 'attachment'}; filename="${safeFilename(grant.filename)}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Request-Id': requestId,
    });
    if (Number.isFinite(contentLength) && contentLength >= 0) respHeaders.set('Content-Length', String(contentLength));
    const contentRange = upstream.headers.get('content-range');
    if (contentRange) respHeaders.set('Content-Range', contentRange);
    respHeaders.set('Accept-Ranges', upstream.headers.get('accept-ranges') ?? 'none');
    return new Response(upstream.body, { status: upstream.status, headers: respHeaders });
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError');
    return jsonError(
      isTimeout ? 'PROVIDER_TIMEOUT' : 'PROVIDER_FAILURE',
      isTimeout ? 'Media download timed out.' : 'Could not connect to the media source.',
      isTimeout ? 504 : 502,
      requestId,
    );
  }
}
