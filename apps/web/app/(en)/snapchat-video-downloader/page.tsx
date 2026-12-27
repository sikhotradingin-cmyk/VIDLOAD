import type { Metadata } from 'next';
import { ToolLandingView } from '../../components/tool-landing-view';
import { buildHreflangAlternates, TRANSLATIONS } from '../../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../../lib/site-config';

export const metadata: Metadata = {
  title: TRANSLATIONS.en.toolTitles['snapchat-video'].metaTitle,
  description: TRANSLATIONS.en.toolTitles['snapchat-video'].metaDesc,
  alternates: { canonical: '/snapchat-video-downloader/', languages: buildHreflangAlternates('snapchat-video', SITE_URL) },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
  openGraph: {
    title: TRANSLATIONS.en.toolTitles['snapchat-video'].metaTitle,
    description: TRANSLATIONS.en.toolTitles['snapchat-video'].metaDesc,
    url: `${SITE_URL}/snapchat-video-downloader/`,
    siteName: 'VIDLOAD',
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'VIDLOAD — Online Video & Media Downloader' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TRANSLATIONS.en.toolTitles['snapchat-video'].metaTitle,
    description: TRANSLATIONS.en.toolTitles['snapchat-video'].metaDesc,
    images: ['/og-image.png'],
  },
};

export default function Page() {
  return (
    <ToolLandingView
      locale="en"
      tool="snapchat-video"
      supportedHint="Supported URL formats: snapchat.com/spotlight/..., story.snapchat.com/s/..., t.snapchat.com/... (Personal Memories: accounts.snapchat.com My Data)"
    />
  );
}
