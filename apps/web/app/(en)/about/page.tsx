import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { ALLOW_INDEXING } from '../../lib/site-config';

export const metadata: Metadata = {
  title: 'About VIDLOAD — Authorized Media Utilities & Boundaries',
  description: 'How VIDLOAD approaches authorized media utilities with transparent capabilities.',
  alternates: { canonical: '/about/', languages: {} },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">ABOUT VIDLOAD</p>
        <h1>Simple media utilities, honest boundaries.</h1>
        <p>
          VIDLOAD.IN is an original media utility project designed around three principles: transparent permissions,
          real browser previews before saving, and zero deceptive download buttons.
        </p>
        <h2>How VIDLOAD works</h2>
        <p>
          VIDLOAD pairs a fast web interface with a dedicated media API and an isolated self-hosted{' '}
          <strong>imputnet/cobalt</strong> engine. Submitted links pass strict URL, security, timeout, file-type, and
          size checks before eligible media is streamed through short-lived signed links.
        </p>
        <h2>No social passwords or paid scraper APIs</h2>
        <p>
          VIDLOAD never asks for your social account password, never bypasses private-account restrictions, and does not
          route requests through unapproved paid third-party resolver APIs.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
