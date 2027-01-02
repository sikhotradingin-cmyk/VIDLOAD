export type Platform = 'instagram' | 'facebook' | 'snapchat' | 'youtube' | 'owned-test';
export type ErrorCode = 'INVALID_URL' | 'UNSUPPORTED_PLATFORM' | 'UNSUPPORTED_URL' | 'PERMISSION_REQUIRED' | 'INTEGRATION_BLOCKED' | 'RESTRICTED_MEDIA' | 'EXPIRED_MEDIA' | 'UNAVAILABLE_MEDIA' | 'RESOURCE_TOO_LARGE' | 'UNSAFE_DESTINATION' | 'PROVIDER_TIMEOUT' | 'INVALID_MEDIA' | 'PROVIDER_FAILURE' | 'RATE_LIMITED' | 'MEDIA_PROXY_DISABLED' | 'BROWSER_COMPATIBILITY';
export type DeliveryMode = 'direct-source' | 'client-processing' | 'server-processing';
export type FeatureFlags = {
  directDownloadEnabled: boolean;
  clientProcessingEnabled: boolean;
  serverProcessingEnabled: boolean;
  paidApiEnabled: boolean;
  mediaProxyEnabled: boolean;
};
export type LocalProcessingStream = {
  url: string;
  isTunnel: boolean;
};
export type LocalProcessingDescriptor = {
  type: string;
  outputFilename: string;
  outputMime: string;
  streams: LocalProcessingStream[];
  requiresTunnel: boolean;
  isHLS?: boolean;
};
export class MediaError extends Error {
  constructor(public code: ErrorCode, message: string, public status = 400) { super(message); }
}
export type MediaTypeHint =
  | 'reel'
  | 'video'
  | 'photo-or-video'
  | 'story'
  | 'highlight'
  | 'spotlight'
  | 'short'
  | 'share-link'
  | 'sample';
export type NormalizedSource = { platform: Platform; url: string; resource: string; mediaTypeHint?: MediaTypeHint };
export type ResolveOptions = {
  videoQuality?: 'max' | '1080' | '720' | '480' | '360';
  downloadMode?: 'auto' | 'audio';
};
export type ProviderHealthStatus = 'available' | 'blocked' | 'unsupported';
export type ProviderHealth = {
  platform: Platform;
  status: ProviderHealthStatus;
  verified: boolean;
  localOnly?: boolean;
  reason: string;
  checkedAt: string;
};
export type PermissionEvaluation = {
  allowed: boolean;
  code?: ErrorCode;
  status?: number;
  reason: string;
  requiredScopes?: string[];
};
export type MediaFormat = {
  id?: string;
  label?: string;
  mediaType?: 'video' | 'image' | 'audio';
  mime: string;
  extension: string;
  bytes: number | null;
  resolution?: string;
  durationSeconds?: number;
  downloadUrl: string;
  previewUrl?: string;
  previewEligible?: boolean;
  downloadEligible?: boolean;
  method: 'direct-signed' | 'cobalt-stream' | 'direct-authorized' | 'direct-source';
  expiresAt: string;
};
export type MediaPickerItem = {
  index: number;
  mediaType: 'video' | 'image' | 'gif';
  previewUrl: string;
  downloadUrl: string;
  thumbUrl?: string;
  filename: string;
  mime: string;
  expiresAt: string;
};
export type ProviderMetadata = {
  platform: Platform;
  title: string;
  permission: string;
  resource: string;
  mime: string;
  extension: string;
  bytes: number;
  filename: string;
  cacheHit: boolean;
  sourceBytes: number;
};
export interface MediaProvider {
  readonly platform: Platform;
  detect(input: unknown): boolean;
  normalize(input: unknown): NormalizedSource;
  evaluatePermission(source: NormalizedSource, permissionConfirmed: unknown): PermissionEvaluation;
  getMetadata(source: NormalizedSource): Promise<ProviderMetadata>;
  listFormats(metadata: ProviderMetadata): MediaFormat[];
  getPreview(metadata: ProviderMetadata): string;
  getDelivery(metadata: ProviderMetadata): MediaFormat;
  health(): ProviderHealth;
  resolve(source: NormalizedSource, permissionConfirmed: unknown, options?: ResolveOptions): Promise<MediaResult>;
}
export type MediaResult = {
  platform: Platform;
  title: string;
  permission: string;
  fixture: boolean;
  engine?: 'original-fixture' | 'cobalt' | 'direct-browser';
  deliveryMode?: DeliveryMode;
  localProcessing?: LocalProcessingDescriptor;
  mediaType?: 'video' | 'image' | 'audio' | 'carousel';
  mediaId?: string;
  previewType?: 'video' | 'image' | 'audio' | 'unsupported';
  items?: MediaPickerItem[];
  formats: MediaFormat[];
  previewUrl: string;
  cacheHit: boolean;
  measurements: { resolveMs: number; sourceBytes: number };
};
export const locales = [
  'en', 'hi', 'es', 'pt-BR', 'id', 'ar', 'fr', 'de', 'tr', 'ru', 'bn', 'ur', 'vi', 'th', 'ja'
] as const;
export type Locale = typeof locales[number];
export const localeConfig: Record<Locale, { segment: string; hreflang: string; nativeName: string; direction: 'ltr' | 'rtl'; published: boolean }> = {
  en: { segment: '', hreflang: 'en', nativeName: 'English', direction: 'ltr', published: true },
  hi: { segment: 'hi', hreflang: 'hi', nativeName: 'हिन्दी', direction: 'ltr', published: true },
  es: { segment: 'es', hreflang: 'es', nativeName: 'Español', direction: 'ltr', published: true },
  'pt-BR': { segment: 'pt-br', hreflang: 'pt-BR', nativeName: 'Português (BR)', direction: 'ltr', published: true },
  id: { segment: 'id', hreflang: 'id', nativeName: 'Bahasa Indonesia', direction: 'ltr', published: true },
  ar: { segment: 'ar', hreflang: 'ar', nativeName: 'العربية', direction: 'rtl', published: true },
  fr: { segment: 'fr', hreflang: 'fr', nativeName: 'Français', direction: 'ltr', published: true },
  de: { segment: 'de', hreflang: 'de', nativeName: 'Deutsch', direction: 'ltr', published: true },
  tr: { segment: 'tr', hreflang: 'tr', nativeName: 'Türkçe', direction: 'ltr', published: true },
  ru: { segment: 'ru', hreflang: 'ru', nativeName: 'Русский', direction: 'ltr', published: true },
  bn: { segment: 'bn', hreflang: 'bn', nativeName: 'বাংলা', direction: 'ltr', published: true },
  ur: { segment: 'ur', hreflang: 'ur', nativeName: 'اردو', direction: 'rtl', published: true },
  vi: { segment: 'vi', hreflang: 'vi', nativeName: 'Tiếng Việt', direction: 'ltr', published: true },
  th: { segment: 'th', hreflang: 'th', nativeName: 'ไทย', direction: 'ltr', published: true },
  ja: { segment: 'ja', hreflang: 'ja', nativeName: '日本語', direction: 'ltr', published: true },
};
export function isLocale(value: string): value is Locale {
  return Object.values(localeConfig).some(cfg => cfg.segment && cfg.segment === value.toLowerCase());
}
export function localeFromSegment(segment: string): Locale | undefined {
  const lower = segment.toLowerCase();
  return locales.find(loc => localeConfig[loc].segment === lower);
}
export function localizedPath(path: string, locale: Locale): string {
  if (!/^\/(?:[a-z0-9-]+\/)*$/.test(path)) throw new Error('Only stable registered-style route paths are supported.');
  return localeConfig[locale].segment ? `/${localeConfig[locale].segment}${path}` : path;
}
export const routePlan = [
  ['/', 'scaffold'],
  ['/instagram-reels-downloader/', 'published-local'],
  ['/instagram-video-downloader/', 'published-local'],
  ['/facebook-video-downloader/', 'published-local'],
  ['/snapchat-video-downloader/', 'published-local'],
  ['/youtube-creator-download-guide/', 'published-local'],
  ['/instagram/', 'blocked'], ['/instagram/video/', 'blocked'], ['/instagram/reels/', 'blocked'],
  ['/instagram/stories/', 'blocked'], ['/instagram/photos/', 'blocked'], ['/instagram/carousel/', 'blocked'],
  ['/facebook/', 'blocked'], ['/facebook/video/', 'blocked'], ['/facebook/reels/', 'blocked'],
  ['/snapchat/', 'blocked'], ['/snapchat/spotlight/', 'blocked'], ['/snapchat/stories/', 'blocked'], ['/snapchat/memories-guide/', 'planned-guide'],
  ['/youtube/', 'planned-guide'], ['/youtube/creator-download-guide/', 'published-local'],
  ['/tools/', 'planned'], ['/tools/video-compressor/', 'planned'], ['/tools/video-converter/', 'planned'],
  ['/guides/', 'planned'], ['/compare/', 'planned'],
  ['/about/', 'published-local'], ['/contact/', 'published-local'],
  ['/privacy/', 'published-local'], ['/privacy-policy/', 'published-local'],
  ['/terms/', 'published-local'], ['/terms-of-service/', 'published-local'],
  ['/copyright/', 'published-local'], ['/disclaimer/', 'published-local'], ['/faq/', 'published-local']
] as const;
