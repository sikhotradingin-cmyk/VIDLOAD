import Link from 'next/link';

export function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width="32" height="32">
      <rect width="32" height="32" rx="10" fill="currentColor" />
      <path
        d="M10 9l6 14 6-14M16 7v10"
        fill="none"
        stroke="#f3f8ec"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="lab-banner">
        PART 3 · LOCAL MVP BUILD <span>Self-hosted engine · Live social verification pending</span>
      </div>
      <header className="header wrap">
        <Link className="brand" href="/" aria-label="VIDLOAD home">
          <BrandMark />
          VIDLOAD<span className="brand-dot">.in</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/#how-it-works">How it works</Link>
          <Link href="/#capabilities">Capabilities</Link>
          <Link href="/#faq">FAQ</Link>
          <Link href="/youtube-creator-download-guide/">YouTube Guide</Link>
        </nav>
        <span className="privacy-chip">No social passwords</span>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="wrap footer">
      <div className="footer-brand-row">
        <Link className="brand" href="/">
          <BrandMark />
          VIDLOAD
        </Link>
        <p>Thoughtful, transparent utilities for media you are permitted to save.</p>
      </div>
      <nav className="footer-links" aria-label="Footer navigation">
        <Link href="/about/">About</Link>
        <Link href="/contact/">Contact</Link>
        <Link href="/privacy/">Privacy</Link>
        <Link href="/terms/">Terms</Link>
        <Link href="/copyright/">Copyright</Link>
        <Link href="/youtube-creator-download-guide/">YouTube Guide</Link>
      </nav>
      <span className="footer-note">Local build · No ads, analytics, or external paid APIs enabled</span>
    </footer>
  );
}
