import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from './components/site-chrome';
import './globals.css';

export const metadata: Metadata = {
  title: 'Page Not Found — VIDLOAD',
  description: 'The requested page could not be found on VIDLOAD.',
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr">
      <body>
        <SiteHeader />
        <main id="main" className="wrap doc-page">
          <p className="eyebrow">404 — NOT FOUND</p>
          <h1>This page isn&apos;t available.</h1>
          <p>The route you requested does not exist or is not published yet. Try one of our active pages below:</p>
          <ul>
            <li>
              <Link href="/">VIDLOAD Home</Link>
            </li>
            <li>
              <Link href="/instagram-reels-downloader/">Instagram Reels Downloader</Link>
            </li>
            <li>
              <Link href="/instagram-video-downloader/">Instagram Video &amp; Photo Downloader</Link>
            </li>
            <li>
              <Link href="/facebook-video-downloader/">Facebook Video &amp; Reels Downloader</Link>
            </li>
            <li>
              <Link href="/snapchat-video-downloader/">Snapchat Spotlight Downloader</Link>
            </li>
            <li>
              <Link href="/youtube-creator-download-guide/">YouTube Creator Download Guide</Link>
            </li>
          </ul>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
