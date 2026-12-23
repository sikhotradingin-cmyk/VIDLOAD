import type { Metadata } from 'next';
import { buildHreflangAlternates, TRANSLATIONS } from '../lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from '../lib/site-config';
import '../globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TRANSLATIONS.en.metaTitle,
  description: TRANSLATIONS.en.metaDesc,
  alternates: {
    canonical: '/',
    languages: buildHreflangAlternates('home', SITE_URL),
  },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
  openGraph: {
    title: 'VIDLOAD — Online Video & Media Downloader',
    description: TRANSLATIONS.en.metaDesc,
    url: SITE_URL,
    siteName: 'VIDLOAD',
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/icon.svg', width: 32, height: 32, alt: 'VIDLOAD logo' }],
  },
  twitter: {
    card: 'summary',
    title: 'VIDLOAD — Online Video & Media Downloader',
    description: TRANSLATIONS.en.metaDesc,
  },
};

export default function EnglishRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
