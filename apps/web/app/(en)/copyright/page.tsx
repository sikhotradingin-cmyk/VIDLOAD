import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata: Metadata = {
  title: 'Copyright & Reporting — VIDLOAD',
  description: 'Draft copyright reporting template for VIDLOAD.',
  alternates: { canonical: '/copyright/', languages: {} },
  robots: { index: false, follow: false },
};

export default function CopyrightPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">COPYRIGHT &amp; ABUSE (DRAFT)</p>
        <h1>Respecting creators and rights holders.</h1>
        <p>
          VIDLOAD does not host or permanently store third-party media. A user confirmation checkbox never replaces
          actual copyright permission or platform terms.
        </p>
        <h2>Reporting procedure (to be activated before public launch)</h2>
        <ol>
          <li>Designated agent / email: [OWNER COPYRIGHT AGENT PENDING].</li>
          <li>Include identification of the copyrighted work, the relevant URL, and your contact details.</li>
          <li>Include a good-faith statement that the disputed use is not authorized.</li>
          <li>Disputed assets or routes will be reviewed and blocked promptly while investigated.</li>
        </ol>
      </main>
      <SiteFooter />
    </>
  );
}
