import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata: Metadata = {
  title: 'Copyright & Reporting — VIDLOAD',
  description: 'Copyright respect policy and reporting information for VIDLOAD.',
  alternates: { canonical: '/copyright/', languages: {} },
  robots: { index: false, follow: false },
};

export default function CopyrightPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">COPYRIGHT &amp; ABUSE</p>
        <h1>Respecting creators and rights holders.</h1>
        <p>
          VIDLOAD does not host or permanently store third-party media. Users are responsible for holding valid rights
          or permission for any media they access or save, and no tool replaces copyright law or platform terms.
        </p>
        <h2>Reporting procedure</h2>
        <p>
          A dedicated copyright and abuse reporting email address is being finalized prior to public launch. When
          reporting an issue once active, please include:
        </p>
        <ol>
          <li>Identification of the copyrighted work and proof of ownership or authorization.</li>
          <li>The relevant URL or page where the issue occurred, plus your contact details.</li>
          <li>A good-faith statement that the disputed use is not authorized.</li>
          <li>Disputed assets or routes will be reviewed and restricted promptly while investigated.</li>
        </ol>
      </main>
      <SiteFooter />
    </>
  );
}
