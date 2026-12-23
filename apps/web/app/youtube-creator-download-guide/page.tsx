import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../components/site-chrome';

export const metadata: Metadata = {
  title: 'Official YouTube Creator Download Guide — VIDLOAD',
  description: 'How creators can safely export their own YouTube uploads using YouTube Studio or Google Takeout.',
  alternates: { canonical: '/youtube-creator-download-guide/' },
  robots: { index: false, follow: false },
};

export default function YouTubeGuidePage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">OFFICIAL CREATOR WORKFLOW</p>
        <h1>Download your own YouTube videos safely.</h1>
        <p>
          The official YouTube Data API does not grant unrestricted third-party video downloads. If you are the creator
          exporting your own uploads, use Google’s official tools directly:
        </p>
        <h2>Option 1: YouTube Studio (single video)</h2>
        <ol>
          <li>Sign in directly to YouTube Studio (studio.youtube.com).</li>
          <li>Open <strong>Content</strong> and locate the video you uploaded.</li>
          <li>Select the menu (⋮) next to the video and choose <strong>Download</strong>.</li>
        </ol>
        <p>
          Note: YouTube may limit individual downloads (for example, up to 5 downloads per video in 24 hours, or for
          videos with strikes or specific audio claims).
        </p>
        <h2>Option 2: Google Takeout (bulk archive)</h2>
        <ol>
          <li>Open <strong>takeout.google.com</strong> while signed into your channel account.</li>
          <li>Select <strong>YouTube and YouTube Music</strong> and choose your videos export options.</li>
          <li>Request the archive and download the ZIP files when Google emails you.</li>
        </ol>
      </main>
      <SiteFooter />
    </>
  );
}
