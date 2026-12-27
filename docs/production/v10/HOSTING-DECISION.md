# VIDLOAD.IN Hosting Decision (Project Titan V10.0)

> **No infrastructure has been purchased, no billing has been activated, and no DNS records have been changed.** All pricing reflects verified 2026 public list rates (excluding VAT/sales tax); confirm exact checkout totals on the provider's official page before purchasing.

## 1. Provider Comparison (2026 Verified Public Pricing)

| Provider / Plan | Monthly Cost | Compute & Storage | Included Egress | Overage / Caveats | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hetzner Cloud `CAX11` (EU)** *(legacy `CX22` ~€3.79/mo succeeded by `CX23`)* | **€6.49/mo** (~$7.00–$7.20/mo) | 2 vCPU ARM64, 4 GB RAM, 40 GB NVMe | **20 TB/mo (EU)** | €1.00/TB overage; hourly billing, no long-term lock-in | **RECOMMENDED** |
| **Oracle Cloud Always Free** | `$0/mo` | 2 OCPU / 12 GB ARM Ampere A1 *(updated from 4 OCPU / 24 GB)* + 2 AMD Micro, 200 GB storage | **10 TB/mo** | Credit card verification required; frequent *"Out of Host Capacity"* errors; 7-day idle-instance reclaim risk | Best `$0` staging/test sandbox only |
| **AWS Lightsail (IPv4)** | `$5/mo` (Micro) / `$10–$12/mo` (2 GB) | 512 MB RAM (Micro) or 2 GB RAM, 20–60 GB SSD | 1 TB (Micro) / 3 TB (2 GB) | **$0.09/GB** overage ($90/TB — expensive for video!) | Avoid for video streaming |
| **Hostinger KVM 1** | `~$6.49/mo` promo (24-mo upfront) → **`~$11.99/mo` renewal** | 1 vCPU, 4 GB RAM, 50 GB NVMe | 4 TB/mo | Requires 24-month upfront payment for promo rate; 5× less traffic than Hetzner EU | Poor renewal value |
| **Contabo Cloud VPS** | `$4–$7/mo` | Unmanaged shared CPU | Generous/varies by tier | Setup/add-on fees apply; inconsistent noisy-neighbor CPU under burst loads | Higher ops variance |
| **Vercel Pro** | `$20/mo/seat` | Serverless edge/functions | 1 TB Fast Data Transfer | **Required for commercial / ad-monetized hosting** (Hobby prohibits commercial use); short function timeouts & cold starts; still needs external Cobalt VPS | Expensive hybrid for this workload |

## 2. Architecture Comparison: Single VPS vs Vercel Pro + External VPS

| Dimension | Single All-in-One VPS (Hetzner `CAX11`) | Vercel Pro + External Cobalt VPS |
| :--- | :---: | :---: |
| **Base monthly cost** | **€6.49/mo (~$7.00–$7.20)** | **~$27.00–$27.20/mo** ($20 Vercel Pro + €6.49 VPS) |
| **Commercial / ad-monetized compliance** | Yes (owner-managed VPS) | Yes (requires Vercel Pro) |
| **Included bandwidth** | **20 TB/mo** (no double-hop) | 1 TB Vercel + 20 TB VPS (double-hop if streamed through Vercel) |
| **Cobalt privacy** | Private Docker network (`internal: true`, no public port) | Requires public HTTPS subdomain + TLS + auth proxy from Vercel |
| **Long video streams & timeouts** | No serverless timeout cliff | Serverless timeout/memory limits apply on proxied streams |
| **Operational simplicity** | One server, one `docker-compose.yml`, one bill | Two platforms, two env sets, cross-origin CORS/TLS debugging |
| **Global static edge caching** | Direct EU origin (can add free Cloudflare DNS/cache later if approved) | Built-in global CDN |

> **Why not Vercel Hobby ($0)?** Vercel's Hobby plan terms prohibit commercial and ad-monetized sites. Because VIDLOAD.IN is intended as a commercial product, relying on Hobby for production creates immediate suspension risk.

## 3. Final Recommendation

**Choose the Single All-in-One VPS: Hetzner Cloud `CAX11` (EU — Falkenstein `fsn1` or Nuremberg `nbg1`, Ubuntu 24.04 LTS).**

1. **Lowest sustainable commercial cost:** ~€6.49/mo (~$7.00–$7.20/mo) saves **~$20/mo (~$240/year)** versus Vercel Pro + VPS.
2. **20 TB included EU egress:** Handles over 100,000+ typical short-form video downloads per month before any €1.00/TB overage begins (vs $0.09/GB = €80+/TB on AWS Lightsail).
3. **Full Cobalt isolation:** Fastify API and Next.js Web talk to Cobalt `11.7.1` privately over Docker internal networking—port `9000` is never exposed to the public internet.
4. **ARM64 support:** Node 24 LTS, Caddy 2, and `ghcr.io/imputnet/cobalt@sha256:28540f81...` all support Linux `arm64`. *(If you prefer x86_64 tooling compatibility, Hetzner `CX23` is the direct successor to legacy `CX22`.)*

## 4. Exact Owner Purchase Checklist (Manual Action Required)

> Do **not** automate or delegate billing. Perform these steps yourself when ready to launch:

- **Official URL:** `https://www.hetzner.com/cloud/`
- **Plan:** `CAX11` (ARM64, 2 vCPU, 4 GB RAM, 40 GB NVMe, 20 TB traffic) — or `CX23` if x86_64 is preferred.
- **Region:** EU Central — **Falkenstein (`fsn1`)** or **Nuremberg (`nbg1`)** (20 TB traffic applies to EU regions; US/SG regions include less).
- **OS Image:** **Ubuntu 24.04 LTS**.
- **SSH Key:** Upload your Ed25519 public key during provisioning (disable password auth).
- **Backups / IPv4:** Primary IPv4 is billed as a small monthly add-on on Hetzner (verify exact checkout price); optional automated Hetzner backups add ~20% of server price.
- **DNS (after server boots):** Point `A` (and `AAAA`) records for `vidload.in` and `www.vidload.in` to the new server IP. Do **not** set `NEXT_PUBLIC_ALLOW_INDEXING=true` or `COBALT_ENABLED=true` until verification gates pass.
