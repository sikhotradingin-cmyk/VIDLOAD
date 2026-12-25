# VIDLOAD.IN V8.0 — Generative Engine Optimization (GEO) & Entity Report

**Audit date:** 2026-12-25  
**Target environment:** Staging (`https://vidload-amber.vercel.app/`) — production target `https://vidload.in/`  
**AI Citation Measurement Status:** `NOT_MEASURED_YET_STAGING_NOINDEX`

> **Truthfulness notice:** Live AI search citation tracking (Google AI Overviews, ChatGPT Search, Perplexity, Copilot) is **not measured yet** (`NOT_MEASURED_YET_STAGING_NOINDEX`) because the deployment currently sits behind staging `noindex, nofollow` and `robots.txt` `Disallow: /`. Do not claim or project guaranteed AI citations.

---

## 1. AI-Search Crawlability & Staging vs. Production Policy

Live endpoints inspected on `https://vidload-amber.vercel.app/`:

| Resource | Live Staging Output (`vidload-amber.vercel.app`) | Production Policy (`ALLOW_INDEXING=true` in source) | Assessment |
| --- | --- | --- | --- |
| `/robots.txt` | `User-Agent: *` / `Disallow: /` | `Allow: /`, `Disallow: /api/`, `Sitemap: https://vidload.in/sitemap.xml`, `Host: https://vidload.in` (`apps/web/app/robots.ts`) | **Correctly gated for staging.** Crawlers and AI bots are blocked on preview URLs. |
| `/sitemap.xml` | Empty `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>` | Emits all `15` locales × `6` tool/home URLs (`90` localized URLs with `hreflang` alternates) + `7` English info pages = `97` URLs (`apps/web/app/sitemap.ts`) | **Correctly gated for staging.** Notice `/about/` is included in `sitemap.ts` even though `about/page.tsx` currently hardcodes `index: false` — resolve mismatch before launch. |
| HTTP `X-Robots-Tag` & `<meta name="robots">` | Both emit `noindex, nofollow` on 15/15 live URLs | Controlled by `NEXT_PUBLIC_ALLOW_INDEXING === 'true'` (`site-config.ts`), **except** `/about/page.tsx` which hardcodes `index: false, follow: false` | Fix `/about/page.tsx` to use `ALLOW_INDEXING` (or remove `/about/` from `sitemap.ts` if intentionally non-indexed). |
| `/llms.txt` | HTTP `200 OK`, `text/plain; charset=utf-8` listing `https://vidload.in/` key pages and truthful boundaries | Static route (`apps/web/app/llms.txt/route.ts`) | Explicitly labeled `(Experimental llms.txt)` with truthful note that it does not guarantee AI search inclusion or ranking. Note: `/llms.txt` currently lists `10` English URLs and omits `/instagram-video-downloader/`'s sibling info pages (`/contact/`, `/copyright/`, `/disclaimer/`) and the `14` localized hubs. |

### Key GEO Crawlability Finding (Google Dec 2026 Guidance)
Per Google's AI optimization guidance (December 2026), AI Overviews and AI Mode rely on standard Google indexing and snippet eligibility (`200 OK`, indexable, no `nosnippet` or `max-snippet:0`, primary facts in SSR HTML). Currently, all `15` checked staging URLs return `200 OK`, have `157–371` words of SSR HTML, and have no `nosnippet`/`max-snippet:0` directives — only the intentional staging `noindex` prevents indexing today.

---

## 2. Entity Clarity & Structured Identity Audit

Live JSON-LD and metadata inspection (`tmp/check-jsonld-live.py`) shows clean `json.loads()` validity (`0` syntax errors, `0` fake `aggregateRating`/`review` fields), with the following entity gaps:

1. **Minimal `Organization` schema (`apps/web/app/components/json-ld.tsx`):**
   - Currently emits only `@type: "Organization"`, `name: "VIDLOAD"`, `url: "https://vidload.in/"`, and `logo: "https://vidload.in/icon.svg"`.
   - **Gaps:**
     - `logo` uses an SVG (`/icon.svg`, `32x32`), whereas Google Knowledge Graph / `Organization` logo guidelines prefer a raster image (`PNG`/`WebP`/`JPG`, `>= 112x112px`).
     - Missing `description`, `sameAs` (official repository / social / GitHub URLs once established), and `contactPoint` / email (currently blocked by `[OWNER PRIVACY EMAIL PENDING]` placeholder on `/privacy-policy/`).
2. **SVG-only `og:image` & generic `og:title` on subpages:**
   - All English pages emit `og:image: https://vidload.in/icon.svg` (`32x32` SVG) and inherit the homepage `og:title` (`"VIDLOAD — Online Video & Media Downloader"`).
   - All `14` non-English locales emit **no `og:title` and no `og:image` at all** (`null` in live HTML).
3. **`WebSite.inLanguage` mismatch on localized homepages:**
   - `/ar/` and `/ur/` emit `WebSite` schema with `"inLanguage": "en"` even though `<html lang="ar" dir="rtl">` and `<html lang="ur" dir="rtl">` are set properly.
4. **Placeholder & draft markers on trust/E-E-A-T pages:**
   - `/privacy-policy/` renders `PRIVACY POLICY (DRAFT)` and `Privacy contact: [OWNER PRIVACY EMAIL PENDING]` in live HTML.
   - `/terms-of-service/` renders `TERMS OF SERVICE & LICENSES (DRAFT)` in live HTML.
   - AI answer engines evaluate `About`, `Privacy`, `Terms`, and `Contact` pages for entity legitimacy; unresolved draft banners and bracketed `[OWNER ... PENDING]` placeholders weaken entity trust if shipped to production.
5. **No visible `dateModified` / update timestamps or cited primary documentation links:**
   - On `/youtube-creator-download-guide/`, external links point to `studio.youtube.com` and `takeout.google.com`, which is good, but there is no visible `Updated: YYYY-MM-DD` line, no cited Google/YouTube Help Center documentation URL, and no author/editorial attribution.

---

## 3. Brand Consistency Audit

| Surface | Observed Value | Consistency Status |
| --- | --- | --- |
| `<title>` suffix | `\| VIDLOAD` or `— VIDLOAD` | Consistent brand name (`VIDLOAD`), though separator alternates between `—` and `\|`. |
| Header brand text (`site-chrome.tsx`) | `VIDLOAD.in` | Minor mismatch vs footer & schema (`VIDLOAD`) and body copy (`VIDLOAD.IN` on `/about/`). |
| Footer brand text & schema `Organization.name` | `VIDLOAD` | Consistent. |
| Core product positioning | `"no social passwords"`, `"real browser previews"`, `"zero fake download buttons"`, `"imputnet/cobalt (AGPL-3.0)"` | Strongly consistent across `/`, `/about/`, `/faq/`, `/terms-of-service/`, and `/llms.txt`. |
| Live capability honesty | `"Live verification pending"` chips rendered on Instagram, Facebook, Snapchat rows; `"Creator Guide"` on YouTube | Truthful and consistent with `/llms.txt` and `AGENTS.md` guardrails. |
| Unused string drift in `i18n.ts` | `EN_STRINGS.banner` still says `'V5.0 GLOBAL RELEASE · LOCAL MVP'` in source (`i18n.ts`), though not rendered in live HTML | Clean up stale `V5.0` string in `i18n.ts` to avoid accidental brand/version drift if re-enabled. |

---

## 4. GEO Recommendations (Prioritized)

1. **Maintain `NOT_MEASURED_YET_STAGING_NOINDEX` until production cutover:** Do not attempt AI-citation tracking against `vidload-amber.vercel.app` while `Disallow: /` and `noindex` are active. Establish a post-launch baseline test prompt set (e.g., `"how to download my own youtube videos via google takeout"`, `"vidload.in"`, `"safe instagram reels preview without login"`) only after `ALLOW_INDEXING=true` on `https://vidload.in/`.
2. **Add a proper raster `og:image` (`1200x630` PNG) and `Organization.logo` (`>= 112x112` PNG):** Replace `/icon.svg` in Open Graph metadata and `Organization` JSON-LD with a verified static PNG asset, and propagate `openGraph` metadata into `apps/web/app/[locale]/page.tsx` and `apps/web/app/[locale]/[toolSlug]/page.tsx`.
3. **Complete E-E-A-T entity signals before production indexing:**
   - Replace `[OWNER PRIVACY EMAIL PENDING]` and `(DRAFT)` headers on `/privacy-policy/` and `/terms-of-service/` once owner legal review is finalized.
   - Add `sameAs` (official GitHub/social profiles once live) and `contactPoint` to `Organization` JSON-LD.
   - Fix `apps/web/app/(en)/about/page.tsx` `robots` to use `ALLOW_INDEXING` so it matches `sitemap.ts`.
4. **Make key facts quotable for AI answers:**
   - Add concise, dated, self-contained fact blocks and comparison tables (formats, `90`-second signed grant TTL, `imputnet/cobalt` AGPL-3.0 architecture, YouTube Studio vs Takeout steps) with primary source citations (Google Help / YouTube Studio docs, Meta/Snapchat official export docs).
   - Add visible `"Last updated"` dates and `Article`/`TechArticle` `dateModified` on `/youtube-creator-download-guide/`.
5. **Expand `/llms.txt` cleanly at launch:** Keep the truthful boundaries and experimental disclaimer, and add `/contact/`, `/copyright/`, `/disclaimer/`, plus a brief note on the `14` localized language hubs.
6. **Standardize brand naming:** Use `VIDLOAD` (or `VIDLOAD.IN`) consistently across header, footer, `<title>`, and `Organization.name`, and remove the unused `'V5.0 GLOBAL RELEASE · LOCAL MVP'` constant from `i18n.ts`.
