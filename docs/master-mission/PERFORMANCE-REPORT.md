# Performance report — VIDLOAD.IN V6.0 (Production Builds)

Measured 2026-12-24 UTC against actual local **production builds (`next start`)** — **NOT** production field Core Web Vitals.

## 0. Real Lighthouse 13.9.1 Production Build Audits (V6.0)

| Page & Preset | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **`/` — Desktop** | **`100 / 100`** | **`100 / 100`** | **`100 / 100`** | `66 / 100` (`noindex`) | `218 ms` | **`0`** | `0 ms` |
| **`/` — Mobile** | **`98 / 100`** | **`100 / 100`** | **`100 / 100`** | `66 / 100` (`noindex`) | `761 ms` | **`0`** | `167 ms` |
| **`/instagram-reels-downloader/` — Mobile** | **`99 / 100`** | **`100 / 100`** | **`100 / 100`** | `66 / 100` (`noindex`) | `824 ms` | **`0`** | `137 ms` |
| **`/facebook-video-downloader/` — Mobile** | **`95 / 100`** | **`100 / 100`** | **`100 / 100`** | `66 / 100` (`noindex`) | `764 ms` | **`0`** | `267 ms` |
| **`/snapchat-video-downloader/` — Mobile** | **`99 / 100`** | **`100 / 100`** | **`100 / 100`** | `66 / 100` (`noindex`) | `815 ms` | **`0`** | `131 ms` |
| **`/es/` — Mobile** | **`97 / 100`** | **`100 / 100`** | **`100 / 100`** | `66 / 100` (`noindex`) | `769 ms` | **`0`** | `186 ms` |
| **`/ar/` — Mobile** | **`95 / 100`** | **`100 / 100`** | **`100 / 100`** | `66 / 100` (`noindex`) | `880 ms` | **`0`** | `259 ms` |

Summary JSON: [lighthouse-v6-summary.json](../evidence/v6/lighthouse-v6-summary.json).
*All 7 targets achieved **95+ Performance**, **100 Accessibility**, **100 Best Practices** (up from 96 in V5.0), and **0 CLS**. Staging `noindex` keeps SEO at `66` intentionally.*

## Prior V5.0 measurements (preserved)

## 1. Real Lighthouse 13.9.1 Production Build Audits (V5.0)

| Page & Preset | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **`/` — Mobile** | **`99 / 100`** | **`100 / 100`** | **`96 / 100`** | `66 / 100` (`noindex`) | `0.8 s` | `0.8 s` | **`0`** | `140 ms` |
| **`/` — Desktop** | **`100 / 100`** | **`100 / 100`** | **`96 / 100`** | `66 / 100` (`noindex`) | `0.2 s` | `0.2 s` | **`0`** | `0 ms` |
| **`/instagram-reels-downloader/` — Mobile** | **`100 / 100`** | **`100 / 100`** | **`96 / 100`** | `66 / 100` (`noindex`) | `0.8 s` | `0.8 s` | **`0`** | `60 ms` |

Raw evidence: `docs/evidence/v5/lighthouse-home-mobile.json`, `lighthouse-home-desktop.json`, `lighthouse-reels-mobile.json`.
*SEO `66` is expected because `NEXT_PUBLIC_ALLOW_INDEXING=false` keeps local/staging builds strictly `noindex`.*

## Prior V3.0 measurements (preserved)

Measured 2026-12-19 UTC against the running local development server (`http://127.0.0.1:3000/`, **Next.js `dev` mode**, NOT production-minified serving). Local results must **not** be presented as production Core Web Vitals.

## 1. Real Lighthouse Audits (`http://127.0.0.1:3001/` prod build & `:3000` dev)

Raw reports saved at `docs/evidence/part-03-lighthouse-prod-mobile.json`, `docs/evidence/part-03-lighthouse-prod-desktop.json`, and `docs/evidence/part-03-lighthouse-mobile.json`.

| Mode & Preset | Lighthouse | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Production build (`next start`) — Mobile** | `13.9.1` | **99 / 100** | **100 / 100** | **100 / 100** | `66 / 100` (`noindex`) | `0.8 s` | `0.8 s` | **`0`** | `140 ms` |
| **Production build (`next start`) — Desktop** | `13.9.1` | **100 / 100** | **100 / 100** | **100 / 100** | `66 / 100` (`noindex`) | `0.2 s` | `0.2 s` | **`0`** | `0 ms` |
| **Dev server (`next dev`) — Mobile** | `13.9.0` | `78 / 100` | `100 / 100` | `96 / 100` | `66 / 100` (`noindex`) | `0.9 s` | `0.9 s` | `0` | `990 ms` |

*SEO score `66` is expected on local/staging builds because `noindex, nofollow` and `robots.txt Disallow: /` are intentionally enabled. Local production-build Lighthouse scores are **not** production field Core Web Vitals.*

## 2. Observed local service latencies

| Check | HTTP | Latency |
| --- | --- | --- |
| Next.js Web (`http://127.0.0.1:3000/`) | 200 | `1779.02 ms` (cold first `dev` compilation) |
| Fastify API Health (`http://127.0.0.1:4000/health`) | 200 | `140.02 ms` (includes live Cobalt `GET /`) |
| Fastify Diagnostics (`http://127.0.0.1:4000/health/diagnostics`) | 200 | `3.85 ms` |
| Cobalt Engine (`http://127.0.0.1:9000/`) | 200 | `100.95 ms` |
| Original MP4 resolve (cold) | 200 | `30.06 ms` (API), `18.87 ms` (POC) |
| Original MP4 resolve (cached duplicate) | 200 | `0.24 ms` (POC) |
| Original MP4 download (`22,357` bytes) | 200 | `22.39 ms` (POC) |

## 3. Observed container CPU & RAM (`vidload-cobalt`)

Measured via `docker stats --no-stream vidload-cobalt` at idle after boot:
- **CPU:** `0.04%` (limit: `1.5` CPUs)
- **Memory:** `120.4 MiB / 1 GiB` (`11.76%`)
- **Net I/O:** `5.75 kB / 7.23 kB`
- **Local POC Node process RSS:** `65.2 MB → 70.1 MB`, heap used `15.4 MB`

## 4. Production optimization checklist (deferred to launch phase)

- Serve `next start` / static CDN export instead of `next dev` to eliminate dev-mode HMR TBT.
- Measure real field CWV (LCP/INP/CLS) under real social media file transfers and mobile networks.
- Benchmark concurrent Cobalt video tunnels under load before sizing production instances.
