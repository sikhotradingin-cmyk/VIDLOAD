import Link from 'next/link';
import type { Locale } from '@vidload/shared';
import { getToolHref, TRANSLATIONS, type ToolKey } from '../lib/i18n';
import { LanguageSwitcher } from './language-switcher';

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

export function SiteHeader({ locale = 'en', tool = 'home' }: { locale?: Locale; tool?: ToolKey }) {
  const t = TRANSLATIONS[locale];
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="lab-banner">
        {t.banner} <span>{t.bannerSub}</span>
      </div>
      <header className="header wrap">
        <Link className="brand" href={getToolHref('home', locale)} aria-label="VIDLOAD home">
          <BrandMark />
          VIDLOAD<span className="brand-dot">.in</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href={getToolHref('instagram-reels', locale)}>{t.navIgReels}</Link>
          <Link href={getToolHref('instagram-video', locale)}>{t.navIgVideo}</Link>
          <Link href={getToolHref('facebook-video', locale)}>{t.navFbVideo}</Link>
          <Link href={getToolHref('snapchat-video', locale)}>{t.navSnapVideo}</Link>
          <Link href={getToolHref('youtube-guide', locale)}>{t.navYtGuide}</Link>
        </nav>
        <div className="header-actions">
          <LanguageSwitcher locale={locale} tool={tool} />
          <span className="privacy-chip">{t.privacyChip}</span>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ locale = 'en' }: { locale?: Locale }) {
  const t = TRANSLATIONS[locale];
  return (
    <footer className="wrap footer">
      <div className="footer-brand-row">
        <Link className="brand" href={getToolHref('home', locale)}>
          <BrandMark />
          VIDLOAD
        </Link>
        <p>{t.footerTagline}</p>
      </div>
      <nav className="footer-links" aria-label="Footer navigation">
        <Link href="/about/">About</Link>
        <Link href="/contact/">Contact</Link>
        <Link href="/faq/">FAQ</Link>
        <Link href="/privacy-policy/">Privacy</Link>
        <Link href="/terms-of-service/">Terms</Link>
        <Link href="/copyright/">Copyright</Link>
        <Link href="/disclaimer/">Disclaimer</Link>
        <Link href="/youtube-creator-download-guide/">YouTube Guide</Link>
      </nav>
      <span className="footer-note">{t.footerNote}</span>
    </footer>
  );
}
