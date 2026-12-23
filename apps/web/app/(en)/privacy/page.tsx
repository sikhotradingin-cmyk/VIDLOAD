import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata: Metadata = {
  title: 'Privacy Policy — VIDLOAD',
  description: 'Draft privacy policy for the VIDLOAD local MVP.',
  alternates: { canonical: '/privacy-policy/' },
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">PRIVACY TEMPLATE (DRAFT)</p>
        <h1>Minimal data by default.</h1>
        <p>
          This draft documents VIDLOAD’s local MVP privacy design. Jurisdiction-specific legal review is required before
          public launch.
        </p>
        <h2>Media retention</h2>
        <p>
          VIDLOAD does not permanently archive user media. Download grants are held only in memory and expire
          automatically after 90 seconds (60 seconds for local test fixtures).
        </p>
        <h2>Logging and tracking</h2>
        <ul>
          <li>No advertising SDKs or third-party analytics are active in the local MVP.</li>
          <li>Raw submitted media URLs, tokens, and private content are excluded from diagnostic endpoints.</li>
          <li>No social account passwords are requested or stored.</li>
        </ul>
        <h2>Contact</h2>
        <p>Privacy contact: [OWNER PRIVACY EMAIL PENDING]</p>
      </main>
      <SiteFooter />
    </>
  );
}
