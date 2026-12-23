import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { localeConfig, localeFromSegment, locales } from '@vidload/shared';
import { TRANSLATIONS } from '../lib/i18n';
import { SITE_URL } from '../lib/site-config';
import '../globals.css';

export const dynamicParams = false;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
};

export function generateStaticParams() {
  return locales
    .filter(loc => loc !== 'en')
    .map(loc => ({ locale: localeConfig[loc].segment }));
}

export default async function LocalizedRootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: seg } = await params;
  const loc = localeFromSegment(seg);
  if (!loc || loc === 'en') notFound();
  const t = TRANSLATIONS[loc];
  return (
    <html lang={t.htmlLang} dir={t.dir}>
      <body>{children}</body>
    </html>
  );
}
