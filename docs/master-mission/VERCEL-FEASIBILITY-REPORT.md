# Vercel Feasibility Report — VIDLOAD.IN V7.0

- **Date:** 2026-12-26 (IST)
- **Domain:** `vidload.in`
- **Repository:** `https://github.com/sikhotradingin-cmyk/VIDLOAD`
- **Official Documentation Verified:**
  - `https://vercel.com/docs/services`
  - `https://vercel.com/docs/frameworks/backend/fastify`
  - `https://vercel.com/docs/functions/limitations`
  - `https://vercel.com/docs/fluid-compute`
  - `https://vercel.com/docs/plans`

---

## 1. Executive Verdict

- **Can `apps/web` (Next.js) + `apps/api` (Fastify) deploy together on Vercel using Vercel Services?** **YES** — implemented and verified locally via root [vercel.json](../../vercel.json), [production-app.ts](../../apps/api/src/production-app.ts), and [vercel.ts](../../apps/api/src/vercel.ts) using the current post-July-6-2026 `services` + `rewrites` syntax (NOT deprecated `experimentalServices`).
- **Can the full `imputnet/cobalt` 11.7.1 Docker engine run inside Vercel Functions without an external host?** **NO** — Cobalt requires a persistent Docker/Linux container, `ffmpeg-static`, stateful in-memory tunnel tracking (or Redis for multi-instance), and high outbound bandwidth.
- **Commercial plan requirement:** **Vercel Hobby (`$0/mo`) is strictly non-commercial.** Because VIDLOAD plans future advertising monetization, commercial launch requires **Vercel Pro (`$20/mo/seat`, includes `$20` monthly usage credit)**.

---

## 2. Official Vercel Capabilities & Limits (2026)

| Capability | Hobby (`$0/mo`) | Pro (`$20/mo/seat`) | Impact on VIDLOAD |
| :--- | :--- | :--- | :--- |
| **Next.js Frontend (`apps/web`)** | Supported (106 static pages) | Supported | Fits cleanly (0 CLS, 95–100 Lighthouse) |
| **Fastify Backend (`apps/api`)** | Supported via `fastify.listen()` | Supported via Fluid Compute | Native zero-config entrypoint (`src/vercel.ts`) |
| **Vercel Services (Monorepo)** | Supported (`services` + `rewrites`) | Supported | Single project deploys `web` + `api`; preserves original `/api/...` path |
| **Legacy `experimentalServices`** | Rejected on projects created on/after July 6, 2026 | Rejected | Replaced with top-level `services` + `rewrites` in root `vercel.json` |
| **Fluid Compute Default CPU/RAM** | 2 GB RAM / 1 vCPU (Standard) | 2 GB / 1 vCPU (4 GB / 2 vCPU Perf) | Plenty for metadata resolution & lightweight proxying |
| **Function Duration** | Max `300 s` (5 min) | Max `800 s` (`1,800 s` beta) | Sufficient for short videos; long streams risk timeouts |
| **Inbound Request Payload** | `4.5 MB` hard limit | `4.5 MB` (`20 MiB` beta w/ 4 GB RAM) | URL JSON payloads are `< 4 KB` (no issue) |
| **Outbound Response Payload** | `4.5 MB` buffered; **streaming bypasses cap** | `4.5 MB` buffered; **streaming bypasses cap** | Fastify `streamGrant()` streams chunk-by-chunk |
| **Temporary Filesystem (`/tmp`)** | `500 MB` ephemeral read-only root | `500 MB` ephemeral | Never persist user videos or grants on disk |
| **Function Bundle Size** | `250 MB` uncompressed (`5 GB` beta) | `250 MB` (`5 GB` beta w/ `VERCEL_SUPPORT_LARGE_FUNCTIONS=1`) | Cobalt image is ~435.5 MB compressed (much larger uncompressed) |
| **Fast Data Transfer (Bandwidth)** | **`100 GB/mo` (hard-capped, pauses site)** | **`1 TB/mo`**, then **`$0.15/GB`** overage | **Major risk** if 20 MB videos stream through Vercel! |
| **Commercial Use / Ads** | **Prohibited** (personal non-commercial only) | **Allowed** | Must upgrade to Pro before monetizing with ads |

---

## 3. Why Vercel Services Works for `apps/web` + `apps/api` — But Not Cobalt

1. **Path preservation:** Vercel Services top-level `rewrites` (`"/api/(.*)" -> { "service": "api" }`) forwards the **original** `/api/...` path (does not strip `/api`). Fastify in `apps/api/src/app.ts` now mounts routes at **both** `""` and `"/api"` so it works unchanged locally, behind Vercel Services, and on a standalone VPS.
2. **Stateless delivery grants:** Because serverless Function instances do not share RAM, `apps/api/src/delivery.ts` now supports **AES-256-GCM stateless delivery tokens** when `VIDLOAD_DELIVERY_SECRET` is configured (no Redis/DB needed across Vercel instances, and upstream URLs stay encrypted/hidden).
3. **Zero localhost dependency on Vercel:** `apps/web/next.config.ts` detects `VERCEL === '1'` and omits the local `http://127.0.0.1:4000` rewrite and CSP entry when `VIDLOAD_API_ORIGIN` is unset.
4. **Fail-closed safety:** Without `COBALT_URL`, `apps/api/src/production-app.ts` starts cleanly in `vercel-serverless-fail-closed` mode: `/api/health` returns `200`, local fixture URLs (`media.vidload.test`) are disabled, and social platforms return truthful `422 INTEGRATION_BLOCKED`.
5. **Cobalt incompatibility:** `imputnet/cobalt` expects a persistent Linux container (`docker-compose.cobalt.yml`), bundled `ffmpeg-static`, an in-memory tunnel registry matching `API_URL`, and direct egress without paying `$0.15/GB`. Forcing it into Vercel Functions would break tunnels, risk `FUNCTION_INVOCATION_TIMEOUT`, and blow past Hobby/Pro bandwidth limits.

---

## 4. Recommendation Summary

- **Immediate `$0` preview/staging deployment:** Use **Architecture A (Vercel Services, Root `.`)** on Hobby (non-commercial preview only, `NEXT_PUBLIC_ALLOW_INDEXING=false`) to verify the live frontend + Fastify API shell immediately.
- **Lowest-cost sustainable production deployment (with real video downloads):** Use **Architecture C / D hybrid** — Next.js (`apps/web`) on Vercel + Fastify + Cobalt co-located on **Oracle Cloud Always Free** (`$0/mo`, 2 OCPUs / 12 GB ARM, **10 TB egress/mo**, idle-reclaim caveats) OR **Hetzner Cloud EU** (`~€3.79–€6.49/mo` ≈ `$4.50–$7/mo`, **20 TB egress/mo**, reliable commercial uptime). Keep `COBALT_DIRECT_REDIRECT=true` whenever sources return valid public HTTPS `redirect` URLs to eliminate unnecessary server bandwidth.
