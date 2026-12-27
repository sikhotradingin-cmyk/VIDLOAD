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
  openGraph: {
    title: 'VIDLOAD — Online Video & Media Downloader',
    description: TRANSLATIONS.en.metaDesc,
    url: SITE_URL,
    siteName: 'VIDLOAD',
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'VIDLOAD — Online Video & Media Downloader' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VIDLOAD — Online Video & Media Downloader',
    description: TRANSLATIONS.en.metaDesc,
    images: ['/og-image.png'],
  },
};

export default function EnglishRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
