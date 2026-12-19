import { isIP } from 'node:net';
import { MediaError, type NormalizedSource } from '@vidload/shared';

export function parseSource(input: unknown): NormalizedSource {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: URL control characters must be rejected at this security boundary.
  if (typeof input !== 'string' || input.length > 2048 || /[\u0000-\u0020\u007f\\]/.test(input.trim())) throw new MediaError('INVALID_URL', 'Enter a complete HTTPS media URL.');
  let u: URL;
  try { u = new URL(input.trim()); } catch { throw new MediaError('INVALID_URL', 'Enter a complete HTTPS media URL.'); }
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) throw new MediaError('INVALID_URL', 'Use HTTPS without credentials or a custom port.');
  const host = u.hostname;
  if (isIP(host.replace(/^\[|\]$/g, '')) || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) throw new MediaError('UNSAFE_DESTINATION', 'Local and numeric destinations are not allowed.');
  const path = u.pathname;
  if (host === 'media.vidload.test') {
    if (!/^\/media\/[a-z-]+\.(mp4|wav|png)$/.test(path)) throw new MediaError('UNSUPPORTED_URL', 'Choose an available original test media URL.');
    return { platform: 'owned-test', url: `https://${host}${path}`, resource: path };
  }
  if (['instagram.com', 'www.instagram.com', 'm.instagram.com'].includes(host)) {
    if (!/^\/(p|reel|reels|tv)\/[A-Za-z0-9_-]+\/?$/.test(path) && !/^\/stories\/[A-Za-z0-9._]+\/[0-9]+\/?$/.test(path) && !/^\/stories\/highlights\/[0-9]+\/?$/.test(path)) throw new MediaError('UNSUPPORTED_URL', 'Use a media post, reel, or authorized story URL.');
    const canonical = path.replace(/^\/reels\//, '/reel/').replace(/\/?$/, '/');
    return { platform: 'instagram', url: `https://www.instagram.com${canonical}`, resource: canonical };
  }
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) {
    const id = host === 'youtu.be' ? path.slice(1) : path === '/watch' ? u.searchParams.get('v') : path.match(/^\/(shorts|embed)\/([^/]+)\/?$/)?.[2];
    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) throw new MediaError('UNSUPPORTED_URL', 'Use a valid YouTube video URL.');
    return { platform: 'youtube', url: `https://www.youtube.com/watch?v=${id}`, resource: id };
  }
  if (['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.watch'].includes(host)) {
    const id = path.match(/^\/(?:reel\/|[^/]+\/videos\/)([0-9]+)\/?$/)?.[1] ?? (path === '/watch/' || path === '/watch' ? u.searchParams.get('v') : undefined);
    if (host === 'fb.watch' && /^\/[A-Za-z0-9_-]+\/?$/.test(path)) return { platform: 'facebook', url: `https://fb.watch${path.replace(/\/?$/, '/')}`, resource: path };
    if (!id || !/^[0-9]+$/.test(id)) throw new MediaError('UNSUPPORTED_URL', 'Use a supported Facebook video or reel URL.');
    return { platform: 'facebook', url: `https://www.facebook.com/watch/?v=${id}`, resource: id };
  }
  if (['snapchat.com', 'www.snapchat.com', 'story.snapchat.com'].includes(host)) {
    const spotlight = path.match(/^\/(?:@[A-Za-z0-9._-]+\/)?spotlight\/([A-Za-z0-9_-]+)\/?$/);
    if (spotlight) return { platform: 'snapchat', url: `https://www.snapchat.com/spotlight/${spotlight[1]}`, resource: `spotlight/${spotlight[1]}` };
    const story = path.match(/^\/(s|p)\/([A-Za-z0-9_-]+)\/?$/);
    if (story) return { platform: 'snapchat', url: `https://story.snapchat.com/${story[1]}/${story[2]}`, resource: `${story[1]}/${story[2]}` };
    throw new MediaError('UNSUPPORTED_URL', 'Use a supported Snapchat Spotlight or Public Story URL.');
  }
  throw new MediaError('UNSUPPORTED_PLATFORM', 'This source is not supported. Try the original VIDLOAD sample.');
}
