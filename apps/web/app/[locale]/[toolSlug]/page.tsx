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
  const info = TRANSLATIONS[loc].toolTitles[tool];
  return {
    title: info.metaTitle,
    description: info.metaDesc,
    alternates: {
      canonical: getToolHref(tool, loc),
      languages: buildHreflangAlternates(tool, SITE_URL),
    },
    robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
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
