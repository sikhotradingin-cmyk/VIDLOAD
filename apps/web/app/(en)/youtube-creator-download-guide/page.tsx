import type { Metadata } from 'next';
import { ToolLandingView } from '../../components/tool-landing-view';
import { buildHreflangAlternates, TRANSLATIONS } from '../../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../../lib/site-config';

export const metadata: Metadata = {
  title: TRANSLATIONS.en.toolTitles['youtube-guide'].metaTitle,
  description: TRANSLATIONS.en.toolTitles['youtube-guide'].metaDesc,
  alternates: { canonical: '/youtube-creator-download-guide/', languages: buildHreflangAlternates('youtube-guide', SITE_URL) },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
};

export default function YouTubeGuidePage() {
  return (
    <ToolLandingView
      locale="en"
      tool="youtube-guide"
      supportedHint="Official creator exports: YouTube Studio (studio.youtube.com) for individual videos, Google Takeout (takeout.google.com) for bulk archives."
    />
  );
}
