# VIDLOAD V11 — Platform Support & 30-Link Real-World Test Matrix

## Current Platform Status (Free Vercel Deployment — `SERVER_PROCESSING_ENABLED=false`)

| Platform | Direct URL / Local File | Social Page Link Resolution | Official Workflow | Honest Status |
| :--- | :--- | :--- | :--- | :--- |
| Direct HTTPS Media (`.mp4`, `.webm`, `.m4a`, `.mp3`, `.jpg`, `.png`, etc.) | **Mode 1 Verified** (`0 B` server proxy) | N/A | Direct browser save / native controls | **VERIFIED** (Playwright intercepted HTTPS test) |
| Local User-Owned Video/Audio Files | **Mode 2 UI Ready** (lazy FFmpeg.wasm remux/extract/merge) | N/A | Local file picker | **UI VERIFIED** (live CDN WASM execution pending real device test) |
| Instagram (Reels, Videos, Photos, Carousels) | Only if user already holds a permitted direct URL/file | Requires backend resolver (`SERVER_PROCESSING_ENABLED=true` + Cobalt VPS) | Official Graph API not yet configured | **BLOCKED** (no backend VPS / permitted live URLs) |
| Facebook (Public Videos, Reels) | Only if user already holds a permitted direct URL/file | Requires backend resolver | Official Page Graph API unverified | **BLOCKED** (no backend VPS / permitted live URLs) |
| Snapchat (Spotlight, Public Stories) | Only if user already holds a permitted direct URL/file | Requires backend resolver | My Data Memories export / Snap allowlist pending | **BLOCKED** (no backend VPS / permitted live URLs) |
| YouTube (Videos, Shorts) | User's own downloaded files in Local Media Studio | **UNSUPPORTED** (by policy) | YouTube Studio / Google Takeout Guide | **GUIDANCE + LOCAL STUDIO LIVE** |

## Real-World 30-Link Test Matrix (Honest Status — Zero Fabricated Results)

Because no persistent Cobalt VPS is provisioned (`SERVER_PROCESSING_ENABLED=false`) and no owner-authorized live test links were provided during V11, **all 30 live social link slots are honestly marked `BLOCKED` / `NOT TESTED`**.

| # | Platform | Sample Type | Test URL | Status | Cause |
| :---: | :--- | :--- | :--- | :---: | :--- |
| IG-01..10 | Instagram | Reels / Video / Photo / Carousel (10 authorized links) | *awaiting owner-authorized URLs* | **BLOCKED** | `SERVER_PROCESSING_ENABLED=false`; no Cobalt VPS or permitted test links |
| FB-01..10 | Facebook | Public Video / Reel / Share (10 authorized links) | *awaiting owner-authorized URLs* | **BLOCKED** | `SERVER_PROCESSING_ENABLED=false`; no Cobalt VPS or permitted test links |
| SC-01..10 | Snapchat | Spotlight / Public Story (10 authorized links) | *awaiting owner-authorized URLs* | **BLOCKED** | `SERVER_PROCESSING_ENABLED=false`; no Cobalt VPS or permitted test links |

- **Actual authorized live social downloads succeeded:** `0`
- **Actual authorized live social downloads failed:** `0` (not attempted — fail-closed `422 INTEGRATION_BLOCKED`)
- **Simulated / local fixture tests:** Kept strictly separate in [V11-TEST-RESULTS.md](./V11-TEST-RESULTS.md).
