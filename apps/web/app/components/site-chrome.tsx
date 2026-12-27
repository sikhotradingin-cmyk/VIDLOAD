import Link from 'next/link';
import type { Locale } from '@vidload/shared';
import { getToolHref, TRANSLATIONS, type ToolKey } from '../lib/i18n';
import { LanguageSwitcher } from './language-switcher';
import { FacebookIcon, InstagramIcon, SnapchatIcon, VidloadMark, YouTubeIcon } from './platform-icons';

export function BrandMark() {
  return <VidloadMark size={30} />;
}

export function SiteHeader({ locale = 'en', tool = 'home' }: { locale?: Locale; tool?: ToolKey }) {
  const t = TRANSLATIONS[locale];
  return (
    <>
      <a className="skip" href="#main">
        {t.skipToContent}
      </a>
      <div className="site-header-wrap">
        <header className="header wrap">
          <Link className="brand" href={getToolHref('home', locale)} aria-label="VIDLOAD home">
            <VidloadMark size={28} />
            <span dir="ltr">
              VIDLOAD<span className="brand-dot">.in</span>
            </span>
          </Link>
          <nav className="header-nav" aria-label="Main navigation">
            <Link
              className="nav-link"
              href={getToolHref('instagram-reels', locale)}
              aria-current={tool === 'instagram-reels' ? 'page' : undefined}
            >
              <InstagramIcon size={16} />
              <span>{t.navIgReels}</span>
            </Link>
            <Link
              className="nav-link"
              href={getToolHref('facebook-video', locale)}
              aria-current={tool === 'facebook-video' ? 'page' : undefined}
            >
              <FacebookIcon size={16} />
              <span>{t.navFbVideo}</span>
            </Link>
            <Link
              className="nav-link"
              href={getToolHref('snapchat-video', locale)}
              aria-current={tool === 'snapchat-video' ? 'page' : undefined}
            >
              <SnapchatIcon size={16} />
              <span>{t.navSnapVideo}</span>
            </Link>
            <Link
              className="nav-link"
              href={getToolHref('youtube-guide', locale)}
              aria-current={tool === 'youtube-guide' ? 'page' : undefined}
            >
              <YouTubeIcon size={16} />
              <span>{t.navYtGuide}</span>
            </Link>
          </nav>
          <div className="header-actions">
            <LanguageSwitcher locale={locale} tool={tool} />
          </div>
        </header>
      </div>
    </>
  );
}

export function SiteFooter({ locale = 'en' }: { locale?: Locale }) {
  const t = TRANSLATIONS[locale];
  return (
    <div className="site-footer-wrap">
      <footer className="wrap footer">
        <div className="footer-brand-row">
          <Link className="brand" href={getToolHref('home', locale)}>
            <VidloadMark size={24} />
            <span>VIDLOAD</span>
          </Link>
          <p>{t.footerTagline}</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/about/">{t.footerAbout}</Link>
          <Link href="/contact/">{t.footerContact}</Link>
          <Link href="/faq/">{t.footerFaq}</Link>
          <Link href="/privacy-policy/">{t.footerPrivacy}</Link>
          <Link href="/terms-of-service/">{t.footerTerms}</Link>
          <Link href="/copyright/">{t.footerCopyright}</Link>
          <Link href="/disclaimer/">{t.footerDisclaimer}</Link>
          <Link href={getToolHref('youtube-guide', locale)}>{t.footerYtGuide}</Link>
        </nav>
        <span className="footer-note">{t.footerNote}</span>
      </footer>
    </div>
  );
}
