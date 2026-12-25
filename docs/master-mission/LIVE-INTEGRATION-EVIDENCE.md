# Live integration evidence — V7.0 Vercel Services & Production Readiness

Updated 2026-12-26 (IST). **Vercel Services + stateless AES-256-GCM delivery grants verified locally (`tests/vercel-services.test.ts`); real authorized social media downloads remain `LIVE VERIFICATION PENDING`.**

| Component / Gate | Actual Observed Evidence | Status |
| --- | --- | --- |
| Vercel Services `vercel.json` | Current `services` + `rewrites` schema (`web` = `apps/web/`, `api` = `apps/api/src/vercel.ts`), zero legacy `experimentalServices` | **VERIFIED (automated test)** |
| Production fail-closed API (`createProductionApp({})`) | `GET /health` & `/api/health` HTTP `200` (`mode: vercel-serverless-fail-closed`, `cobalt.configured: false`); local fixture `media.vidload.test` + IG/FB/Snap/YT all return `422 INTEGRATION_BLOCKED`; remote `/api/health/diagnostics` returns `403` | **VERIFIED (automated test)** |
| Remote HTTPS Cobalt SSRF guards | `allowRemoteHttps: true` accepts `https://cobalt.example.com`; blocks `http://`, `127.0.0.1`, `169.254.169.254`, `10.0.0.5`, custom ports, credentials | **VERIFIED (automated test)** |
| Stateless AES-256-GCM cross-instance grants | Grant issued on Instance A (`/api/v1/stream/:id`) streamed exact MP4 bytes (`200`) & Range (`206`) on independent Instance B; tampered/wrong-secret/expired tokens return `403` | **VERIFIED (SIMULATED)** |
| Direct redirect bandwidth optimization | `allowDirectRedirect: true` returns validated `direct-authorized` HTTPS URL (0 server bytes) for `redirect`, falls back to `cobalt-stream` for `tunnel` | **VERIFIED (SIMULATED)** |
| Instagram Reels / Video (real authorized URL) | **Awaiting owner-supplied permitted test URL** | **`LIVE VERIFICATION PENDING`** |
| Facebook Videos / Reels (real authorized URL) | **Awaiting owner-supplied permitted test URL** | **`LIVE VERIFICATION PENDING`** |
| Snapchat Spotlight / Public Story (real authorized URL) | **Awaiting owner-supplied permitted test URL** | **`LIVE VERIFICATION PENDING`** |
| Local Docker Cobalt daemon check (2026-12-26) | `dockerDesktopLinuxEngine` pipe not running after server restart; container live check deferred until Docker Desktop is started | ENVIRONMENT NOTE |

---

## Prior V3.0 / V2.1 / Part 2A records (preserved)

# Live integration evidence — Master Execution V3.0

Updated 2026-12-19 UTC. **Local MVP stack running (`dev:full`); Instagram Reel live gate `LIVE VERIFICATION PENDING`.**

| Component / gate | Actual observed evidence | Status |
| --- | --- | --- |
| Cobalt container (`vidload-cobalt`, `127.0.0.1:9000`) | Pinned `sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`; `GET /` HTTP `200`, `version: 11.7.1`, `services: 21`, commit `a636575b09de1fc55d9b8cd98cac88f5f2f16b42` | **VERIFIED RUNNING** |
| Cobalt `Api-Key` enforcement | Unauth `POST /` → HTTP `400 {"status":"error","error":{"code":"error.api.auth.key.missing"}}`; auth `POST /` on `https://example.com/video` → HTTP `400 {"status":"error","error":{"code":"error.api.link.invalid"}}` | **VERIFIED LIVE** |
| Fastify ↔ Cobalt connectivity | `GET /health` → HTTP `200`, `mode: local-mvp-cobalt`, `cobaltReachable: true`, `servicesCount: 21` | **VERIFIED LIVE** |
| Original sample full browser workflow | Live browser (`http://localhost:3000`, host-verified) confirmed `Cobalt 11.7.1 online`, preview `<img>` + `<video controls>` (no autoplay), `Download MP4`, HTTP `400` error recovery preserving URL | **VERIFIED LIVE (local sample)** |
| Streaming delivery engine (`/v1/stream/:id`) | Simulated loopback tunnel (`tests/cobalt-integration.test.ts`): HMAC, `403` tamper, `206` Range, `422` HTML spoof, `413` oversize, cache coalescing | **PASS (SIMULATED)** |
| Instagram Reel (authorized real media) | Awaiting owner-supplied authorized Reel URL in running `http://localhost:3000` | **`LIVE VERIFICATION PENDING`** |
| Instagram Post / Photo / Carousel / Story | Not yet tested against real authorized URLs | NOT RUN |
| Facebook Video / Reel | Not yet tested against real authorized URLs | NOT RUN |
| Snapchat Spotlight / Public Story | Not yet tested against real authorized URLs | NOT RUN |
| Meta Developer Console (official API) | Paused at `business.facebook.com/business/loginpage` (host-verified) awaiting owner login | BLOCKED (AUTH REQUIRED) |
| Regression suite (post-final-edit) | `npm.cmd run check` exit `0` (Biome **67 files**, `tsc`, **8/8 files / 134 tests**, Next.js 16.5.3 build **12 routes** incl. `/icon.svg`), `npm.cmd run poc` exit `0` (**16/16**), `npm.cmd run test:e2e` exit `0` (**8/8** incl. executable `<video>` `readyState>=1`, `640×360`, ~2s duration, `paused: true`), `audit` **0** vulns | **PASS** |
| Lighthouse 13.9.1 Prod Build (`next start`) | **Mobile:** `perf: 99`, `a11y: 100`, `bp: 100`, `seo: 66` (`noindex`), `FCP/LCP 0.8 s`, `CLS 0`, `TBT 140 ms` \| **Desktop:** `perf: 100`, `a11y: 100`, `bp: 100`, `seo: 66`, `FCP/LCP 0.2 s`, `CLS 0`, `TBT 0 ms` | **MEASURED (local prod)** |
| Cobalt idle resources | `docker stats --no-stream`: `0.00%`–`0.04%` CPU, `100.8`–`120.4 MiB / 1 GiB` (`9.84%`–`11.76%`), NetIO `6.83kB / 9.73kB` | MEASURED |

## Prior V2.1 / Part 2A record (preserved)

Updated 2026-12-19 UTC. **BLOCKED — OWNER ACTION OR PLATFORM APPROVAL REQUIRED.**

| Requirement | Actual evidence | Status |
| --- | --- | --- |
| Meta developer console check (V2.1) | Browser visited `developers.facebook.com` → redirected to `business.facebook.com/business/loginpage/?next=https%3A%2F%2Fdevelopers.facebook.com%2F` (host-verified, `blocked_origins: none`); paused for owner login | BLOCKED (AUTH REQUIRED) |
| Instagram professional account/app | No credentials configured (`.env.local` absent) | BLOCKED |
| Supported authentication / scope | `npm.cmd run live:instagram` exited `2` (`OWNER_CONFIGURATION_MISSING`, 0 requests, $0) | NOT RUN |
| Ownership / metadata / media validity / preview | Zero live social requests or bytes | NOT RUN |
| Facebook supported current read route | `/{page-id}/video_reels` confirmed POST-only publishing; `/{page-id}/videos` read & Video `source` require official/live owner Page test | BLOCKED |
| Facebook token/Page/asset | None configured/accessed | NOT RUN |
| Snapchat console / OAuth / Public Profile allowlist | Not yet authenticated; Login Kit confirmed identity-only (no media access); Public Profile API is allowlist-only | BLOCKED |
| Snapchat Memories export | Official My Data (`accounts.snapchat.com`) guidance documented; no account accessed | GUIDANCE DOCUMENTED |
| YouTube metadata/player | Official products researched; no key/player integration | NOT RUN |
| Creator export (YouTube) | Official Studio/Takeout guidance drafted; no account accessed | RESEARCH ONLY |
| Commercial provider | FastDL/Apify/Bright Data + Snapchat wrappers unapproved; no trial/API request | NOT RUN |

### Fresh V2.1 local regression evidence (2026-12-19 UTC)

- `npm.cmd run check` → exit `0`: Biome lint 51 files (no fixes), root + web `tsc --noEmit`, Vitest **7 files / 121 tests passed**, Next.js 16.5.3 Turbopack build passed.
- `npm.cmd run poc` → exit `0`: **16/16 scenarios passed** (`failures: 0`), including `unconfigured Snapchat` (`INTEGRATION_BLOCKED`), original MP4 SHA-256 `316be5b12a77d329315a4996217b7830a81b30c76916b2e6fa088ea8f086324a`.
- `npm.cmd run test:e2e` → exit `0`: **8/8 passed** (15.1s) on desktop & mobile Chromium, including Snapchat blocked alert check.
- `npm.cmd audit --json` → exit `0`: `0` vulnerabilities across all severities (`docs/evidence/part-02/v21-audit.json`).
- `npm.cmd run live:instagram` → exit `2`: `BLOCKED / OWNER_CONFIGURATION_MISSING`, `requestsAttempted: 0`, `providerChargesUSD: 0`, `sensitiveDataStored: false`.

## Prior Part 2A record (preserved)

`npm run live:instagram` ran without credentials and exited **2**. docs/evidence/part-02/instagram-live-gate.json records BLOCKED, OWNER_CONFIGURATION_MISSING, requestsAttempted=0, providerChargesUSD=0 and productionReady=false. This is fail-closed behavior, not a passed live integration. Live quota/latency/source size are unmeasured; cost per successful real social download is undefined.

The child-process exit status was explicitly measured as 2 in docs/evidence/part-02/live-command-exit.json. The PowerShell tool wrapper can normalize nonzero exits to 1; neither value means a passed integration.

The new read-only owner lab is absent from the public API/UI. It prepares fixed-host Instagram Login reads, exact identity/owner checks, missing-URL refusal, bounded delivery and a separately reviewed maintained ffprobe requirement. It records no tokens/account/media identifiers/raw URLs/responses. A later successful capture still returns LIVE_EVIDENCE_CAPTURED_REVIEW_REQUIRED: actual permissions/terms, browser delivery/expiry, live failure cases and quota evidence must be reviewed before a capability flag changes.

Fresh original-lockfile `npm ci` and baseline typecheck/build, 69 tests, 15 POC scenarios, 8 browser checks and package audit passed. Original MP4/WAV/PNG loopback retrieval and download are real local operations, not platform evidence. Baseline command output/snapshots are under docs/evidence/part-02/baseline-*.

New Instagram tests explicitly simulate contracts/errors to verify least privilege, ownership, omitted protected URLs, types, host rejection and redaction. Existing source-expiry/private/timeout scenarios are simulated local endpoints. No upload/processing feature was enabled; malicious-upload, worker-isolation and cleanup coverage remains mandatory before accepting uploads in Part 2B.

To pass the live gate later, record supported app/OAuth grant and scope/asset permission, actual permitted metadata, availability and bounded download, MIME/container/hash, real preview/browser delivery/expiry, revoked/private/expired/missing/rate-limit behavior, latency/resources and actual quota/billing implications. Redact credentials, identifiers, raw source/signed URLs and private content. Metadata-only or mock results cannot pass this gate.
