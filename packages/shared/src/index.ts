export type Platform = 'instagram' | 'facebook' | 'youtube' | 'owned-test';
export type ErrorCode = 'INVALID_URL' | 'UNSUPPORTED_PLATFORM' | 'UNSUPPORTED_URL' | 'PERMISSION_REQUIRED' | 'INTEGRATION_BLOCKED' | 'RESTRICTED_MEDIA' | 'EXPIRED_MEDIA' | 'UNAVAILABLE_MEDIA' | 'RESOURCE_TOO_LARGE' | 'UNSAFE_DESTINATION' | 'PROVIDER_TIMEOUT' | 'INVALID_MEDIA' | 'PROVIDER_FAILURE' | 'RATE_LIMITED';
export class MediaError extends Error {
  constructor(public code: ErrorCode, message: string, public status = 400) { super(message); }
}
export type NormalizedSource = { platform: Platform; url: string; resource: string };
export type MediaResult = {
  platform: Platform; title: string; permission: string; fixture: true;
  formats: { mime: string; extension: string; bytes: number; downloadUrl: string; method: 'direct-signed'; expiresAt: string }[];
  previewUrl: string; cacheHit: boolean;
  measurements: { resolveMs: number; sourceBytes: number };
};
export const locales = ['en', 'hi', 'id', 'es', 'pt-BR', 'ar', 'de', 'fr', 'tr'] as const;
export type Locale = typeof locales[number];
export const localeConfig: Record<Locale, { segment: string; direction: 'ltr' | 'rtl'; published: boolean }> = {
  en: { segment: '', direction: 'ltr', published: false }, hi: { segment: 'hi', direction: 'ltr', published: false },
  id: { segment: 'id', direction: 'ltr', published: false }, es: { segment: 'es', direction: 'ltr', published: false },
  'pt-BR': { segment: 'pt-br', direction: 'ltr', published: false }, ar: { segment: 'ar', direction: 'rtl', published: false },
  de: { segment: 'de', direction: 'ltr', published: false }, fr: { segment: 'fr', direction: 'ltr', published: false }, tr: { segment: 'tr', direction: 'ltr', published: false }
};
export function localizedPath(path: string, locale: Locale): string {
  if (!/^\/(?:[a-z0-9-]+\/)*$/.test(path)) throw new Error('Only stable registered-style route paths are supported.');
  return localeConfig[locale].segment ? `/${localeConfig[locale].segment}${path}` : path;
}
export const routePlan = [
  ['/', 'scaffold'], ['/instagram/', 'blocked'], ['/instagram/video/', 'blocked'], ['/instagram/reels/', 'blocked'],
  ['/instagram/stories/', 'blocked'], ['/instagram/photos/', 'blocked'], ['/instagram/carousel/', 'blocked'],
  ['/facebook/', 'blocked'], ['/facebook/video/', 'blocked'], ['/facebook/reels/', 'blocked'],
  ['/youtube/', 'planned-guide'], ['/youtube/creator-download-guide/', 'planned-guide'],
  ['/tools/', 'planned'], ['/tools/video-compressor/', 'planned'], ['/tools/video-converter/', 'planned'],
  ['/guides/', 'planned'], ['/compare/', 'planned'], ['/about/', 'planned'], ['/contact/', 'planned'],
  ['/privacy/', 'planned'], ['/terms/', 'planned'], ['/copyright/', 'planned']
] as const;
