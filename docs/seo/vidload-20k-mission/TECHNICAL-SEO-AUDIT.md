# VIDLOAD.IN V8.0 — Technical SEO Audit

**Audit Date:** 2026-12-26 (`2026-12-26 02:46 IST`)  
**Audited Staging Origin:** `https://vidload-amber.vercel.app/`  
**Target Production Domain:** `https://vidload.in/` (`PENDING_DOMAIN_AND_GSC_ACCESS`)  
**Auditor Role:** `technical-seo` (read-only live probes + codebase configuration review)  
**Raw Evidence Artifacts:**
- Crawler script: [`tmp/crawl-v8-urls.py`](file:///c:/Users/9823a/Desktop/Vidload/tmp/crawl-v8-urls.py)
- Live crawl JSON: [`tmp/crawl-v8-results.json`](file:///c:/Users/9823a/Desktop/Vidload/tmp/crawl-v8-results.json)
- URL inventory (106 rows): [`URL-TRACKER.csv`](file:///c:/Users/9823a/Desktop/Vidload/docs/seo/vidload-20k-mission/URL-TRACKER.csv)
- Indexing policy matrix: [`INDEXING-TRACKER.csv`](file:///c:/Users/9823a/Desktop/Vidload/docs/seo/vidload-20k-mission/INDEXING-TRACKER.csv)

---

## Executive Summary

| Check Area | Staging Result | Production Readiness Status |
| --- | --- | --- |
| Staging Indexation Safety | `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow">`, `robots.txt` `Disallow: /`, empty `sitemap.xml` | **PASS** (staging safely shielded) |
| Live API Health (`/api/health/`) | **`502 Bad Gateway`** (`X-Vercel-Error: DNS_HOSTNAME_NOT_FOUND`); `/api/health` returns `308` -> `/api/health/` | **CRITICAL BLOCKER** (API origin `api.vidload.in` unresolved in DNS) |
| Route Enumeration & Live Crawl | `106` routes enumerated (`105` public/build + `/dev-lab/`); `104` returned HTTP `200`, `2` Next.js fallback templates (`/_not-found`, `/_global-error`) returned `308` -> `404`/`500` | **PASS** on routing availability |
| Canonical & `hreflang` Reciprocity | `0` errors across all `90` multilingual home/tool pages (`15` locales + `x-default` = `16` alternates each); RTL `dir="rtl"` verified on `/ar/` and `/ur/` | **PASS** on 90 money pages; **FAIL** on `/dev-lab/` leak |
| Sitemap vs. `noindex` Consistency | `sitemap.ts` includes `/about/`, `/contact/`, `/copyright/` in prod mode, but those 3 pages have hardcoded `noindex, nofollow` | **HIGH ISSUE** (fix before `ALLOW_INDEXING=true`) |
| Localized SEO Metadata & OG | `84` localized `/[locale]/...` pages lack `og:title`/`og:image`; `51` localized tool pages reuse English fallback `metaTitle`/`metaDesc` | **MEDIUM ISSUE** |
| HTTPS / HSTS & Security Headers | HTTPS + `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, CSP, `X-Frame-Options: DENY` | **PASS** on apex staging; `www` TLS mismatch expected on `.vercel.app` |
| Trailing Slash & `404` Behavior | Unknown paths with `/` return `404`; without `/` return `308` first before `404` | **LOW ISSUE** (minor crawl-waste / soft-404 flag in `site_check.py`) |
| GSC & Domain Verification | Not yet connected to `vidload.in` | **`PENDING_DOMAIN_AND_GSC_ACCESS`** |

---

## 1. Automated Triage (`site_check.py audit`) & Endpoint Header Inspection

Command executed:
```powershell
python tmp/seo-agent-pack/SEO-Agent-Pack/technical-seo/scripts/site_check.py audit https://vidload-amber.vercel.app/
```

### 1.1 Exact Endpoint Status & Header Matrix

| Path | HTTP Status | `Location` | `X-Robots-Tag` | `Content-Type` | Key Observations |
| --- | --- | --- | --- | --- | --- |
| `/` | `200` | — | `noindex, nofollow` | `text/html; charset=utf-8` | Self-canonical `https://vidload.in/`, 16 `hreflang` links, `<html lang="en" dir="ltr">`, HSTS + CSP active |
| `/robots.txt` | `200` | — | `noindex, nofollow` | `text/plain; charset=utf-8` | `27 bytes`: `User-Agent: *\nDisallow: /\n\n` (`0` `Sitemap:` lines on staging) |
| `/sitemap.xml` | `200` | — | `noindex, nofollow` | `application/xml` | Empty `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>` |
| `/llms.txt` | `200` | — | `noindex, nofollow` | `text/plain; charset=utf-8` | Experimental AI discovery text referencing `https://vidload.in/` key URLs & truthful boundaries |
| `/icon.svg` | `200` | — | `noindex, nofollow` | `image/svg+xml` | `32x32` SVG (`viewBox="0 0 32 32"`); `/favicon.ico` returns `404` |
| `/api/health` | `308` | `/api/health/` | *(absent)* | `text/plain` | Next.js `trailingSlash: true` redirects before API rewrite |
| `/api/health/` | **`502`** | — | `noindex, nofollow` | `text/plain; charset=utf-8` | `X-Vercel-Error: DNS_HOSTNAME_NOT_FOUND` |
| `/ar/` | `200` | — | `noindex, nofollow` | `text/html; charset=utf-8` | `<html lang="ar" dir="rtl">`, self-canonical `https://vidload.in/ar/`, 16 `hreflang` links, no OG tags |
| `/ur/` | `200` | — | `noindex, nofollow` | `text/html; charset=utf-8` | `<html lang="ur" dir="rtl">`, self-canonical `https://vidload.in/ur/`, 16 `hreflang` links, no OG tags |
| `/dev-lab/` | `200` | — | `noindex, nofollow` | `text/html; charset=utf-8` | `<meta name="robots" content="noindex, nofollow">`, **leaks** `canonical=https://vidload.in/` + 16 home `hreflang`s |
| `/non-existent-route-check/` | `404` | — | `noindex, nofollow` | `text/html; charset=utf-8` | True `404` custom `GlobalNotFound` page; `/instagram/video/` also returns `404` |
| `/non-existent-route-check` | `308` | `/non-existent-route-check/` | *(absent)* | `text/plain` | `308` emitted before `404` check due to `trailingSlash: true` |

### 1.2 Bot User-Agent Parity (`site_check.py`)

Spoofed user-agent checks against `https://vidload-amber.vercel.app/` returned HTTP `200` uniformly across `Browser`, `Googlebot`, `bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `Claude-SearchBot`, `Claude-User`, `ClaudeBot`, `PerplexityBot`, `Perplexity-User`, `Applebot`, and `CCBot`. No CDN/WAF bot-blocking discrepancy exists at the HTTP layer.

---

## 2. Critical & High-Severity Findings

### [CRITICAL] Live `/api/health/` Returns `502 DNS_HOSTNAME_NOT_FOUND`
- **Observed Evidence:**
  - `GET https://vidload-amber.vercel.app/api/health` -> `308` (`Location: /api/health/`)
  - `GET https://vidload-amber.vercel.app/api/health/` -> `502 Bad Gateway`, header `X-Vercel-Error: DNS_HOSTNAME_NOT_FOUND`, body `DNS_HOSTNAME_NOT_FOUND`.
- **Root Cause (Verified in Code & Live Headers):**
  - The live `Content-Security-Policy` header on `/` includes `img-src 'self' data: https: https://api.vidload.in; media-src 'self' https: https://api.vidload.in; connect-src 'self' https://api.vidload.in;`.
  - In [`apps/web/next.config.ts`](file:///c:/Users/9823a/Desktop/Vidload/apps/web/next.config.ts), `VIDLOAD_API_ORIGIN` injects those exact CSP origins and enables the rewrite `{ source: '/api/:path*', destination: '${apiOrigin}/:path*' }`.
  - Therefore, the Vercel `vidload-amber` deployment has `VIDLOAD_API_ORIGIN=https://api.vidload.in` configured, and Vercel Edge attempts to proxy `/api/health/` to `https://api.vidload.in/health/`, which fails DNS resolution because `api.vidload.in` is not yet live in DNS.
  - Additionally, `/api/health` hits Next.js's `trailingSlash: true` `308` redirect before reaching the rewrite, and `apps/web/app/api/health/route.ts` is bypassed while `VIDLOAD_API_ORIGIN` rewrite is active.
- **Impact:** Functional tool submissions on staging fail API connectivity; search/monitoring bots hitting `/api/` see `502` server errors (though `/api/` will be disallowed in production `robots.txt`).
- **Recommended Fix:** Provision the backend API host and DNS for `api.vidload.in` (or point `VIDLOAD_API_ORIGIN` on staging to the live staging API deployment URL, or remove `VIDLOAD_API_ORIGIN` if using the Next.js App Router `/api/*` handlers directly), and exclude `/api/:path*` from trailing-slash 308 redirects if an API endpoint expects `/api/health` without trailing slash.

### [HIGH] Production Sitemap Includes Three Hardcoded-`noindex` Pages
- **Observed Evidence:**
  - [`apps/web/app/sitemap.ts`](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/sitemap.ts#L25-L32) unconditionally emits `/about/`, `/contact/`, `/faq/`, `/privacy-policy/`, `/terms-of-service/`, `/copyright/`, `/disclaimer/` whenever `NEXT_PUBLIC_ALLOW_INDEXING === 'true'`.
  - However, live HTML inspection and source files confirm hardcoded `robots: { index: false, follow: false }` on:
    - [`apps/web/app/(en)/about/page.tsx`](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/(en)/about/page.tsx#L7)
    - [`apps/web/app/(en)/contact/page.tsx`](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/(en)/contact/page.tsx#L7)
    - [`apps/web/app/(en)/copyright/page.tsx`](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/(en)/copyright/page.tsx#L7)
- **Impact:** Once `NEXT_PUBLIC_ALLOW_INDEXING=true` is enabled for production, Google Search Console will flag "Submitted URL marked 'noindex'" errors for `/about/`, `/contact/`, and `/copyright/`.
- **Recommended Fix (requires approval before editing):** Either remove `/about/`, `/contact/`, `/copyright/` from `sitemap.ts` until owner placeholders (`[OWNER CONTACT PENDING]`, `[OWNER COPYRIGHT AGENT PENDING]`) are replaced, OR switch their `robots` metadata to `ALLOW_INDEXING` once copy is finalized for production.

---

## 3. Staging `noindex`, `robots.txt`, `sitemap.xml`, and `llms.txt`

1. **Staging `noindex` Verification:**
   - Every `200` and `404` Next.js response on `vidload-amber.vercel.app` carries HTTP header `X-Robots-Tag: noindex, nofollow` (set in `apps/web/next.config.ts` when `NEXT_PUBLIC_ALLOW_INDEXING !== 'true'`).
   - All `100` HTML pages also emit `<meta name="robots" content="noindex, nofollow"/>` in `<head>`.
   - Note: `308` redirect hops (e.g., `/ar`, `/api/health`, `/non-existent-route-check`) do **not** include `X-Robots-Tag`, though their target URLs do.
2. **`robots.txt` Analysis (`apps/web/app/robots.ts`):**
   - Staging serves `User-Agent: *\nDisallow: /\n\n` (`27` bytes, HTTP `200`) with `0` `Sitemap:` lines.
   - Production branch (`ALLOW_INDEXING=true`) outputs `Allow: /`, `Disallow: ['/api/']`, `Sitemap: https://vidload.in/sitemap.xml`, and `Host: https://vidload.in`.
   - Note: On staging, `Disallow: /` prevents crawling while `X-Robots-Tag: noindex, nofollow` prevents indexing if discovered via external links. Before production launch, decide AI-crawler policy (currently `*` allows Googlebot, GPTBot, ClaudeBot, PerplexityBot alike).
3. **`sitemap.xml` Analysis (`apps/web/app/sitemap.ts`):**
   - Staging serves an empty `<urlset>` (`200`, `application/xml`), which is correct for `noindex` staging.
   - Production branch emits `90` multilingual tool/home entries + `7` English info/legal entries = `97` URLs with `<xhtml:link rel="alternate" hreflang="...">` alternates on the `90` tool/home entries.
   - Uses static `LAST_MOD = '2026-12-24'` (good: not dynamically generated per build timestamp, though update `LAST_MOD` only when real page content changes).
4. **`llms.txt` Analysis (`apps/web/app/llms.txt/route.ts`):**
   - Returns HTTP `200` (`text/plain; charset=utf-8`), listing `10` key `https://vidload.in/` pages and accurate capability boundaries. Google Search ignores `llms.txt` per Google's AI optimization guide (Dec 2026); harmless for AI assistants that optionally read it.

---

## 4. Trailing-Slash (`308`), HTTPS/HSTS, Security Headers & Favicon

1. **Trailing-Slash `308` Behavior (`trailingSlash: true` in `next.config.ts`):**
   - Probed non-trailing-slash URLs (`/ar`, `/ur`, `/faq`, `/es/descargar-reels-instagram`, `/dev-lab`, `/api/health`, `/non-existent-route-check`) all returned single-hop `308 Permanent Redirect` to their trailing-slash equivalent.
   - **Caveat (`site_check.py` soft-404 warning):** Because `trailingSlash: true` normalizes the path before route matching, non-existent URLs without a trailing slash (`/non-existent-route-check`) return `308` -> `/non-existent-route-check/` -> `404` instead of an immediate `404`. Low severity for normal links, but adds 1 extra hop for misspelled backlinks without `/`.
   - All internal `<Link href>` values, `canonical` tags, `hreflang` alternates, and `sitemap.ts` URLs consistently use trailing slashes (`100%` signal alignment).
2. **HTTPS, Host Variants & HSTS:**
   - `http://vidload-amber.vercel.app/` -> `308` -> `https://vidload-amber.vercel.app/` (`200`).
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (2-year preload-ready HSTS).
   - `http://www.vidload-amber.vercel.app/` and `https://www.vidload-amber.vercel.app/` fail TLS verification (`HOSTNAME_MISMATCH`) because `.vercel.app` wildcard certs do not cover nested `www.*.vercel.app` subdomains. **Action for production:** when attaching `vidload.in` on Vercel, configure `www.vidload.in` -> `301`/`308` redirect to apex `https://vidload.in/` (or vice versa) with valid TLS on both hosts.
3. **Favicon & Icons:**
   - All `100` HTML pages link `<link rel="icon" href="/icon.svg?icon.0anrqwkm78t1m.svg" sizes="any" type="image/svg+xml"/>`.
   - `/icon.svg` returns HTTP `200` (`image/svg+xml`), `width="32" height="32"`.
   - `/favicon.ico` returns HTTP `404` (`text/html; charset=utf-8`). Google's favicon guidance recommends square icons in multiples of `48x48` px (or scalable SVG + PNG/ICO fallback) so Search/browser fallback requests to `/favicon.ico` do not 404.

---

## 5. Canonical, `hreflang` Reciprocity, Metadata & `/dev-lab/` Isolation

Full 106-route crawl (`tmp/crawl-v8-urls.py --mode all`) findings:

1. **Multilingual Canonical & `hreflang` Reciprocity (90 Home + Tool Pages):**
   - **0 reciprocity errors** and **0 canonical mismatches** across all `90` routes (`15` locales × `6` page types).
   - Every page emits a self-referencing canonical pointing to `https://vidload.in/...` and `16` `<link rel="alternate">` tags (`en`, `hi`, `es`, `pt-BR`, `id`, `ar`, `fr`, `de`, `tr`, `ru`, `bn`, `ur`, `vi`, `th`, `ja`, `x-default` -> `https://vidload.in/...`).
   - All `15` `<html lang="...">` and `dir` attributes matched expectations (`ar` and `ur` verified `dir="rtl"`).
   - Note: While on `vidload-amber.vercel.app`, canonicals point cross-domain to `https://vidload.in/...`. This is intentional for `SITE_URL` config under staging `noindex`, and ensures staging URLs are never preferred over production.
2. **[MEDIUM] `/dev-lab/` Isolation Leak:**
   - `/dev-lab/` correctly sets `robots: { index: false, follow: false }`, emits `X-Robots-Tag: noindex, nofollow`, and is excluded from `SiteHeader`, `SiteFooter`, and `sitemap.ts`.
   - **Defect:** Because `/dev-lab/` sits under `apps/web/app/(en)/`, it inherits `alternates: { canonical: '/', languages: buildHreflangAlternates('home', SITE_URL) }` and `openGraph.url: 'https://vidload.in'` from `(en)/layout.tsx`.
   - **Fix:** Explicitly clear `alternates` (or omit home canonical/hreflang) in `apps/web/app/(en)/dev-lab/page.tsx` so an internal `noindex` diagnostics route does not emit homepage canonical/`hreflang` signals.
3. **[MEDIUM] Missing Open Graph Metadata on All 84 Localized Pages:**
   - `apps/web/app/(en)/layout.tsx` sets `openGraph` and `twitter` metadata, so the `6` English home/tool pages and `9` info pages emit `og:title` / `og:image`.
   - `apps/web/app/[locale]/layout.tsx` omits `openGraph` / `twitter` metadata, leaving all `84` non-English pages without `og:title` or `og:image`.
4. **[MEDIUM] Duplicate English Fallback Titles & Descriptions Across Locales:**
   - `makeStrings()` in `apps/web/app/lib/i18n.ts` falls back to `EN_STRINGS.toolTitles` when a locale does not override a tool's `metaTitle` / `metaDesc`.
   - Across all `106` routes, live HTML parsing found **6 duplicate title groups** and **5 duplicate meta description groups**:
     - `youtube-guide`: identical English `metaTitle` & `metaDesc` across all `15` locales (`14` non-English duplicates).
     - `instagram-video`, `facebook-video`, `snapchat-video`: identical English `metaTitle` & `metaDesc` on `en`, `fr`, `de`, `tr`, `ru`, `bn`, `ur`, `vi`, `th`, `ja` (`9` non-English duplicates each).
     - `instagram-reels`: identical English `metaTitle` & `metaDesc` on `en`, `bn`, `ur`, `vi`, `th`, `ja` (`5` non-English duplicates).
     - `/privacy/` and `/privacy-policy/` share the exact title `'Privacy Policy — VIDLOAD'` (low impact because `/privacy/` is `noindex` + canonical `/privacy-policy/`).
   - **Fix:** Translate `toolTitles` `metaTitle` and `metaDesc` for all `5` tools across all `14` non-English locales in `i18n.ts`, and consider replacing `/privacy/` and `/terms/` `200` alias pages with `301`/`308` redirects to `/privacy-policy/` and `/terms-of-service/`.

---

## 6. Web Performance & Core Web Vitals Notes (`web-perf`)

- **Measurement Boundary (Honest Disclosure):** Chrome DevTools MCP trace tools (`performance_start_trace`, `performance_analyze_insight`) were not available/executed in this session, so live field/trace LCP, INP, and CLS values on `https://vidload-amber.vercel.app/` were not measured directly and are not fabricated here.
- **Observed Static & Network Performance Characteristics:**
  - **Render-blocking & Fonts:** `0` external Google Fonts or third-party font stylesheet calls (`fonts: []` in `/` HTML). Styling loads via a single Next.js immutable CSS chunk (`/_next/static/immutable/chunks/0hblotojczxku.css`).
  - **Caching Headers:** HTML routes serve `Cache-Control: public, max-age=0, must-revalidate` (standard Next.js SSG/Vercel edge revalidation); static JS/CSS chunks reside under `/_next/static/immutable/`.
  - **Third-Party Scripts:** Zero ad scripts, zero analytics tags active (`NEXT_PUBLIC_GA4_ID` unset), keeping main-thread JS overhead minimal.

---

## 7. Google Search Console (GSC) & Production Launch Readiness Checklist

Current GSC Status: **`PENDING_DOMAIN_AND_GSC_ACCESS`** (`vidload.in` domain cutover and Search Console property verification not yet performed).

### Pre-Launch Blocking Fixes (Before Setting `NEXT_PUBLIC_ALLOW_INDEXING=true`)
- [ ] **Fix `/api/health/` `502 DNS_HOSTNAME_NOT_FOUND`:** Provision `api.vidload.in` DNS/backend or align `VIDLOAD_API_ORIGIN` / App Router `/api/*` routing; verify `GET /api/health/` returns `200`.
- [ ] **Resolve `sitemap.ts` vs. `noindex` conflict:** Remove `/about/`, `/contact/`, `/copyright/` from `apps/web/app/sitemap.ts` OR finalize owner contact copy and switch their `robots` to `ALLOW_INDEXING`.
- [ ] **Isolate `/dev-lab/` metadata:** Remove inherited home `canonical` and `16` `hreflang` alternates from `apps/web/app/(en)/dev-lab/page.tsx`.
- [ ] **Add localized `toolTitles` (`metaTitle`/`metaDesc`) & `openGraph` metadata:** Eliminate the `51` English-fallback duplicate tool titles/descriptions in `i18n.ts` and add localized `openGraph` tags in `[locale]/layout.tsx` + `[locale]/[toolSlug]/page.tsx`.
- [ ] **Add `/favicon.ico` (48x48) & `48x48` PNG/SVG icon:** Prevent `404` on `/favicon.ico` and satisfy Google Search favicon sizing recommendations.
- [ ] **Finalize AI Crawler Policy:** Confirm whether `robots.ts` should allow all crawlers (`Preset A`) or block training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `Applebot-Extended` — `Preset B`).

### Domain Cutover & GSC Go-Live Gates
- [ ] Attach `vidload.in` and `www.vidload.in` in Vercel; verify `https://www.vidload.in/` `301`/`308` redirects cleanly to `https://vidload.in/` with valid TLS.
- [ ] Set `NEXT_PUBLIC_SITE_URL=https://vidload.in` and `NEXT_PUBLIC_ALLOW_INDEXING=true` on production ONLY (`vidload-amber.vercel.app` preview/staging must keep `NEXT_PUBLIC_ALLOW_INDEXING=false`).
- [ ] Verify post-deploy live headers on `https://vidload.in/`:
  - `X-Robots-Tag: noindex` is **absent** on public pages, **present** on `/dev-lab/` and `/api/*`.
  - `/robots.txt` shows `Allow: /`, `Disallow: /api/`, and `Sitemap: https://vidload.in/sitemap.xml`.
  - `/sitemap.xml` lists all indexable canonical URLs (zero `noindex` URLs).
- [ ] Verify Domain Property (`sc-domain:vidload.in`) in Google Search Console via DNS TXT record + Bing Webmaster Tools.
- [ ] Submit `https://vidload.in/sitemap.xml` in GSC; run URL Inspection on `/`, `/ar/`, `/es/descargar-reels-instagram/`, `/instagram-reels-downloader/`, and `/dev-lab/` (confirming `/dev-lab/` remains excluded).
- [ ] Monitor GSC **Pages** report, **Crawl Stats**, and **Core Web Vitals** daily for 14 days post-launch.
