import type { Metadata } from 'next';
import { ToolLandingView } from '../../components/tool-landing-view';
import { buildHreflangAlternates, TRANSLATIONS } from '../../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../../lib/site-config';

export const metadata: Metadata = {
  title: TRANSLATIONS.en.toolTitles['instagram-reels'].metaTitle,
  description: TRANSLATIONS.en.toolTitles['instagram-reels'].metaDesc,
  alternates: { canonical: '/instagram-reels-downloader/', languages: buildHreflangAlternates('instagram-reels', SITE_URL) },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
};

export default function Page() {
  return (
    <ToolLandingView
      locale="en"
      tool="instagram-reels"
      supportedHint="Supported URL formats: instagram.com/reel/..., instagram.com/reels/..., instagram.com/share/reel/..."
    />
  );
}
