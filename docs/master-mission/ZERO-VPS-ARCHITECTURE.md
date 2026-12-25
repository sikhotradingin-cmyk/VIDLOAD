# Zero-VPS Architecture Evaluation — VIDLOAD.IN V7.0

- **Date:** 2026-12-26 (IST)
- **Objective:** Evaluate whether VIDLOAD can run completely on Vercel without a VPS, and identify the lowest-cost technically sustainable production architecture.

---

## 1. Four Deployment Architectures Evaluated

### Architecture A — Complete Vercel Deployment (Next.js + Fastify via Vercel Services, No External Engine)
- **Components:** `apps/web` (Next.js 16) + `apps/api` (Fastify 5 via `src/vercel.ts`), wired by root [vercel.json](../../vercel.json).
- **Status:** **IMPLEMENTED & VERIFIED** in fail-closed mode (`mode: 'vercel-serverless-fail-closed'`).
- **Pros:**
  - Single Vercel project, zero VPS to administer, automatic SSL, single domain (`vidload.in`).
  - Zero `VIDLOAD_API_ORIGIN` needed — Vercel Services routes `/api/*` directly to Fastify.
  - Stateless AES-256-GCM delivery grants work across ephemeral Function instances without Redis.
- **Cons / Blockers:**
  - **Cannot host Cobalt 11.7.1** (needs persistent container + `ffmpeg-static` + stateful tunnel registry).
  - Without an external resolver/Cobalt host or approved official Meta/Snap credentials, social downloads stay `INTEGRATION_BLOCKED`.
  - **Hobby plan is non-commercial**; commercial ad-supported usage requires Vercel Pro (`$20/mo/seat`).
- **Verdict:** **Great for `$0` non-commercial staging/preview; insufficient alone for live Cobalt downloads.**

### Architecture B — Vercel Frontend & Fastify API + Minimal External Cobalt Service
- **Components:** Next.js + Fastify on **Vercel Services**; pinned `vidload-cobalt` (`11.7.1`) on an external HTTPS container host (`COBALT_URL=https://cobalt.internal...`, `COBALT_API_KEY`, `VIDLOAD_DELIVERY_SECRET`, `COBALT_DIRECT_REDIRECT=true`).
- **Bandwidth Optimization Implemented:**
  - When Cobalt returns `status: "redirect"` and `COBALT_DIRECT_REDIRECT=true`, Fastify returns the validated public HTTPS URL directly (`method: "direct-authorized"`) — **0 bytes** traverse Vercel or Cobalt.
  - When Cobalt returns `status: "tunnel"`, Fastify streams via AES-256-GCM signed `/api/v1/stream/:id` (`method: "cobalt-stream"`) — **double-hops** bytes (Cobalt egress + Vercel Fast Data Transfer).
- **Pros:** Single Vercel deployment surface; easy rollbacks.
- **Cons:** **Worst bandwidth cost for tunneled videos** because every tunneled 20 MB file pays Cobalt host egress **AND** Vercel Fast Data Transfer (`$0.15/GB` overage on Pro).
- **Verdict:** **Viable only if most traffic resolves as direct redirects (`redirect` status), NOT recommended if heavy `tunnel` proxying occurs.**

### Architecture C — Free-Tier Hybrid (Vercel Frontend + Oracle Cloud Always Free Fastify+Cobalt)
- **Components:** Next.js (`apps/web`, 106 static pages, tiny HTML/JS) on **Vercel**; Fastify (`apps/api`) + pinned Cobalt (`11.7.1`) **co-located on one Oracle Cloud Always Free Ampere A1 VM** (updated June 2026 limit: **2 OCPUs, 12 GB RAM, 10 TB egress/mo**, commercial use allowed).
- **Key Advantage:** Browser hits `https://api.vidload.in/v1/stream/:id` directly (or Vercel rewrites only tiny JSON metadata calls), keeping **100% of heavy video bytes OFF Vercel**. Static HTML pages stay well inside Vercel's allowance even at 100k+ visits.
- **Caveats (Honest Disclosure):**
  - Oracle Always Free frequently hits **"Out of host capacity"** in popular regions during signup.
  - Oracle can **reclaim idle Always Free VMs** (CPU < 20% for 7 days) — risky as the sole production host without monitoring or upgrading to PAYG (stays `$0` within limits).
  - Commercial ad-supported frontend still legally requires **Vercel Pro (`$20/mo`)** (or hosting the frontend on the same VM / Cloudflare Pages if avoiding Vercel Pro — outside current Vercel request scope).
- **Verdict:** **Best `$0`-compute backend option for testing & early launch, with capacity/reclaim risk.**

### Architecture D — Minimal Paid VPS Fallback (Vercel Frontend + Hetzner Cloud EU Fastify+Cobalt)
- **Components:** Next.js (`apps/web`) on **Vercel**; Fastify (`apps/api`) + pinned Cobalt (`11.7.1`) co-located via Docker Compose on **Hetzner Cloud EU** (`CX22` ~€3.79–€4.50/mo or `CAX11` ARM 2 vCPU / 4 GB RAM ~€6.49/mo ≈ `$7/mo`), both including **20 TB outbound EU traffic/month**!
- **Key Advantage:** Predictable commercial reliability, zero idle-reclaim risk, zero double-egress through Vercel, handles up to **~1,000,000 × 20 MB downloads/mo** inside the single 20 TB egress bucket (1M × 20 MB ≈ 19.5 TB; add CDN/direct redirects for headroom!).
- **Cons:** Fixed monthly cost (`~$4.50–$7/mo` EU VPS + `$20/mo` Vercel Pro when commercially monetizing).
- **Verdict:** **RECOMMENDED sustainable production architecture once live social downloads are verified.**

---

## 2. Bandwidth Optimization Summary (Implemented in V7.0)

| Delivery Method | Code Flag / Status | Server Bytes (per 20 MB video) | Vercel Fast Data Transfer |
| :--- | :--- | :---: | :---: |
| **Permitted Direct Redirect** | `COBALT_DIRECT_REDIRECT=true` (`method: 'direct-authorized'`) | **0 MB** | **0 MB** |
| **Co-located VPS/Oracle Stream** | Architecture C/D (`VIDLOAD_API_ORIGIN` / direct `api.vidload.in`) | 20 MB (Cobalt→Fastify loopback = 0 egress, Fastify→user = 20 MB) | **0 MB** (if browser downloads from `api.vidload.in` directly) |
| **Vercel Services Tunnel Stream** | Architecture B (`method: 'cobalt-stream'` via `/api/v1/stream/:id`) | 20 MB Cobalt egress + 20 MB Vercel egress (**40 MB double-counted!**) | **20 MB** (`$0.15/GB` overage on Pro!) |

> Note: Direct download links are **not** guaranteed for every platform or post. If a platform serves CORS-blocked or header-restricted media, Cobalt falls back to `tunnel`. Never deploy an unrestricted arbitrary URL proxy.
