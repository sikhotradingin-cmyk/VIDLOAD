# Part 2A commercial provider comparison

**NO PROVIDER QUALIFIED for VIDLOAD's anonymous social-download backend.** Three options were independently identified through official product/pricing/terms/docs. None established source-platform authorization plus commercial end-user media-delivery rights for this proposed use. No signup, trial, subscription, provider API call, payment or contact message occurred. Procurement rejection does not declare a provider's entire business unlawful.

## FastDL REST / MCP

[Official API](https://fastdl.app/api), [MCP offering](https://fastdl.app/mcp). Advertises Instagram profiles, posts/Reels, photos, carousels, active Stories/Highlights and direct video links; other platforms are not established for this offering. MCP advertises 50 trial requests and monthly hard caps: $50/50k, $150/250k, $250/1m; higher volume needs a custom quote. Derived full-utilization unit prices: $0.001/$0.0006/$0.00025. REST access is contact-oriented; MCP entitlements must not be assumed to cover REST/web resale. Failed-request charging, RPS, concurrency, source TTL and SLA are unknown. No successful VIDLOAD request or reliability measurement exists. Broad access and direct links remain vendor claims.

[Website terms](https://fastdl.app/terms-and-conditions) and [privacy policy](https://fastdl.app/privacy-policy) display 2021 dates and iGram naming. They do not establish an API-specific redistribution grant, Meta authorization, DPA, retention/deletion schedule or SLA for this use. Risk: opaque source method, caps, contract ambiguity, dependency changes and submitted URLs leaving VIDLOAD. **REJECT pending source/use-rights, privacy, billing and reliability evidence plus owner approval.**

## Apify Instagram actor / platform

[Actor pricing](https://apify.com/apify/instagram-scraper/pricing), [official plans](https://apify.com/pricing). The actor markets Instagram structured metadata; separate Facebook/YouTube actors have independent capabilities/prices. Actor headline is from $1.50/1k results; official Starter example is $2.30/1k. Starter $19/month includes $19 usage; Scale $199 and Business $999 include corresponding credits. Free offers $5 without pay-as-you-go. A result is not a successful media download; one input may generate multiple outputs.

Billing depends on actor/event model. Completed events/start events or usage can incur charges even when a run fails later; no blanket failure refund is established. Default concurrent runs: Free 5, Starter 32, Scale 128, Business 256, subject to memory caps. [Event billing](https://docs.apify.com/actors/monetize/pay-per-event), [limits](https://docs.apify.com/account/limits).

[API limits](https://docs.apify.com/api/v2): global 250k requests/minute/account, default 60 requests/second/resource with endpoint exceptions and 429 backoff. These are transport limits, not proven Instagram throughput. [Architecture](https://docs.apify.com/security/architecture) describes persistent inputs/results/queues, named storage until deletion and retention for unnamed storage, plus a public status page. No VIDLOAD actor run/SLA or direct playable file/TTL was verified. [Terms](https://docs.apify.com/legal/general-terms-and-conditions), [acceptable use](https://docs.apify.com/legal/acceptable-use-policy) and DPA require use-specific review.

Infrastructure security/listing/subscription does not prove platform authorization or anonymous media redistribution rights. Risks: output/start billing multipliers, actor changes, source breakage, startup latency and stored source URLs. **REJECT for proposed backend until source/delivery rights and product-specific tests/contracts qualify it.** Price reference only.

## Bright Data Scraper APIs

[Official Instagram product](https://brightdata.com/products/web-scraper/instagram), [scraper docs](https://docs.brightdata.com/datasets/scrapers/scrapers-library/overview). Markets Instagram posts/Reels metadata with separate Facebook/YouTube scraper products. Offers 5k monthly no-card credits, $1.50/1k successful records PAYG, $499/month with 384k records and $1.30/1k extra. Claims success-only charging, no failed-delivery fees and unlimited concurrency; these are vendor statements, not tested entitlements or an unlimited source-access guarantee. RPS/account limits require confirmation. Its claimed 99.2% average success was not independently validated for VIDLOAD.

Structured JSON/CSV/cloud delivery is not proof of browser video delivery. File validity, source TTL and attachment/CORS behavior are untested. The [license](https://brightdata.com/license) places third-party-rights/legal-use obligations on clients, ties use to the stated case, addresses DPA processing and permits retention/use of collected/delivered data under its terms. No Meta/YouTube authorization or VIDLOAD redistribution grant was established. Exact deletion/retention, regions/subprocessors and media-use terms need written review. Risks: source/vendor changes, submitted URLs/personal data leaving VIDLOAD, and unresolved data-use rights. **REJECT pending adequate source/use rights, retention/billing and live validation.**

## Procurement decision

| Gate | FastDL | Apify | Bright Data |
| --- | --- | --- | --- |
| Official product/price independently found | Yes | Yes | Yes |
| Exact VIDLOAD commercial delivery grant | Unverified | Unverified | Unverified |
| Source-platform authorization for this use | Unverified | Unverified | Unverified |
| Actual authorized file / direct browser delivery | Untested / advertised | Untested | Untested |
| Failed billing | Unknown | Actor/event-dependent | Success-only claim |
| RPS/concurrency | Unknown | Platform defaults, not source throughput | Unlimited claim; account limits unverified |
| Approved retention/DPA/SLA | None | None | None |
| Owner spending approval | None | None | None |
| Result | NOT APPROVED | NOT APPROVED | NOT APPROVED |

An official creator-connected integration remains the preferred candidate without a mandatory commercial per-resolution dependency; credentials, rights, review and live evidence remain required. Before any later vendor adoption, establish source authorization, redistribution/retention terms, fixed billing units/error rules/caps, RPS/concurrency/SLA, DPA/deletion and an authorized original-media test. Permission denial must never trigger a scraping fallback.
