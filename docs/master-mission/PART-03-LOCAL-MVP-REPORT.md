# Part 3 local MVP report — Master Execution V3.0

Date: 2026-12-19 UTC.
Branch: `part-03/local-mvp-cobalt` (based on checkpoint `b7a9a84`; Codex checkpoint `7a352ff` preserved).
Status: **LOCAL MVP RUNNING — INSTAGRAM REEL `LIVE VERIFICATION PENDING`**

## 1. Summary

The full local VIDLOAD stack is installed, pinned, verified, and **left running** on loopback:
- **Web UI:** `http://localhost:3000` (also `http://127.0.0.1:3000`)
- **Fastify API:** `http://127.0.0.1:4000/health` (`mode: local-mvp-cobalt`) and `/health/diagnostics`
- **Original Media Fixture:** `http://127.0.0.1:4001`
- **Cobalt Engine (`vidload-cobalt`):** `http://127.0.0.1:9000/` (version **`11.7.1`**, commit `a636575b09de1fc55d9b8cd98cac88f5f2f16b42`, pinned digest `sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`, `Api-Key` enforced)

No production deployment, DNS change, Git push, paid API, or advertising activation occurred.

## 2. Verified vs pending

- **Verified working locally:**
  - Original sample MP4/WAV/PNG full flow (parse → permission → resolve → preview `<img>` + native `<video controls>` → signed download).
  - Cobalt container startup, `GET /` metadata (21 services), `Api-Key` enforcement (`400 error.api.auth.key.missing` without key), authenticated invalid-link schema (`400 error.api.link.invalid`), and Fastify ↔ Cobalt health integration (`cobaltReachable: true`).
  - Controlled streaming delivery (`GET /v1/stream/:id`): HMAC signature check, expiry, `Range` `206`, HTML-disguised-as-video `422`, oversized `413`, safe filenames, disconnect cancellation, diagnostics redaction — verified on simulated loopback tunnel (`tests/cobalt-integration.test.ts`).
  - Core suite: `npm.cmd run check` exit `0` (Biome **67 files**, root+web `tsc`, **8 files / 134 tests**, Next.js 16.5.3 static build across **12 routes** incl. `/icon.svg`), `npm.cmd run poc` exit `0` (**16/16**), `npm.cmd run test:e2e` exit `0` (**8/8** desktop & mobile Chromium incl. executable `<video>` `readyState>=1`, `640×360`, ~2s duration, `paused: true`), `npm.cmd audit --json` (**0** vulnerabilities), `npm.cmd run stop:full` cleanly verified.
  - Lighthouse 13.9.1 Production Build (`next start`): **Mobile `perf: 99`, `a11y: 100`, `bp: 100`, `seo: 66` (`noindex`), `CLS 0`, `LCP 0.8 s`, `TBT 140 ms`** | **Desktop `perf: 100`, `a11y: 100`, `bp: 100`, `seo: 66` (`noindex`), `CLS 0`, `LCP 0.2 s`, `TBT 0 ms`**.
  - Live browser check on `http://localhost:3000`: `Cobalt 11.7.1 online`, sample preview + `<video controls>` + download link, error recovery preserving URL, clean final state.
- **Pending live owner verification (do NOT mark verified yet):**
  - **Instagram Reel Live Verification Gate:** **`LIVE VERIFICATION PENDING`** — owner should paste an authorized Reel URL into the running `http://localhost:3000` UI and verify real resolution, playback, and downloaded file validity.
  - Instagram video post, photo, carousel, Story; Facebook video, Reel; Snapchat Spotlight, Public Story: **`SUPPORTED BY UPSTREAM BUT NOT LIVE VERIFIED`**.
  - Instagram Highlights, YouTube arbitrary download, private/DRM content: **`UNSUPPORTED`**.

## 3. Exact next step

Open `http://localhost:3000` in your browser, paste one authorized Instagram Reel URL, check the permission box, click **Check media**, and report the observed result (without sharing any private tokens or signed URLs). See [MANUAL-TEST-GUIDE.md](./MANUAL-TEST-GUIDE.md).
