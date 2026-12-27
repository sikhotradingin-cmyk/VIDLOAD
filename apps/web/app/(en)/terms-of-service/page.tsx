import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { ALLOW_INDEXING } from '../../lib/site-config';

export const metadata: Metadata = {
  title: 'Terms of Service & Open-Source Notices — VIDLOAD',
  description: 'Terms of service and AGPL-3.0 open-source license notice for VIDLOAD.',
  alternates: { canonical: '/terms-of-service/' },
  robots: { index: ALLOW_INDEXING, follow: ALLOW_INDEXING },
};

export default function TermsOfServicePage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">TERMS OF SERVICE &amp; LICENSES</p>
        <h1>Permitted use and license notices.</h1>
        <p>
          By using VIDLOAD, you confirm you own or have explicit permission to access and save the media you submit.
          Final legal review for applicable jurisdictions will be completed prior to public launch.
        </p>
        <h2>Prohibited uses</h2>
        <ul>
          <li>Bypassing private-account restrictions, login walls, DRM, or disabled download settings.</li>
          <li>Downloading or redistributing copyrighted material without authorization.</li>
          <li>Submitting abusive traffic or targeting private/internal network destinations.</li>
        </ul>
        <h2>Open-source engine notice (AGPL-3.0)</h2>
        <p>
          VIDLOAD integrates an unmodified, separate container of{' '}
          <a href="https://github.com/imputnet/cobalt" rel="noreferrer"><strong>imputnet/cobalt</strong></a>{' '}
          (licensed under GNU Affero General Public License v3.0 — AGPL-3.0). Upstream source code and license terms are
          available at https://github.com/imputnet/cobalt.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
