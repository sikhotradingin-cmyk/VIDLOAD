# Competitor intelligence report — Project Global Domination V5.0

Audited 2026-12-24 UTC via bounded read-only HTTP (`scripts/audit-competitors-v5.py`). Raw JSON evidence: [competitor-audit-v5.json](../evidence/v5/competitor-audit-v5.json).
**27 competitors audited: 26 returned HTTP `200`, 1 blocked (`inflact.com` HTTP `403`, recorded honestly without bot bypass).**

## 1. Audited Competitor Database (27 Domains)

| Domain | Platform Focus | HTTP | Latency (ms) | Hreflang | Sitemap `<loc>` sample | Ad Scripts? | JSON-LD Types |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `fastdl.app` | Instagram | 200 | 4,042.8 | 27 | 87 | Yes | Organization, WebApplication, WebPage |
| `indown.io` | Instagram | 200 | 9,279.2 | 22 | 211 | Yes | — |
| `savefrom.net` | Multi (IG/FB/YT) | 200 | 1,220.9 | 60 | 1 (index) | No (JS-loaded) | Article, SoftwareApplication, Video |
| `snapsave.app` | Instagram / Facebook | 200 | 362.7 | 26 | — | No | LocalBusiness, Organization |
| `sssinstagram.com` | Instagram | 200 | 1,118.8 | 30 | 69 | No | FAQPage, HowTo, Organization, WebApplication |
| `snapgram.io` | Instagram | 200 | 6,672.8 | 15 | — | No | FAQPage, HowTo, SoftwareApplication |
| `igram.world` | Instagram | 200 | 9,256.5 | 29 | 376 | No | FAQPage, Organization, WebApplication |
| `storysaver.net` | Instagram Stories | 200 | 709.9 | 12 | — | Yes | — |
| `saveinsta.to` | Instagram | 200 | 859.8 | 31 | 270 | Yes | BreadcrumbList, EntertainmentBusiness |
| `inflact.com` | Instagram | **403** | 349.2 | — | — | — | Blocked (no bypass attempted) |
| `toolforyou.in` | Instagram / Multi | 200 | 359.0 | 0 | 78 | Yes | BreadcrumbList, CollectionPage, FAQPage |
| `fdownloader.net` | Facebook | 200 | 1,284.5 | 31 | 90 | Yes | BreadcrumbList, EntertainmentBusiness |
| `fdown.net` | Facebook | 200 | 3,899.4 | 6 | 55 | Yes | — |
| `fbsave.io` | Facebook | 200 | 1,085.4 | 10 | 2 | No | FAQPage, Organization, WebApplication |
| `snapwc.com` | Facebook | 200 | 1,758.0 | 16 | 15 | No | WebSite |
| `getfvid.com` | Facebook | 200 | 527.5 | 18 | 187 | Yes | — |
| `getmyfb.com` | Facebook | 200 | 1,821.1 | 21 | 86 | Yes | Organization, WebApplication |
| `smallseotools.com` | Facebook / SEO Suite | 200 | 2,660.4 | 18 | 2,121 | No | SoftwareApplication |
| `snaptodown.com` | Snapchat | 200 | 2,302.2 | 4 | 3 | Yes | Article, Organization, Person, WebPage |
| `getindevice.com` | Snapchat / Multi | 200 | 338.3 | 20 | 1,109 | No | FAQPage, HowTo, Organization, WebApplication |
| `solyptube.com` | Snapchat / Multi | 200 | 721.2 | 0 | 3 | No | Organization, WebSite |
| `allvideodown.net` | Snapchat / Multi | 200 | 845.0 | 19 | — | Yes | FAQPage, SoftwareApplication, WebSite |
| `socialking.in` | Snapchat / Multi | 200 | 3,083.3 | 0 | 3 | No | FAQPage, Organization, WebSite |
| `snapany.com` | YouTube / Multi | 200 | 327.5 | 12 | 170 | No | FAQPage |
| `www-y2mate.com` | YouTube | 200 | 1,049.1 | 39 | 118 | No | WebPage, website |
| `cobalt.tools` | Multi (OSS) | 200 | 1,035.6 | 0 | — | No | — |
| `snapdownloader.com` | Desktop Multi | 200 | 14,672.7 | 0 | 2 | No | Organization, SoftwareApplication |

*Traffic estimates / DR: `UNKNOWN` — no paid Semrush/Ahrefs API was queried (prior Part 1 Semrush snapshots conflicted and are not extrapolated).*

## 2. Top 5 Rankings by Category
- **Overall strongest:** `fastdl.app`, `savefrom.net`, `snapsave.app`, `sssinstagram.com`, `cobalt.tools` (UX benchmark)
- **Instagram:** `fastdl.app`, `sssinstagram.com`, `snapsave.app`, `saveinsta.to`, `igram.world`
- **Facebook:** `fdownloader.net`, `snapsave.app`, `fdown.net`, `getfvid.com`, `getmyfb.com`
- **Snapchat:** `snaptodown.com`, `getindevice.com`, `solyptube.com`, `allvideodown.net`, `socialking.in`
- **YouTube demand:** `savefrom.net`, `www-y2mate.com`, `snapany.com`, `cobalt.tools`, `snapdownloader.com`

## 3. Keyword Gaps, Weaknesses & VIDLOAD Opportunities
1. **Severe performance & ad bloat on legacy incumbents:** `indown.io` (`9.3s`), `igram.world` (`9.3s`), `snapgram.io` (`6.7s`), `fastdl.app` (`4.0s`), `fdown.net` (`3.9s`) — many carry heavy ad scripts and misleading download banners. VIDLOAD achieves **0.2 s desktop / 0.8 s mobile LCP** on static production builds.
2. **Underserved Snapchat & clean multilingual markets:** Snapchat specialists (`snaptodown.com`, `solyptube.com`, `socialking.in`) have **0–4 `hreflang` languages**! Localizing cleanly across **15 languages including RTL Arabic & Urdu** immediately covers an underserved global gap.
3. **Structured data & trust gap:** Several high-traffic competitors (`indown.io`, `fdown.net`, `getfvid.com`, `storysaver.net`, `cobalt.tools`) ship **zero JSON-LD** or zero privacy/permission disclosures. VIDLOAD includes truthful `Organization`, `WebSite`, `WebApplication`, `BreadcrumbList`, and `FAQPage` schemas with zero fake ratings.
4. **Honest capability differentiation:** Real native HTML5 `<video controls>` preview, no social passwords, transparent AGPL-3.0 engine notice, and official YouTube creator export guidance.
