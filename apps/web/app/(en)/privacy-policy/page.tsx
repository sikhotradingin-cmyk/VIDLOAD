import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { ALLOW_INDEXING } from '../../lib/site-config';

export const metadata: Metadata = {
  title: 'Privacy Policy — VIDLOAD',
  description: 'Minimal-data privacy policy template for VIDLOAD.',
  alternates: { canonical: '/privacy-policy/' },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">PRIVACY POLICY (DRAFT)</p>
        <h1>Minimal data by default.</h1>
        <p>
          This draft documents VIDLOAD’s privacy design. Jurisdiction-specific legal review is required before public launch.
        </p>
        <h2>Media retention</h2>
        <p>
          VIDLOAD does not permanently archive user media. Signed download grants expire automatically after 90 seconds
          (60 seconds for the local original-media sample) and media is streamed rather than stored.
        </p>
        <h2>Logging and analytics</h2>
        <ul>
          <li>No advertising SDKs or third-party trackers are active in this release.</li>
          <li>Raw submitted media URLs, tokens, and private content are excluded from diagnostics and analytics schemas.</li>
          <li>No social account passwords are requested or stored.</li>
        </ul>
        <h2>Contact</h2>
        <p>Privacy contact: [OWNER PRIVACY EMAIL PENDING]</p>
      </main>
      <SiteFooter />
    </>
  );
}
