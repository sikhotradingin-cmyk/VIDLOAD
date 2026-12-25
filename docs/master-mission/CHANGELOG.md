# Changelog

## 2026-12-26 — Project V7.2 (Critical Vercel Linux `@vidload/shared` Build Fix)

- Reproduced the exact Vercel `Module not found: Can't resolve '@vidload/shared'` failure inside a clean `node:24-slim` Linux container on commit `984f71a` when running a filtered workspace install (`npm ci --workspace=@vidload/web`).
- Declared explicit internal workspace dependencies (`"0.1.0"`) and proper `main`/`types`/`exports` across all 5 workspace manifests (`packages/shared`, `packages/media-core`, `packages/providers`, `apps/web`, `apps/api`).
- Regenerated `package-lock.json` via `npm install --package-lock-only` (only internal workspace dependency metadata changed; zero external package changes).
- Added explicit `outputFileTracingRoot` and `turbopack.root` pointing to the monorepo root in `apps/web/next.config.ts`, and updated `apps/web/vercel.json` install command to `cd ../.. && npm ci`.
- Added monorepo workspace dependency integrity test to `tests/vercel-services.test.ts`.
- Verified **3 clean Linux production builds** + `apps/api` fail-closed smoke test inside `node:24-slim` (`docs/evidence/v7/linux-build-verification.txt`, all exit `0`, `106/106` static pages).

## 2026-12-26 — Project V7.0 (Zero-VPS Feasibility, Vercel Services & Stateless API)

- Added root `vercel.json` using current post-July-6-2026 Vercel Services syntax (`services.web` + `services.api` + top-level `rewrites`, no deprecated `experimentalServices`).
- Added `apps/api/src/production-app.ts` and `apps/api/src/vercel.ts` (`fastify.listen()` entrypoint, fail-closed without `COBALT_URL`, zero local fixture exposure) and updated `apps/api/package.json`.
- Updated `apps/api/src/app.ts` to mount routes on both `""` and `"/api"` prefixes with configurable `trustProxy` (preserving loopback-only `403` on `/health/diagnostics`).
- Added stateless AES-256-GCM cross-instance delivery grants (`statelessSecret`) and remote HTTPS Cobalt DNS SSRF checks to `apps/api/src/delivery.ts`.
- Added opt-in `allowRemoteHttps` to `cobalt-client.ts`, opt-in `allowDirectRedirect` (`method: 'direct-authorized'`) to `cobalt-provider.ts`, and made `fixture` optional in `packages/providers/src/index.ts`.
- Updated `apps/web/next.config.ts` to omit localhost rewrite/CSP on Vercel Services when `VIDLOAD_API_ORIGIN` is unset, and updated `.env.vercel.example`.
- Added `tests/vercel-services.test.ts` verifying Services config, fail-closed production mode, remote HTTPS SSRF checks, stateless cross-instance streaming, and direct redirect optimization.
- Created/updated `VERCEL-FEASIBILITY-REPORT.md`, `ZERO-VPS-ARCHITECTURE.md`, `COBALT-RUNTIME-AUDIT.md`, `HOSTING-COMPARISON.md`, `COST-MODEL.md`, `LIVE-INTEGRATION-EVIDENCE.md`, `VERCEL-DEPLOYMENT-GUIDE.md`, `PROJECT-STATUS.md`, and `AGENT-HANDOFF.md`.

## 2026-12-24 — Project V6.0 (Premium 60-30-10 UI/UX, Platform Icons, Frictionless Downloader, Root HTML lang/dir)

- Researched 5 candidate color palettes from free public design tools (Huemint/Adobe Color, Coolors/Colorsinspo, Coolors/Color Hunt, Happy Hues, Coolors SaaS Neutral); generated visual preview of top 3 (`docs/evidence/v6/palette-previews-top3.png`) and selected **Candidate A — Precision Slate & Indigo** (`#F8FAFC`/`#FFFFFF`, `#0F172A`/`#475569`/`#E2E8F0`, `#4F46E5` CTA).
- Added lightweight inline SVG brand & UI icons (`apps/web/app/components/platform-icons.tsx`, Simple Icons CC0 paths) for Instagram, Facebook, Snapchat (`#FFFC00` framed in `#111827`), and YouTube (`Creator Guide`), and updated `apps/web/app/icon.svg`.
- Removed mandatory permission checkbox, `.lab-banner`, Cobalt version badge, and `Use VIDLOAD sample` button from consumer UI; added concise localized media-rights notices and V6.0 button labels across all 15 languages in `apps/web/app/lib/i18n.ts` while preserving backend `permissionConfirmed: true` enforcement.
- Added internal `noindex` `/dev-lab/` route for developer health checks and original sample fixture testing (excluded from `sitemap.xml` and nav).
- Replaced downloader form on `/youtube-creator-download-guide/` with an official YouTube Studio + Google Takeout creator-export card.
- Fixed root HTML `lang` and `dir` attributes across all 15 locales via Next.js 16 multiple root layouts (`apps/web/app/(en)/layout.tsx`, `apps/web/app/[locale]/layout.tsx`, `apps/web/app/global-not-found.tsx` with `experimental.globalNotFound: true`).
- Fixed 3 visual polish findings from screenshot review (`.brand-dot` spacing + `dir="ltr"` on `VIDLOAD.in`, inline desktop tool-page `<h1>` icons, wrapped mobile platform pills).
- Updated `tests/seo-international.test.ts` and `tests/e2e/workflow.spec.ts` (covers 8 viewports `320–1920px` and root `html` `lang`/`dir`).
- Verified: `check` exit `0` (Biome `90` files, `tsc`, **136/136** Vitest, Next.js `16.5.3` build `106` routes), `poc` **16/16**, `test:e2e` **10/10**, `audit` **0** vulns, Lighthouse `13.9.1` (**95–100 Perf, 100 A11y, 100 BP, 0 CLS** across all 7 targets), `site_check.py audit` & `onpage_check.py urls` exit `0`.

## 2026-12-24 — Project Global Domination V5.0 (15 languages, 1,402 keywords, 27 competitors, GitHub/Vercel prep)

- Checkpointed V3.0 Cobalt local MVP (`68e46fc`) and branched `v5/global-release`.
- Discovered and applied all 5 Desktop `SEO-Agent-Pack` roles/scripts (`site_check.py`, `onpage_check.py`, `autocomplete.py` methodology), `SEO-Skills` (`internal-linking`, `ai-seo-report`, `seo-title-optimization`), and `web-perf`.
- Executed live SERP discovery and public HTTP/SEO audit of 27 competitors (`26` HTTP `200`, `1` `403` honest block) + collected **1,402 unique real keywords** from Google Suggest across 15 languages (0 `429`s, volumes honestly `UNKNOWN`).
- Implemented Vercel-ready architecture (`apps/web/vercel.json`, `.env.vercel.example`, env-driven `VIDLOAD_API_ORIGIN`, `NEXT_PUBLIC_ALLOW_INDEXING` gate for `robots.ts`/`sitemap.ts`/`X-Robots-Tag`, privacy-safe analytics stub).
- Expanded to **15 languages** (including RTL `ar` & `ur`), native localized slugs, reciprocal `hreflang` + `x-default`, `LanguageSwitcher`, `ToolLandingView`, truthful Schema.org JSON-LD (no `dangerouslySetInnerHTML`, no fake ratings), experimental `/llms.txt`, custom `404`, and `/faq/`, `/disclaimer/`, `/privacy-policy/`, `/terms-of-service/`.
- Fixed JSON-LD Biome security lint finding, expanded `/about/` title, added default Open Graph image (`/icon.svg`), expanded `locale-routes.test.ts` and added `seo-international.test.ts`.
- Verified: `check` exit `0` (Biome `86` files, **136/136** Vitest, Next.js `16.5.3` build **`105` static routes**), `poc` **16/16**, `test:e2e` **8/8**, `audit` **0** vulns.
- Created/updated V5.0 mission docs and prepared clean GitHub release push to `https://github.com/sikhotradingin-cmyk/VIDLOAD`.

## 2026-12-19 — Master Execution V3.0: Part 2 recovery & Part 3 Cobalt Local MVP

- Revalidated baseline (`121/121` tests, `16/16` POC), updated `.gitignore` for `cobalt/keys.json` / `cobalt/cookies.json` / `.cobalt-upstream/`, committed local checkpoint `b7a9a84`, and branched `part-03/local-mvp-cobalt`.
- Installed and pinned official `imputnet/cobalt:11` container (`ghcr.io/imputnet/cobalt@sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`, API `11.7.1`, commit `a636575b09de1fc55d9b8cd98cac88f5f2f16b42`, AGPL-3.0) with loopback bind, `Api-Key` enforcement, read-only root, `cap_drop: ALL`, `no-new-privileges`, `1g` RAM / `1.5` CPU limits.
- Added `cobalt-client.ts` (strict schema checks, error mapping, retry/circuit breaker, loopback & SSRF checks), `cobalt-provider.ts` (permission-first, 45s cache coalescing, `tunnel`/`redirect`/`picker` normalization), and `apps/api/src/delivery.ts` (HMAC-signed streaming, DNS pinning, `Range` `206`, magic check, disconnect abort, safe filenames).
- Fixed stream disconnect/abort race in `delivery.ts` (`reply.raw.on('close')`, `if (finished) return;`, `reply.hijack()`).
- Upgraded original UI (`tool.tsx`, `page.tsx`, `globals.css`, `site-chrome.tsx`) with native `<video controls>` preview, carousel picker chips, preferred quality/mode selectors, live Cobalt badge, FAQ, semantic `<fieldset>`, and 6 local draft info/policy pages (`about`, `contact`, `privacy`, `terms`, `copyright`, `youtube-creator-download-guide`).
- Added one-command lifecycle scripts (`ensure-cobalt-key.mjs`, `dev-full.mjs`, `health-check.mjs`, `stop-full.mjs`) and package scripts (`dev:full`, `health`, `stop:full`, `cobalt:up`, `cobalt:down`).
- Added `tests/cobalt-integration.test.ts`, expanded `url-security.test.ts` (53 tests) and `workflow.spec.ts` (8/8 passed). Full verification: `check` exit 0 (**134/134** Vitest, Biome 66 files, Next 16.5.3 build 11 routes), `poc` exit 0 (**16/16**), `audit` 0 vulns, Lighthouse 13.9.0 mobile (`perf: 78 [dev]`, `a11y: 100`, `bp: 96`, `seo: 66 [noindex]`, `CLS: 0`), live browser verification passed.
- Added `apps/web/app/icon.svg` (accessible SVG favicon with `<title>VIDLOAD</title>`), added executable Chromium HTML5 `<video>` metadata assertions (`readyState>=1`, `640×360`, ~2s duration, `paused: true`) to `tests/e2e/workflow.spec.ts`, verified graceful `stop:full` + restart, and ran Lighthouse `13.9.1` against the real local production build (**Mobile `99/100/100/66`**, **Desktop `100/100/100/66`**, `CLS: 0`).
- Created/updated all 20 V3.0 mission documents. Left `dev:full` running on `http://localhost:3000` for owner's authorized Instagram Reel live gate (`LIVE VERIFICATION PENDING`).

## 2026-12-19 — Mission V2.1: Common provider engine, Snapchat prep, Meta console check

- Checked live Meta for Developers console (`https://developers.facebook.com/`) in the built-in browser; paused cleanly at `business.facebook.com/business/loginpage` for owner sign-in (tab kept open for resumption).
- Extended shared contracts (`packages/shared/src/index.ts`) with `'snapchat'`, `MediaProvider`, `ProviderHealth`, `PermissionEvaluation`, `MediaFormat`, `ProviderMetadata`, and blocked/planned Snapchat entries in `routePlan`.
- Added strict Snapchat URL detection/normalization (`packages/media-core/src/url.ts`) for Spotlight and Public Story share URLs while rejecting non-media paths and lookalikes.
- Added independent provider modules (`original-provider.ts`, `instagram-provider.ts`, `facebook-provider.ts`, `snapchat-provider.ts`) and `createProviderRegistry()` with backwards-compatible `createResolver()` and truthful `/health` provider status.
- Added Snapchat recognition and truthful `Integration blocked` capability entry in `apps/web/app/tool.tsx` and `apps/web/app/page.tsx` without fake download buttons.
- Researched Snapchat developer ecosystem (Login Kit identity-only, Public Profile API allowlist-only, Marketing API ads-only, official My Data Memories export) and clarified Facebook `/{page-id}/video_reels` is POST-only publishing.
- Created `SNAPCHAT-PLATFORM-RESEARCH.md`, `SNAPCHAT-OWNER-SETUP.md`, `SOCIAL-INTEGRATION-STATUS.md`, and `PART-02A-UNBLOCK-REPORT.md`; updated `PROVIDER-CAPABILITY-MATRIX.md`, `COST-MODEL.md`, `ARCHITECTURE.md`, `SECURITY-REQUIREMENTS.md`, `LIVE-INTEGRATION-EVIDENCE.md`, `PROJECT-STATUS.md`, and `AGENT-HANDOFF.md`.
- Fresh V2.1 verification via `npm.cmd`: `check` exit 0 (51 linted, 121/121 Vitest, Next 16.5.3 build), `poc` exit 0 (16/16), `test:e2e` exit 0 (8/8), `audit` exit 0 (0 vulnerabilities), `live:instagram` exit 2 (`BLOCKED / OWNER_CONFIGURATION_MISSING`, 0 requests, $0).

## 2026-12-18 — Part 2A research/preparation; live gate BLOCKED

- Preserved all Part 1 work in local checkpoint 7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6 and created part-02/platform-feasibility; no remote push or global Git setting change.
- Reinstalled baseline from lockfile and revalidated 69 tests, 15 POC, 8 browser checks, build/typecheck/audit. Owner confirmed no Meta app/professional test account.
- Researched current official Meta/YouTube and three vendor offerings; recorded 36 primary-source fingerprints. Documented omitted protected media_url, IG Login field/scope differences, unavailable Page Videos reads and no qualifying commercial provider.
- Added internal credential-gated Instagram candidate lab, secure env template, bounded authorization/JSON transport, redacted errors and explicit exit-2 live block evidence. No public adapter/OAuth or Facebook retrieval implementation.
- Added 38 simulated-contract/local-HTTP/cost checks, Biome lint compatible with current TS stack, a clean-install verification runner and 384 cost sensitivity scenarios including retries/transfer/cache/monitoring. Kept fixture and social evidence separate.
- Added requested research/setup/provider/live/2A/full reports, unpublished YouTube guide, and updated persistent mission/security/architecture/capability/handoff documents. Exact final command results are in docs/evidence/part-02/final-commands.json.
- Part 2B, worker/uploads/FFmpeg replacement and Part 3 remain deferred behind the actual gate. No service purchase, billing, deployment, DNS, ads/indexing launch or product pivot.

## 2026-12-18 — Part 1 local execution

- Verified empty Vidload workspace, installed tools and absent Git/FFmpeg; initialized part-01/foundation without a commit or remote.
- Added modular TypeScript workspace, original branded Next interface, Fastify API, permission-aware original-media resolver, SSRF/size/time guards, signed direct source delivery and bounded metadata cache.
- Generated original MP4/WAV/PNG and provenance; tested actual source bytes, metadata/MIME, preview and downloads. Labeled every simulated source failure and blocked live social adapters.
- Added and passed 69 unit/API/security/locale checks, 15 POC scenarios and 8 desktop/mobile browser checks; static build/typecheck succeeded; npm advisory audit zero.
- Fixed initial HTTP RequestOptions typing (family pinning), trailing slash compatibility, package fixture export, workspace launcher path, ambiguous Next alert test locator, research-browser import timing, Windows UTF-8 research output, and pruned two extraneous npm packages. Re-ran relevant checks after fixes. Added client grant expiry/recovery and tested it with a virtual browser clock.
- Audited public competitor HTML/robots/sitemaps and read-only mobile views; recorded inaccessible Snapinsta, PSI 429 and inconsistent dated Semrush snapshots without fabrication.
- Added required planning/status/requirements/research/architecture/capability/cost/security/SEO/international/keyword/tracking/performance/handoff/report documents, original brand and analytics plans, and machine-readable evidence.
- No production deployment, purchase, push, DNS change, social login, ads or product analytics activation. Parts 2–5 remain unstarted.
