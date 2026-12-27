import type { Metadata } from 'next';
import { ToolLandingView } from '../../components/tool-landing-view';
import { buildHreflangAlternates, TRANSLATIONS } from '../../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../../lib/site-config';

export const metadata: Metadata = {
  title: TRANSLATIONS.en.toolTitles['instagram-video'].metaTitle,
  description: TRANSLATIONS.en.toolTitles['instagram-video'].metaDesc,
  alternates: { canonical: '/instagram-video-downloader/', languages: buildHreflangAlternates('instagram-video', SITE_URL) },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
  openGraph: {
    title: TRANSLATIONS.en.toolTitles['instagram-video'].metaTitle,
    description: TRANSLATIONS.en.toolTitles['instagram-video'].metaDesc,
    url: `${SITE_URL}/instagram-video-downloader/`,
    siteName: 'VIDLOAD',
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'VIDLOAD — Online Video & Media Downloader' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TRANSLATIONS.en.toolTitles['instagram-video'].metaTitle,
    description: TRANSLATIONS.en.toolTitles['instagram-video'].metaDesc,
    images: ['/og-image.png'],
  },
};

export default function Page() {
  return (
    <ToolLandingView
      locale="en"
      tool="instagram-video"
      supportedHint="Supported URL formats: instagram.com/p/..., instagram.com/tv/..., instagram.com/reel/..., instagram.com/share/..."
    />
  );
}
