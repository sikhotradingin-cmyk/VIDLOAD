# Project status — Project V7.2 (Vercel Linux Build Blocker Fixed)

Updated 2026-12-26 (IST). **V7.2 CRITICAL VERCEL BUILD FIX VERIFIED — Root cause reproduced inside fresh `node:24-slim` Linux (`npm ci --workspace=@vidload/web` omitted `@vidload/shared` symlink because `apps/web/package.json` lacked explicit dependency declaration). Fixed across all 5 workspace `package.json` files, `package-lock.json`, `apps/web/next.config.ts` (`turbopack.root` & `outputFileTracingRoot`), and `apps/web/vercel.json`. All 3 clean Linux builds + API smoke test exited `0` ([linux-build-verification.txt](../evidence/v7/linux-build-verification.txt)).**

## V7.2 highlights
- **Exact root cause reproduced (`984f71a` in `node:24-slim`):** Filtered `npm ci --workspace=@vidload/web` linked only `@vidload/web -> ../../apps/web` (omitting `@vidload/shared`), producing the exact 5 Turbopack `Module not found: Can't resolve '@vidload/shared'` errors (`sitemap.ts`, `language-switcher.tsx`, `[locale]/layout.tsx`, `[locale]/page.tsx`, `[locale]/[toolSlug]/page.tsx`).
- **Fixes applied:** Explicit `"@vidload/*": "0.1.0"` dependencies + `main`/`types`/`exports` in all 5 workspace `package.json` files; synced `package-lock.json` (zero external package churn); added `outputFileTracingRoot` & `turbopack.root` to `apps/web/next.config.ts`; updated `apps/web/vercel.json` install command to `cd ../.. && npm ci`; added workspace integrity test to `tests/vercel-services.test.ts`.
- **Clean Linux proof (`node:24-slim` `v24.24.0`):** Build 1 (full `npm ci` + `VERCEL=1` build) `106/106` exit `0`; Build 2 (filtered `npm ci --workspace=@vidload/web --include-workspace-root` + `VERCEL=1` build) `106/106` exit `0`; Build 3 (standalone `apps/web/vercel.json` flow) `106/106` exit `0`; `apps/api` Linux smoke test (`VERCEL=1`, fail-closed) exit `0`.
- **Vercel CLI status:** Local `vercel` CLI token returned `The specified token is not valid` — remote Vercel redeploy (without build cache) requires owner sign-in or dashboard click.

## Historical V7.0 status (preserved)

Updated 2026-12-26 (IST). **V7.0 IMPLEMENTED & LOCALLY VERIFIED — Vercel Services (`services` + `rewrites`), dual-prefix Fastify API, stateless AES-256-GCM delivery grants, remote HTTPS Cobalt SSRF guards, and direct-redirect bandwidth optimization complete. Live social downloads remain `LIVE VERIFICATION PENDING` awaiting owner-supplied permitted URLs.**

## V7.0 highlights
- **Checkpoints preserved:** `7a352ff` (Part 1) → `b7a9a84` (Part 2A/V2.1) → `68e46fc` (V3.0) → `38eb5dc`/`f3c3845` (V5.0) → `520ea3a` (V6.0 UI/UX).
- **Vercel Services ready:** Root [vercel.json](../../vercel.json) configures `web` (`apps/web/`, Next.js) + `api` (`apps/api/`, `src/vercel.ts`) using current `services` + `rewrites` (zero deprecated `experimentalServices`).
- **Stateless production API:** `createProductionApp()` fails closed without `COBALT_URL` and omits local fixtures; `delivery.ts` adds AES-256-GCM cross-instance grants; `cobalt-client.ts` adds opt-in `allowRemoteHttps: true` with strict HTTPS/SSRF checks; `cobalt-provider.ts` adds opt-in `allowDirectRedirect: true`.
- **Zero-VPS finding:** Next.js + Fastify **can** run on Vercel Services, **but** pinned Cobalt `11.7.1` (~435.5 MB container, `ffmpeg-static`, stateful tunnels, high egress) **cannot**. Lowest-cost sustainable production: **Vercel + Oracle Always Free (10 TB, `$0`)** or **Vercel Pro + Hetzner EU CAX11 (`~$27/mo` total, 20 TB egress)**.
- **Deliverables written:** `VERCEL-FEASIBILITY-REPORT.md`, `ZERO-VPS-ARCHITECTURE.md`, `COBALT-RUNTIME-AUDIT.md`, `HOSTING-COMPARISON.md`, `COST-MODEL.md`, `LIVE-INTEGRATION-EVIDENCE.md`, `VERCEL-DEPLOYMENT-GUIDE.md`.

## Historical V6.0 status (preserved)

Updated 2026-12-24 UTC. **V6.0 IMPLEMENTED & LOCALLY VERIFIED (106 static routes incl. internal noindex `/dev-lab/`, 15 languages with root `<html lang dir>`, 60-30-10 Precision Slate & Indigo palette, inline CC0 platform icons, zero-checkbox UX) — INSTAGRAM/FACEBOOK/SNAPCHAT `LIVE VERIFICATION PENDING`.**

## V6.0 highlights
- **Checkpoints preserved:** `7a352ff` (Part 1), `b7a9a84` (Part 2A/V2.1), `68e46fc` (V3.0 Cobalt MVP), `38eb5dc` / `f3c3845` (V5.0 Global Release).
- **Color palette & 60-30-10:** 5 palettes researched ([COLOR-PALETTE-RESEARCH.md](COLOR-PALETTE-RESEARCH.md)) + Top-3 preview ([palette-previews-top3.png](../evidence/v6/palette-previews-top3.png)); implemented **Candidate A — Precision Slate & Indigo** (`#F8FAFC`/`#FFFFFF`, `#0F172A`/`#475569`/`#E2E8F0`, `#4F46E5` CTA 6.29:1 AA).
- **Streamlined UX:** Mandatory permission checkbox, dev banner, Cobalt badge, and dev fixture button removed from consumer UI; concise localized media-rights notice added across all 15 languages. Backend `permissionConfirmed` enforcement remains intact (`poc` `PERMISSION_REQUIRED` PASS).
- **Icons & YouTube honesty:** Crisp inline SVG brand icons (`platform-icons.tsx`, Simple Icons CC0 paths) for Instagram, Facebook, Snapchat (`#FFFC00` w/ `#111827` outline), YouTube (`Creator Guide` badge). `/youtube-creator-download-guide/` shows official YouTube Studio & Google Takeout links without a fake downloader form.
- **Root HTML `lang`/`dir` fix:** Next.js 16 multiple root layouts (`(en)/layout.tsx` + `[locale]/layout.tsx` + `global-not-found.tsx`). Verified `<html lang="ar" dir="rtl">` and `<html lang="ur" dir="rtl">`.
- **Fresh verification:** `npm.cmd run check` exit `0` (Biome `90` files, `tsc`, **9/9 files / 136 tests**, Next.js `16.5.3` build `106` routes), `poc` **16/16**, `test:e2e` **10/10** (incl. 8 viewports 320–1920px & root `html` `lang`/`dir`), `audit` **`0`** vulns, Lighthouse `13.9.1` (**95–100 Perf, 100 A11y, 100 BP, 0 CLS** across all 7 audited routes).
- **Live stack running:** `:3000`, `:4000`, `:4000/health/diagnostics`, `:9000` (Cobalt `11.7.1`) all `[OK]`.

## Historical V5.0 status (preserved)

Updated 2026-12-24 UTC. **V5.0 GLOBAL RELEASE IMPLEMENTED (105 static routes, 15 languages, 1,402 real keywords, 27 competitors audited) — INSTAGRAM REEL `LIVE VERIFICATION PENDING`.**

## V5.0 highlights
- **Checkpoints preserved:** `7a352ff` (Part 1), `b7a9a84` (Part 2A/V2.1), `68e46fc` (V3.0 Cobalt MVP).
- **Competitors & keywords:** 27 competitors audited (`26` HTTP `200`, `1` `403`); **1,402 unique deduplicated real keywords** collected from Google Suggest across 15 languages (volumes honestly `UNKNOWN`).
- **Multilingual tool-first site:** 15 languages (`en` + 14 localized, RTL `ar`/`ur`), 5 intent-clustered tool/guide routes per locale (`90` home/tool pages), trust/policy/AEO pages (`/about/`, `/contact/`, `/faq/`, `/privacy-policy/`, `/terms-of-service/`, `/copyright/`, `/disclaimer/`), `/llms.txt`, `/icon.svg`, custom `404` (`105` static routes total).
- **Vercel & SEO readiness:** Env-driven `VIDLOAD_API_ORIGIN`, `NEXT_PUBLIC_ALLOW_INDEXING` gating (`false` locally/preview), `apps/web/vercel.json`, `.env.vercel.example`, truthful Schema.org JSON-LD (zero fake ratings), reciprocal `hreflang` + `x-default`.
- **Verification:** `npm.cmd run check` exit `0` (Biome `86` files, `tsc`, **9/9 files / 136 tests**, Next.js `16.5.3` build `105` routes), `poc` **16/16**, `test:e2e` **8/8** (incl. RTL `/ar/` & `/ur/`), `audit` **`0`** vulns, SEO Agent Pack `site_check.py` + `onpage_check.py` executed.

## Historical Part 3 / V3.0 status (preserved)

Updated 2026-12-19 UTC. **LOCAL MVP RUNNING ON `http://localhost:3000` — INSTAGRAM REEL `LIVE VERIFICATION PENDING`.** No production deployment, DNS change, Git push, paid API, or ad activation occurred.

## V3.0 highlights
- **Checkpoints preserved:** Codex Part 1 (`7a352ff`), Part 2A + V2.1 (`b7a9a84` on `part-02/platform-feasibility`), active branch `part-03/local-mvp-cobalt`.
- **Self-hosted Cobalt running:** `vidload-cobalt` (`127.0.0.1:9000`, `ghcr.io/imputnet/cobalt@sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`, API **`11.7.1`**, commit `a636575b09de1fc55d9b8cd98cac88f5f2f16b42`, `Api-Key` enforced, `0.00%`–`0.04%` CPU / `100.8`–`120.4 MiB` idle RAM).
- **Full stack running (`dev:full`):** Next.js (`:3000`), Fastify (`:4000`, `mode: local-mvp-cobalt`), Fixture (`:4001`), Cobalt (`:9000`). All 4 report `[OK]` via `npm.cmd run health`.
- **Fresh verification:** `npm.cmd run check` exit `0` (Biome **67 files**, `tsc`, **8/8 files / 134 tests**, Next.js 16.5.3 build **12 routes** incl. `/icon.svg`), `npm.cmd run poc` exit `0` (**16/16**), `npm.cmd run test:e2e` exit `0` (**8/8** desktop & mobile Chromium incl. executable `<video>` `640×360` ~2s `paused: true`), `audit` **0** vulns, Lighthouse 13.9.1 prod build (**Mobile `99/100/100/66`**, **Desktop `100/100/100/66`**, `CLS: 0`), `stop:full` verified, live browser verification passed.
- **Pending gate:** Paste one authorized Instagram Reel URL into `http://localhost:3000` to execute the real live verification gate. Official Meta login tab also remains paused at `business.facebook.com/business/loginpage`.

## Historical Part 2A / V2.1 status (preserved)

Updated 2026-12-19 UTC. **PART 2A BLOCKED — OWNER ACTION OR PLATFORM APPROVAL REQUIRED.** Part 2B has not started; Part 2 is incomplete and Part 3 is not ready. No live social capability is verified.

Mission V2.1 additions:
- **Live console check:** Browser opened `https://developers.facebook.com/` and paused cleanly at the Meta login page (`https://business.facebook.com/business/loginpage/?next=https%3A%2F%2Fdevelopers.facebook.com%2F`, host-verified). Tab left open for owner sign-in (no passwords/OTPs requested in chat).
- **Common media engine & Snapchat:** Added `'snapchat'` platform contract, strict Spotlight/Public Story URL normalization, independent provider adapters (`original-provider.ts`, `instagram-provider.ts`, `facebook-provider.ts`, `snapchat-provider.ts`), `createProviderRegistry()` with truthful `/health` provider status, Snapchat label/capability UI entry (blocked — no fake download button), and `providers-contract.test.ts`.
- **Snapchat research & setup docs:** Created `SNAPCHAT-PLATFORM-RESEARCH.md`, `SNAPCHAT-OWNER-SETUP.md`, `SOCIAL-INTEGRATION-STATUS.md`, and `PART-02A-UNBLOCK-REPORT.md`. Documented Login Kit is identity-only (no media), Public Profile API is allowlist-only, Marketing API is ads-only, and My Data (`accounts.snapchat.com`) is the official user Memories export.
- **Facebook refinement:** Confirmed `/{page-id}/video_reels` is POST-only publishing (`GET` fails with *"You cannot perform this operation on this endpoint"*); reading existing Page videos/Reels still requires verifying `/{page-id}/videos` / `/{video-id}?fields=source` under an owner Page and Meta app.
- **Fresh V2.1 verification (all executed after last code edit):** `npm.cmd run check` exit `0` (Biome 51 files, typechecks, **7 files / 121 tests**, Next.js 16.5.3 build), `npm.cmd run poc` exit `0` (**16/16 scenarios**), `npm.cmd run test:e2e` exit `0` (**8/8 desktop & mobile Chromium**), `npm.cmd audit --json` exit `0` (**0 vulnerabilities**), `npm.cmd run live:instagram` exit `2` (`BLOCKED / OWNER_CONFIGURATION_MISSING`, 0 requests, $0).

## Historical Part 2A summary (2026-12-18 UTC, preserved)

Part 1 recovered without recreation. The entire 96-file working tree was safely committed locally as checkpoint `7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6`, authored with a command-local Codex checkpoint identity (no global Git settings changed). Current branch: `part-02/platform-feasibility`. No remote/push/deployment/purchase/DNS/ad/product-analytics changes. Part 2 changes remain available as the working diff/new files for owner review.

Baseline revalidated after original-lockfile npm ci: 69 tests, 15 POC scenarios, 8 browser tests, typechecks/build and audit passed. New final verification uses npm run verify:part2: clean updated-lockfile install, Biome lint, typechecks, 107 unit/integration/security/cost checks, POC, browser/download checks, optimized build, package audit and cost grid. Exact final exit codes/counts are in docs/evidence/part-02/final-commands.json; no live platform result is inferred from local success.

Completed 2A work: primary-source Instagram/Facebook/YouTube research; 36 public-source provenance records; minimum-permission Meta owner guide and separate Facebook setup/blockers; three commercial-provider screens with no qualifying vendor; draft official YouTube export guidance; gated read-only Instagram owner-lab preparation; header-scoped bounded JSON transport; security/error contract tests; 384 sensitivity cost rows with explicit hypothetical inputs; updated architecture/security/capability/mission/handoff reports. No public social adapter or new public route was enabled.

Owner explicitly answered: **no Meta app or professional Instagram test account is ready**. The actual lab command returned BLOCKED/OWNER_CONFIGURATION_MISSING, exit 2, zero authenticated requests and $0 provider charges. Instagram media_url may be omitted for protected/download-disabled media. Facebook's Page Videos read is unavailable in the current reference; publishing support and the ambiguous Video source field cannot establish retrieval. YouTube metadata/player APIs do not grant unrestricted audiovisual downloading. No commercial provider established the required source/delivery rights for this anonymous backend.

Deferred behind the gate: Part 2B website/features, real uploads/isolated worker, maintained FFmpeg installation, queues/R2/Redis/Postgres, public OAuth and all social delivery/expiry/quota tests. The old bundled binary remains synthetic-only. No platform success rate, average social file size, live latency, quota headers, field CWV, production capacity, advertising eligibility or business revenue is measured. Independent utilities were not substituted for the intended social business.

Exact next action: owner creates an eligible Instagram professional test account and Business Meta app using META-OWNER-SETUP.md. Configure the supported dashboard-token owner lab privately; have the next agent verify a maintained probe binary and permission evidence, then run one owner-original asset test. Review all remaining live gate checks before enabling a capability or beginning 2B. If keeping an anonymous arbitrary-public-link product is essential, resolve its source/commercial authorization mismatch before further product expansion.
