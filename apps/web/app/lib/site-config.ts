export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vidload.in').replace(/\/$/, '');
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? '';

export type AnalyticsEventName =
  | 'page_view'
  | 'platform_selected'
  | 'language_changed'
  | 'url_submitted'
  | 'media_resolution_started'
  | 'media_resolution_success'
  | 'media_resolution_failed'
  | 'preview_loaded'
  | 'download_clicked'
  | 'download_started'
  | 'download_completed'
  | 'download_failed'
  | 'retry_clicked';

/**
 * Privacy-conscious analytics boundary (no-op unless explicitly configured by owner via NEXT_PUBLIC_GA4_ID).
 * Never transmits submitted media URLs, tokens, request IDs tied to private content, or PII.
 */
export function trackEvent(
  event: AnalyticsEventName,
  params: { platform?: string; locale?: string; page?: string; errorCode?: string; mediaType?: string },
): void {
  if (!GA4_ID || typeof window === 'undefined') return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag !== 'function') return;
  w.gtag('event', event, {
    platform: params.platform ?? 'unknown',
    locale: params.locale ?? 'en',
    page: params.page ?? '/',
    ...(params.mediaType ? { media_type: params.mediaType } : {}),
    ...(params.errorCode ? { error_code: params.errorCode } : {}),
  });
}
