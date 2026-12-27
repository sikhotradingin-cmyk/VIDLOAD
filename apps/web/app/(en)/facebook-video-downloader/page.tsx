import type { Metadata } from 'next';
import { ToolLandingView } from '../../components/tool-landing-view';
import { buildHreflangAlternates, TRANSLATIONS } from '../../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../../lib/site-config';

export const metadata: Metadata = {
  title: TRANSLATIONS.en.toolTitles['facebook-video'].metaTitle,
  description: TRANSLATIONS.en.toolTitles['facebook-video'].metaDesc,
  alternates: { canonical: '/facebook-video-downloader/', languages: buildHreflangAlternates('facebook-video', SITE_URL) },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
  openGraph: {
    title: TRANSLATIONS.en.toolTitles['facebook-video'].metaTitle,
    description: TRANSLATIONS.en.toolTitles['facebook-video'].metaDesc,
    url: `${SITE_URL}/facebook-video-downloader/`,
    siteName: 'VIDLOAD',
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'VIDLOAD — Online Video & Media Downloader' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TRANSLATIONS.en.toolTitles['facebook-video'].metaTitle,
    description: TRANSLATIONS.en.toolTitles['facebook-video'].metaDesc,
    images: ['/og-image.png'],
  },
};

export default function Page() {
  return (
    <ToolLandingView
      locale="en"
      tool="facebook-video"
      supportedHint="Supported URL formats: facebook.com/watch/?v=..., facebook.com/reel/..., facebook.com/share/..., fb.watch/..."
    />
  );
}
