# Cost model — dated 2026-12-18, USD, scenario estimates

No service has been purchased or approved. These scenarios compare infrastructure shapes on authorized sources, not a forecast for unrestricted social downloads. The 95% success rate, source availability, request mix, media sizes and direct delivery are assumptions; none has been validated on live social traffic.

## Models and supplier evidence

A: every request uses a paid resolver reference; 80% of permitted deliveries use source links, 20% require our processing/R2. B: official/owned authorized sources without a mandatory third-party resolver bill, final files streamed through AWS, temporary worker files deleted, no persistent object storage. C: hybrid, 90% of requests resolved through permitted internal/official sources and 10% paid reference fallback, with 80% direct source delivery and 20% processing/R2. A failed permission decision must never trigger a fallback that circumvents it.

The paid reference is the official [Apify pricing example](https://apify.com/pricing): $19 Starter includes $19 usage and $2.30/1,000 actor results. Billing is per result, not per successful download. The scenario explicitly assumes one billed result per attempted paid resolution, including failures, no output multiplication, no extra compute/proxy/storage fees and no volume discount. Actual billing may differ. This scraper has not passed source-rights or commercial-delivery approval. API cost is `max(19, billed_attempts × 0.0023)`; no double counting of included usage.

[FastDL MCP](https://fastdl.app/mcp) separately advertises $50/50k, $150/250k and $250/1m request caps. At 10k/100k/1m a plan capable of covering that many MCP requests is $50/$150/$250. Ten million requires a custom quote; do not multiply Mega plans without contract evidence. MCP entitlements, failed-request billing, REST access, resale permission, retention and SLA are unverified. Its pricing is an alternative reference, not substituted into the main model or approved for use.

## Inputs, prices and arithmetic

All inputs are machine-readable in docs/evidence/cost-scenarios.json; regenerate with `npm run costs`.

- Monthly requests N; estimated successful deliveries `S = 0.95N`; 5% failures; one 20 MB (decimal 0.02 GB) final file per success; no retries or carousel multiplier. Estimated cost/success divides the modeled bill by S, not by N. Client completion is assumed for costing, not measured by the application.
- Process 20% of S; each task billed for 60 seconds at 1 vCPU +2 GB RAM, including startup. At US-East Linux/x86 reference rates $0.04048/vCPU-hour and $0.004445/GB-hour, compute is `$0.04937 × jobs /60`. A 30-second transform is not a 30-second billed isolated task when the minimum is one minute. [AWS Fargate](https://aws.amazon.com/fargate/pricing/), [official AWS rate example](https://docs.aws.amazon.com/solutions/latest/prebid-server-deployment-on-aws/cost1.html).
- R2 Standard for A/C: processed outputs retained an assumed 24 hours, output also 20 MB, average GB-month `jobs ×0.02 /30`; subtract 10 included GB-month and round billable GB upward. Use conservative upcoming $0.0185/GB-month rate: new subscriptions from Jan 1, 2027; existing subscriptions switch Mar 15, 2027. One write +one read per processed result; $4.50/million A operations above 1m and $0.36/million B above 10m, rounded up to million-operation units. R2 outbound delivery is free; only one read/write assumed. [R2 pricing](https://developers.cloudflare.com/r2/pricing/).
- AWS outbound is not free when uploading worker output to R2. A/C charge processed-output GB +assumed 10 KB control response/request; B charges all final media GB +control responses. Conservative $0.09/GB flat after an assumed otherwise-unused account-wide 100 GB allowance; tier discounts are ignored. Region/global audience tariffs may differ. [AWS data transfer](https://aws.amazon.com/ec2/pricing/on-demand/).
- Control-plane budget allowances $12/$24/$84/$384 respectively are sizing assumptions, numerically comparable to published [Lightsail bundles](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-bundles.html). They are not proven capacities or an EC2 quote. Worker egress is modeled separately, without applying a control-instance transfer bundle to workers. B uses included worker ephemeral space and immediate deletion; it assumes no 24-hour media retention.

Local POC resolution currently reads a complete 22 KB sample to sniff it. The model's 10 KB control traffic and direct-delivery mix require production metadata/range adapters and have not been established by the POC.

## Scenario totals

| Requests/month | Assumed successes | A total / success | B total / success | C total / success |
| --- | --- | --- | --- | --- |
| 10,000 | 9,500 | $36.56 / $0.003849 | $21.67 / $0.002281 | $32.56 / $0.003428 |
| 100,000 | 95,000 | $294.98 / $0.003105 | $201.72 / $0.002123 | $87.98 / $0.000926 |
| 1,000,000 | 950,000 | $2,876.40 / $0.003028 | $1,942.24 / $0.002044 | $806.40 / $0.000849 |
| 10,000,000 | 9,500,000 | $28,395.14 / $0.002989 | $19,047.38 / $0.002005 | $7,695.14 / $0.000810 |

Full API, control, storage, operation, data-transfer and processing columns: [calculated component table](../evidence/cost-scenarios.md), CSV and JSON alongside it. At 10m requests modeled user delivery is 190,000 GB, 1.9m processing jobs/31,666.67 billed hours and 1,266.67 average R2 GB (A/C). Hybrid AWS egress is $3,420; proxy AWS egress is $17,100. This is an economic comparison, not evidence that the assumed authorized sources exist or the allotted control plane can handle peaks.

## Failures, sensitivities and exclusions

At 10% failures versus 5%, a fixed $1,000 bill gives $0.001111 versus $0.001053 per success. With paid requests billed regardless of success, outage retries increase API charges. A 100 MB file multiplies media transfer/storage by five; a five-minute billed worker multiplies processing cost by five. Carousel output counts, partial deliveries, multiple format attempts, cold starts, repeated downloads, cache misses and abuse can dominate costs. Source rate limits may reduce achievable traffic long before compute does.

Excluded: staff/maintenance, taxes/currency, legal review, domain renewal, paid SEO tools, dedicated Redis/Postgres, HA replicas/load balancers, WAF/bot plans, logs/backups, NAT/IPv4, inter-region transfer, reserved capacity, failed-job compute, inbound staging storage and input upload requests, malware scanning and operations beyond one output PUT/GET. Source/provider charges and free allowances must be revalidated under the actual account/region. This is a lower-scope infrastructure estimate, never an all-in business budget, free/unlimited promise, or scalability proof.

Recommendation: hybrid architecture with no compulsory paid resolver and strict adapter approval. Start with owned uploads and official account integrations. Minimize processing fraction and retention, test attachment/direct-source behavior, and instrument measured provider cost/latency/failure rates before selecting commercial fallback. Do not enable a paid fallback until rights, contract, hard spend caps and owner approval exist.
