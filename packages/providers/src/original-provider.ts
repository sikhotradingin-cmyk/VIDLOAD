import { createHash } from 'node:crypto';
import { detectFormat, parseSource, safeRead } from '@vidload/media-core';
import {
  MediaError,
  type MediaFormat,
  type MediaProvider,
  type MediaResult,
  type NormalizedSource,
  type PermissionEvaluation,
  type ProviderHealth,
  type ProviderMetadata,
} from '@vidload/shared';
import type { startFixtureSource } from './fixture-source.js';

export type FixtureSource = Awaited<ReturnType<typeof startFixtureSource>>;
export type ResolverOptions = { timeoutMs: number; maxBytes: number; cacheMs: number };

type CachedMetadata = { mime: string; extension: string; bytes: number; filename: string };

const CATALOG = new Set([
  'original.mp4',
  'original.wav',
  'original.png',
  'expired.mp4',
  'restricted.mp4',
  'unavailable.mp4',
  'redirect.mp4',
  'redirect-loop.mp4',
  'malicious-redirect.mp4',
  'timeout.mp4',
  'oversized.mp4',
  'chunked-oversized.mp4',
  'bad-mime.mp4',
]);

export function createOriginalMediaProvider(
  fixture: FixtureSource,
  options: ResolverOptions = { timeoutMs: 600, maxBytes: 2_000_000, cacheMs: 15000 },
): MediaProvider {
  const cache = new Map<string, { expires: number; pending: Promise<CachedMetadata> }>();

  const normalize = (input: unknown): NormalizedSource => {
    const source = parseSource(input);
    if (source.platform !== 'owned-test') {
      throw new MediaError('UNSUPPORTED_URL', 'Choose an available original test media URL.');
    }
    return source;
  };

  const detect = (input: unknown): boolean => {
    try {
      return parseSource(input).platform === 'owned-test';
    } catch {
      return false;
    }
  };

  const evaluatePermission = (
    source: NormalizedSource,
    permissionConfirmed: unknown,
  ): PermissionEvaluation => {
    if (permissionConfirmed !== true) {
      return {
        allowed: false,
        code: 'PERMISSION_REQUIRED',
        status: 403,
        reason: 'Confirm you have permission to use this original test media.',
      };
    }
    const filename = source.resource.split('/').at(-1) ?? '';
    if (!CATALOG.has(filename)) {
      return {
        allowed: false,
        code: 'PERMISSION_REQUIRED',
        status: 403,
        reason: 'This resource is not in the authorized source catalog.',
      };
    }
    return { allowed: true, reason: 'Original project media: local test grant v1' };
  };

  const fetchMetadata = async (source: NormalizedSource): Promise<ProviderMetadata> => {
    const key = createHash('sha256').update(`original-media-grant-v1:${source.url}`).digest('hex');
    for (const [k, v] of cache) {
      if (v.expires <= Date.now()) cache.delete(k);
    }
    let item = cache.get(key);
    const cacheHit = !!item;
    if (!item) {
      const pending = (async () => {
        const response = await safeRead(`${fixture.origin}${source.resource}`, {
          allowedHosts: [],
          fixtureOrigin: fixture.origin,
          maxBytes: options.maxBytes,
          timeoutMs: options.timeoutMs,
        });
        const format = detectFormat(response.bytes, response.mime);
        return { ...format, bytes: response.bytes.length, filename: `original.${format.extension}` };
      })();
      if (cache.size >= 128) cache.delete(cache.keys().next().value!);
      item = { expires: Date.now() + options.cacheMs, pending };
      cache.set(key, item);
    }
    let cached: CachedMetadata;
    try {
      cached = await item.pending;
    } catch (error) {
      cache.delete(key);
      throw error;
    }
    return {
      platform: 'owned-test',
      title: 'VIDLOAD original test media',
      permission: 'Original project media: local test grant v1',
      resource: source.resource,
      mime: cached.mime,
      extension: cached.extension,
      bytes: cached.bytes,
      filename: cached.filename,
      cacheHit,
      sourceBytes: cacheHit ? 0 : cached.bytes,
    };
  };

  const getDelivery = (metadata: ProviderMetadata): MediaFormat => {
    const delivery = fixture.signedUrl(metadata.filename);
    return {
      mime: metadata.mime,
      extension: metadata.extension,
      bytes: metadata.bytes,
      downloadUrl: delivery.url,
      method: 'direct-signed',
      expiresAt: delivery.expiresAt,
    };
  };

  const listFormats = (metadata: ProviderMetadata): MediaFormat[] => [getDelivery(metadata)];

  const getPreview = (_metadata: ProviderMetadata): string => fixture.signedUrl('original.png').url;

  const health = (): ProviderHealth => ({
    platform: 'owned-test',
    status: 'available',
    verified: false,
    localOnly: true,
    reason: 'Local original-media POC only; not for production.',
    checkedAt: new Date().toISOString(),
  });

  const resolve = async (
    source: NormalizedSource,
    permissionConfirmed: unknown,
  ): Promise<MediaResult> => {
    const start = performance.now();
    const evaluation = evaluatePermission(source, permissionConfirmed);
    if (!evaluation.allowed) {
      throw new MediaError(
        evaluation.code ?? 'PERMISSION_REQUIRED',
        evaluation.reason,
        evaluation.status ?? 403,
      );
    }
    const metadata = await fetchMetadata(source);
    const formats = listFormats(metadata);
    const mediaType = metadata.mime.startsWith('video/')
      ? 'video'
      : metadata.mime.startsWith('audio/')
        ? 'audio'
        : 'image';
    return {
      platform: metadata.platform,
      title: metadata.title,
      permission: metadata.permission,
      fixture: true,
      engine: 'original-fixture',
      mediaType,
      mediaId: metadata.filename,
      previewType: mediaType,
      formats: formats.map(f => ({
        ...f,
        label: `Original ${f.extension.toUpperCase()}`,
        mediaType,
        previewUrl: f.downloadUrl,
        previewEligible: true,
        downloadEligible: true,
      })),
      previewUrl: getPreview(metadata),
      cacheHit: metadata.cacheHit,
      measurements: {
        resolveMs: Math.round((performance.now() - start) * 100) / 100,
        sourceBytes: metadata.sourceBytes,
      },
    };
  };

  return {
    platform: 'owned-test',
    detect,
    normalize,
    evaluatePermission,
    getMetadata: fetchMetadata,
    listFormats,
    getPreview,
    getDelivery,
    health,
    resolve,
  };
}
