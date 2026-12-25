# Agent handoff — Project V7.2 (Vercel Linux Build Blocker Fixed)

Updated 2026-12-26 (IST). Active branch: **`main`** (tracking `origin/main` at `https://github.com/sikhotradingin-cmyk/VIDLOAD`).
Preserved chain: `7a352ff` → `b7a9a84` → `68e46fc` → `38eb5dc` → `f3c3845` → `520ea3a` (V6.0) → `984f71a` (V7.0) → V7.2 Linux build fix.

## V7.2 delta
- **Root cause fixed:** Missing explicit `"@vidload/shared": "0.1.0"` in `apps/web/package.json` (and missing internal deps across `apps/api`, `packages/providers`, `packages/media-core`). Filtered workspace installs (`npm ci --workspace=@vidload/web`) skipped linking `@vidload/shared`, crashing Next.js 16 Turbopack with `Module not found: Can't resolve '@vidload/shared'`.
- **Files updated:** `{apps/web,apps/api,packages/shared,packages/media-core,packages/providers}/package.json`, `package-lock.json`, `apps/web/next.config.ts` (`turbopack.root`, `outputFileTracingRoot`), `apps/web/vercel.json` (`cd ../.. && npm ci`), `tests/vercel-services.test.ts`, and `docs/evidence/v7/linux-build-verification.txt`.
- **Owner action required:** Trigger a fresh Vercel deployment **without Build Cache** from the latest `main` commit (local Vercel CLI token is invalid).

## Prior V7.0 handoff (preserved)

Updated 2026-12-26 (IST). Active branch: **`main`** (tracking `origin/main` at `https://github.com/sikhotradingin-cmyk/VIDLOAD`).
Preserved chain: `7a352ff` → `b7a9a84` → `68e46fc` → `38eb5dc` → `f3c3845` → `520ea3a` (V6.0) → V7.0 release commit.

## V7.0 delta
- **New/updated code:** root `vercel.json`, `apps/api/src/{production-app,vercel}.ts`, `apps/api/package.json`, dual-prefix routes + `trustProxy` in `apps/api/src/app.ts`, stateless AES-256-GCM grants + remote DNS SSRF check in `apps/api/src/delivery.ts`, `allowRemoteHttps` in `cobalt-client.ts`, `allowDirectRedirect` in `cobalt-provider.ts`, optional `fixture` in `packages/providers/src/index.ts`, Vercel-aware `apps/web/next.config.ts`, updated `.env.vercel.example`, and `tests/vercel-services.test.ts`.
- **Docs added/updated:** `VERCEL-FEASIBILITY-REPORT.md`, `ZERO-VPS-ARCHITECTURE.md`, `COBALT-RUNTIME-AUDIT.md`, `HOSTING-COMPARISON.md`, `COST-MODEL.md`, `LIVE-INTEGRATION-EVIDENCE.md`, `VERCEL-DEPLOYMENT-GUIDE.md`, `PROJECT-STATUS.md`, `CHANGELOG.md`.
- **Remaining owner actions / blockers:**
  1. Choose Vercel import mode (`Root .` for Vercel Services preview vs `Root apps/web` + external backend for production) per `VERCEL-DEPLOYMENT-GUIDE.md`.
  2. Supply 1 permitted public test URL each for Instagram Reel, Facebook Video, and Snapchat Spotlight once Docker Desktop / Cobalt host is active to clear `LIVE VERIFICATION PENDING`.
  3. Upgrade to Vercel Pro (`$20/mo`) + provision Oracle Always Free or Hetzner EU VPS (`~$4.50–$7/mo`) before commercial ad monetization.

## Prior V6.0 handoff (preserved)

Updated 2026-12-24 UTC. Active branch: **`main`** (tracking `origin/main` at `https://github.com/sikhotradingin-cmyk/VIDLOAD`).
Preserved commit chain: `7a352ff` (Part 1) → `b7a9a84` (Part 2A/V2.1) → `68e46fc` (V3.0 Cobalt MVP) → `38eb5dc` / `f3c3845` (V5.0 Global Release) → V6.0 release commit (pushed to `origin/main`).

## V6.0 live state
- **Running services (daemon `dev:full`):** Web `http://localhost:3000`, API `http://127.0.0.1:4000` (`mode: local-mvp-cobalt`, `cobaltReachable=true`), Diagnostics `http://127.0.0.1:4000/health/diagnostics`, Cobalt `http://127.0.0.1:9000/` (`11.7.1`, pinned digest, `Api-Key` enforced via gitignored `cobalt/keys.json` & `.env.local`).
- **Key V6.0 docs:** `COLOR-PALETTE-RESEARCH.md`, `UI-UX-REPORT.md`, `PERFORMANCE-REPORT.md`, `TECHNICAL-SEO-AUDIT.md`, `GITHUB-RELEASE-REPORT.md`.
- **Verification:** `check` exit `0` (Biome `90` files, **136/136** Vitest, Next.js `16.5.3` build `106` static routes), `poc` **16/16**, `test:e2e` **10/10** (8 viewports + root `html` `lang`/`dir`), `audit` **`0`** vulns, Lighthouse `13.9.1` (**95–100 Perf, 100 A11y, 100 BP, 0 CLS** on all 7 targets), `site_check.py audit` & `onpage_check.py urls` exit `0`.
- **Known V6.1 follow-up:** Add page-level Open Graph metadata (`openGraph.title` / `openGraph.images`) to `apps/web/app/[locale]/page.tsx` and `[toolSlug]/page.tsx` (9 localized pages noted by `onpage_check.py`).
- **Exact next action / production blockers:** Owner pastes an authorized Instagram Reel URL at `http://localhost:3000` (`LIVE VERIFICATION PENDING`), completes Meta/Snap developer app approvals if using official APIs, deploys Fastify + Cobalt backend separately, and sets `NEXT_PUBLIC_ALLOW_INDEXING=true` only on approved production launch.

## Prior V5.0 handoff (preserved)

Updated 2026-12-24 UTC. Active branch: **`main`** (tracking `origin/main` at `https://github.com/sikhotradingin-cmyk/VIDLOAD`).
Preserved commit chain: `7a352ff` (Part 1) → `b7a9a84` (Part 2A/V2.1) → `68e46fc` (V3.0 Cobalt MVP) → **`38eb5dc00cb769a31eeb25fa29bcfc6334ac5236`** (V5.0 Global Release).

## V5.0 live state
- **Running services (daemon `dev:full`):** Web `http://localhost:3000`, API `http://127.0.0.1:4000` (`mode: local-mvp-cobalt`), Fixture `http://127.0.0.1:4001`, Cobalt `http://127.0.0.1:9000/` (`11.7.1`, pinned `sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`, `Api-Key` enforced via gitignored `cobalt/keys.json` & `.env.local`).
- **Research & data:** 27 competitors audited (`docs/evidence/v5/competitor-audit-v5.json`), **1,402 unique real keywords** (`docs/master-mission/KEYWORD-DATABASE.csv`, volumes honestly `UNKNOWN`), `SEO-Agent-Pack` `site_check.py` + `onpage_check.py` executed.
- **Verification:** `check` exit 0 (Biome `86` files, **136/136** Vitest, Next.js `16.5.3` build **`105` static routes** across 15 languages incl. RTL `ar`/`ur`), `poc` **16/16**, `test:e2e` **8/8**, `audit` **`0`** vulns, Lighthouse `13.9.1` prod (`/` Mobile `99/100/96/66`, `/` Desktop `100/100/96/66`, `/instagram-reels-downloader/` Mobile `100/100/96/66`, `CLS 0`).
- **Vercel readiness:** `apps/web/vercel.json`, `.env.vercel.example`, `VERCEL-DEPLOYMENT-GUIDE.md` (`VIDLOAD_API_ORIGIN`, `NEXT_PUBLIC_ALLOW_INDEXING=false` until approved).
- **Exact next action:** Owner pastes an authorized Instagram Reel URL into `http://localhost:3000` (`LIVE VERIFICATION PENDING`), reviews non-English secondary copy, and deploys backend separately before enabling Vercel production.

## Prior V3.0 handoff (preserved)

Updated 2026-12-19 UTC. Active branch: **`part-03/local-mvp-cobalt`**. Checkpoints preserved: Codex Part 1 `7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6`, Part 2A + V2.1 `b7a9a84`.

## V3.0 live state
- **Running services (daemon `dev:full`):** Web `http://localhost:3000`, API `http://127.0.0.1:4000` (`mode: local-mvp-cobalt`), Fixture `http://127.0.0.1:4001`, Cobalt `http://127.0.0.1:9000/` (`11.7.1`, pinned `sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`, `Api-Key` enforced via gitignored `cobalt/keys.json` & `.env.local`).
- **One-command ops (use `npm.cmd` in PowerShell):** `npm.cmd run dev:full` | `npm.cmd run health` | `npm.cmd run stop:full`.
- **Key new files:** `docker-compose.cobalt.yml`, `cobalt/keys.example.json`, `.env.cobalt.example`, `packages/providers/src/{cobalt-client,cobalt-provider}.ts`, `apps/api/src/delivery.ts`, `apps/web/app/components/site-chrome.tsx`, `apps/web/app/{about,contact,privacy,terms,copyright,youtube-creator-download-guide}/page.tsx`, `scripts/{ensure-cobalt-key,dev-full,health-check,stop-full}.mjs`, `tests/cobalt-integration.test.ts`.
- **Fresh checks:** `check` exit 0 (**134/134** tests, Biome 66 files, Next build 11 routes), `poc` exit 0 (**16/16**), `test:e2e` exit 0 (**8/8**), `audit` 0 vulns, Lighthouse 13.9.0 mobile (`perf: 78 [dev]`, `a11y: 100`, `bp: 96`, `seo: 66 [noindex]`), live browser verification passed.
- **Open browser tabs (do not kill):** Meta login tab (`27f1ce8a-68c7-4873-a7ab-f3b516fa14ed`, `business.facebook.com/business/loginpage`) and Vidload localhost tab (`55574c41-6f9d-4826-b382-c8aad997f062`, `http://localhost:3000`).
- **Exact next action:** Owner pastes an authorized Instagram Reel URL at `http://localhost:3000` (Instagram Reel gate is **`LIVE VERIFICATION PENDING`**). Never deploy, push, change DNS, or buy paid APIs without owner approval.

## Prior V2.1 / Part 2A handoff (preserved)

Updated 2026-12-19 UTC. Read `AGENTS.md`, `MASTER-PLAN.md`, `PROJECT-STATUS.md`, `PART-02A-UNBLOCK-REPORT.md`, `SOCIAL-INTEGRATION-STATUS.md`, `SNAPCHAT-PLATFORM-RESEARCH.md`, `SNAPCHAT-OWNER-SETUP.md`, `META-OWNER-SETUP.md`, and `FACEBOOK-OWNER-SETUP.md` before editing. Owner authorized V2.1 social integration setup/preparation without bypassing blocked gates. No Part 3/deployment/purchase/DNS/push/advertising approval exists.

## Mission V2.1 delta (2026-12-19)

- **Browser console state:** Browser subagent (`27f1ce8a-68c7-4873-a7ab-f3b516fa14ed`, left open/idle) visited `https://developers.facebook.com/` and paused on `https://business.facebook.com/business/loginpage/?next=https%3A%2F%2Fdevelopers.facebook.com%2F`. Owner must sign in directly in the browser pane; resume that tab via `send_message` rather than opening a new tab.
- **New/updated code:**
  - `packages/shared/src/index.ts`: added `'snapchat'` to `Platform`, exported `MediaProvider`, `ProviderHealth`, `ProviderHealthStatus`, `PermissionEvaluation`, `MediaFormat`, `ProviderMetadata`, added blocked/planned Snapchat entries to `routePlan`.
  - `packages/media-core/src/url.ts`: added strict Snapchat Spotlight & Public Story URL parsing/normalization.
  - `packages/providers/src/{original,instagram,facebook,snapchat}-provider.ts` & `index.ts`: independent `MediaProvider` adapters + `createProviderRegistry()` (`createResolver()` stays backwards-compatible).
  - `apps/api/src/{app,server}.ts`: optional `getHealth` exposes `providers` array on `GET /health` with `productionReady: false`.
  - `apps/web/app/{tool,page}.tsx`: Snapchat detector label and truthful `Snapchat: Integration blocked` capability entry.
  - `tests/providers-contract.test.ts`, `tests/url-security.test.ts`, `tests/media-integration.test.ts`, `tests/e2e/workflow.spec.ts`, `scripts/run-poc.ts`: expanded to 121 Vitest tests, 16 POC scenarios, 8 E2E tests.
- **Fresh V2.1 checks (`npm.cmd` required on this host because PowerShell blocks `npm.ps1`):**
  - `npm.cmd run check` → exit `0` (Biome 51 files, typechecks, 7 files / 121 tests, Next.js 16.5.3 build)
  - `npm.cmd run poc` → exit `0` (16/16 scenarios, 0 failures)
  - `npm.cmd run test:e2e` → exit `0` (8/8 desktop & mobile Chromium)
  - `npm.cmd audit --json` → exit `0` (0 vulnerabilities; `docs/evidence/part-02/v21-audit.json`)
  - `npm.cmd run live:instagram` → exit `2` (`BLOCKED / OWNER_CONFIGURATION_MISSING`, 0 requests, $0)
- **New docs:** `SNAPCHAT-PLATFORM-RESEARCH.md`, `SNAPCHAT-OWNER-SETUP.md`, `SOCIAL-INTEGRATION-STATUS.md`, `PART-02A-UNBLOCK-REPORT.md`.

## Prior Part 2A handoff (preserved)

Read AGENTS.md, MASTER-PLAN.md, PROJECT-STATUS.md, PART-01-REPORT.md, PART-02A-REPORT.md and PART-02-REPORT.md before editing. Owner authorized sequential Part 2A→2B, not bypassing a blocked gate. No Part 3/deployment/purchase/DNS/push/advertising approval exists. No other agent currently owns edits.

## Repository and preservation

Workspace: C:\Users\9823a\Desktop\Vidload. Part 1 checkpoint: **7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6**, 96 files, author Codex Local Checkpoint/codex@localhost via command-local settings. Current branch **part-02/platform-feasibility**; Part 2 working changes/new files remain for review. No remote configured. Never discard the working tree or rewrite the checkpoint automatically. Historical Part 1 evidence is recoverable from the checkpoint; current root evidence files are refreshed local runs.

## Current result and actual checks

Owner confirmed **no Meta app or professional test account ready**. `npm run live:instagram` actually returned exit 2, BLOCKED/OWNER_CONFIGURATION_MISSING, zero live requests. No platform metadata/file/preview/latency/quota or vendor media integration was tested. New mocked contracts are explicitly simulated. Current product API still blocks all social sources. No Facebook provider or public OAuth callback exists. No upload/worker feature was enabled.

Baseline: clean npm ci, 69 tests, 15 original POC scenarios, 8 browser tests, build/typecheck/audit passed. Final repeat workflow is `npm run verify:part2`; machine-readable exact exit codes, 107-check suite and final browser/POC/audit evidence are in docs/evidence/part-02/final-commands.json and final-*.txt. Do not infer social readiness from those successes. `npm run costs` produces 384 hypothetical rows, not measured commercial feasibility. Local screenshots show original fixture functionality only.

## Files and boundaries

- packages/providers/src/instagram-feasibility.ts: **candidate owner-lab contract**, not imported by public resolver. Minimum scope/config, /me identity, media ownership, URL omission/type/CDN refusal, fixed Graph requests and sanitized errors.
- scripts/live-instagram.ts: explicit owner-only evidence collector. Reads ignored .env.local, requires separately reviewed current ffprobe/hash, bounded source download/probe and cleanup. Always exits 2 while evidence review is incomplete; it never flips capability flags. Valid bytes would only yield LIVE_EVIDENCE_CAPTURED_REVIEW_REQUIRED.
- packages/media-core/src/safe-http.ts: optional JSON/status reads/auth header, same-origin credential boundary; existing media defaults/SSRF constraints preserved. Do not send Graph credentials to media URLs.
- scripts/lib/costs.ts and cost-sensitivity.ts: sensitivity arithmetic; paid/direct/retry/processing are separate. At 90/100% direct, processing is reduced explicitly. Prices do not establish source rights.
- biome.json: actual lint, no formatting sweep. Native signed img exception avoids a server optimization/cache; control-character regex exception preserves security validation. Small old script callback/unused-variable findings corrected.
- docs/master-mission: current research/setup/provider/live/cost/reports; docs/content: unpublished official YouTube export guide; docs/evidence/part-02: baseline/final/source/cost/block evidence.

## Owner prerequisites and exact next action

1. Follow **META-OWNER-SETUP.md**: owner creates/assigns Business Meta app +Instagram professional test account, posts a wholly original test asset, obtains a supported dashboard token granting only instagram_business_basic, and reviews actual permission/terms/asset eligibility. No passwords to VIDLOAD/chat.
2. Configure .env.local privately using .env.instagram.example. Do not read/print/commit its values. Required variable names: INSTAGRAM_ACCESS_TOKEN, INSTAGRAM_EXPECTED_USER_ID, INSTAGRAM_TEST_MEDIA_ID, INSTAGRAM_API_VERSION, INSTAGRAM_GRANTED_SCOPES, INSTAGRAM_ALLOWED_MEDIA_HOSTS, VIDLOAD_TEST_ASSET_RIGHTS_CONFIRMED, VIDLOAD_PLATFORM_TERMS_REVIEWED, VIDLOAD_FFPROBE_PATH, VIDLOAD_FFPROBE_SHA256. Reserved APP_ID/SECRET/REDIRECT_URI are not a completed OAuth login.
3. Next agent must independently verify a maintained probe distribution/publisher checksum/security/licensing before setting its path/digest. Old ffmpeg-static 6.1.1 is prohibited for downloaded/user files. No new binary was installed during the blocked gate. The lab is not a public upload sandbox.
4. Run **npm run live:instagram** only for the authorized original asset. Review actual source availability, file/ownership/scope evidence, browser direct attachment/CORS/expiry, live failure cases and quota headers. An absent media_url means restriction; never use scraper/proxy fallback. Keep IDs/tokens/URLs and raw provider bodies out of saved evidence.
5. Only after the capability-specific live gate/review passes should the owner-approved 2B features be implemented. If the intended anonymous public-link business remains mandatory, ask for direction on that business/authorization mismatch; do not silently pivot into compression tools.

Facebook remains blocked on a current supported read route and separate owner Page/app/token/scopes; see FACEBOOK-OWNER-SETUP.md. Reels publication is not retrieval. Highlights research access is not a public commercial download grant. YouTube stays official guidance/metadata/player only; generic file downloading needs separately established platform approval/content rights. No provider qualified; obtaining a vendor contract or paid testing requires explicit approval and source-use review.

## Local use / safeguards

`npm ci`, `npm run dev`, then http://127.0.0.1:3000 for the existing original-media sample. Ports 3000/4000/4001 are loopback only; default rewrite expects API 4000. `npm run browser:install` on a fresh checkout. No real social form or advertising is enabled. Keep staging noindex/empty sitemap, unsupported routes 404, and production fixture startup prohibited.

Review final command JSON and Git diff before continuing. Do not run Part 1 record-evidence.mjs to relabel all new work as Part 1; use the current Part 2 evidence/handoff. Record failed/missing checks rather than editing expected counts to manufacture readiness.
