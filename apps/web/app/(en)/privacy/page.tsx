import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata: Metadata = {
  title: 'Privacy Policy — VIDLOAD',
  description: 'Minimal-data privacy policy for VIDLOAD.',
  alternates: { canonical: '/privacy-policy/' },
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">PRIVACY POLICY</p>
        <h1>Minimal data by default.</h1>
        <p>
          This page summarizes VIDLOAD’s minimal-data privacy design. Jurisdiction-specific legal review will be
          completed prior to public launch.
        </p>
        <h2>Media retention</h2>
        <p>
          VIDLOAD does not permanently archive user media. Signed download grants expire automatically after 90 seconds
          and media is streamed rather than stored.
        </p>
        <h2>Logging and tracking</h2>
        <ul>
          <li>No advertising SDKs or third-party trackers are active in this release.</li>
          <li>Raw submitted media URLs, tokens, and private content are excluded from diagnostics and analytics.</li>
          <li>No social account passwords are requested or stored.</li>
        </ul>
        <h2>Contact</h2>
        <p>An official privacy contact email address is being finalized prior to public launch.</p>
      </main>
      <SiteFooter />
    </>
  );
}
