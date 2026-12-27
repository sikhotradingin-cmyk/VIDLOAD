import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { ALLOW_INDEXING } from '../../lib/site-config';

export const metadata: Metadata = {
  title: 'Privacy Policy — VIDLOAD',
  description: 'Minimal-data privacy policy for VIDLOAD.',
  alternates: { canonical: '/privacy-policy/' },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">PRIVACY POLICY</p>
        <h1>Minimal data by default.</h1>
        <p>
          This policy describes VIDLOAD’s privacy practices and data minimization defaults. Final jurisdiction-specific
          legal review will be completed prior to public launch.
        </p>
        <h2>Media retention</h2>
        <p>
          VIDLOAD does not permanently archive user media. Signed download grants expire automatically after 90 seconds
          and media is streamed rather than stored.
        </p>
        <h2>Logging and analytics</h2>
        <ul>
          <li>No advertising SDKs or third-party trackers are active.</li>
          <li>Raw submitted media URLs, tokens, and private content are excluded from diagnostics, analytics, and logs.</li>
          <li>No social account passwords are requested or stored.</li>
        </ul>
        <h2>Contact</h2>
        <p>
          An official privacy contact email address is being configured prior to public launch and will be published on
          this page and the Contact page once active.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
