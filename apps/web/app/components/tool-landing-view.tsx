import Link from 'next/link';
import type { Locale } from '@vidload/shared';
import { getToolHref, TRANSLATIONS, type ToolKey } from '../lib/i18n';
import { SITE_URL } from '../lib/site-config';
import MediaTool from '../tool';
import { breadcrumbSchema, faqSchema, JsonLd, organizationSchema, webAppSchema, webSiteSchema } from './json-ld';
import { SiteFooter, SiteHeader } from './site-chrome';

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

  return (
    <div lang={t.htmlLang} dir={t.dir}>
      <JsonLd data={organizationSchema(SITE_URL)} />
      {isHome && <JsonLd data={webSiteSchema(SITE_URL)} />}
      <JsonLd
        data={webAppSchema(
          SITE_URL,
          toolInfo ? `${toolInfo.h1} — VIDLOAD` : 'VIDLOAD',
          canonicalUrl,
          toolInfo ? toolInfo.metaDesc : t.metaDesc,
          t.htmlLang,
        )}
      />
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
          <p className="eyebrow">
            <span /> {t.eyebrow}
          </p>
          {isHome || tool === 'home' ? (
            <h1 id="hero-title">
              {t.heroLine1}
              <br />
              <em>{t.heroAccent}</em>
            </h1>
          ) : (
            <h1 id="hero-title">{toolInfo!.h1}</h1>
          )}
          <p className="hero-copy">{toolInfo ? toolInfo.sub : t.heroCopy}</p>
          <MediaTool locale={locale} />
          {supportedHint && <p className="under-tool">{supportedHint}</p>}
          <p className="under-tool">{t.underTool}</p>
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="wrap">
            <p className="eyebrow">{t.stepsEyebrow}</p>
            <h2>{t.stepsTitle}</h2>
            <div className="steps">
              <article>
                <span className="step-number">01</span>
                <h3>{t.step1Title}</h3>
                <p>{t.step1Body}</p>
              </article>
              <article>
                <span className="step-number">02</span>
                <h3>{t.step2Title}</h3>
                <p>{t.step2Body}</p>
              </article>
              <article>
                <span className="step-number">03</span>
                <h3>{t.step3Title}</h3>
                <p>{t.step3Body}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="capabilities wrap" id="capabilities">
          <div>
            <p className="eyebrow">{t.capEyebrow}</p>
            <h2>{t.capTitle}</h2>
            <p>{t.capBody}</p>
          </div>
          <dl>
            <div>
              <dt>Original VIDLOAD media</dt>
              <dd className="available">Verified locally</dd>
            </div>
            <div>
              <dt>
                <Link href={getToolHref('instagram-reels', locale)}>Instagram (Reels / Posts / Stories)</Link>
              </dt>
              <dd>Live verification pending</dd>
            </div>
            <div>
              <dt>
                <Link href={getToolHref('facebook-video', locale)}>Facebook (Videos / Reels)</Link>
              </dt>
              <dd>Live verification pending</dd>
            </div>
            <div>
              <dt>
                <Link href={getToolHref('snapchat-video', locale)}>Snapchat (Spotlight / Public Stories)</Link>
              </dt>
              <dd>Live verification pending</dd>
            </div>
            <div>
              <dt>
                <Link href={getToolHref('youtube-guide', locale)}>YouTube</Link>
              </dt>
              <dd>Creator export guidance</dd>
            </div>
          </dl>
        </section>

        <section className="faq-section" id="faq">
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
    </div>
  );
}
