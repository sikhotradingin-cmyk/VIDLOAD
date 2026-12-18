# Platform/provider capability matrix — 2026-12-18

BLOCKED means prerequisites or live proof are missing. UNSUPPORTED means this product has no verified permitted path. Local success never implies live platform support.

| Platform | Feature | Official integration availability | Required permissions | Actually tested | Limitations | Cost model | Production readiness |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Original VIDLOAD | MP4/WAV/PNG resolve + preview + save | Owner-controlled source | Registered project grant + acknowledgement | Actual HTTP files, hashes, direct signed delivery, desktop/mobile | Local catalog, 2 MB, 600 ms, 60 s URL | No provider API; local compute/network | LOCAL POC PASSED; production prohibited |
| Instagram | Owned video/reels/photos/carousels | Professional API read workflow; endpoint-specific | Meta app; professional account; `instagram_business_basic` for Instagram Login; approved access and rights | Parsing/normalization + fail-closed only | No arbitrary personal/public permalink download integration proved | No mandatory external resolver fee assumed; platform quotas and operations apply | BLOCKED |
| Instagram | Authorized active stories | Account/endpoint eligibility requires current verification | Eligible account, token/scopes/access level + asset rights | No live call | Availability/expiry/account restrictions untested | Official quota + infrastructure, unpriced | BLOCKED |
| Instagram | Highlights | Suitable official retrieval not verified | Unknown; must establish an approved route | No live call | No speculative extraction adapter | Unknown | UNSUPPORTED |
| Instagram | Creator backup | May combine eligible read flow and official exports | Account grant and retention/export terms | No live backup | Not a consumer-account universal backup API | Compute/storage and quota; TBD | BLOCKED |
| Facebook | Authorized Page/creator videos | Graph integration area exists; current access unverified | Owner Meta app, Page/asset token, approved endpoint-specific scopes (candidates `pages_show_list`, `pages_read_engagement`); `user_videos` only if current approved user flow permits | Parsing/blocked error only | Fetched video docs contain stale/removed-feature warning; source field not a download license | Official quotas + infrastructure; TBD | BLOCKED |
| Facebook | Reels | Current read/delivery permissions not verified | Endpoint-specific app/asset permissions and rights | Parsing/blocked error only | Do not infer download from publishing support | TBD | BLOCKED |
| YouTube | Public metadata/permitted embed | Data API / official player | API key, quota and policy compliance; OAuth for protected account data | URL parsing only | No Data API key or live metadata/player integration | Quota; operations; no provider quote | BLOCKED |
| YouTube | Creator downloads | Studio / Google Takeout | Creator's own authenticated official account | Official guidance researched; no account accessed | User completes export in official service | No VIDLOAD per-download API integration | GUIDANCE PLANNED |
| YouTube | Arbitrary download/audio separation | No generic permission established | Prior platform written approval where required + content rights | Explicitly blocked | Metadata API is insufficient permission | Not costed as an available capability | UNSUPPORTED |
| Independent | Compressor/converter/audio/image optimization | Local FFmpeg/libraries | User-owned file or documented source grant | Synthetic media generation only | Upload processor/isolation/cleanup not implemented | Compute; optional temporary storage/egress | PLANNED, NOT IMPLEMENTED |
| All social | Private/DRM/access-controlled/expired bypass | Not supported | No bypass permission inferred | Local failures only | Never request social passwords or circumvent security | Not offered | UNSUPPORTED |

## Model A procurement screen

No third-party resolver is approved, subscribed to, or tested. Pricing visibility is not source permission or commercial redistribution clearance.

| Candidate | Public evidence | Limits/reliability/failures | Rights/retention/delivery finding | Decision |
| --- | --- | --- | --- | --- |
| FastDL REST/MCP | Public API contact page; MCP advertises $50/50k, $150/250k, $250/1m monthly requests, hard caps, 50 trial requests; custom quote above that | Marketing limits only; RPS, latency, failed-request charging and SLA not verified | Direct media links advertised; commercial web embedding, source grants, DPA/retention and contract unknown | NOT APPROVED; obtain contract before testing real content |
| Apify Instagram actor | Official pricing page advertises from $1.50/1k results; official pricing example uses $2.30/1k on $19 Starter with usage credit | Per-result units are not successful downloads; actor runs, rate controls, error billing, output multipliers and SLA require verification | Metadata output marketed; media delivery rights, data minimization and retention contract not verified | NOT APPROVED; price reference only |
| Official Meta integration | OAuth/account-scoped access | Current per-app/account quotas and errors must be inspected under credentials | Account consent + platform policy + content rights all necessary; metadata URL alone does not settle redistribution | PREFERRED validation path for owned eligible assets |

Sources: [FastDL API](https://fastdl.app/api), [FastDL MCP prices/claims](https://fastdl.app/mcp), [Apify pricing](https://apify.com/pricing), [actor pricing](https://apify.com/apify/instagram-scraper/pricing). Platform permission sources are in MEDIA-FEASIBILITY.md. No contact messages were sent and no trial account was created.
