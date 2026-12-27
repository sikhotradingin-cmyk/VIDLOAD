import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata: Metadata = {
  title: 'Contact — VIDLOAD',
  description: 'Contact information and support availability for VIDLOAD.',
  alternates: { canonical: '/contact/', languages: {} },
  robots: { index: false, follow: false },
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">CONTACT</p>
        <h1>Get in touch</h1>
        <p>
          Dedicated support, privacy, and copyright reporting email addresses are being finalized prior to public
          launch. Direct contact details will be published here once active.
        </p>
        <ul>
          <li>
            <strong>General support:</strong> Dedicated support inbox being configured before public launch.
          </li>
          <li>
            <strong>Privacy requests:</strong> Dedicated privacy inbox being configured before public launch.
          </li>
          <li>
            <strong>Copyright and abuse notices:</strong> Dedicated rights-holder inbox being configured before public
            launch.
          </li>
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
