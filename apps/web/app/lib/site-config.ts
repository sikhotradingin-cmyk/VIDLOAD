export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vidload.in').replace(/\/$/, '');
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? '';

export type AnalyticsEventName =
  | 'download_attempt'
  | 'download_success'
  | 'download_failure'
  | 'language_change';

/**
 * Privacy-conscious analytics boundary (no-op unless explicitly configured by owner).
 * Never transmits raw media URLs, tokens, or personal data.
 */
export function trackEvent(
  event: AnalyticsEventName,
  params: { platform?: string; locale?: string; page?: string; errorCode?: string },
): void {
  if (!GA4_ID || typeof window === 'undefined') return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag !== 'function') return;
  w.gtag('event', event, {
    platform: params.platform ?? 'unknown',
    locale: params.locale ?? 'en',
    page: params.page ?? '/',
    ...(params.errorCode ? { error_code: params.errorCode } : {}),
  });
}
