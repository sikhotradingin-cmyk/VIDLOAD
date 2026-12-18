import { createHash } from 'node:crypto';
import { parseSource, safeRead, detectFormat } from '@vidload/media-core';
import { MediaError, type MediaResult } from '@vidload/shared';
import type { startFixtureSource } from './fixture-source.js';

type Fixture = Awaited<ReturnType<typeof startFixtureSource>>;
type Metadata = { mime: string; extension: string; bytes: number; filename: string };
export function createResolver(fixture: Fixture, options = { timeoutMs: 600, maxBytes: 2_000_000, cacheMs: 15000 }) {
  // Only local original files are granted. Failure endpoints simulate provider states, never social results.
  const catalog = new Set(['original.mp4', 'original.wav', 'original.png', 'expired.mp4', 'restricted.mp4', 'unavailable.mp4', 'redirect.mp4', 'redirect-loop.mp4', 'malicious-redirect.mp4', 'timeout.mp4', 'oversized.mp4', 'chunked-oversized.mp4', 'bad-mime.mp4']);
  const cache = new Map<string, { expires: number; pending: Promise<Metadata> }>();
  return async (input: unknown, permissionConfirmed: unknown): Promise<MediaResult> => {
    const start = performance.now();
    const source = parseSource(input);
    if (source.platform !== 'owned-test') throw new MediaError('INTEGRATION_BLOCKED', source.platform === 'youtube'
      ? 'YouTube downloading is unavailable. Use YouTube Studio or Google Takeout for your uploads.'
      : `${source.platform === 'instagram' ? 'Instagram' : 'Facebook'} requires a verified official integration and account permissions. This local build does not access social media.`, 422);
    if (permissionConfirmed !== true) throw new MediaError('PERMISSION_REQUIRED', 'Confirm you have permission to use this original test media.', 403);
    const filename = source.resource.split('/').at(-1)!;
    if (!catalog.has(filename)) throw new MediaError('PERMISSION_REQUIRED', 'This resource is not in the authorized source catalog.', 403);
    const key = createHash('sha256').update(`original-media-grant-v1:${source.url}`).digest('hex');
    for (const [k, v] of cache) if (v.expires <= Date.now()) cache.delete(k);
    let item = cache.get(key);
    const cacheHit = !!item;
    if (!item) {
      const pending = (async () => {
        const response = await safeRead(`${fixture.origin}${source.resource}`, { allowedHosts: [], fixtureOrigin: fixture.origin, maxBytes: options.maxBytes, timeoutMs: options.timeoutMs });
        const format = detectFormat(response.bytes, response.mime);
        return { ...format, bytes: response.bytes.length, filename: `original.${format.extension}` };
      })();
      if (cache.size >= 128) cache.delete(cache.keys().next().value!);
      item = { expires: Date.now() + options.cacheMs, pending }; cache.set(key, item);
    }
    let metadata: Metadata;
    try { metadata = await item.pending; } catch (e) { cache.delete(key); throw e; }
    const delivery = fixture.signedUrl(metadata.filename);
    return { platform: source.platform, title: 'VIDLOAD original test media', permission: 'Original project media: local test grant v1', fixture: true,
      formats: [{ mime: metadata.mime, extension: metadata.extension, bytes: metadata.bytes, downloadUrl: delivery.url, method: 'direct-signed', expiresAt: delivery.expiresAt }],
      previewUrl: fixture.signedUrl('original.png').url, cacheHit,
      measurements: { resolveMs: Math.round((performance.now() - start) * 100) / 100, sourceBytes: cacheHit ? 0 : metadata.bytes }
    };
  };
}
