import type { Metadata } from 'next';
import { ToolLandingView } from '../../components/tool-landing-view';
import { buildHreflangAlternates, TRANSLATIONS } from '../../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../../lib/site-config';

export const metadata: Metadata = {
  title: TRANSLATIONS.en.toolTitles['facebook-video'].metaTitle,
  description: TRANSLATIONS.en.toolTitles['facebook-video'].metaDesc,
  alternates: { canonical: '/facebook-video-downloader/', languages: buildHreflangAlternates('facebook-video', SITE_URL) },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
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
