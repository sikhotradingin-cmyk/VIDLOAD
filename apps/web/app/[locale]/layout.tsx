import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { localeConfig, localeFromSegment, locales } from '@vidload/shared';
import { TRANSLATIONS } from '../lib/i18n';
import { SITE_URL } from '../lib/site-config';
import '../globals.css';

export const dynamicParams = false;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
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
