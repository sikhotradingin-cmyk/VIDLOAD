# VIDLOAD.IN Cost & Bandwidth Model (Project Titan V10.0)

> **Assumptions (explicit):**
> - **Average completed download file size:** **`8 MB`** (typical compressed 1080p short Reel / video / story clip, decimal MB = `1,000,000` bytes; `1 TB = 1,000 GB`).
> - **FX rate for estimates:** `€1.00 ≈ $1.10 USD` (range `$1.08–$1.11` in 2026); all prices **excluding VAT / sales tax**.
> - **Single VPS:** Hetzner Cloud `CAX11` EU — `€6.49/mo` (`~$7.14/mo`), **20 TB included egress**, `€1.00/TB` (`~$1.10/TB`) overage. *(Legacy `CX22` ~€3.79/mo succeeded by `CX23`.)*
> - **Vercel Pro + External Cobalt VPS:** Vercel Pro `$20.00/mo/seat` (**1 TB** Fast Data Transfer included, **$0.15/GB = $150/TB** overage) + Hetzner `CAX11` (`~$7.14/mo`) = **`~$27.14/mo` base**.
> - **Note on Cobalt-tunneled vs Backend-streamed on Single VPS:** Because `api` and `cobalt` run on the **same VPS** over Docker's internal network, **both** backend-streamed and Cobalt-tunneled downloads count **1× public egress** out to the user (internal Docker hop is free; inbound fetch from upstream CDN is unmetered on Hetzner EU). On **Vercel Pro + VPS**, streaming through Vercel API routes causes a **double hop** (VPS egress + Vercel egress at `$0.15/GB` overage!).

## 1. Monthly Bandwidth Volume (`8 MB` Avg File Size)

| Downloads / Month | Estimated Media Egress (`8 MB`/file) | Sensitivity (`15 MB` HD avg) | Sensitivity (`30 MB` long HD avg) |
| ---: | ---: | ---: | ---: |
| **1,000** | **8 GB** (0.008 TB) | 15 GB | 30 GB |
| **10,000** | **80 GB** (0.08 TB) | 150 GB | 300 GB |
| **100,000** | **800 GB** (0.8 TB) | 1.5 TB | 3.0 TB |
| **1,000,000** | **8,000 GB** (**8.0 TB**) | 15.0 TB | 30.0 TB |

*(Add ~5–15% overhead for HTML/CSS/JS assets, preview thumbnails, and aborted retries.)*

## 2. Single All-in-One VPS (`Hetzner CAX11`, €6.49/mo ≈ $7.14/mo, 20 TB Included)

| Downloads / Month | Direct Redirect *(0× media egress)* | Backend-Streamed *(1× VPS egress)* | Cobalt-Tunneled *(1× VPS egress, same host)* |
| ---: | ---: | ---: | ---: |
| **1,000** (`8 GB`) | **€6.49** (~$7.14) | **€6.49** (~$7.14) | **€6.49** (~$7.14) |
| **10,000** (`80 GB`) | **€6.49** (~$7.14) | **€6.49** (~$7.14) | **€6.49** (~$7.14) |
| **100,000** (`0.8 TB`) | **€6.49** (~$7.14) | **€6.49** (~$7.14) | **€6.49** (~$7.14) |
| **1,000,000** (`8.0 TB`) | **€6.49** (~$7.14) | **€6.49** (~$7.14) *(within 20 TB)* | **€6.49** (~$7.14) *(within 20 TB)* |

> **Heavy-HD sensitivity (1M downloads at `30 MB` avg = `30 TB`):** On `CAX11`, 10 TB overage adds **€10.00/mo** → total **€16.49/mo** (~$18.14/mo). Note that at 1M downloads/mo, CPU/RAM concurrency—not just bandwidth—may warrant upgrading to a larger Hetzner tier (e.g., `CAX21` / `CX33`).

## 3. Vercel Pro + External Cobalt VPS (`~$27.14/mo` Base)

| Downloads / Month | Direct Redirect *(CDN → user)* | Backend-Streamed via Vercel *(double hop!)* | Cobalt-Tunneled via Vercel *(double hop!)* |
| ---: | ---: | ---: | ---: |
| **1,000** (`8 GB`) | **~$27.14** | **~$27.14** | **~$27.14** |
| **10,000** (`80 GB`) | **~$27.14** | **~$27.14** | **~$27.14** |
| **100,000** (`0.8 TB`) | **~$27.14** | **~$27.14** *(near 1 TB cliff)* | **~$27.14** *(near 1 TB cliff)* |
| **1,000,000** (`8.0 TB`) | **~$27.14** *(within 1 TB web)* | **~$1,077.14** *(7 TB × $150/TB Vercel overage!)* | **~$1,077.14** *(7 TB × $150/TB Vercel overage!)* |

> **Critical takeaway for AWS Lightsail comparison:** On AWS Lightsail (`$0.09/GB = $90/TB` overage after 1–3 TB), 1M downloads at `8 MB` (`8 TB`) costs **~$455–$640/mo** in egress overages alone—roughly **60×–90×** the cost of Hetzner EU `CAX11`.

## 4. Operational Cost Levers
1. **Prefer authorized direct redirects (`COBALT_DIRECT_REDIRECT=true`)** only when verified safe and compatible with CORS/expiry rules—eliminates server egress completely.
2. **Co-locate Web + API + Cobalt on one EU VPS** when tunneling/streaming is required—prevents Vercel double-hop egress charges (`$0.15/GB`).
3. **Keep `MAX_STREAM_BYTES` bounded** (default `100 MiB`) and enforce per-IP rate limits (`30 req/min`) to prevent abusive bandwidth drain.
4. **Track monthly egress via `vnstat -m`** and set a 70% (`14 TB`) alert before hitting the 20 TB ceiling.
