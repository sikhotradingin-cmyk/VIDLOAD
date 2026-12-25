import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { DevLabClient } from './dev-lab-client';

export const metadata: Metadata = {
  title: 'Developer Diagnostics — VIDLOAD',
  description: 'Internal local diagnostics and fixture test interface.',
  alternates: { canonical: '/dev-lab/', languages: {} },
  robots: { index: false, follow: false },
};

export default function DevLabPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap doc-page">
        <p className="eyebrow">INTERNAL · NOINDEX</p>
        <h1>Local Developer Diagnostics</h1>
        <p>
          Developer-facing status checks and the original local test fixture live here so the consumer homepage stays
          clean.
        </p>
        <DevLabClient />
      </main>
      <SiteFooter />
    </>
  );
}
