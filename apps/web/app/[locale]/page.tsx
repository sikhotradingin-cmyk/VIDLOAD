import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { localeConfig, localeFromSegment, locales } from '@vidload/shared';
import { ToolLandingView } from '../components/tool-landing-view';
import { buildHreflangAlternates, getToolHref, TRANSLATIONS } from '../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../lib/site-config';

export const dynamicParams = false;

export function generateStaticParams() {
  return locales
    .filter(loc => loc !== 'en')
    .map(loc => ({ locale: localeConfig[loc].segment }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: seg } = await params;
  const loc = localeFromSegment(seg);
  if (!loc || loc === 'en') return {};
  const t = TRANSLATIONS[loc];
  return {
    title: t.metaTitle,
    description: t.metaDesc,
    alternates: {
      canonical: getToolHref('home', loc),
      languages: buildHreflangAlternates('home', SITE_URL),
    },
    robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
  };
}

export default async function LocalizedHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: seg } = await params;
  const loc = localeFromSegment(seg);
  if (!loc || loc === 'en') notFound();
  return <ToolLandingView locale={loc} tool="home" isHome />;
}
