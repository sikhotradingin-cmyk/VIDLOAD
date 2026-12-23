import type { Metadata } from 'next';
import { ToolLandingView } from '../../components/tool-landing-view';
import { buildHreflangAlternates, TRANSLATIONS } from '../../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../../lib/site-config';

export const metadata: Metadata = {
  title: TRANSLATIONS.en.toolTitles['instagram-video'].metaTitle,
  description: TRANSLATIONS.en.toolTitles['instagram-video'].metaDesc,
  alternates: { canonical: '/instagram-video-downloader/', languages: buildHreflangAlternates('instagram-video', SITE_URL) },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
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
