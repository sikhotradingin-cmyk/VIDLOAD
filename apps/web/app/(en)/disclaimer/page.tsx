import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { ALLOW_INDEXING } from '../../lib/site-config';

export const metadata: Metadata = {
  title: 'Disclaimer — VIDLOAD',
  description: 'Affiliation, copyright, and platform capability disclaimer for VIDLOAD.',
  alternates: { canonical: '/disclaimer/' },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
};

export default function DisclaimerPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">DISCLAIMER (DRAFT)</p>
        <h1>Clear independence &amp; responsibility.</h1>
        <p>
          VIDLOAD is an independent utility project and is not affiliated with, endorsed by, or sponsored by Meta
          (Instagram / Facebook), Snap Inc. (Snapchat), or Google (YouTube).
        </p>
        <h2>No guarantee of availability</h2>
        <p>
          Social platforms frequently change policies, APIs, and technical limits. VIDLOAD does not bypass access
          controls or claim universal availability for third-party content.
        </p>
        <h2>User responsibility</h2>
        <p>
          Users are solely responsible for confirming they hold the right to save or use any submitted media under
          applicable law and platform terms.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
