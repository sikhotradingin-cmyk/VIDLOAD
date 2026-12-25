# VIDLOAD.IN V8.0 — Answer Engine Optimization (AEO) Audit Report

**Audit date:** 2026-12-25  
**Target environment:** Staging (`https://vidload-amber.vercel.app/`) — production canonical target `https://vidload.in/`  
**Tools executed:**
- `python tmp/seo-agent-pack/SEO-Agent-Pack/on-page-seo/scripts/onpage_check.py urls tmp/v8-live-urls.txt --delay 0.3 --out tmp/v8-onpage-check.md` (15 URLs)
- `python tmp/check-jsonld-live.py` (independent `json.loads()` verification on `/`, `/instagram-reels-downloader/`, `/youtube-creator-download-guide/`, `/ar/`, `/ur/`, plus extended checks across all 15 locale homepages and English subpages)

---

## 1. Live Audit Summary (`onpage_check.py` across 15 URLs)

| Metric / Check | Observed Result | Notes |
| --- | --- | --- |
| HTTP status | `200 OK` on 15/15 URLs | Zero redirects or 4xx/5xx errors |
| `robots` meta / `X-Robots-Tag` | `noindex, nofollow` on 15/15 URLs | Expected on staging (`ALLOW_INDEXING=false`) |
| `canonical` tag | Points to `https://vidload.in/...` on 15/15 URLs | Intentional cross-host canonical to production |
| Duplicate `<title>` | `0` pages in `0` groups | All 15 checked titles are unique |
| Duplicate `<meta name="description">` | `0` pages in `0` groups | All 15 checked descriptions are unique |
| Short meta description (`< 50` chars) | `1` page: `/privacy-policy/` (`49` chars) | `"Minimal-data privacy policy template for VIDLOAD."` |
| Missing Open Graph `og:title` / `og:image` | `5/5` checked localized URLs (`/ar/`, `/ur/`, `/es/`, `/hi/`, `/pt-br/`) | Extended check confirmed `0/14` non-English locales emit `og:title` or `og:image` |
| Word count range (SSR HTML) | `342–371` words on tool/homepages; `252` on `/faq/`; `157–172` on info pages | Content is server-rendered (not thin `< 150` words) |

---

## 2. Independent JSON-LD Validation (`json.loads()` via `tmp/check-jsonld-live.py`)

Every `<script type="application/ld+json">` block on the live staging pages was extracted and independently parsed with Python's `json.loads()` and recursively scanned for prohibited `aggregateRating` or `review` fields.

### 2.1 Required 5-URL Verification Matrix

| Live URL | HTML `lang` | `dir` | `hreflang` count | JSON-LD Blocks Parsed (`json.loads`) | Parse Errors | Fake `aggregateRating` / `review` | Schema `@type` Inventory |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `https://vidload-amber.vercel.app/` | `en` | `ltr` | `16` | `5 / 5` valid | `0` | `0` | `Organization`, `WebSite`, `WebApplication`, `BreadcrumbList`, `FAQPage` |
| `https://vidload-amber.vercel.app/instagram-reels-downloader/` | `en` | `ltr` | `16` | `4 / 4` valid | `0` | `0` | `Organization`, `WebApplication`, `BreadcrumbList`, `FAQPage` |
| `https://vidload-amber.vercel.app/youtube-creator-download-guide/` | `en` | `ltr` | `16` | `4 / 4` valid | `0` | `0` | `Organization`, `WebApplication`, `BreadcrumbList`, `FAQPage` |
| `https://vidload-amber.vercel.app/ar/` | `ar` | `rtl` | `16` | `5 / 5` valid | `0` | `0` | `Organization`, `WebSite`, `WebApplication`, `BreadcrumbList`, `FAQPage` |
| `https://vidload-amber.vercel.app/ur/` | `ur` | `rtl` | `16` | `5 / 5` valid | `0` | `0` | `Organization`, `WebSite`, `WebApplication`, `BreadcrumbList`, `FAQPage` |

### 2.2 Extended Verification (Additional Tool & Info Pages + All 15 Locales)

- `/instagram-video-downloader/`, `/facebook-video-downloader/`, `/snapchat-video-downloader/`: `4 / 4` valid JSON-LD blocks each (`Organization`, `WebApplication`, `BreadcrumbList`, `FAQPage`), `0` parse errors, `0` fake ratings/reviews, `16` `hreflang` links each.
- `/faq/`: `1 / 1` valid JSON-LD block (`FAQPage` with 7 visible Q&A items), `0` parse errors, `0` fake ratings/reviews, `0` `hreflang` links.
- `/about/`, `/privacy-policy/`, `/terms-of-service/`: `0` JSON-LD blocks (`0` parse errors), `0` `hreflang` links.
- All 15 locale homepages (`/`, `/hi/`, `/es/`, `/pt-br/`, `/id/`, `/ar/`, `/fr/`, `/de/`, `/tr/`, `/ru/`, `/bn/`, `/ur/`, `/vi/`, `/th/`, `/ja/`): `5 / 5` valid JSON-LD blocks each, `0` parse errors, `0` fake ratings/reviews, `16` `hreflang` links each.

### 2.3 Schema Findings & Gaps

1. **Wrong primary schema type on `/youtube-creator-download-guide/`:** Emits `WebApplication` (`"name": "Download Your Own YouTube Videos — VIDLOAD"`) even though the page renders an informational creator export card linking to YouTube Studio and Google Takeout rather than an interactive downloader tool. It should emit `Article` / `TechArticle` (and optionally `HowTo` for non-Google consumers) instead of `WebApplication`.
2. **No `HowTo` schema anywhere on the site:** The 3-step `"From link to file in three steps."` section and the YouTube Studio / Google Takeout export steps have no `HowTo` structured data. Note per December 2026 Google Search Central guidelines: `HowTo` and `FAQPage` earn no Google Search rich results (Google removed `FAQPage` rich-result documentation in June 2026), so `FAQPage` is harmless to retain for AI/third-party parsers while `HowTo` is optional for non-Google consumers.
3. **`WebApplication` lacks `offers` (`price: "0"`):** `apps/web/app/components/json-ld.tsx` emits `isAccessibleForFree: true`, `applicationCategory: "MultimediaApplication"`, `operatingSystem: "Any (Web Browser)"`, but omits an `offers` object (`@type: "Offer"`, `price: "0"`, `priceCurrency: "USD"`), which `SoftwareApplication`/`WebApplication` rich-result validators commonly check.
4. **Hardcoded `"inLanguage": "en"` in `WebSite` schema on localized routes:** On `/ar/`, `/ur/`, and all other localized homepages, `webSiteSchema()` outputs `"inLanguage": "en"` instead of the active locale (`t.htmlLang`).
5. **Untranslated English `FAQPage` JSON-LD on all 14 non-English locales:** Because `EN_STRINGS.faq1Q..faq4A` are not overridden in `apps/web/app/lib/i18n.ts`, `/ar/`, `/ur/`, and all other non-English pages emit English `Question`/`Answer` text in both the visible DOM and `FAQPage` JSON-LD while declaring `html lang="ar"` / `lang="ur"`.
6. **Home `BreadcrumbList` has a single 1-item entry (`VIDLOAD`):** Single-item breadcrumbs on `/` add minimal value compared to `WebSite` + `Organization` + `WebApplication`.

---

## 3. Direct-Answer & AEO Readiness Assessment

| Criterion (`on-page-seo` / AEO Checklist) | Current Live Status | Evidence / Gap |
| --- | --- | --- |
| Important text in SSR HTML | **PASS** | `342–371` words on tool/home pages; `252` on `/faq/`; `nosnippet`/`max-snippet:0` absent |
| Single clear `<h1>` matching `<title>` | **PARTIAL** | `/` `<h1>` is `"Download videos in one click."` vs `<title>` `"VIDLOAD — Online Video & Media Downloader"`; `/youtube-creator-download-guide/` `<h1>` is `"Download Your Own YouTube Videos"` vs `<title>` `"Official YouTube Creator Download Guide \| VIDLOAD"`. Tool pages match closely. |
| Answer-first intro (`<= 100` words under `<h1>`) | **PARTIAL** | Tool pages have a 1-sentence hero subtitle (`15–22` words) plus interactive widget, not a concise direct-answer paragraph explaining supported formats, boundaries, and speed/TTL (`90s` grant expiry). |
| Question-phrased `<h2>` subheadings | **FAIL** | Current `<h2>`s are generic statements (`"From link to file in three steps."`, `"Supported platforms"`, `"Common questions"`), not user-asked PAA/fan-out questions. |
| Visible FAQ answers & `<details>` state | **PARTIAL** | On `/faq/`, `<details open>` keeps all 7 answers expanded in DOM. On `ToolLandingView` (home + 5 tool pages), all 4 `<details>` are collapsed by default and identical across every platform page. |
| Concrete fact tables (limits, formats, TTLs, dates) | **FAIL** | Zero comparison/spec tables on any page. Key facts (MP4/JPEG/PNG output, `90s` signed grant expiry, `60s` sample TTL, no-login boundary, YouTube Studio vs Takeout comparison) are scattered across prose or FAQ only. |
| Named author / E-E-A-T date stamp | **FAIL** | No visible `"Last updated"` date, `dateModified`, or author/maintainer attribution on guides (`/youtube-creator-download-guide/` or `/faq/`). |

---

## 4. Cannibalization Audit: `/` vs `/instagram-reels-downloader/` vs `/instagram-video-downloader/`

| Dimension | `/` (Home) | `/instagram-reels-downloader/` | `/instagram-video-downloader/` | Overlap / Risk |
| --- | --- | --- | --- | --- |
| `<title>` | `VIDLOAD — Online Video & Media Downloader` (41 chars) | `Instagram Reels Downloader — Real Previews \| VIDLOAD` (52 chars) | `Instagram Video, Photo & Carousel Downloader \| VIDLOAD` (54 chars) | Titles are distinct and well-scoped. |
| `<h1>` | `Download videos in one click.` | `Instagram Reels Downloader` | `Instagram Video & Photo Downloader` | H1s are distinct. |
| `og:title` | `VIDLOAD — Online Video & Media Downloader` | `VIDLOAD — Online Video & Media Downloader` | `VIDLOAD — Online Video & Media Downloader` | **COLLISION:** Subpages inherit homepage `og:title` and `og:description` from `apps/web/app/(en)/layout.tsx`. |
| `supportedHint` | None | `instagram.com/reel/..., instagram.com/reels/..., instagram.com/share/reel/...` | `instagram.com/p/..., instagram.com/tv/..., instagram.com/reel/..., instagram.com/share/...` | **OVERLAP:** `/instagram-video-downloader/` explicitly claims `instagram.com/reel/...` URLs. |
| Body sections (`#how-it-works`, `#platforms`, `#faq`) | Identical 3 steps + identical 4-platform list + identical 4 FAQs | Identical 3 steps + identical 4-platform list + identical 4 FAQs | Identical 3 steps + identical 4-platform list + identical 4 FAQs | **HIGH SIMILARITY:** ~85%+ of visible body text and `FAQPage` JSON-LD is identical across all 3 URLs. |
| Header nav visibility | Linked via brand logo | Linked in `SiteHeader` (`IG Reels`) | **OMITTED** from `SiteHeader` top nav (`navIgVideo` only appears in hero `platform-tabs`) | `/instagram-video-downloader/` gets fewer top-chrome links than Reels/FB/Snap/YT. |

**Cannibalization diagnosis:**
- Between `/` and the two Instagram pages: `/` currently targets generic multi-platform download intent, which is healthy, **except** the shared `#faq` and `#how-it-works` copy never differentiates `/` as the multi-platform hub vs platform-specific workflows.
- Between `/instagram-reels-downloader/` and `/instagram-video-downloader/`: High semantic overlap because (1) `/instagram-video-downloader/` explicitly lists `instagram.com/reel/...` in its `supportedHint`, (2) both pages render identical `How it works` steps and identical generic FAQs (including Facebook/Snapchat/YouTube questions on Instagram landing pages), and (3) both share the exact same `og:title` and `og:description`.

---

## 5. Specific AEO Recommendations

1. **Deduplicate platform landing pages to eliminate `/instagram-reels-downloader/` vs `/instagram-video-downloader/` cannibalization:**
   - Scope `/instagram-reels-downloader/` strictly to `/reel/`, `/reels/`, and `/share/reel/` vertical clips (MP4 video + audio-only option, Reels-specific FAQ items, and a contextual link to `/instagram-video-downloader/` for `/p/` photos and carousels).
   - Scope `/instagram-video-downloader/` strictly to `/p/`, `/tv/`, feed photos, and multi-item carousels (removing `instagram.com/reel/...` from `supportedHint` and adding a direct callout linking Reels users to `/instagram-reels-downloader/`).
   - Replace the shared 4-question FAQ block on platform pages with **4 platform-specific FAQs per tool** (keeping the general cross-platform questions on `/` and `/faq/`).
2. **Add answer-first summaries, question `<h2>`s, and a spec/comparison table:**
   - Add a `40–70` word direct-answer summary below the tool widget / guide intro stating exact supported URL patterns, output formats (`MP4`, `JPEG/PNG`), `90`-second signed link expiry, and zero-password policy.
   - Add a concrete attribute table on `/` (comparing Instagram Reels, Instagram Posts/Carousels, Facebook Videos/Reels, Snapchat Spotlight, and YouTube Creator Exports) and a `YouTube Studio vs Google Takeout` comparison table on `/youtube-creator-download-guide/`.
3. **Fix schema accuracy without violating truthful-claim rules:**
   - Change `/youtube-creator-download-guide/` primary schema from `WebApplication` to `Article` (or `TechArticle`) with `dateModified` and `author`/`publisher: Organization (VIDLOAD)`.
   - Add `offers: { "@type": "Offer", "price": "0", "priceCurrency": "USD" }` to `WebApplication` on interactive tool pages (only where an actual tool exists).
   - Pass active `t.htmlLang` into `webSiteSchema(SITE_URL, t.htmlLang)` on localized homepages instead of hardcoding `"en"`.
   - Keep zero `AggregateRating` / `Review` markup until verified user reviews exist on-page.
4. **Fix Open Graph overrides & `/privacy-policy/` meta description:**
   - Add page-specific `openGraph: { title, description, url }` to every English tool/guide/info page so subpages stop inheriting the homepage `og:title`.
   - Expand `/privacy-policy/` meta description from `49` chars to `110–155` chars (e.g., `"Read VIDLOAD's minimal-data privacy policy: 90-second download grant expiry, zero social passwords stored, and no third-party ad trackers."`).
5. **Audit `/about/` `robots` directive before production launch:**
   - `apps/web/app/(en)/about/page.tsx` currently hardcodes `robots: { index: false, follow: false }` instead of `ALLOW_INDEXING`, which would block indexing even after production launch.
