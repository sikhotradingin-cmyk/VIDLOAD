import { createHash } from 'node:crypto';
import { parseSource, sanitizeFilename } from '@vidload/media-core';
import {
  type LocalProcessingDescriptor,
  type LocalProcessingStream,
  MediaError,
  type MediaFormat,
  type MediaPickerItem,
  type MediaProvider,
  type MediaResult,
  type NormalizedSource,
  type PermissionEvaluation,
  type Platform,
  type ProviderHealth,
  type ProviderMetadata,
  type ResolveOptions,
} from '@vidload/shared';
import type { CobaltClient, CobaltResponse } from './cobalt-client.js';

export type GrantRegistration = {
  targetUrl: string;
  filename: string;
  mime: string;
  isCobaltTunnel: boolean;
};

export type RegisteredGrant = {
  id: string;
  expiresAt: string;
  previewUrl: string;
  downloadUrl: string;
};

export type GrantRegistrar = (input: GrantRegistration) => RegisteredGrant;

export type CobaltCacheMetrics = {
  cacheHits: number;
  cacheMisses: number;
};

function guessMimeFromFilename(filename: string, fallback = 'video/mp4'): { mime: string; extension: string; mediaType: 'video' | 'image' | 'audio' } {
  const ext = filename.split('.').at(-1)?.toLowerCase() ?? '';
  if (ext === 'mp4' || ext === 'm4v') return { mime: 'video/mp4', extension: 'mp4', mediaType: 'video' };
  if (ext === 'webm') return { mime: 'video/webm', extension: 'webm', mediaType: 'video' };
  if (ext === 'mkv') return { mime: 'video/x-matroska', extension: 'mkv', mediaType: 'video' };
  if (ext === 'mov') return { mime: 'video/quicktime', extension: 'mov', mediaType: 'video' };
  if (ext === 'mp3') return { mime: 'audio/mpeg', extension: 'mp3', mediaType: 'audio' };
  if (ext === 'm4a') return { mime: 'audio/mp4', extension: 'm4a', mediaType: 'audio' };
  if (ext === 'ogg' || ext === 'opus') return { mime: 'audio/ogg', extension: ext, mediaType: 'audio' };
  if (ext === 'wav') return { mime: 'audio/wav', extension: 'wav', mediaType: 'audio' };
  if (ext === 'jpg' || ext === 'jpeg') return { mime: 'image/jpeg', extension: 'jpg', mediaType: 'image' };
  if (ext === 'png') return { mime: 'image/png', extension: 'png', mediaType: 'image' };
  if (ext === 'webp') return { mime: 'image/webp', extension: 'webp', mediaType: 'image' };
  if (ext === 'gif') return { mime: 'image/gif', extension: 'gif', mediaType: 'image' };
  if (fallback.startsWith('image/')) return { mime: fallback, extension: 'jpg', mediaType: 'image' };
  if (fallback.startsWith('audio/')) return { mime: fallback, extension: 'mp3', mediaType: 'audio' };
  return { mime: 'video/mp4', extension: 'mp4', mediaType: 'video' };
}

function platformLabel(platform: Platform): string {
  switch (platform) {
    case 'instagram':
      return 'Instagram';
    case 'facebook':
      return 'Facebook';
    case 'snapchat':
      return 'Snapchat';
    case 'youtube':
      return 'YouTube';
    default:
      return 'Original media';
  }
}

export function createCobaltBackedProvider(
  platform: Platform,
  cobalt: CobaltClient,
  registerGrant: GrantRegistrar,
  options: {
    cacheMs?: number;
    maxCacheEntries?: number;
    metrics?: CobaltCacheMetrics;
    allowDirectRedirect?: boolean;
    allowLocalProcessing?: boolean;
  } = {},
): MediaProvider {
  const cacheMs = options.cacheMs ?? 45_000;
  const maxCacheEntries = options.maxCacheEntries ?? 128;
  const cache = new Map<string, { expires: number; pending: Promise<Exclude<CobaltResponse, { status: 'error' }>> }>();

  const detect = (input: unknown): boolean => {
    try {
      return parseSource(input).platform === platform;
    } catch {
      return false;
    }
  };

  const normalize = (input: unknown): NormalizedSource => {
    const source = parseSource(input);
    if (source.platform !== platform) {
      throw new MediaError('UNSUPPORTED_URL', `Use a valid ${platformLabel(platform)} media URL.`);
    }
    return source;
  };

  const evaluatePermission = (_source: NormalizedSource, permissionConfirmed: unknown): PermissionEvaluation => {
    if (permissionConfirmed !== true) {
      return {
        allowed: false,
        code: 'PERMISSION_REQUIRED',
        status: 403,
        reason: 'Confirm you have permission to save this media before checking the link.',
      };
    }
    return {
      allowed: true,
      reason: `User permission confirmed; routed to local Cobalt engine for ${platformLabel(platform)}.`,
    };
  };

  const resolveCobaltResponse = async (source: NormalizedSource, resolveOptions?: ResolveOptions) => {
    const quality = resolveOptions?.videoQuality ?? '1080';
    const mode = resolveOptions?.downloadMode ?? 'auto';
    const cacheKey = createHash('sha256')
      .update(`cobalt-v1:${platform}:${source.url}:${quality}:${mode}`)
      .digest('hex');

    const now = Date.now();
    for (const [k, v] of cache) {
      if (v.expires <= now) cache.delete(k);
    }

    let entry = cache.get(cacheKey);
    const cacheHit = !!entry;
    if (cacheHit) {
      if (options.metrics) options.metrics.cacheHits++;
    } else {
      if (options.metrics) options.metrics.cacheMisses++;
      const pending = cobalt.resolveMedia(source.url, { videoQuality: quality, downloadMode: mode });
      if (cache.size >= maxCacheEntries) {
        const oldest = cache.keys().next().value;
        if (oldest) cache.delete(oldest);
      }
      entry = { expires: now + cacheMs, pending };
      cache.set(cacheKey, entry);
    }

    try {
      if (!entry) throw new MediaError('PROVIDER_FAILURE', 'Cache initialization error.', 500);
      const response = await entry.pending;
      return { response, cacheHit };
    } catch (error) {
      cache.delete(cacheKey);
      throw error;
    }
  };

  const health = (): ProviderHealth => {
    const diag = cobalt.diagnostics();
    const isHealthy = diag.configured && diag.circuitState === 'closed';
    return {
      platform,
      status: isHealthy ? 'available' : 'blocked',
      verified: false, // Truthful until real authorized live media passes verification gate.
      localOnly: true,
      reason: isHealthy
        ? `Connected to local Cobalt engine (circuit closed). Live authorized ${platformLabel(platform)} verification pending.`
        : 'Local Cobalt circuit breaker is open after repeated upstream failures.',
      checkedAt: new Date().toISOString(),
    };
  };

  const resolve = async (
    source: NormalizedSource,
    permissionConfirmed: unknown,
    resolveOptions?: ResolveOptions,
  ): Promise<MediaResult> => {
    const started = performance.now();
    const permission = evaluatePermission(source, permissionConfirmed);
    if (!permission.allowed) {
      throw new MediaError(permission.code ?? 'PERMISSION_REQUIRED', permission.reason, permission.status ?? 403);
    }

    const { response, cacheHit } = await resolveCobaltResponse(source, resolveOptions);
    const resolveMs = Math.round((performance.now() - started) * 100) / 100;
    const baseTitle = `${platformLabel(platform)} ${source.mediaTypeHint ? source.mediaTypeHint.replace(/-/g, ' ') : 'media'}`;

    if (response.status === 'tunnel' || response.status === 'redirect') {
      const dest = cobalt.validateDestinationUrl(response.url, response.status === 'tunnel');
      const info = guessMimeFromFilename(response.filename, resolveOptions?.downloadMode === 'audio' ? 'audio/mpeg' : 'video/mp4');
      const previewEligible = ['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav'].includes(info.mime);

      if (options.allowDirectRedirect && response.status === 'redirect' && !dest.isCobaltTunnel) {
        const directUrl = dest.url.toString();
        const expiresAt = new Date(Date.now() + 90_000).toISOString();
        const format: MediaFormat = {
          id: 'primary',
          label: info.mediaType === 'audio' ? `Audio (${info.extension.toUpperCase()})` : `${info.extension.toUpperCase()} (${resolveOptions?.videoQuality ?? 'auto'})`,
          mediaType: info.mediaType,
          mime: info.mime,
          extension: info.extension,
          bytes: null,
          downloadUrl: directUrl,
          previewUrl: directUrl,
          previewEligible,
          downloadEligible: true,
          method: 'direct-authorized',
          expiresAt,
        };
        return {
          platform,
          title: baseTitle,
          permission: 'User-confirmed authorized direct redirect via Cobalt engine',
          fixture: false,
          engine: 'cobalt',
          mediaType: info.mediaType,
          mediaId: source.resource,
          previewType: previewEligible ? info.mediaType : 'unsupported',
          formats: [format],
          previewUrl: directUrl,
          cacheHit,
          measurements: { resolveMs, sourceBytes: 0 },
        };
      }

      const safeName = sanitizeFilename(response.filename, info.extension);
      const grant = registerGrant({
        targetUrl: dest.url.toString(),
        filename: safeName,
        mime: info.mime,
        isCobaltTunnel: dest.isCobaltTunnel,
      });
      const format: MediaFormat = {
        id: 'primary',
        label: info.mediaType === 'audio' ? `Audio (${info.extension.toUpperCase()})` : `${info.extension.toUpperCase()} (${resolveOptions?.videoQuality ?? 'auto'})`,
        mediaType: info.mediaType,
        mime: info.mime,
        extension: info.extension,
        bytes: null,
        downloadUrl: grant.downloadUrl,
        previewUrl: grant.previewUrl,
        previewEligible,
        downloadEligible: true,
        method: 'cobalt-stream',
        expiresAt: grant.expiresAt,
      };
      return {
        platform,
        title: baseTitle,
        permission: 'User-confirmed authorized request via local Cobalt engine',
        fixture: false,
        engine: 'cobalt',
        mediaType: info.mediaType,
        mediaId: source.resource,
        previewType: previewEligible ? info.mediaType : 'unsupported',
        formats: [format],
        previewUrl: grant.previewUrl,
        cacheHit,
        measurements: { resolveMs, sourceBytes: 0 },
      };
    }

    if (response.status === 'picker') {
      const pickerItems: MediaPickerItem[] = response.picker.map((item, idx) => {
        const dest = cobalt.validateDestinationUrl(item.url, true);
        const fallbackExt = item.type === 'video' ? 'mp4' : item.type === 'gif' ? 'gif' : 'jpg';
        const fallbackMime = item.type === 'video' ? 'video/mp4' : item.type === 'gif' ? 'image/gif' : 'image/jpeg';
        const safeName = sanitizeFilename(`${platform}-item-${idx + 1}.${fallbackExt}`, fallbackExt);
        const grant = registerGrant({
          targetUrl: dest.url.toString(),
          filename: safeName,
          mime: fallbackMime,
          isCobaltTunnel: dest.isCobaltTunnel,
        });
        let thumbUrl: string | undefined;
        if (item.thumb) {
          const thumbDest = cobalt.validateDestinationUrl(item.thumb, true);
          const thumbGrant = registerGrant({
            targetUrl: thumbDest.url.toString(),
            filename: sanitizeFilename(`${platform}-thumb-${idx + 1}.jpg`, 'jpg'),
            mime: 'image/jpeg',
            isCobaltTunnel: thumbDest.isCobaltTunnel,
          });
          thumbUrl = thumbGrant.previewUrl;
        }
        return {
          index: idx,
          mediaType: item.type === 'photo' ? 'image' : item.type,
          previewUrl: grant.previewUrl,
          downloadUrl: grant.downloadUrl,
          ...(thumbUrl ? { thumbUrl } : {}),
          filename: safeName,
          mime: fallbackMime,
          expiresAt: grant.expiresAt,
        };
      });

      const first = pickerItems[0];
      const formats: MediaFormat[] = pickerItems.map(item => ({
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
        method: 'cobalt-stream',
        expiresAt: item.expiresAt,
      }));

      if (response.audio) {
        const audioDest = cobalt.validateDestinationUrl(response.audio, true);
        const audioName = sanitizeFilename(response.audioFilename ?? `${platform}-audio.mp3`, 'mp3');
        const audioGrant = registerGrant({
          targetUrl: audioDest.url.toString(),
          filename: audioName,
          mime: 'audio/mpeg',
          isCobaltTunnel: audioDest.isCobaltTunnel,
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

      return {
        platform,
        title: `${baseTitle} (${pickerItems.length} items)`,
        permission: 'User-confirmed authorized request via local Cobalt engine',
        fixture: false,
        engine: 'cobalt',
        mediaType: 'carousel',
        mediaId: source.resource,
        previewType: first.mediaType === 'video' ? 'video' : 'image',
        items: pickerItems,
        formats,
        previewUrl: first.thumbUrl ?? first.previewUrl,
        cacheHit,
        measurements: { resolveMs, sourceBytes: 0 },
      };
    }

    if (response.status === 'local-processing' && options.allowLocalProcessing) {
      if (!Array.isArray(response.tunnel) || response.tunnel.length === 0 || response.tunnel.length > 10) {
        throw new MediaError('PROVIDER_FAILURE', 'Received an invalid local-processing stream list.', 502);
      }
      const streams: LocalProcessingStream[] = response.tunnel.map((rawStreamUrl, idx) => {
        const dest = cobalt.validateDestinationUrl(rawStreamUrl, true);
        if (dest.isCobaltTunnel) {
          const partName = sanitizeFilename(`${platform}-part-${idx + 1}.bin`, 'bin');
          const grant = registerGrant({
            targetUrl: dest.url.toString(),
            filename: partName,
            mime: 'application/octet-stream',
            isCobaltTunnel: true,
          });
          return { url: grant.downloadUrl, isTunnel: true };
        }
        return { url: dest.url.toString(), isTunnel: false };
      });
      const info = guessMimeFromFilename(response.output.filename, response.output.type);
      const outputFilename = sanitizeFilename(response.output.filename, info.extension);
      const localProcessing: LocalProcessingDescriptor = {
        type: response.type,
        outputFilename,
        outputMime: response.output.type || info.mime,
        streams,
        requiresTunnel: streams.some(stream => stream.isTunnel),
        ...(typeof response.isHLS === 'boolean' ? { isHLS: response.isHLS } : {}),
      };
      return {
        platform,
        title: baseTitle,
        permission: 'User-confirmed client-side processing descriptor via Cobalt engine',
        fixture: false,
        engine: 'cobalt',
        deliveryMode: 'client-processing',
        localProcessing,
        mediaType: info.mediaType,
        mediaId: source.resource,
        previewType: 'unsupported',
        formats: [],
        previewUrl: '',
        cacheHit,
        measurements: { resolveMs, sourceBytes: 0 },
      };
    }

    // local-processing requires client-side FFmpeg remuxing which is intentionally disabled unless explicitly opted in.
    throw new MediaError(
      'UNSUPPORTED_URL',
      'This media requires separate stream remuxing (local-processing), which is not yet enabled in the local MVP.',
      422,
    );
  };

  return {
    platform,
    detect,
    normalize,
    evaluatePermission,
    async getMetadata(): Promise<ProviderMetadata> {
      throw new MediaError('UNSUPPORTED_URL', 'Use resolve() for Cobalt-backed providers.', 400);
    },
    listFormats(): MediaFormat[] {
      return [];
    },
    getPreview(): string {
      throw new MediaError('UNSUPPORTED_URL', 'Use resolve() for Cobalt-backed providers.', 400);
    },
    getDelivery(): MediaFormat {
      throw new MediaError('UNSUPPORTED_URL', 'Use resolve() for Cobalt-backed providers.', 400);
    },
    health,
    resolve,
  };
}
