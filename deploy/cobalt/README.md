# VIDLOAD Production Cobalt Hosting Guide (Zero-Paid-API)

> **No infrastructure has been purchased and no billing was activated.** Use this folder only after owner approval.

## 1. Recommended Hosting Comparison (Verified Public Pricing, 2026-12-26, excl. tax)

| Provider | Plan | Specs | Included Egress | Est. Monthly | Verdict |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Hetzner Cloud EU** | `CAX11` (ARM) / `CX22` (x86) | 2 vCPU, 2–4 GB RAM, 40 GB NVMe | **20 TB/mo (EU only)** | **~€3.79–€6.49 (~$4.50–$7)** | **RECOMMENDED** (reliable commercial uptime, 20 TB egress) |
| **Oracle Cloud Always Free** | Ampere A1 Flex | 2 OCPUs, 12 GB RAM *(halved June 2026)* | **10 TB/mo** | **`$0`** | Best `$0` test host (regional capacity & 7-day idle-reclaim risks) |
| **AWS Lightsail** | Standard IPv4 Linux | 2 vCPU, 0.5–1 GB RAM, 20–40 GB SSD | **1–2 TB/mo** | `$5–$7` | Easy AWS console; 10× less egress than Hetzner EU |
| **AWS Lightsail (IPv6-only)** | Entry Linux | 1 vCPU, 512 MB RAM, 20 GB SSD | `1 TB/mo` | `$3.50` | Tight RAM for FFmpeg; IPv6-only caveat |

## 2. Deployment Steps (On Approved VPS)
1. Install Docker Engine + Compose plugin + Node 24 LTS.
2. Copy `.env.prod.example` → `.env.prod` (chmod `600`) and create `keys.json` with a random UUID matching `COBALT_API_KEY`.
3. Copy `Caddyfile.example` → `Caddyfile` with your real API hostname (`api.vidload.in`).
4. Start pinned Cobalt + Caddy: `docker compose -f docker-compose.prod.yml up -d`.
5. Run Fastify (`apps/api/src/vercel.ts`) bound to `127.0.0.1:4000` (via systemd or pm2) with `COBALT_URL=http://127.0.0.1:9000`.
6. Point Vercel `VIDLOAD_API_ORIGIN=https://api.vidload.in` **only after** `curl -sf https://api.vidload.in/health` returns HTTP `200`.

## 3. Monitoring, Update & Rollback
- **Health check:** Poll `https://api.vidload.in/health` every 60s (uptime monitor).
- **Update procedure:** Pull a newly audited immutable `@sha256:...` digest, test on staging first, then update `docker-compose.prod.yml` and run `docker compose -f docker-compose.prod.yml up -d`.
- **Rollback procedure:** Revert the `@sha256:...` digest in `docker-compose.prod.yml` and run `docker compose -f docker-compose.prod.yml up -d`.
- **License notice:** Review `docs/master-mission/COBALT-LICENSE-REVIEW.md` (GNU AGPL-3.0 Section 13) before public production launch.
