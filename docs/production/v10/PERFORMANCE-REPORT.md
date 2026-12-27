# VIDLOAD.IN V10.0 — Live Performance Report

- **Audit Date:** `2026-12-27`
- **Target Origin:** `https://vidload.in` (commit `5adc52aee61a07ccd40b066c928ca1e9460d38c5`)
- **Tooling:** Lighthouse **`13.9.1`** (headless Chromium, simulated throttling lab runs)
- **Raw Evidence:** [lighthouse-live-v10.json](../../evidence/v10/lighthouse-live-v10.json)

> **Lab vs. Field distinction:** All numbers below are **synthetic Lighthouse lab measurements** captured from one machine on `2026-12-27`. Real-user Core Web Vitals (**field data** / CrUX / RUM) are **not yet available** because the site is in pre-launch `noindex` staging without real public traffic.

---

## 1. Live Lighthouse Results vs. Targets

| Route | Form Factor | Perf | A11y | Best Prac | SEO* | FCP | LCP | CLS | TBT | SI | TTFB |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | Desktop | **`100`** | **`100`** | **`100`** | `66`* | `275ms` | `275ms` | **`0`** | `0ms` | `405ms` | `19ms` |
| `/` | Mobile | **`99`** | **`100`** | **`100`** | `66`* | `915ms` | `915ms` | **`0`** | `127ms` | `933ms` | `4ms` |
| `/instagram-reels-downloader/` | Desktop | **`100`** | **`100`** | **`100`** | `66`* | `271ms` | `271ms` | **`0`** | `0ms` | `377ms` | `3ms` |
| `/instagram-reels-downloader/` | Mobile | **`96`** | **`100`** | **`100`** | `66`* | `910ms` | `910ms` | **`0`** | `217ms` | `910ms` | `5ms` |
| *Target (Good)* | *Both* | *≥ 90* | *≥ 95* | *≥ 95* | *≥ 95 post-launch* | *≤ 1.8s* | *≤ 2.5s* | *≤ 0.1* | *≤ 200ms* | *≤ 3.4s* | *≤ 800ms* |

*\*SEO score disclosure:* Across **all 4 runs**, the **only** failing SEO audit is `is-crawlable` (`"Page is blocked from indexing"`, score `0`), caused intentionally by `NEXT_PUBLIC_ALLOW_INDEXING=false` (`X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow">`, and `Disallow: /` in `robots.txt`). Once launch indexing is enabled, SEO is expected to rise to `100` (pending re-verification after launch).

---

## 2. Observations & Minor Headroom

1. **All 4 runs exceed Good targets** for Performance (`96`–`100`), Accessibility (`100`), Best Practices (`100`), LCP (`271–915ms`), CLS (`0`), SI (`377–933ms`), and TTFB (`3–19ms` at Vercel edge).
2. **`/instagram-reels-downloader/` mobile TBT (`217ms`)** sits `17ms` above the `200ms` ideal lab threshold (likely hydration/JS execution under simulated 4× CPU slowdown). Tracked as a low-priority P3 optimization opportunity (`DEF-V10-006`) — does not block release.
3. **Unmeasured production metrics (`BLOCKED`):**
   - End-to-end media resolve & download latency (TTFB/bytes-per-second via Cobalt VPS).
   - Monthly real egress bandwidth & VPS CPU/RAM/disk utilization under real traffic.
   - Controlled concurrency / load testing against the single-VPS stack.

---

## 3. Baseline Verification Context (V10.0)
- Root + web clean build (`node:24-slim`): `107` static pages + `manifest.webmanifest` + `3` API routes ([linux-build-v10.txt](../../evidence/v10/linux-build-v10.txt)).
- Local homepage HTML payload observed live: `61,991` B (`https://vidload.in/`).
- OG image asset (`1200×630` PNG): `87,372` B (loaded by social crawlers only, not on critical page render path).
