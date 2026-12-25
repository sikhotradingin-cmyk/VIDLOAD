# Cobalt 11.7.1 Runtime Audit — VIDLOAD.IN V7.0

- **Date:** 2026-12-26 (IST)
- **Official Upstream:** `https://github.com/imputnet/cobalt`
- **Pinned Image:** `ghcr.io/imputnet/cobalt@sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe` (`@imput/cobalt-api` `11.7.1`, commit `a636575b09de1fc55d9b8cd98cac88f5f2f16b42`)
- **Host Docker Daemon Note:** On 2026-12-26 after server restart, Docker Desktop Linux engine pipe (`npipe:////./pipe/dockerDesktopLinuxEngine`) was offline; image size/idle stats below reference the previously verified local capture in [COBALT-RESEARCH.md](./COBALT-RESEARCH.md) and [PERFORMANCE-REPORT.md](./PERFORMANCE-REPORT.md).

---

## 1. Runtime & Dependency Audit

| Dimension | Finding | Compatible with Vercel Functions? |
| :--- | :--- | :---: |
| **Image Footprint** | Linux `amd64`, **~435.5 MB compressed** (exceeds standard 250 MB uncompressed serverless bundle cap without beta `VERCEL_SUPPORT_LARGE_FUNCTIONS=1`) | **NO** (standard) |
| **Node.js Runtime** | Requires Node `>= 23.1.0` for multi-instance (`API_INSTANCE_COUNT > 1`); packaged as standalone container | Partial |
| **FFmpeg Dependency** | Bundles `ffmpeg-static` for stream remuxing/muxing (`PROCESSING_PRIORITY` nice value; `nscd` recommended on older Ubuntu for static DNS) | **NO** (unreliable CPU/process lifecycle) |
| **Persistent Process & Tunnel State** | Maintains an in-memory tunnel map (`GET /tunnel?id=...`) across `POST /` → browser download. Multi-instance requires `API_REDIS_URL` (Redis). | **NO** (ephemeral serverless drops in-memory tunnels!) |
| **`API_URL` Requirement** | Strictly requires a stable reachable `API_URL` for generating valid tunnel URLs | **NO** (preview/multi-region URLs vary) |
| **Disk / Temp Storage** | Explicitly acts as a pass-through proxy — **never caches raw video files on disk**; uses `256m` `/tmp` tmpfs in [docker-compose.cobalt.yml](../../docker-compose.cobalt.yml) | YES (pass-through) |
| **Authentication** | `API_AUTH_REQUIRED=1` + `API_KEY_URL=file:///keys.json` (`Authorization: Api-Key <uuid>`) | Needs server-side secret |
| **Idle Resource Footprint (Measured V3.0)** | `0.00%–0.04%` CPU, **`100.8–120.4 MiB`** RAM at idle (1 GiB limit, 1.5 CPU limit) | Low idle RAM, bursts during FFmpeg |
| **Outbound Bandwidth** | Every `tunnel` response proxies full video bytes through the container | **Costly on Vercel (`$0.15/GB` overage)** |
| **License Obligations** | **GNU AGPL-3.0** — Section 13 requires offering corresponding source code of any modified/hosted network service to users. See [COBALT-LICENSE-REVIEW.md](./COBALT-LICENSE-REVIEW.md). | Legal review required before public launch |

---

## 2. What Runs on Vercel vs What Needs a Persistent Container

| Component | Runs in Vercel Serverless? | Why |
| :--- | :---: | :--- |
| `apps/web` (Next.js 16 static/SSR frontend) | **YES** | 106 static pages, zero runtime FS needs |
| `apps/api` (Fastify 5 API, validation, rate limiting, SSRF guards) | **YES** | Implemented in `apps/api/src/vercel.ts` + stateless AES-256-GCM grants |
| Official Meta / Snap API calls (when approved) | **YES** | Short bounded HTTPS JSON requests (`< 5 s`) |
| `imputnet/cobalt` (`11.7.1`) container + FFmpeg + `/tunnel` | **NO** | Stateful tunnel registry (or Redis), `ffmpeg-static`, `API_URL`, 435+ MB image, heavy egress |

---

## 3. Security Notes for Remote Cobalt Hosting (V7.0)

- Added opt-in `allowRemoteHttps: true` in [cobalt-client.ts](../../packages/providers/src/cobalt-client.ts): enforces **HTTPS only on port 443**, blocks loopback/private/reserved IPs, rejects embedded credentials. Local dev remains strictly loopback-only (`allowRemoteHttps: false`).
- Added remote DNS SSRF pinning in [delivery.ts](../../apps/api/src/delivery.ts) for remote Cobalt `/tunnel` streams (`lookup()` + `isPublicAddress()` check on every record).
- Never expose an unauthenticated Cobalt instance to the public internet; always require `API_AUTH_REQUIRED=1` and restrict `CORS_URL`.
