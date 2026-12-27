# VIDLOAD.IN — V10.0 Changelog

## 2026-12-27 — Project Titan V10.0
- **Infrastructure & API (Agent 1):**
  - Added tracking-parameter normalization (`utm_*`, `igsh`, `igshid`, `fbclid`, `si`, `ref`, `mibextid`) preserving media IDs (`v=`) in `apps/web/app/lib/api-runtime.ts`.
  - Added Cobalt `picker` carousel support (capped at 20 items, validated URLs/thumbs/audio, stateless AES-256-GCM grants).
  - Added 1 bounded transient retry (`400ms` delay) on Cobalt HTTP `502`/`503`/`504`.
  - Upgraded `/api/health/` with `liveness`, `readiness`, and `verifiedMedia: false`; providers never report `'available'` when Cobalt is unconfigured/unreachable.
  - Added permanent `308` redirect from `www.vidload.in` → `https://vidload.in/:path*` in `apps/web/next.config.ts`.
  - Updated `robots.ts` (disallow `/api/`, `/dev-lab/` when indexing enabled) and `sitemap.ts` (exclude `noindex` `/contact/`, `/copyright/`).
  - Added single-VPS production deployment stack under `deploy/all-in-one/`.
- **Design, Brand & Favicons (Agent 2):**
  - Created 6 brand SVGs (`apps/web/app/icon.svg` + 5 under `apps/web/public/brand/`).
  - Generated 9 verified raster assets (`favicon-16/32/48/96.png`, `apple-touch-icon.png` 180×180, `android-chrome-192/512.png`, `maskable-icon-512x512.png`, multi-size `favicon.ico`) and `1200×630` `og-image.png`.
  - Added `apps/web/app/manifest.ts` and `apps/web/public/site.webmanifest`; wired complete `icons`, `manifest`, `openGraph`, and `twitter` metadata across layouts and all 5 English + 70 localized tool routes; updated `organizationSchema.logo`.
  - Fixed mobile horizontal padding (`.section-plain.wrap`), uniform stacked `.platform-row` layout (`≤ 640px`), `.preview-video` portrait height cap, error/retry/refresh-link UI styles, `[data-theme="dark"]` tokens, and upgraded light `--error` contrast (`#B91C1C`, `5.91:1` AA on `#FEF2F2`).
- **Media UX, Localization & Trust Pages (Agent 3 + Lead):**
  - Removed developer jargon across all 15 locales (`statusPending` → localized `"Temporarily unavailable"`, cleaned banners).
  - Added and translated 20 new `LocaleStrings` keys across all 15 locales including localized footer links, platform descriptions, detection messages, retry/refresh buttons, and `toolTitles` for `bn`, `ur`, `vi`, `th`, `ja`.
  - Set default quality to `'max'` (`Original / Best available`), added `localStorage` persistence for `vidload_quality`/`vidload_mode`, one-click **Try again** and **Refresh link** buttons.
  - Removed raw `[OWNER ... PENDING]`, `(DRAFT)`, `"local MVP"`, `"Pixel 7 Chromium"`, and outdated checkbox text from all public info pages (including alias routes `privacy/page.tsx` and `terms/page.tsx`) and `llms.txt`.
- **Security & Regression Tests (Agent 4):**
  - Added `tests/v10-titan-readiness.test.ts` (25 tests); verified `npm audit --json` = `0` vulnerabilities across 299 dependencies.
  - Created `docs/production/v10/SECURITY-REPORT.md` and `docs/evidence/v10/npm-audit-v10.json`.
