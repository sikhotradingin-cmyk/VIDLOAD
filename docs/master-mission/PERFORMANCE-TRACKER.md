# Performance and service evidence

## Part 2A refreshed verification — 2026-12-18 UTC

Clean updated-lockfile npm ci, Biome lint (46 files), root/web typechecks, 107/107 automated checks, optimized static build, 15/15 original POC scenarios, 8/8 desktop/mobile Chromium checks, zero known package advisories and 384 hypothetical cost rows passed. Exact durations/outputs: docs/evidence/part-02/final-commands.json and final-*.txt. Latest original MP4 local resolution 17.18 ms, local download 18.10 ms; still synthetic loopback, not a social/network capacity result. Instagram owner-lab configuration check: BLOCKED, zero platform requests; no live social latency/success/bytes/quota or field vitals measured. No new upload/worker/browser-platform integration benchmark exists.

The following table is historical Part 1 evidence; its original raw snapshots are preserved in checkpoint 7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6.

Date: 2026-12-18 UTC. Environments and raw evidence are in docs/evidence/workspace-inspection.json, poc-results.json, unit-results.json and e2e-results.json.

| Measurement | Observed | Interpretation |
| --- | --- | --- |
| Original MP4 | 22,357 bytes, 640×360, 2 seconds | Synthetic color/tone asset; not representative user video |
| First uncached resolution | 18.17 ms | Single loopback run |
| Actual direct MP4 HTTP download | 17.72 ms, SHA-256 equality | Local service, not internet/CDN throughput |
| Duplicate normalized resolution | 0.22 ms; 0 additional source bytes | Local 15-second metadata cache |
| Delayed provider error | 608.43 ms | Simulated timeout, budget 600 ms plus scheduling |
| Entire 15-scenario POC | 681.64 ms wall | Includes delayed failure; not a load test |
| Process CPU | 109,000 μs user +31,000 μs system | Includes original source/API library work in one process |
| RSS start/end | 76,439,552 /82,485,248 bytes | Snapshots, not peak memory |
| Concurrent duplicates | 10 requests, 1 upstream read | Local integration assertion |
| Unit/API/security/locale checks | 69/69 | 3 Vitest files, no live social integration |
| Browser checks | 8/8 | Desktop +Pixel 7 Chromium; includes actual downloads, no overflow, errors, expiry, staging SEO |
| Static build | Pass | Home, not-found, robots and sitemap compiled; no deployment |
| Dependency advisory audit | 0 known vulnerabilities | npm packages only; not a binary audit or security certificate |
| Competitor PageSpeed API | HTTP 429 | No valid field/lab CWV result available |

Target field p75: LCP ≤2.5 seconds, INP ≤200 ms, CLS ≤0.1. No deployed origin or field dataset exists for VIDLOAD. None of these targets has been established by build time or loopback resolve time. No uptime, production RPS, load capacity, real provider success rate, organic conversion, or cost/success has been measured. The cost table uses explicit hypothetical inputs.

Before production: benchmark current runtime +isolated FFmpeg with representative owned videos and limits; measure bytes, quality, task time, queue wait and failure costs; perform independent security and accessibility checks; collect privacy-preserving field vitals by device/country after consent requirements are defined. Use fixed ad dimensions to avoid layout movement. Keep full submitted URLs and tokens out of telemetry.
