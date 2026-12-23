import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata: Metadata = {
  title: 'Terms & Open-Source Notices — VIDLOAD',
  description: 'Draft terms of use and AGPL-3.0 open-source license notice.',
  alternates: { canonical: '/terms-of-service/' },
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">TERMS &amp; LICENSES (DRAFT)</p>
        <h1>Permitted use and license notices.</h1>
        <p>
          This draft requires legal review before public launch. By using VIDLOAD locally, you confirm that you own or
          have permission to access and save the media you submit.
        </p>
        <h2>Prohibited uses</h2>
        <ul>
          <li>Bypassing private-account restrictions, login walls, DRM, or disabled download settings.</li>
          <li>Downloading or redistributing copyrighted material without authorization.</li>
          <li>Submitting abusive traffic or attempting to target private/internal network destinations.</li>
        </ul>
        <h2>Open-source engine notice (AGPL-3.0)</h2>
        <p>
          The local MVP integrates an unmodified, self-hosted container of{' '}
          <a href="https://github.com/imputnet/cobalt" rel="noreferrer">
            <strong>imputnet/cobalt</strong>
          </a>{' '}
          (licensed under GNU Affero General Public License v3.0 — AGPL-3.0). Upstream source code and license terms are
          available at https://github.com/imputnet/cobalt. Review AGPL-3.0 obligations before offering modified or
          networked public deployments.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
