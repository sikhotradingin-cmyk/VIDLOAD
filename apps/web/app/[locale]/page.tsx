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
  const canonical = getToolHref('home', loc);
  const fullUrl = `${SITE_URL}${canonical}`;
  return {
    title: t.metaTitle,
    description: t.metaDesc,
    alternates: {
      canonical,
      languages: buildHreflangAlternates('home', SITE_URL),
    },
    robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
    openGraph: {
      title: t.metaTitle,
      description: t.metaDesc,
      url: fullUrl,
      siteName: 'VIDLOAD',
      type: 'website',
      locale: t.htmlLang,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'VIDLOAD — Online Video & Media Downloader' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t.metaTitle,
      description: t.metaDesc,
      images: ['/og-image.png'],
    },
  };
}

export default async function LocalizedHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: seg } = await params;
  const loc = localeFromSegment(seg);
  if (!loc || loc === 'en') notFound();
  return <ToolLandingView locale={loc} tool="home" isHome />;
}
