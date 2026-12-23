import { isIP } from 'node:net';
import { MediaError, type MediaTypeHint, type NormalizedSource } from '@vidload/shared';

function cleanHost(host: string): string {
  return host.toLowerCase();
}

export function sanitizeFilename(input: string | undefined, fallbackExt: string): string {
  const safeExt = /^[a-z0-9]{1,8}$/i.test(fallbackExt) ? fallbackExt.toLowerCase() : 'mp4';
  if (!input || typeof input !== 'string') return `vidload-media.${safeExt}`;
  // Strip path separators, control characters, quotes, and non-ASCII bytes.
  const stripped = input
    .replace(/\\/g, '/')
    .split('/')
    .at(-1)
    ?.replace(/[^\x20-\x7e]/g, '')
    .replace(/["'<>:|?*;\r\n]/g, '')
    .replace(/\s+/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 120);
  if (!stripped) return `vidload-media.${safeExt}`;
  if (/\.[a-z0-9]{2,5}$/i.test(stripped)) return stripped;
  return `${stripped}.${safeExt}`;
}

export function parseSource(input: unknown): NormalizedSource {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: URL control characters must be rejected at this security boundary.
  if (typeof input !== 'string' || input.length > 2048 || /[\u0000-\u0020\u007f\\]/.test(input.trim())) {
    throw new MediaError('INVALID_URL', 'Enter a complete HTTPS media URL.');
  }
  let u: URL;
  try {
    u = new URL(input.trim());
  } catch {
    throw new MediaError('INVALID_URL', 'Enter a complete HTTPS media URL.');
  }
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) {
    throw new MediaError('INVALID_URL', 'Use HTTPS without credentials or a custom port.');
  }
  const host = cleanHost(u.hostname);
  if (isIP(host.replace(/^\[|\]$/g, '')) || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) {
    throw new MediaError('UNSAFE_DESTINATION', 'Local and numeric destinations are not allowed.');
  }
  const path = u.pathname;

  if (host === 'media.vidload.test') {
    if (!/^\/media\/[a-z-]+\.(mp4|wav|png)$/.test(path)) {
      throw new MediaError('UNSUPPORTED_URL', 'Choose an available original test media URL.');
    }
    return { platform: 'owned-test', url: `https://${host}${path}`, resource: path, mediaTypeHint: 'sample' };
  }

  if (['instagram.com', 'www.instagram.com', 'm.instagram.com'].includes(host)) {
    const share = path.match(/^\/share\/(?:(reel|p)\/)?([A-Za-z0-9_-]+)\/?$/);
    if (share) {
      const canonical = path.replace(/\/?$/, '/');
      return { platform: 'instagram', url: `https://www.instagram.com${canonical}`, resource: canonical, mediaTypeHint: 'share-link' };
    }
    const post = path.match(/^\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)\/?$/);
    if (post) {
      const kind = post[1] === 'reels' ? 'reel' : post[1];
      const canonical = `/${kind}/${post[2]}/`;
      const hint: MediaTypeHint = kind === 'reel' ? 'reel' : kind === 'tv' ? 'video' : 'photo-or-video';
      return { platform: 'instagram', url: `https://www.instagram.com${canonical}`, resource: canonical, mediaTypeHint: hint };
    }
    const story = path.match(/^\/stories\/([A-Za-z0-9._]+)\/([0-9]+)\/?$/);
    if (story) {
      const canonical = `/stories/${story[1]}/${story[2]}/`;
      return { platform: 'instagram', url: `https://www.instagram.com${canonical}`, resource: canonical, mediaTypeHint: 'story' };
    }
    const highlight = path.match(/^\/stories\/highlights\/([0-9]+)\/?$/);
    if (highlight) {
      const canonical = `/stories/highlights/${highlight[1]}/`;
      return { platform: 'instagram', url: `https://www.instagram.com${canonical}`, resource: canonical, mediaTypeHint: 'highlight' };
    }
    throw new MediaError('UNSUPPORTED_URL', 'Use a media post, reel, share link, or authorized story URL.');
  }

  if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) {
    let id: string | null | undefined;
    let hint: MediaTypeHint = 'video';
    if (host === 'youtu.be') {
      id = path.slice(1).replace(/\/$/, '');
    } else if (path === '/watch' || path === '/watch/') {
      id = u.searchParams.get('v');
    } else {
      const m = path.match(/^\/(shorts|embed)\/([^/]+)\/?$/);
      if (m) {
        hint = m[1] === 'shorts' ? 'short' : 'video';
        id = m[2];
      }
    }
    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) {
      throw new MediaError('UNSUPPORTED_URL', 'Use a valid YouTube video or Shorts URL.');
    }
    return { platform: 'youtube', url: `https://www.youtube.com/watch?v=${id}`, resource: id, mediaTypeHint: hint };
  }

  if (['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.watch'].includes(host)) {
    if (host === 'fb.watch') {
      if (!/^\/[A-Za-z0-9_-]+\/?$/.test(path)) {
        throw new MediaError('UNSUPPORTED_URL', 'Use a supported Facebook video or reel URL.');
      }
      const canonical = path.replace(/\/?$/, '/');
      return { platform: 'facebook', url: `https://fb.watch${canonical}`, resource: canonical, mediaTypeHint: 'share-link' };
    }
    const share = path.match(/^\/share\/(?:(v|r)\/)?([A-Za-z0-9_-]+)\/?$/);
    if (share) {
      const canonical = path.replace(/\/?$/, '/');
      const hint: MediaTypeHint = share[1] === 'r' ? 'reel' : share[1] === 'v' ? 'video' : 'share-link';
      return { platform: 'facebook', url: `https://www.facebook.com${canonical}`, resource: canonical, mediaTypeHint: hint };
    }
    const reel = path.match(/^\/reel\/([0-9]+)\/?$/);
    if (reel) {
      return { platform: 'facebook', url: `https://www.facebook.com/watch/?v=${reel[1]}`, resource: reel[1], mediaTypeHint: 'reel' };
    }
    const pageVideo = path.match(/^\/[^/]+\/videos\/([0-9]+)\/?$/);
    const watchId = path === '/watch/' || path === '/watch' ? u.searchParams.get('v') : undefined;
    const id = pageVideo?.[1] ?? watchId;
    if (!id || !/^[0-9]+$/.test(id)) {
      throw new MediaError('UNSUPPORTED_URL', 'Use a supported Facebook video or reel URL.');
    }
    return { platform: 'facebook', url: `https://www.facebook.com/watch/?v=${id}`, resource: id, mediaTypeHint: 'video' };
  }

  if (['snapchat.com', 'www.snapchat.com', 'story.snapchat.com', 't.snapchat.com'].includes(host)) {
    if (host === 't.snapchat.com') {
      if (!/^\/[A-Za-z0-9_-]+\/?$/.test(path)) {
        throw new MediaError('UNSUPPORTED_URL', 'Use a supported Snapchat Spotlight or Public Story URL.');
      }
      const canonical = path.replace(/\/?$/, '');
      return { platform: 'snapchat', url: `https://t.snapchat.com${canonical}`, resource: `share${canonical}`, mediaTypeHint: 'share-link' };
    }
    const spotlight = path.match(/^\/(?:@[A-Za-z0-9._-]+\/)?spotlight\/([A-Za-z0-9_-]+)\/?$/);
    if (spotlight) {
      return { platform: 'snapchat', url: `https://www.snapchat.com/spotlight/${spotlight[1]}`, resource: `spotlight/${spotlight[1]}`, mediaTypeHint: 'spotlight' };
    }
    const story = path.match(/^\/(s|p)\/([A-Za-z0-9_-]+)\/?$/);
    if (story) {
      return { platform: 'snapchat', url: `https://story.snapchat.com/${story[1]}/${story[2]}`, resource: `${story[1]}/${story[2]}`, mediaTypeHint: 'story' };
    }
    throw new MediaError('UNSUPPORTED_URL', 'Use a supported Snapchat Spotlight or Public Story URL.');
  }

  throw new MediaError('UNSUPPORTED_PLATFORM', 'This source is not supported. Try Instagram, Facebook, Snapchat, or the original VIDLOAD sample.');
}
