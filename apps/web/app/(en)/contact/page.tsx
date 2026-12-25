import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata: Metadata = {
  title: 'Contact — VIDLOAD',
  description: 'Contact details template for VIDLOAD.',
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
          This local MVP does not publish a live inbox yet. Before public launch, configure verified owner contact
          addresses below:
        </p>
        <ul>
          <li>
            <strong>General support:</strong> [OWNER CONTACT PENDING]
          </li>
          <li>
            <strong>Privacy requests:</strong> [OWNER PRIVACY EMAIL PENDING]
          </li>
          <li>
            <strong>Copyright / abuse notices:</strong> [OWNER COPYRIGHT EMAIL PENDING]
          </li>
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
