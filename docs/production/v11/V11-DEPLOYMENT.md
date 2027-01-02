# VIDLOAD V11 — Deployment & Rollback Runbook

## Deployment Strategy
- **Existing Vercel Project:** Connected via GitHub (`sikhotradingin-cmyk/VIDLOAD`). No new project, no domain/DNS change, no paid subscription upgrade.
- **Branch for Preview:** `feature/vidload-v11-client-processing` (pushed to `origin` to trigger Vercel Preview deployment).
- **Production Branch:** `main` (fast-forward/no-ff merge after local checks + clean Linux builds pass; auto-deploys to `https://vidload.in`).
- **Rollback Tag:** `checkpoint-v11-start` → `70d0b08cb0485ecf14b85f1170024cff976e8eaa` (previous live V10.0 production state).

## Vercel Hobby / Acceptable-Use Compliance
- **No media proxying:** `MEDIA_PROXY_ENABLED=false` ensures zero video bytes transit Vercel functions.
- **No server-side scraping:** `SERVER_PROCESSING_ENABLED=false` keeps serverless endpoints lightweight and fail-closed.
- **No paid APIs:** `PAID_API_ENABLED=false`.
- **No 64 MB binaries deployed:** Only `7.5 KB` of official MIT FFmpeg UMD wrapper sits in `apps/web/public/vendor/ffmpeg/`; `@ffmpeg/core@0.12.10` loads lazily from CDN only on user demand.
- **Indexing safely preserved:** `NEXT_PUBLIC_ALLOW_INDEXING=false` remains unchanged.

## Environment Variables (Safe Defaults — No Secrets Required for V11 Client Mode)
| Variable | Default | Purpose |
| :--- | :---: | :--- |
| `DIRECT_DOWNLOAD_ENABLED` | `true` | Enable Mode 1 direct HTTPS media resolution |
| `CLIENT_PROCESSING_ENABLED` | `true` | Enable Mode 2 lazy FFmpeg.wasm local studio |
| `SERVER_PROCESSING_ENABLED` | `false` | Gate Mode 3 server-side Cobalt resolution |
| `PAID_API_ENABLED` | `false` | Never silently enable paid resolver APIs |
| `MEDIA_PROXY_ENABLED` | `false` | Block `/api/v1/stream/[id]` proxy route |
| `NEXT_PUBLIC_FFMPEG_CORE_URL` | `cdn.jsdelivr.net/.../@ffmpeg/core@0.12.10/dist/esm` | Optional self-hosted WASM core override |

## Live Production Verification (`https://vidload.in`, commit `cd0ce4f2aa86bd78fb30d6ddf391037caf8fdd87`)
- **Preview branch pushed:** `origin/feature/vidload-v11-client-processing` (`98aad4e`)
- **Merged & deployed to `main`:** `cd0ce4f2aa86bd78fb30d6ddf391037caf8fdd87` (live in ~22s)
- **Live `/api/health/` flags:** `{"directDownloadEnabled":true,"clientProcessingEnabled":true,"serverProcessingEnabled":false,"paidApiEnabled":false,"mediaProxyEnabled":false}`
- **Live HTTP checks:** `http://vidload.in/` `308`, `https://www.vidload.in/` `308`, `/` `200`, `/api/health/` `200`, `/api/v1/stream/s/?...` **`403 MEDIA_PROXY_DISABLED`**, `POST /api/v1/resolve/` IG Reel `422 INTEGRATION_BLOCKED`, `/vendor/ffmpeg/ffmpeg.js` `200`, `/vendor/ffmpeg/814.ffmpeg.js` `200`, `/favicon.ico` `200`, `/manifest.webmanifest` `200`, `/og-image.png` `200`.
- **Live CSP:** `'wasm-unsafe-eval'`, `worker-src 'self' blob:`, **no global COOP/COEP header**.
- **Live Lighthouse `13.9.1`:** Desktop `100/100/100/66` (`LCP 274ms`, `CLS 0`, `TBT 1ms`); Mobile `98/100/100/66` (`LCP 959ms`, `CLS 0`, `TBT 164ms`). Only failing SEO audit is `is-crawlable` (intentional staging `noindex`).

## Rollback Procedure
If any regression appears on `https://vidload.in`:
1. Revert merge commit on `main` (`git revert -m 1 <merge-sha>`) and push `origin main`, OR
2. Instant rollback in Vercel Dashboard → Deployments → promote previous V10.0 (`70d0b08` / `5adc52a`) deployment.
