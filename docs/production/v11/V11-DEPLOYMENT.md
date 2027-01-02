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

## Rollback Procedure
If any regression appears on `https://vidload.in`:
1. Revert merge commit on `main` (`git revert -m 1 <merge-sha>`) and push `origin main`, OR
2. Instant rollback in Vercel Dashboard → Deployments → promote previous V10.0 (`70d0b08` / `5adc52a`) deployment.
