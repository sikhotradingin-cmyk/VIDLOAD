# VIDLOAD V11 — Bandwidth & Cost Optimization Report

## Measured Network Behavior (Playwright Chromium Verification)
| Scenario | Requests to `/api/v1/resolve/` | Requests to `/api/v1/stream/` | Video Bytes Through Vercel | FFmpeg / WASM Requests on Page Load |
| :--- | :---: | :---: | :---: | :---: |
| Homepage initial load (`/`) | `0` | `0` | **`0 B`** (measured) | **`0`** (measured) |
| Mode 1 Direct HTTPS MP4 (`cdn.vidload-demo.test/media/sample.mp4`) | **`0`** | **`0`** | **`0 B`** (measured) | **`0`** (measured) |
| Mode 1 CORS-rejected processing attempt | **`0`** | **`0`** | **`0 B`** (measured) | **`0`** (measured before CORS fetch fails) |
| Unsupported URL / YouTube URL | **`0`** | **`0`** | **`0 B`** (measured) | **`0`** (measured) |
| Local user-owned video upload (`original.mp4`, `22,357 B`) | **`0`** | **`0`** | **`0 B`** (measured) | **`0`** (lazy-loads only on Process click) |
| Disabled Cobalt social link (fail-closed `422`) | `1` (tiny JSON) | **`0`** | **`0 B`** (measured) | **`0`** (measured) |

## Share Breakdown (Clearly Separated Estimates vs Measurements)
- **Measured direct-source / client-first share of supported non-social workflows:** **`100%`** (`0 B` media bytes proxied through Vercel).
- **Measured live social downloads routed directly:** **`N/A (0 live social downloads verified)`** — social link resolution requires a backend server.
- **Estimated Vercel media proxy bytes saved per 10,000 direct/local 8 MB videos:** `~80 GB` avoided on server infrastructure (**estimated**).
- **Vendored client wrapper size:** `apps/web/public/vendor/ffmpeg/` = `7,531 B` total (`ffmpeg.js` `4,389 B` + `814.ffmpeg.js` `3,142 B`), fetched **only** when a user explicitly clicks Process on-device.
- **Single-threaded WASM core (`@ffmpeg/core@0.12.10`):** Loaded lazily from `cdn.jsdelivr.net` (fallback `unpkg.com`) — **`0 B` Vercel static bandwidth** and **0 B committed to Git**.

## Additional Infrastructure Cost (V11)
- **New VPS purchased:** `\$0`
- **Paid APIs enabled:** `\$0`
- **Vercel plan upgrade:** `\$0` (remains compatible with existing Vercel setup; note commercial ad monetization still requires Vercel Pro per Vercel terms in future).
- **Total additional V11 infrastructure cost:** **`\$0 / month`**
