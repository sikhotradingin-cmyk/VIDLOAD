# SEO architecture

The root home scaffold is statically rendered by Next, with one H1, semantic sections, actual anchor navigation, unique title/description, canonical https://vidload.in/, Open Graph, html lang=en and explicit staging noindex. All current responses have X-Robots-Tag noindex/nofollow. robots.txt disallows all, and sitemap.xml contains no URLs. These are intentional Part 1 protections; robots alone is not privacy/access control and can prevent crawlers seeing noindex if a URL is already known. Do not publicly expose staging; use authenticated staging before internet access.

`packages/shared/src/index.ts` contains the route publication registry. Planned/blocked routes return 404 today; no placeholder SEO pages or fake tool links exist. Transient results remain client state; the app does not store submitted links in the address bar. API responses are no-store/noindex. Future proxy/CDN logs must also redact submitted query strings.

| Route group | Distinct intent / page role | Publication gate |
| --- | --- | --- |
| / | Brand and tool discovery | General useful utility exists and accurate capabilities |
| /instagram/ | Instagram capability overview | Verified eligible capabilities or useful honest guidance |
| /instagram/video/ | Video save/authorized backup | Working approved adapter; cluster synonyms here |
| /instagram/reels/ | Reels-specific media workflow | Distinct supported workflow and substantial original guidance |
| /instagram/stories/ | Authorized active story workflow | Permission/expiry behavior validated; never private/expired bypass |
| /instagram/photos/ | Authorized image workflow | Functionality and rights proof |
| /instagram/carousel/ | Multi-item collection workflow | Item selection, counts, partial failures and quotas validated |
| /facebook/ | Facebook overview | Accurate service coverage |
| /facebook/video/, /facebook/reels/ | Separate formats/workflows where useful | Tested read/delivery permissions; avoid duplicate copy |
| /youtube/ | Permitted YouTube tools/guidance | Accurate limitations and official-source value |
| /youtube/creator-download-guide/ | Export own uploads with Studio/Takeout | Reviewed original guide, official links, date, no false downloader |
| /tools/ | Independent utilities index | Actual useful tools |
| /tools/video-compressor/, /tools/video-converter/ | Authorized file processing | Isolated working processors and limits |
| /guides/ | Original practical tutorials | Real supported tasks and useful content |
| /compare/ | Evidence-based comparisons | Dated test method, fair claims; no fabricated features or traffic |
| /about/, /contact/ | Identity/support | Owner-approved company/contact details |
| /privacy/, /terms/, /copyright/ | Policies and reporting | Current actual data flow, reviewed text and functioning reporting |

No separate /download-video-instagram/ synonym page: it competes with /instagram/video/. Broad hub pages link to useful child tools and explain differences instead of repeating their content. Keyword CSVs preserve primary intent/URL and publication state.

For each future published route: self canonical, unique helpful title/meta/H1, static or server-rendered useful text, stable trailing-slash URL, relevant breadcrumbs and internal links, correct HTTP errors, and only factual JSON-LD. Use WebSite/Organization when identity is verified, BreadcrumbList on hierarchical pages, and appropriate application data on functional tools. Do not emit fabricated reviews/ratings or promise FAQ rich results. Structured-data components and public breadcrumbs are designed, not implemented for unpublished pages.

Sitemap generation must include only canonical, indexable, functional, reviewed URLs and actual published translations; trustworthy lastmod only. Private downloads, signed URL results, search parameters, API/internal routes and unfinished pages stay excluded. On release replace staging disallow/noindex deliberately, while keeping result/API protections. Canonical tags do not replace correct status codes and index controls.

International URL/hreflang rules: INTERNATIONAL-STRATEGY.md. Performance targets and unavailable measurements: PERFORMANCE-TRACKER.md. Analytics event definitions: ANALYTICS-PLAN.md. Targets do not guarantee rankings.
