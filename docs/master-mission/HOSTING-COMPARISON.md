# Hosting & Free-Tier Compute Comparison — VIDLOAD.IN V7.0

- **Date:** 2026-12-26 (IST)
- **Workload Target:** Persistent Linux container hosting `vidload-cobalt` (`11.7.1`, ~120 MiB idle / 512–1,024 MiB recommended RAM, FFmpeg bursts) + optionally co-located Fastify API (`apps/api`), plus generous outbound egress for video streams.
- **Note:** Zero accounts were created and zero billing was activated. All prices are public reference rates researched 2026-12-26, excluding applicable VAT/GST/sales taxes.

---

## 1. Free-Tier & Low-Cost Compute Providers Compared

| Provider | Free Tier / Entry Cost | Compute Specs | Included Egress / Overage | Sleep / Cold Start | Commercial Use | Cobalt Fit |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **Oracle Cloud Always Free** | **`$0/mo`** (sustainable, not trial) | **2 OCPUs, 12 GB RAM** ARM Ampere A1 *(halved from 4/24 in June 2026)* | **`10 TB/mo`** outbound free! | Always-on *(caveat: idle reclaim if CPU < 20% for 7 days)* | **Allowed** | **BEST `$0` Option** *(hard to claim capacity in popular regions)* |
| **Google Cloud (`e2-micro`)** | `$0/mo` | 0.25 vCPU (burst), 1 GB RAM | **`1 GB/mo`** free egress (then ~$0.12/GB) | Always-on | Allowed | **Poor** (1 GB egress = ~50 videos/mo!) |
| **AWS Free Tier** | Temporary expiring credits / 12-mo micro limits | `t2/t3.micro` (1 GB RAM) | `100 GB/mo` (shared account), then **`$0.09/GB`** | Always-on (until credits expire) | Allowed | **Poor long-term** (egress cost + expiry) |
| **Render Free** | `$0/mo` | 512 MB RAM, shared CPU | **`5 GB/mo`** Hobby (`$0.15/GB` overage) | **Sleeps after 15 min** (30–60s cold start) | Allowed | **Unsuitable** (RAM tight, sleep kills UX, 5 GB egress) |
| **Railway** | `$1/mo` free credit (`$5/mo` Hobby incl. `$5` credit) | Usage-billed: ~$10/GB-mo RAM + ~$20/vCPU-mo | **`$0.05/GB`** egress (no large free bucket) | Free sleeps; Hobby always-on | Allowed | **Fair** (~$5–$10/mo idle; egress adds up at scale) |
| **Fly.io** | **`$5/mo` recurring free credit** (requires card on file) | Up to 3 shared-cpu-1x (256 MB RAM); 1 GB RAM costs more | `100 GB/mo`, then **`$0.02/GB`** NA/EU | Configurable autostop/start | Allowed | **Good micro test** (256 MB RAM too tight for FFmpeg; 512–1 GB costs ~$4–$7/mo) |
| **Cloudflare Containers** | **No free tier** (requires `$5/mo` Workers Paid base) | `lite` (256 MiB) up to `standard-4` | **`$0.025/GB`** NA/EU (check tier allotments) | **Native scale-to-zero** | Allowed | **Good future option** (requires Workers wrapper + `$5/mo` base) |
| **Hetzner Cloud EU (`CX22` / `CAX11`)** | **`~€3.79–€4.50/mo`** (CX22 x86) / **`€6.49/mo` (~$7)** (CAX11 ARM, 2 vCPU / 4 GB) | 2 vCPU, **2–4 GB RAM**, 40 GB NVMe | **`20 TB/mo`** EU outbound! *(US/SG only 1–2 TB)* | Always-on (no sleep, no idle reclaim) | **Allowed** | **BEST Paid Production Value** |
| **DigitalOcean** | `$4/mo` (512 MB) – `$7/mo` (1 GB NVMe) | 1 vCPU, 512 MB–1 GB RAM | `1–2 TB/mo` | Always-on | Allowed | Good, 10× less bandwidth than Hetzner EU |
| **Vultr** | `$5–$6/mo` standard (or `$2.50` IPv6-only) | 1 vCPU, 512 MB–1 GB RAM | `1–2 TB/mo` | Always-on | Allowed | Good, 10× less bandwidth than Hetzner EU |

---

## 2. Key Caveats Verified Honestly

1. **Oracle Cloud Always Free June 2026 change:** Always Free Ampere A1 quota was **halved from 4 OCPUs / 24 GB RAM to 2 OCPUs / 12 GB RAM** (1,500 OCPU-hrs / 9,000 GB-hrs per month). Still more than enough for Cobalt + Fastify, and **10 TB/mo egress remains intact**, *but* watch out for "Out of host capacity" errors during provisioning and the 7-day idle reclamation policy.
2. **Hetzner regional egress difference:** Only **European data centers (Germany / Finland)** include **20 TB/month** outbound traffic. US and Singapore locations include only 1–2 TB.
3. **Never confuse temporary credits with sustainable free tiers:** AWS trial credits and Railway trial credits expire; plan production budgets on ongoing monthly pricing.
