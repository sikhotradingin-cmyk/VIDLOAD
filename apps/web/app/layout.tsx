import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://vidload.in'),
  title: 'VIDLOAD — Authorized media utilities | Local MVP build',
  description:
    'VIDLOAD local MVP for checking, previewing, and downloading permitted media using a self-hosted engine. No social passwords, no ads, no tracking.',
  alternates: { canonical: '/' },
  robots: { index: false, follow: false },
  openGraph: {
    title: 'VIDLOAD — Your media, made simple',
    description: 'Authorized media utilities with real previews and transparent permissions. Local MVP build.',
    url: 'https://vidload.in',
    siteName: 'VIDLOAD',
    type: 'website',
    locale: 'en_US',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
