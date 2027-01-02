import Link from 'next/link';
import type { Locale } from '@vidload/shared';
import { getToolHref, TRANSLATIONS, type ToolKey } from '../lib/i18n';
import { SITE_URL } from '../lib/site-config';
import MediaTool from '../tool';
import {
  breadcrumbSchema,
  faqSchema,
  JsonLd,
  organizationSchema,
  webAppSchema,
  webPageSchema,
  webSiteSchema,
} from './json-ld';
import {
  ExternalLinkIcon,
  FacebookIcon,
  InstagramIcon,
  SnapchatIcon,
  YouTubeIcon,
} from './platform-icons';
import { LocalMediaStudio } from './local-media-studio';
import { SiteFooter, SiteHeader } from './site-chrome';

function ToolHeadingIcon({ tool }: { tool: ToolKey }) {
  switch (tool) {
    case 'instagram-reels':
    case 'instagram-video':
      return <InstagramIcon size={32} />;
    case 'facebook-video':
      return <FacebookIcon size={32} />;
    case 'snapchat-video':
      return <SnapchatIcon size={32} />;
    case 'youtube-guide':
      return <YouTubeIcon size={34} />;
    default:
      return null;
  }
}

export function ToolLandingView({
  locale,
  tool,
  supportedHint,
  isHome = false,
}: {
  locale: Locale;
  tool: ToolKey;
  supportedHint?: string;
  isHome?: boolean;
}) {
  const t = TRANSLATIONS[locale];
  const canonicalUrl = `${SITE_URL}${getToolHref(tool, locale)}`;
  const toolInfo = tool === 'home' ? null : t.toolTitles[tool];
  const isYouTubeGuide = tool === 'youtube-guide';
  const faqs = [
    { q: t.faq1Q, a: t.faq1A },
    { q: t.faq2Q, a: t.faq2A },
    { q: t.faq3Q, a: t.faq3A },
    { q: t.faq4Q, a: t.faq4A },
  ];

  const breadcrumbs =
    tool === 'home'
      ? [{ name: 'VIDLOAD', url: canonicalUrl }]
      : [
          { name: t.navHome, url: `${SITE_URL}${getToolHref('home', locale)}` },
          { name: toolInfo!.h1, url: canonicalUrl },
        ];

  const pageTitle = toolInfo ? `${toolInfo.h1} — VIDLOAD` : 'VIDLOAD';
  const pageDesc = toolInfo ? toolInfo.metaDesc : t.metaDesc;

  return (
    <>
      <JsonLd data={organizationSchema(SITE_URL)} />
      {isHome && <JsonLd data={webSiteSchema(SITE_URL, t.htmlLang)} />}
      <JsonLd data={webPageSchema(canonicalUrl, pageTitle, pageDesc, t.htmlLang)} />
      <JsonLd data={webAppSchema(SITE_URL, pageTitle, canonicalUrl, pageDesc, t.htmlLang)} />
      <JsonLd data={breadcrumbSchema(breadcrumbs)} />
      <JsonLd data={faqSchema(faqs)} />

      <SiteHeader locale={locale} tool={tool} />
      <main id="main">
        <section className="hero wrap" aria-labelledby="hero-title">
          {tool !== 'home' && (
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link href={getToolHref('home', locale)}>{t.navHome}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{toolInfo!.h1}</span>
            </nav>
          )}

          {isHome || tool === 'home' ? (
            <h1 id="hero-title" className="home-h1">
              {t.heroLine1} <span className="h1-accent">{t.heroAccent}</span>
            </h1>
          ) : (
            <h1 id="hero-title" className="tool-h1">
              <ToolHeadingIcon tool={tool} />
              <span>{toolInfo!.h1}</span>
            </h1>
          )}
          <p className="hero-copy">{toolInfo ? toolInfo.sub : t.heroCopy}</p>

          <nav className="platform-tabs" aria-label={t.supportedPlatformsTitle}>
            <Link
              className="platform-tab"
              href={getToolHref('instagram-reels', locale)}
              aria-current={tool === 'instagram-reels' ? 'page' : undefined}
            >
              <InstagramIcon size={17} />
              <span>{t.navIgReels}</span>
            </Link>
            <Link
              className="platform-tab"
              href={getToolHref('instagram-video', locale)}
              aria-current={tool === 'instagram-video' ? 'page' : undefined}
            >
              <InstagramIcon size={17} />
              <span>{t.navIgVideo}</span>
            </Link>
            <Link
              className="platform-tab"
              href={getToolHref('facebook-video', locale)}
              aria-current={tool === 'facebook-video' ? 'page' : undefined}
            >
              <FacebookIcon size={17} />
              <span>{t.navFbVideo}</span>
            </Link>
            <Link
              className="platform-tab"
              href={getToolHref('snapchat-video', locale)}
              aria-current={tool === 'snapchat-video' ? 'page' : undefined}
            >
              <SnapchatIcon size={17} />
              <span>{t.navSnapVideo}</span>
            </Link>
            <Link
              className="platform-tab"
              href={getToolHref('youtube-guide', locale)}
              aria-current={tool === 'youtube-guide' ? 'page' : undefined}
            >
              <YouTubeIcon size={17} />
              <span>YouTube</span>
              <span className="tab-badge">{t.ytGuideBadge}</span>
            </Link>
          </nav>

          {isYouTubeGuide ? (
            <>
              <div className="guide-card">
                <div className="guide-card-head">
                  <h2 className="guide-card-title">
                    <YouTubeIcon size={24} />
                    <span>{t.ytGuideCardTitle}</span>
                  </h2>
                  <span className="status-chip status-guide">{t.ytGuideBadge}</span>
                </div>
                <p>{t.ytGuideCardBody}</p>
                <div className="guide-actions">
                  <a
                    className="guide-link"
                    href="https://studio.youtube.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{t.ytStudioBtn}</span>
                    <ExternalLinkIcon size={14} />
                  </a>
                  <a
                    className="guide-link secondary"
                    href="https://takeout.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{t.ytTakeoutBtn}</span>
                    <ExternalLinkIcon size={14} />
                  </a>
                </div>
              </div>
              <LocalMediaStudio defaultOpen={true} />
            </>
          ) : (
            <MediaTool locale={locale} />
          )}

          {supportedHint && <p className="rights-notice">{supportedHint}</p>}
        </section>

        <section className="section-band" id="how-it-works">
          <div className="wrap">
            <p className="eyebrow">{t.stepsEyebrow}</p>
            <h2>{isYouTubeGuide ? t.ytGuideCardTitle : t.stepsTitle}</h2>
            <div className="steps">
              <article>
                <span className="step-number">01</span>
                <h3>{isYouTubeGuide ? t.ytStep1Title : t.step1Title}</h3>
                <p>{isYouTubeGuide ? t.ytStep1Body : t.step1Body}</p>
              </article>
              <article>
                <span className="step-number">02</span>
                <h3>{isYouTubeGuide ? t.ytStep2Title : t.step2Title}</h3>
                <p>{isYouTubeGuide ? t.ytStep2Body : t.step2Body}</p>
              </article>
              <article>
                <span className="step-number">03</span>
                <h3>{isYouTubeGuide ? t.ytStep3Title : t.step3Title}</h3>
                <p>{isYouTubeGuide ? t.ytStep3Body : t.step3Body}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section-plain wrap" id="platforms">
          <div className="platforms-grid">
            <div className="platforms-intro">
              <p className="eyebrow">{t.capEyebrow}</p>
              <h2>{t.supportedPlatformsTitle}</h2>
              <p>{t.capBody}</p>
            </div>
            <ul className="platform-list">
              <li className="platform-row">
                <Link className="platform-row-link" href={getToolHref('instagram-reels', locale)}>
                  <InstagramIcon size={20} />
                  <span>{t.platformIgDesc}</span>
                </Link>
                <span className="status-chip status-pending">{t.statusPending}</span>
              </li>
              <li className="platform-row">
                <Link className="platform-row-link" href={getToolHref('facebook-video', locale)}>
                  <FacebookIcon size={20} />
                  <span>{t.platformFbDesc}</span>
                </Link>
                <span className="status-chip status-pending">{t.statusPending}</span>
              </li>
              <li className="platform-row">
                <Link className="platform-row-link" href={getToolHref('snapchat-video', locale)}>
                  <SnapchatIcon size={20} />
                  <span>{t.platformSnapDesc}</span>
                </Link>
                <span className="status-chip status-pending">{t.statusPending}</span>
              </li>
              <li className="platform-row">
                <Link className="platform-row-link" href={getToolHref('youtube-guide', locale)}>
                  <YouTubeIcon size={20} />
                  <span>{t.platformYtDesc}</span>
                </Link>
                <span className="status-chip status-guide">{t.ytGuideBadge}</span>
              </li>
            </ul>
          </div>
        </section>

        <section className="section-band" id="faq">
          <div className="wrap">
            <p className="eyebrow">{t.faqEyebrow}</p>
            <h2>{t.faqTitle}</h2>
            <div className="faq-list">
              {faqs.map(item => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
