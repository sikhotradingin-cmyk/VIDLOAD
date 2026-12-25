# Operating costs — V7.0 Zero-VPS Production Cost Comparison (2026-12-26)

> **Assumptions (clearly labeled — NOT measured social traffic):**
> - Average video file size: **20 MB** (`0.0195 GiB`; calculations use decimal `0.02 GB` for conservative planning).
> - Metadata/API JSON overhead: ~10 KB/request (negligible vs video bytes).
> - **Tunnel share:** Two columns shown per tier — **100% Tunneled** (worst case: every video streams through servers) vs **50% Direct Redirect** (`COBALT_DIRECT_REDIRECT=true`: half the videos bypass servers completely).
> - **Commercial plan note:** **Vercel Hobby (`$0`) is non-commercial.** Once VIDLOAD enables ads or commercial monetization, **Vercel Pro (`$20/mo/seat`, includes `$20` credit + `1 TB` Fast Data Transfer, `$0.15/GB` overage)** is required.
> - **Exclusions:** Taxes (VAT/GST), domain renewal (`vidload.in`), legal/AGPL compliance review, Redis HA, and paid third-party resolver APIs (`$0` used here).

## V7.0 Monthly Cost Comparison (USD est., excl. tax)

| Architecture | 1,000 downloads (20 GB) | 10,000 downloads (200 GB) | 100,000 downloads (2 TB) | 1,000,000 downloads (20 TB) |
| :--- | :---: | :---: | :---: | :---: |
| **A. Vercel Services Only (Hobby, Non-Commercial, No Cobalt)** | `$0` *(blocked — no Cobalt)* | `$0` *(blocked — paused >100 GB if tunneling)* | N/A (exceeds 100 GB hard cap) | N/A |
| **A. Vercel Services Only (Pro, Commercial, No Cobalt)** | `$20` *(blocked — no Cobalt)* | `$20` *(blocked — no Cobalt)* | `$20` *(static/API shell only)* | `$20` *(static/API shell only)* |
| **B. Vercel Services Pro + Hetzner CAX11 Cobalt (100% tunneled — double egress!)** | `$27` (`$20` Pro + `$7` VPS) | `$27` *(within 1 TB Pro)* | **`$177`** (`$20` + `$7` + `1 TB × $0.15/GB` Vercel overage!) | **`$2,877`** (`$20` + `$7` + `19 TB × $0.15/GB`!) |
| **B. Vercel Services Pro + Hetzner CAX11 Cobalt (50% direct redirect)** | `$27` | `$27` | **`$27`** *(1 TB tunneled fits in Pro)* | **`$1,377`** (`$20` + `$7` + `9 TB × $0.15/GB`) |
| **C. Vercel Hobby (non-comm) + Oracle Always Free VM (10 TB egress, co-located)** | **`$0`** | **`$0`** | **`$0`** *(2 TB < 10 TB)* | **`$0`** at 50% direct (10 TB); overage/upgrade at 100% tunneled (20 TB) |
| **C. Vercel Pro (comm) + Oracle Always Free VM (10 TB egress, co-located)** | **`$20`** | **`$20`** | **`$20`** *(2 TB < 10 TB)* | **`$20+`** *(100% tunneled exceeds 10 TB free)* |
| **D. Vercel Pro (comm) + Hetzner EU CAX11 (`~$7/mo`, 20 TB egress, co-located)** | **`$27`** | **`$27`** | **`$27`** *(2 TB < 20 TB)* | **`$27`–`$35`** *(20 TB fits at 50–100% direct; zero Vercel video egress!)* |
| **D (non-comm preview). Vercel Hobby + Hetzner EU CX22 (`~$4.50/mo`, 20 TB egress)** | **`$4.50`** | **`$4.50`** | **`$4.50`** | **`$4.50`–`$12`** |

### Key Takeaway
- **Never stream tunneled videos through Vercel Functions at scale (Architecture B)** — `$0.15/GB` Fast Data Transfer overage turns 1M × 20 MB downloads into **`~$2,877/mo`** vs **`~$27/mo`** when Fastify + Cobalt are co-located on Hetzner EU (`20 TB` included) and browsers stream directly from `https://api.vidload.in/v1/stream/:id`.
- **Direct redirect optimization (`COBALT_DIRECT_REDIRECT=true`)** cuts server bandwidth and egress by the exact percentage of upstream `redirect` responses.

---

## Prior Part 2A / V3.0 notes (preserved)

# Operating costs — Part 2A / V3.0 update, 2026-12-19 UTC

## V3.0 Self-Hosted Cobalt Resource & Cost Distinction

- **Software licensing cost:** **`$0`** (`imputnet/cobalt` is AGPL-3.0; review Section 13 network-interaction obligations before public launch — see [COBALT-LICENSE-REVIEW.md](./COBALT-LICENSE-REVIEW.md)).
- **Paid resolver API spend:** **`$0`** (zero RapidAPI, Apify, Bright Data, proxy, or cloud subscriptions activated).
- **Measured local idle footprint (`vidload-cobalt`):** `0.04%` CPU, `120.4 MiB / 1 GiB` RAM, `5.75 kB / 7.23 kB` Net I/O.
- **Bandwidth reality:** Open-source software does **not** mean free infrastructure. Every proxied/tunneled 20 MB download still consumes ~20 MB server egress (see [BANDWIDTH-ANALYSIS.md](./BANDWIDTH-ANALYSIS.md) for 10k / 100k / 1M monthly extrapolations).
- **Ongoing unpriced costs:** Hosting VM/container compute, egress bandwidth, monitoring, domain, legal/copyright review, and maintenance when platforms update anti-bot rules.

## Part 2A sensitivity model (2026-12-18 UTC, preserved)

**No measured social workload exists.** No credentials/qualified vendor are available and zero authenticated calls occurred. Social success rate, file size, retry rate, direct eligibility and processing share remain hypothetical. Original fixture bytes/timing are regression measurements, not social inputs. Actual service spend: $0. Actual cost per successful social download: undefined, not zero.

The Part 1 model is preserved in checkpoint `7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6` and historical docs/evidence/cost-scenarios.*. This revision supersedes its single hybrid assumption.

## Scenarios

`npm run costs` calculates **384 rows**: 10k/100k/1m/10m requests; 0/10/50/100% paid resolution; 0/50/90/100% source-direct delivery; R2 versus AWS-proxy non-direct routing; three success/retry profiles. Every row has liveCapabilityVerified=false.

Profiles: base 95% success/10% extra paid attempts; no-retry 95%/0%; stress 80%/30%. No cache hits assumed. A retry allowance is aggregate extra attempts, not an unlimited loop. Permission denial cannot trigger fallback. Assume 20 MB files and 10 KB metadata/request. Processing is explicitly min(20%,1-directShare): 20% at direct 0/50%, 10% at 90%, zero at 100%. A processed file cannot simultaneously come directly from its original source. High-direct rows therefore also change transformation workload; do not compare them as identical functionality. Every direct share remains conditional on permitted actual source delivery, not established here.

Artifacts: [base component grid](../evidence/part-02/cost-grid.md), [all profiles CSV](../evidence/part-02/cost-grid.csv), [inputs/rows JSON](../evidence/part-02/cost-grid.json).

## Documented prices versus assumptions

| Component | Input | Evidence / qualification |
| --- | --- | --- |
| Paid resolver reference | $0.0023/result, $19 usage minimum only if paid share >0 | [Apify pricing](https://apify.com/pricing); no qualified supplier or per-download quote. One billed result/attempt, including failed attempts, is a conservative assumption; actor events/output/start billing can differ. |
| API retries | Paid base attempts ×0/10/30% | Hypothetical; providerRetryUSD exposed separately; not a claim about actual failed-request billing. |
| Worker | $0.04048/vCPU-hour +$0.004445/GB-hour | [Official AWS rate example](https://docs.aws.amazon.com/solutions/latest/prebid-server-deployment-on-aws/cost1.html), [Fargate](https://aws.amazon.com/fargate/pricing/); US-East Linux/x86 reference. Assume 1 vCPU, 2 GB, 60 billed seconds/job, plus 2% failed-job compute. |
| AWS inbound | $0 ordinary Internet ingress; bytes shown | [AWS transfer pricing](https://aws.amazon.com/ec2/pricing/on-demand/); source/provider charges unknown. |
| AWS outbound including R2 uploads | Flat conservative $0.09/GB after otherwise-unused 100 GB/account/month | Same AWS source; ignores tier discounts/regional differences. R2 uploads are AWS outbound. |
| R2 Standard | $0.0185/GB-month planning rate, one-day uniform retention | [R2 pricing](https://developers.cloudflare.com/r2/pricing/): new subscriptions Jan 1, 2027; existing Mar 15. Current $0.015 may still apply earlier. Deduct 10 included GB-month, round billable GB upward. |
| R2 operations/egress | $4.50/million A above 1m; $0.36/million B above 10m; outbound $0 | Same source. Assume one output PUT/GET per non-direct result; rounded billing units, no extra formats/reads. |
| Control plane | $12/$24/$84/$384 per traffic tier | Budget assumptions, not validated sizing or supplier quotes. |
| Cache infrastructure | $0/$15/$50/$200 per tier | Hypothetical single-process/shared-service allowance; no cache-hit savings assumed. |
| Monitoring | $5/$10/$30/$100 per tier | Hypothetical controlled-telemetry budget; no subscription enabled. |

Zero paid share incurs no provider minimum. Paid cost = base +retry +minimum shortfall; usage credit is not double-counted. Official Meta access has no verified mandatory commercial resolver fee in this model; app eligibility/quotas remain gates, and zero per-request fee is not unlimited access.

## Transfer/storage accounting

S=N×assumed success. Non-direct files=S×(1-directShare). They enter AWS (ingress quantity shown, zero-priced here). R2 route uploads all non-direct outputs from AWS (charged), retains them one day and delivers from R2. Proxy route sends those files from AWS to browsers (charged), deletes temporary output and has no R2 storage/ops. Metadata shares one AWS free allowance; it is never deducted twice. Workers process only the reported share. Source/retention rights are prerequisites even when costs are low.

## One-million-request base illustration, R2 route

| Paid share | 0% direct | 50% direct | 90% direct | 100% direct |
| --- | --- | --- | --- | --- |
| 0% | $2,036.91 | $1,176.04 | $407.63 | $164.00 |
| 10% | $2,289.91 | $1,429.04 | $660.63 | $417.00 |
| 50% | $3,301.91 | $2,441.04 | $1,672.63 | $1,429.00 |
| 100% | $4,566.91 | $3,706.04 | $2,937.63 | $2,694.00 |

The 10% paid/90% direct row includes $230 base API +$23 retries, $162.90 AWS transfer, ~$1 R2, ~$79.73 workers, $50 cache, $30 monitoring and $84 control: ~$660.63, or ~$0.000695/assumed success. This is neither a measured download cost nor a revenue forecast.

FastDL MCP advertises $50/50k, $150/250k, $250/1m hard caps and custom pricing above; not a linear REST resale quote. Bright Data advertises $1.50/1k success records with different free/plan units. Neither can replace the actor reference without billing/output/rights equivalence. [Provider comparison](PROVIDER-COMPARISON.md).

## Commercial decision and exclusions

Conditionally lighter: approved creator-connected reads, already-suitable permitted direct source links and minimal copies/retention. Heavier: low direct share, large files, widespread paid resolution and retries. The grid exposes infrastructure break-even revenue/1,000 requests; that is not advertising RPM/pageviews or predicted earnings. Millions of requests are not validated capacity.

**The anonymous arbitrary-public-social downloader is not commercially validated.** No source/provider qualification or live delivery passed; advertising eligibility/revenue is unknown and no independent-tool pivot is approved. No architecture is declared commercially viable from infrastructure arithmetic alone.

## Snapchat cost note — Mission V2.1 (2026-12-19)

- **Official Snapchat Public Profile API:** No verified per-request commercial resolver fee is documented once allowlisted, though Business Manager OAuth approval, rate limits, and ongoing infrastructure costs apply. Because allowlist approval has not been granted, actual Snapchat quota/latency/cost per download is **undefined** ($0 spent).
- **Official Memories export (`accounts.snapchat.com`):** Zero VIDLOAD API or bandwidth cost — users download ZIP archives directly from Snapchat.
- **Third-party Snapchat scraper wrappers:** Services such as Apify actors, Social Fetch, or similar unofficial APIs remain **NOT APPROVED**. No trial, signup, or paid request occurred; source authorization, commercial delivery rights, failed-request billing, and retention terms are unverified.

Unpriced/excluded: staff/maintenance/legal/licensing/app review, domain, tax/currency, webpages/static assets, HA/load balancer/NAT/IPv4/inter-region, backups, source/output/start-event multipliers, repeated downloads/carousels/multiple formats, input-upload staging/scanning and actual log volume. Cache/monitoring/control budgets are not account quotes. Revalidate region/account prices and shared allowances before spending.
