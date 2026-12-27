import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { localeConfig, localeFromSegment, locales } from '@vidload/shared';
import { ToolLandingView } from '../../components/tool-landing-view';
import { buildHreflangAlternates, findToolBySlug, getToolHref, TOOL_KEYS, TOOL_SLUGS, TRANSLATIONS } from '../../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../../lib/site-config';

export const dynamicParams = false;

export function generateStaticParams() {
  const params: { locale: string; toolSlug: string }[] = [];
  for (const loc of locales) {
    if (loc === 'en') continue;
    const seg = localeConfig[loc].segment;
    for (const tool of TOOL_KEYS) {
      params.push({ locale: seg, toolSlug: TOOL_SLUGS[tool][loc] });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; toolSlug: string }>;
}): Promise<Metadata> {
  const { locale: seg, toolSlug } = await params;
  const loc = localeFromSegment(seg);
  if (!loc || loc === 'en') return {};
  const tool = findToolBySlug(loc, toolSlug);
  if (!tool) return {};
  const t = TRANSLATIONS[loc];
  const info = t.toolTitles[tool];
  const canonical = getToolHref(tool, loc);
  return {
    title: info.metaTitle,
    description: info.metaDesc,
    alternates: {
      canonical,
      languages: buildHreflangAlternates(tool, SITE_URL),
    },
    robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
    openGraph: {
      title: info.metaTitle,
      description: info.metaDesc,
      url: `${SITE_URL}${canonical}`,
      siteName: 'VIDLOAD',
      type: 'website',
      locale: t.htmlLang,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'VIDLOAD — Online Video & Media Downloader' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: info.metaTitle,
      description: info.metaDesc,
      images: ['/og-image.png'],
    },
  };
}

export default async function LocalizedToolPage({
  params,
}: {
  params: Promise<{ locale: string; toolSlug: string }>;
}) {
  const { locale: seg, toolSlug } = await params;
  const loc = localeFromSegment(seg);
  if (!loc || loc === 'en') notFound();
  const tool = findToolBySlug(loc, toolSlug);
  if (!tool) notFound();
  return <ToolLandingView locale={loc} tool={tool} />;
}
