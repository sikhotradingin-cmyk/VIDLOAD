# VIDLOAD V11 — Test Results (Separated by Evidence Class)

## 1. Unit & Contract Tests (`npm.cmd run check` → Vitest `5.1.2`)
- **Result:** **`13/13` test files, `198/198` tests PASSED** (`exit 0`)
- Includes new [tests/v11-client-processing.test.ts](../../../tests/v11-client-processing.test.ts) (`13/13`):
  - Exact V11 feature-flag defaults (`directDownloadEnabled: true`, `clientProcessingEnabled: true`, `serverProcessingEnabled: false`, `paidApiEnabled: false`, `mediaProxyEnabled: false`).
  - `GET /api/health/` exposes flags; `GET /api/v1/stream/[id]` returns `403 MEDIA_PROXY_DISABLED` when `MEDIA_PROXY_ENABLED=false`.
  - Refuses Cobalt call when `SERVER_PROCESSING_ENABLED=false` even if `COBALT_ENABLED=true`.
  - Cobalt `redirect` → Mode 1 Direct Source (`0` proxy bytes); `tunnel` → `422 MEDIA_PROXY_DISABLED` when proxy off; `local-processing` blocks tunneled streams when proxy off and returns descriptor for direct streams.
  - Mode 1 `validateDirectMediaUrl()` blocks `http://`, `javascript:`, credentials, custom ports, private IPv4/IPv6, `localhost`, `.exe`, `.apk`, `.html`, `.js`, `.svg`.
  - `stripTrackingParams()` removes `utm_*`, `igsh`, `fbclid`, `si`, and `#hash` while keeping `v=`.
  - Zero server `fetch()` calls for Direct Source, YouTube, and invalid URLs.
  - Conservative SSR-safe `detectDeviceCapabilities()`, privacy-safe `v11-metrics.ts` (zero URLs/tokens stored), and CSP verification (`'wasm-unsafe-eval'`, `worker-src 'self' blob:`, zero global COOP/COEP).
- Updated [tests/v10-titan-readiness.test.ts](../../../tests/v10-titan-readiness.test.ts) (`25/25`): mock-Cobalt tests now opt into `SERVER_PROCESSING_ENABLED='true'` + `MEDIA_PROXY_ENABLED='true'`.

## 2. Lint, Typecheck & Production Build (`npm.cmd run check`)
- **Biome lint:** `115` files, `0` issues (`apps/web/public/vendor` excluded).
- **TypeScript (`tsc --noEmit`):** Root + `@vidload/web` clean (`exit 0`).
- **Next.js `16.5.3` Turbopack build:** `107` static pages + `manifest.webmanifest` + `3` dynamic API routes, compiled in `1.4s` (`exit 0`).

## 3. Integration / Original-Media POC (`npm.cmd run poc`)
- **Result:** **`16/16` scenarios PASSED**, `0` failures (`22,357` B MP4, SHA-256 `316be5b12a77d329315a4996217b7830a81b30c76916b2e6fa088ea8f086324a`). Local original-media fixture only — not live social downloads.

## 4. Playwright E2E — Desktop & Mobile Chromium Emulation (`npm.cmd run test:e2e`)
- **Result:** **`18/18` tests PASSED** (`9` desktop-chromium + `9` mobile-chromium Pixel 7, `36.9s`, `exit 0`).
- New [tests/e2e/v11-client-processing.spec.ts](../../../tests/e2e/v11-client-processing.spec.ts) (`8/8` across desktop + mobile):
  - Mode 1 Direct MP4 resolves with **0 `/api/v1/resolve/` calls**, **0 `/api/v1/stream/` calls**, **0 `@ffmpeg/*`/`.wasm` requests on load**, `preload="none"`, `autoplay=null`, `controls` + `playsinline`.
  - CORS rejection surfaces clean `p.direct-note.error-note` without bypassing browser CORS.
  - Unsupported URL (0 API hits), malformed `502` plain-text response (`Ref: v11err1234`, zero `Unexpected token`), slow API + **Cancel** recovery.
  - On-device studio drawer opens on homepage, accepts `original.mp4` (`0px` overflow), and opens directly on `/youtube-creator-download-guide/`.
- Existing `workflow.spec.ts` (`10/10` across desktop + mobile): all V6/V10 regressions green.

## 5. Real Social Platform Test Results
- **Instagram (10 links):** `BLOCKED` / `NOT TESTED` (0 succeeded, 0 attempted)
- **Facebook (10 links):** `BLOCKED` / `NOT TESTED` (0 succeeded, 0 attempted)
- **Snapchat (10 links):** `BLOCKED` / `NOT TESTED` (0 succeeded, 0 attempted)

## 6. Physical Device & Other Browsers
- **Desktop/Mobile Chromium emulation:** **PASS (`18/18`)**
- **Physical Android Chrome / Samsung Internet / iPhone Safari / iPad Safari:** **NOT TESTED**
- **Firefox / Desktop Edge / WebKit:** **NOT TESTED**
- **Live CDN FFmpeg.wasm transcode execution:** **NOT TESTED** in automated CI/sandbox (requires real user click downloading `@ffmpeg/core@0.12.10` WASM from CDN).

## 7. Security Audit, Clean-Room Linux Build & Live Production Verification
- **Security Audit (`docs/evidence/v11/npm-audit-v11.json`):** **`0` vulnerabilities** across `302` dependencies (`critical: 0`, `high: 0`, `moderate: 0`, `low: 0`, `info: 0`).
- **Clean-Room Linux Build (`docs/evidence/v11/linux-build-v11.txt`):** Docker `node:24-slim` — **Build 1** (full `npm ci` + `VERCEL=1 npm run build`) AND **Build 2** (filtered `@vidload/web` `npm ci` + `VERCEL=1 npm run build --workspace=@vidload/web`) both exited `0`.
- **Live Production Verification (`docs/evidence/v11/live-audit-v11.json`, `lighthouse-live-v11.json`):**
  - `https://vidload.in/` verified live on `cd0ce4f` (`0` initial FFmpeg requests desktop & mobile, `liveDirectSourceZeroApi: true`, `preload: "none"`, `/ar/` RTL `0px` overflow, `/youtube-creator-download-guide/` studio ready, `403` on `/api/v1/stream/`, `308` on `http://` & `www`).
  - Live Lighthouse `13.9.1`: Desktop **`100/100/100/66`** (`LCP 274ms`, `CLS 0`, `TBT 1ms`); Mobile **`98/100/100/66`** (`LCP 959ms`, `CLS 0`, `TBT 164ms`).
  - Live screenshots inspected: `live-v11-desktop.png`, `live-v11-mobile.png`, `live-v11-studio.png`.
