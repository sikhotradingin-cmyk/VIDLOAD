# Technical SEO audit — Project Global Domination V5.0

Audited 2026-12-24 UTC using `SEO-Agent-Pack/technical-seo/scripts/site_check.py`, `on-page-seo/scripts/onpage_check.py`, and Lighthouse `13.9.1`.
Raw evidence: [site-check.md](../evidence/v5/site-check.md), [onpage-check.md](../evidence/v5/onpage-check.md).

## 1. Pre-release crawl results (12 sampled routes + 105 static pages built)
- **Duplicate titles:** **`0`**
- **Duplicate meta descriptions:** **`0`**
- **Broken internal links:** **`0`**
- **Unpublished social route `/instagram/video/`:** **`404`** (intentional)
- **Experimental `/llms.txt`:** HTTP **`200`** (`text/plain`)
- **Staging safety:** `X-Robots-Tag: noindex, nofollow`, `robots.txt` `Disallow: /`, empty `sitemap.xml` — all controlled by `NEXT_PUBLIC_ALLOW_INDEXING` (`false` locally/preview, set `true` only on owner-approved production launch).
- **Fixes applied from crawler findings:**
  - Expanded `/about/` title from `13` chars to `About VIDLOAD — Authorized Media Utilities & Boundaries`.
  - Added default Open Graph image metadata (`/icon.svg`) in `apps/web/app/layout.tsx`.
  - Verified `site_check.py`'s `308` on non-trailing-slash random paths comes from Next.js `trailingSlash: true` redirecting before `404`; trailing-slash missing paths return true `404`.
- **Production-only items (expected missing locally):** HTTPS/HSTS header (applied by Vercel/TLS in production), `www`/`non-www` 301 redirect, and active `sitemap.xml` entries once `NEXT_PUBLIC_ALLOW_INDEXING=true`.

## 2. Schema.org types verified on crawled pages
- Home (`/` & 14 localized homepages): `Organization`, `WebSite`, `WebApplication`, `BreadcrumbList`, `FAQPage`
- Tool pages (5 English + 70 localized): `Organization`, `WebApplication`, `BreadcrumbList`, `FAQPage`
- `/faq/`: `FAQPage`
- Zero fake `aggregateRating` or `review` markup.
