import type { DeliveryMode, FeatureFlags, MediaResult, ResolveOptions } from '@vidload/shared';
import { classifyFetchException, safeParseApiResponse, type ClientErrorMessages } from './api-client';
import { getClientFeatureFlags } from './feature-flags';
import { recordV11Metric } from './v11-metrics';

export type { DeliveryMode };

export type OrchestratorFeatureFlags = Pick<
  FeatureFlags,
  'directDownloadEnabled' | 'clientProcessingEnabled'
>;

export type DetectedPlatform =
  | 'instagram'
  | 'facebook'
  | 'snapchat'
  | 'youtube'
  | 'owned-test'
  | 'direct'
  | 'unknown';

export interface DirectMediaValidationSuccess {
  valid: true;
  url: string;
  normalizedUrl: string;
  mediaType: 'video' | 'image' | 'audio';
  mime: string;
  extension: string;
  filename: string;
}

export interface DirectMediaValidationFailure {
  valid: false;
  code: 'INVALID_URL' | 'UNSAFE_DESTINATION' | 'UNSUPPORTED_URL';
  reason: string;
}

export type DirectMediaValidationResult = DirectMediaValidationSuccess | DirectMediaValidationFailure;

export type OrchestratedMediaResult = MediaResult & {
  deliveryMode: DeliveryMode;
};

export type OrchestrateOutcome =
  | {
      ok: true;
      mode: DeliveryMode;
      platform: DetectedPlatform;
      result: OrchestratedMediaResult;
      requestId?: string;
    }
  | {
      ok: false;
      mode: DeliveryMode;
      platform: DetectedPlatform;
      code: string;
      message: string;
      aborted?: boolean;
    };

export interface OrchestrateParams {
  rawUrl: string;
  videoQuality: NonNullable<ResolveOptions['videoQuality']>;
  downloadMode: NonNullable<ResolveOptions['downloadMode']>;
  messages: ClientErrorMessages;
  signal: AbortSignal;
  flags?: Partial<OrchestratorFeatureFlags>;
}

const EXACT_TRACKING_PARAMS = new Set([
  'igsh',
  'igshid',
  'fbclid',
  'si',
  'ref',
  'mibextid',
]);

const DANGEROUS_EXTENSIONS = new Set([
  'exe',
  'msi',
  'apk',
  'dmg',
  'sh',
  'bat',
  'cmd',
  'scr',
  'js',
  'mjs',
  'html',
  'htm',
  'svg',
  'php',
  'ps1',
  'vbs',
  'jar',
]);

const SAFE_DIRECT_MEDIA_MAP: Record<string, { mediaType: 'video' | 'image' | 'audio'; mime: string }> = {
  mp4: { mediaType: 'video', mime: 'video/mp4' },
  m4v: { mediaType: 'video', mime: 'video/mp4' },
  webm: { mediaType: 'video', mime: 'video/webm' },
  mov: { mediaType: 'video', mime: 'video/quicktime' },
  m4a: { mediaType: 'audio', mime: 'audio/mp4' },
  mp3: { mediaType: 'audio', mime: 'audio/mpeg' },
  wav: { mediaType: 'audio', mime: 'audio/wav' },
  ogg: { mediaType: 'audio', mime: 'audio/ogg' },
  opus: { mediaType: 'audio', mime: 'audio/ogg' },
  jpg: { mediaType: 'image', mime: 'image/jpeg' },
  jpeg: { mediaType: 'image', mime: 'image/jpeg' },
  png: { mediaType: 'image', mime: 'image/png' },
  webp: { mediaType: 'image', mime: 'image/webp' },
  gif: { mediaType: 'image', mime: 'image/gif' },
};

const INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com', 'm.instagram.com']);
const FACEBOOK_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'web.facebook.com',
  'fb.watch',
]);
const SNAPCHAT_HOSTS = new Set(['snapchat.com', 'www.snapchat.com', 'story.snapchat.com', 't.snapchat.com']);
const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']);

function isSocialOrFixtureHost(host: string): boolean {
  return (
    host === 'media.vidload.test' ||
    INSTAGRAM_HOSTS.has(host) ||
    FACEBOOK_HOSTS.has(host) ||
    SNAPCHAT_HOSTS.has(host) ||
    YOUTUBE_HOSTS.has(host)
  );
}

function isPrivateOrReservedIpv4(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return false;
    const n = Number(part);
    if (n < 0 || n > 255) return false;
    nums.push(n);
  }
  const [a, b] = nums;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function isObfuscatedNumericHost(host: string): boolean {
  return /^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host);
}

function isPrivateOrReservedIpv6(rawHost: string): boolean {
  if (!rawHost.includes(':')) return false;
  const host = rawHost.replace(/^\[|\]$/g, '').toLowerCase();
  if (host === '::' || host === '::1') return true;
  if (host.startsWith('fc') || host.startsWith('fd')) return true;
  if (/^fe[89ab]/i.test(host)) return true;
  if (host.startsWith('::ffff:')) {
    const tail = host.slice('::ffff:'.length);
    if (tail.includes('.') && isPrivateOrReservedIpv4(tail)) return true;
    const hexParts = tail.split(':');
    if (hexParts.length === 2 && /^[0-9a-f]{1,4}$/.test(hexParts[0]) && /^[0-9a-f]{1,4}$/.test(hexParts[1])) {
      const high = Number.parseInt(hexParts[0], 16);
      const low = Number.parseInt(hexParts[1], 16);
      const mapped = `${(high >> 8) & 255}.${high & 255}.${(low >> 8) & 255}.${low & 255}`;
      if (isPrivateOrReservedIpv4(mapped)) return true;
    }
  }
  return false;
}

function isUnsafeHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (!host) return true;
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true;
  if (isObfuscatedNumericHost(host)) return true;
  if (isPrivateOrReservedIpv4(host)) return true;
  if (isPrivateOrReservedIpv6(host)) return true;
  return false;
}

function extractExtension(pathname: string): string {
  const lastSegment = pathname.split('/').pop() ?? '';
  const dot = lastSegment.lastIndexOf('.');
  if (dot <= 0 || dot === lastSegment.length - 1) return '';
  return lastSegment.slice(dot + 1).toLowerCase();
}

function sanitizeDirectFilename(pathname: string, extension: string): string {
  const rawLast = pathname.split('/').pop() ?? '';
  let decoded = rawLast;
  try {
    decoded = decodeURIComponent(rawLast);
  } catch {
    decoded = rawLast;
  }
  const withoutExt = decoded.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt
    .replace(/[/\\:*?"<>|]/g, '-')
    .replace(/\.{2,}/g, '-')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return `${cleaned || 'vidload-media'}.${extension}`;
}

/**
 * Removes common tracking parameters while preserving media-identifying query params such as v=.
 */
export function stripTrackingParams(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const toDelete: string[] = [];
    parsed.searchParams.forEach((_value, key) => {
      const lower = key.toLowerCase();
      if (lower.startsWith('utm_') || EXACT_TRACKING_PARAMS.has(lower)) {
        toDelete.push(key);
      }
    });
    for (const key of toDelete) {
      parsed.searchParams.delete(key);
    }
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

/**
 * Strictly validates a direct HTTPS media file URL for zero-proxy browser resolution.
 */
export function validateDirectMediaUrl(raw: string): DirectMediaValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, code: 'INVALID_URL', reason: 'Enter a valid HTTPS media link.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, code: 'INVALID_URL', reason: 'Enter a valid HTTPS link.' };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      code: 'UNSAFE_DESTINATION',
      reason: 'Only HTTPS links are supported for direct browser delivery.',
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      code: 'UNSAFE_DESTINATION',
      reason: 'Links containing embedded credentials are not allowed.',
    };
  }

  if (parsed.port !== '' && parsed.port !== '443') {
    return {
      valid: false,
      code: 'UNSAFE_DESTINATION',
      reason: 'Custom ports are not supported for direct media links.',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (isUnsafeHostname(host)) {
    return {
      valid: false,
      code: 'UNSAFE_DESTINATION',
      reason: 'Private, local, or reserved network destinations are blocked.',
    };
  }

  if (isSocialOrFixtureHost(host)) {
    return {
      valid: false,
      code: 'UNSUPPORTED_URL',
      reason: 'Social platform URLs require their dedicated integration flow.',
    };
  }

  const ext = extractExtension(parsed.pathname);
  if (ext && DANGEROUS_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      code: 'UNSAFE_DESTINATION',
      reason: `Executable or active file type (.${ext}) is blocked.`,
    };
  }

  const mediaMeta = ext ? SAFE_DIRECT_MEDIA_MAP[ext] : undefined;
  if (!mediaMeta) {
    return {
      valid: false,
      code: 'UNSUPPORTED_URL',
      reason: 'Direct links must point to a supported media file (MP4, WebM, MOV, M4A, MP3, WAV, OGG, JPG, PNG, WebP, or GIF).',
    };
  }

  const normalizedUrl = stripTrackingParams(parsed.toString());
  return {
    valid: true,
    url: parsed.toString(),
    normalizedUrl,
    mediaType: mediaMeta.mediaType,
    mime: mediaMeta.mime,
    extension: ext,
    filename: sanitizeDirectFilename(parsed.pathname, ext),
  };
}

export function getDownloadModeLabel(mode: DeliveryMode): string {
  switch (mode) {
    case 'direct-source':
      return 'Direct source · 0 B server proxy';
    case 'client-processing':
      return 'On-device processing';
    case 'server-processing':
      return 'Server resolver';
  }
}

export function getDefaultOrchestratorFlags(): OrchestratorFeatureFlags {
  const clientFlags = getClientFeatureFlags();
  return {
    directDownloadEnabled: clientFlags.directDownloadEnabled,
    clientProcessingEnabled: clientFlags.clientProcessingEnabled,
  };
}

export function detectPlatform(rawUrl: string): {
  platform: DetectedPlatform;
  detail: string;
  tone: 'neutral' | 'ready' | 'warn';
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { platform: 'unknown', detail: '', tone: 'neutral' };

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { platform: 'unknown', detail: 'Enter a valid HTTPS link', tone: 'warn' };
  }

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname;

  if (host === 'media.vidload.test') {
    return { platform: 'owned-test', detail: 'sample', tone: 'ready' };
  }
  if (INSTAGRAM_HOSTS.has(host)) {
    const type = /\/reels?\//.test(path)
      ? 'Reel'
      : /\/stories\/highlights\//.test(path)
        ? 'Highlight'
        : /\/stories\//.test(path)
          ? 'Story'
          : /\/tv\//.test(path)
            ? 'Video'
            : /\/share\//.test(path)
              ? 'Share link'
              : /\/p\//.test(path)
                ? 'Post'
                : 'Link';
    return { platform: 'instagram', detail: `Instagram · ${type}`, tone: 'ready' };
  }
  if (FACEBOOK_HOSTS.has(host)) {
    const type = host === 'fb.watch' || /\/share\//.test(path) ? 'Share link' : /\/reel\//.test(path) ? 'Reel' : 'Video';
    return { platform: 'facebook', detail: `Facebook · ${type}`, tone: 'ready' };
  }
  if (SNAPCHAT_HOSTS.has(host)) {
    const type = /\/spotlight\//.test(path) ? 'Spotlight' : host === 't.snapchat.com' ? 'Share link' : 'Story';
    return { platform: 'snapchat', detail: `Snapchat · ${type}`, tone: 'ready' };
  }
  if (YOUTUBE_HOSTS.has(host)) {
    return { platform: 'youtube', detail: 'YouTube', tone: 'warn' };
  }

  const directCheck = validateDirectMediaUrl(trimmed);
  if (directCheck.valid) {
    return {
      platform: 'direct',
      detail: `Direct ${directCheck.extension.toUpperCase()} · 0 B server proxy`,
      tone: 'ready',
    };
  }

  return { platform: 'unknown', detail: 'Unsupported link', tone: 'warn' };
}

/**
 * 3-mode orchestrator prioritizing zero-proxy direct browser delivery over server resolution.
 * Never sends unsupported or direct-source links to the backend API.
 */
export async function orchestrateUrl(params: OrchestrateParams): Promise<OrchestrateOutcome> {
  const trimmed = params.rawUrl.trim();
  const flags: OrchestratorFeatureFlags = {
    ...getDefaultOrchestratorFlags(),
    ...params.flags,
  };

  recordV11Metric({ type: 'attempt' });

  const detected = detectPlatform(trimmed);

  if (!trimmed) {
    recordV11Metric({ type: 'unsupported_link' });
    return {
      ok: false,
      mode: 'direct-source',
      platform: 'unknown',
      code: 'INVALID_URL',
      message: params.messages.invalidUrl,
    };
  }

  // YouTube always routes to official creator export guidance without hitting the resolver API.
  if (detected.platform === 'youtube') {
    recordV11Metric({ type: 'unsupported_link' });
    return {
      ok: false,
      mode: 'direct-source',
      platform: 'youtube',
      code: 'UNSUPPORTED_PLATFORM',
      message:
        'YouTube links cannot be fetched by third-party downloaders. Use YouTube Studio or Google Takeout to export your own uploads, then optionally process them in the on-device studio below.',
    };
  }

  // Mode 1: Direct Source (zero server API calls, zero server video bytes)
  if (detected.platform === 'direct' && flags.directDownloadEnabled) {
    const validated = validateDirectMediaUrl(trimmed);
    if (!validated.valid) {
      recordV11Metric({ type: 'unsupported_link' });
      return {
        ok: false,
        mode: 'direct-source',
        platform: 'unknown',
        code: validated.code,
        message: validated.reason,
      };
    }

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const directResult: OrchestratedMediaResult = {
      platform: 'owned-test',
      title: validated.filename,
      permission: 'Direct HTTPS link opened in your browser without server proxying.',
      fixture: false,
      engine: 'direct-browser',
      deliveryMode: 'direct-source',
      mediaType: validated.mediaType,
      previewType: validated.mediaType,
      previewUrl: validated.mediaType === 'image' ? validated.normalizedUrl : '',
      formats: [
        {
          id: `direct-${validated.extension}`,
          label: `${validated.extension.toUpperCase()} (Direct source)`,
          mediaType: validated.mediaType,
          mime: validated.mime,
          extension: validated.extension,
          bytes: null,
          downloadUrl: validated.normalizedUrl,
          previewUrl: validated.normalizedUrl,
          previewEligible: true,
          downloadEligible: true,
          method: 'direct-source',
          expiresAt,
        },
      ],
      cacheHit: false,
      measurements: { resolveMs: 0, sourceBytes: 0 },
    };

    recordV11Metric({ type: 'direct_source_resolution' });
    return {
      ok: true,
      mode: 'direct-source',
      platform: 'direct',
      result: directResult,
    };
  }

  // Mode 3: Server processing for authorized social platforms & local original-media fixture
  if (
    detected.platform === 'instagram' ||
    detected.platform === 'facebook' ||
    detected.platform === 'snapchat' ||
    detected.platform === 'owned-test'
  ) {
    const normalizedForApi = stripTrackingParams(trimmed);
    const payload =
      detected.platform === 'owned-test'
        ? { url: normalizedForApi, permissionConfirmed: true }
        : {
            url: normalizedForApi,
            permissionConfirmed: true,
            videoQuality: params.videoQuality,
            downloadMode: params.downloadMode,
          };

    try {
      const response = await fetch('/api/v1/resolve/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: params.signal,
      });

      const parsed = await safeParseApiResponse<MediaResult>(response, params.messages);
      if (!parsed.ok) {
        recordV11Metric({ type: 'failed_attempt' });
        return {
          ok: false,
          mode: 'server-processing',
          platform: detected.platform,
          code: parsed.code,
          message: parsed.message,
        };
      }

      const sourceBytes = parsed.data.measurements?.sourceBytes ?? 0;
      if (sourceBytes > 0) {
        recordV11Metric({ type: 'server_bytes_measured', bytes: sourceBytes });
      }

      const serverResult: OrchestratedMediaResult = {
        ...parsed.data,
        deliveryMode: 'server-processing',
      };

      return {
        ok: true,
        mode: 'server-processing',
        platform: detected.platform,
        result: serverResult,
        ...(parsed.requestId ? { requestId: parsed.requestId } : {}),
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError' && params.signal.aborted) {
        return {
          ok: false,
          mode: 'server-processing',
          platform: detected.platform,
          code: 'CANCELLED',
          message: 'Request cancelled.',
          aborted: true,
        };
      }
      const classified = classifyFetchException(error, params.messages);
      recordV11Metric({ type: 'failed_attempt' });
      return {
        ok: false,
        mode: 'server-processing',
        platform: detected.platform,
        code: classified.code,
        message: classified.message,
      };
    }
  }

  // Invalid or unsupported links fail locally without contacting the server API.
  const validation = validateDirectMediaUrl(trimmed);
  recordV11Metric({ type: 'unsupported_link' });
  return {
    ok: false,
    mode: 'direct-source',
    platform: 'unknown',
    code: validation.valid ? 'UNSUPPORTED_URL' : validation.code,
    message: validation.valid
      ? params.messages.invalidUrl
      : validation.reason,
  };
}

export const resolveMediaUrl = orchestrateUrl;
