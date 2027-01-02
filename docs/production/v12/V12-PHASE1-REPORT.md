# VIDLOAD V12 — Phase 1: Real Download Engine Recovery & Root Cause Report

- **Branch:** `feature/vidload-v12-engine-recovery` (production `main` untouched)
- **Rollback Tag:** `checkpoint-v12-start` → `59c13f7bb64b2b254d215402d73a58b4c687f5c1`
- **Executed:** `2027-01-02` (IST)
- **Evidence:** [v12-engine-and-ffmpeg-evidence.json](../../evidence/v12/v12-engine-and-ffmpeg-evidence.json), [v12-studio-remux-complete.png](../../evidence/v12/v12-studio-remux-complete.png), [v12-mobile-studio.png](../../evidence/v12/v12-mobile-studio.png)

## 1. Exact Request Lifecycle Root-Cause Trace (Failure Classifications A–K)

| Stage / File | Function / Symbol | Lines | Observed Behavior on Live `vidload.in` | Classification |
| :--- | :--- | :---: | :--- | :---: |
| `apps/web/app/tool.tsx` | `runResolve()` | ~148–200 | Calls `orchestrateUrl()` cleanly; no frontend validation error for valid IG/FB/Snap URLs | PASS |
| `apps/web/app/lib/download-orchestrator.ts` | `orchestrateUrl()` | ~450–591 | Social URLs correctly routed to Mode 3 (`POST /api/v1/resolve/`); direct HTTPS media routed to Mode 1 (`0` server calls) | PASS |
| `apps/web/app/lib/feature-flags.ts` | `getServerFeatureFlags()` | 1–21 | Returns `serverProcessingEnabled: false`, `paidApiEnabled: false`, `mediaProxyEnabled: false` by default | **B (Feature flag disabled)** |
| `apps/web/app/lib/api-runtime.ts` | `getConfig()` & `handleResolveRequest()` | ~192–220, ~350–380 | Fails closed with `422 INTEGRATION_BLOCKED` when `!flags.serverProcessingEnabled` OR `!COBALT_ENABLED` OR `!COBALT_URL` | **B / C (Flag off + Missing backend)** |
| `apps/web/app/lib/api-runtime.ts` | `handleStreamRequest()` | ~650–660 | Returns `403 MEDIA_PROXY_DISABLED` when `!flags.mediaProxyEnabled` | **B (Proxy disabled)** |
| `apps/api/src/production-app.ts` | `createProductionApp()` | 10–40 | `serverProcessingEnabled = env.SERVER_PROCESSING_ENABLED === 'true'` (`false` on Vercel) | **B / C** |
| Browser `fetch('https://www.instagram.com/reel/...')` | Direct browser call | Playwright | `TypeError: Failed to fetch` (`No 'Access-Control-Allow-Origin' header`) | **H (Browser CORS restriction)** |
| `apps/web/app/lib/client-processor.ts` | `PRIMARY_CORE_BASE_URL` | 71–73 | **CRITICAL BUG FIXED IN V12:** pointed at `/dist/esm`, whereas `814.ffmpeg.js` calls `importScripts(coreURL)` (requires `/dist/umd`) | **K (Dependency incompatibility) — FIXED** |
| `apps/api/src/server.ts` | `publicApiBase` & `allowDirectRedirect` | 15–22, 48–56 | **BUG FIXED IN V12:** hardcoded `http://127.0.0.1:4000` (cross-origin from `localhost:3000`) and did not forward `allowDirectRedirect` | **J (Local config) — FIXED** |
| Live Cobalt `11.7.1` on `127.0.0.1:9000` | `POST /` | Docker | Healthy (`21` services, `68.99 MiB` RAM), auth enforced (`error.api.auth.key.missing` / `error.api.auth.key.ua_not_allowed`); Fastify → Cobalt routes IG/FB/Snap synthetic URLs (`404`/`404`/`502`), zero real owner-authorized URLs supplied | **D (Off on prod) / G (Real auth test URL missing)** |

## 2. Bugs Fixed in V12 Phase 1
1. **`apps/web/app/lib/client-processor.ts`:** Switched `PRIMARY_CORE_BASE_URL` and `FALLBACK_CORE_BASE_URL` from `/dist/esm` → `/dist/umd` to match `814.ffmpeg.js` (`importScripts()`), and added `activeCoreBlobUrl` / `activeWasmBlobUrl` cleanup inside `terminateClientProcessor()`.
2. **`apps/api/src/server.ts` & `scripts/dev-full.mjs`:** Changed default `VIDLOAD_API_PUBLIC_BASE` to same-origin `/api` and enabled `COBALT_DIRECT_REDIRECT` (`true` by default locally) so Cobalt `redirect` responses deliver directly with `0` proxy bytes.
3. **`tests/v12-engine-recovery.test.ts`:** Added regression tests covering `/dist/umd` core loading, Blob URL revocation, same-origin `/api` default, `allowDirectRedirect`, and `local-processing` `isTunnel` detection.

## 3. Real Unmocked FFmpeg.wasm Verification (Playwright Chromium + `ffmpeg-static`)
| Operation | Input | Output File | Bytes | Video Stream | Audio Stream | Duration | Latency | Result |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `remux-mp4` | `original.mp4` | `original.mp4` | `22,357` | `h264` `640×360` | `aac` `44100 Hz` | `00:00:02.00` | `2,956 ms`* | **PASS** |
| `extract-audio-m4a` | `original.mp4` | `original.m4a` | `18,765` | none | `aac` `44100 Hz` | `00:00:02.00` | `120 ms` | **PASS** |
| `extract-audio-mp3` | `original.mp4` | `original.mp3` | `11,204` | none | `mp3` `44100 Hz` | `00:00:02.06` | `2,285 ms` | **PASS** |
| `merge-av` | `v12-video-only.mp4` + `v12-audio-only.m4a` | `v12-video-only.mp4` | `22,357` | `h264` `640×360` | `aac` `44100 Hz` | `00:00:02.00` | `956 ms` | **PASS** |

*\*Includes one-time CDN `@ffmpeg/core@0.12.10/dist/umd` download (~`7.31 MB` compressed over wire).*
- Every output verified `isHtml: false` and playable (`readyState >= 1` for remux, `readyState === 4` for merge).
- Server media bytes during ALL 4 FFmpeg operations: **`0 B`**.

## 4. Zero-Cost Architecture Evaluation (Options A–E)
| Option | Technical Feasibility | Tested Status | Server Video BW | CPU / RAM | Monthly Cost | Hosting Compatibility | Key Production Limitation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **A. Browser-only + direct URLs** | **NO** for IG/FB/Snap page links (CORS blocked, proven live) | **PASS** for direct `.mp4` & local files | `0 B` | Client device | `\$0` | Vercel Hobby/Pro | Cannot extract social page links; CORS blocks remote remux without headers |
| **B. Lightweight resolver + browser processing** | **PARTIAL** (works only when source returns direct HTTPS CDN URL with CORS or browser-readable stream) | **Simulated PASS** (`redirect` / `local-processing` contracts) | Near `0 B` for `redirect`; **high** for `tunnel` | Small resolver + client device | `\$0`–`\$7/mo` | Needs persistent IP/egress | Cobalt `tunnel`/`local-processing` often still routes video through server; IG heavily blocks datacenter IPs without cookies |
| **C. Local Docker Cobalt engine (dev)** | **YES** (private loopback/dev only) | **PASS** (`11.7.1`, `68.99 MiB` RAM) | Local ISP | `0.00%` idle / `~69 MiB` | `\$0` (PC power) | Local Windows Docker only | Not publicly reachable; PC must stay on |
| **D. Free-tier third-party APIs** | **LIMITED** (small quotas, volatile uptime, unverified commercial/source rights) | **NOT TESTED** | Depends on provider | Minimal | `\$0` trial / paid fast | Serverless | Unreliable, unapproved terms, hidden rate-limit/cost risk |
| **E. Approved zero-purchase infra (Oracle Always Free / Single Hetzner later)** | **Oracle Always Free: YES (with caveats)**; **Hetzner CAX11: BEST paid value (`€6.49/mo`)** | **NOT PROVISIONED** | `10 TB` (Oracle) / `20 TB` (Hetzner EU) | 2 OCPU/12 GB (Oracle) or 2 vCPU/4 GB (Hetzner) | `\$0` (Oracle) / `~€6.49` (Hetzner) | Full Docker + Caddy + Cobalt | Oracle has ARM capacity limits & idle-reclaim; IG still requires clean IP/cookies compliance |

## 5. Bandwidth Measurements (Actual Measured)
- Local `original.mp4` via Fastify/Next.js fixture: **`22,357 B`** (`video/mp4`, `isHtml: false`).
- All 4 real FFmpeg.wasm studio operations: **`0` API responses**, **`0 B` server media bytes**, **`7,306,749 B` (`~7.0 MB` compressed)** one-time CDN download for `@ffmpeg/core@0.12.10/dist/umd`.
- Browser-only Instagram fetch: **blocked immediately by CORS (`TypeError: Failed to fetch`)**.
