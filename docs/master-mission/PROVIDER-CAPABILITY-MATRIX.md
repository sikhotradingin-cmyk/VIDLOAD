# Platform/provider capability matrix — 2026-12-19 (Master Execution V3.0)

## V3.0 Cobalt Local MVP + Official API Matrix

Classification: `VERIFIED WORKING` | `SUPPORTED BY UPSTREAM BUT NOT LIVE VERIFIED` | `LIMITED` | `BLOCKED` | `UNSUPPORTED`.

| Platform | Feature | Cobalt v11.7.1 upstream | Official API status | Local V3.0 verified state | Notes |
| --- | --- | --- | --- | --- | --- |
| **Original local** | MP4/WAV/PNG sample | N/A (fixture `:4001`) | Owner grant | **VERIFIED WORKING** (local only) | Full parse → preview `<img>` + `<video controls>` → signed download |
| **Instagram** | Reel URLs (`/reel/`, `/reels/`, `/share/reel/`) | Service module present | `BLOCKED` (Meta login pending) | **SUPPORTED BY UPSTREAM BUT NOT LIVE VERIFIED** | Mandatory owner live gate: `LIVE VERIFICATION PENDING` |
| **Instagram** | Video / Photo / Carousel (`/p/`, `/tv/`) | Service module present (`picker` supported) | `BLOCKED` (Meta login pending) | **SUPPORTED BY UPSTREAM BUT NOT LIVE VERIFIED** | Picker UI & multi-item tests pass (simulated) |
| **Instagram** | Stories (`/stories/{user}/{id}`) | Depends on auth/public rules | `BLOCKED` (Meta login pending) | **LIMITED** | Ephemeral/login-gated stories may legitimately fail |
| **Instagram** | Highlights (`/stories/highlights/{id}`) | Not verified | `UNSUPPORTED` | **UNSUPPORTED** | No verified commercial/API route |
| **Facebook** | Video / Reel / Share / `fb.watch` | Service module present | `BLOCKED` (`video_reels` POST-only; `videos` read unverified) | **SUPPORTED BY UPSTREAM BUT NOT LIVE VERIFIED** | Requires authorized live Page/video test |
| **Snapchat** | Spotlight / Public Story / `t.snapchat.com` | Service module present | `BLOCKED` (Public Profile API allowlist-only; Login Kit identity-only) | **SUPPORTED BY UPSTREAM BUT NOT LIVE VERIFIED** | Official Memories export: `accounts.snapchat.com` |
| **YouTube** | Standard video / Shorts | Service module present (often needs `yt-session-generator`) | `UNSUPPORTED` for arbitrary download; creator export via Studio/Takeout | **UNSUPPORTED** (intentionally disabled in `COBALT_ALLOWED_PLATFORMS`) | Guide live locally at `/youtube-creator-download-guide/` |
| **Future research** | TikTok / X / Pinterest / Reddit / Vimeo | Modules present in Cobalt `11.7.1` | Not evaluated | **NOT ENABLED (research only)** | Do not prioritize before Instagram live gate |
| **All platforms** | Private / login-gated / DRM / disabled download | Refused / fails | Prohibited | **UNSUPPORTED** | Never bypass access controls |

## Historical V2.1 matrix (preserved)

## Mission V2.1 current matrix (supersedes Part 2A & Part 1 rows below where updated)

| Platform | Feature | Official availability | Required permission/account | Actually tested | Limitations | Cost/quota | Readiness |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Instagram Login | Owner IMAGE/VIDEO metadata and candidate file | Current v27.0 get-started + IG Media | Business/Creator; Business app; `instagram_business_basic`; own/assigned account | Config-block path; simulated contracts; live console paused at Meta login | No credentials; `media_url` omitted for copyright audio/disabled Reel downloads; owner/CDN/file/provenance checks needed | BUC headers unmeasured; no mandatory paid resolver assumed | BLOCKED |
| Instagram | Reel/video/photo product workflow | Eligible owner objects documented | Same account/grant + audio/content/delivery rights | No live metadata/file/browser test | Instagram Login cannot request `media_product_type`; no arbitrary-public support | Unmeasured | BLOCKED |
| Instagram | Carousel collections | IG Media `/children` (`GET /{ig-media-id}/children?fields=id,media_type,media_url,thumbnail_url`) | Account-scoped grant, each child eligible | No live call; collection lab not implemented | `permalink` unavailable on individual child photos; item validity/partial failure unknown | Per-item calls/bytes TBD | BLOCKED |
| Instagram | Stories | `GET /{ig-user-id}/stories` documented; selected IG-Login flow unverified live | Scope family/account/endpoint-specific | No live call | 24-hour active stories only; excludes Live/reshares; `media_url` omitted for copyrighted audio | Unmeasured | BLOCKED |
| Instagram | Highlights | No suitable commercial Platform route verified; Content Library is separate research product | No VIDLOAD entitlement established | Research only | Research access does not grant public downloader delivery | Unknown | UNSUPPORTED |
| Facebook | Page video retrieval | `GET /{page-id}/videos` vs `/{video-id}?fields=source` require official/live confirmation; Video node carries removed-after-v3.2 notice | Owner Page + Meta Business app + `pages_show_list` / `pages_read_engagement` candidates + Page token | No live calls; fail-closed adapter only; console paused at Meta login | Ambiguous `source` field; publishing scopes are not read proof | Headers/TTL/billing unmeasured | BLOCKED |
| Facebook | Reel retrieval | `/{page-id}/video_reels` is **POST-only** publishing (start/upload/finish); `GET` returns *"You cannot perform this operation on this endpoint"* | Separate Page grant + current supported read endpoint via `/{page-id}/videos` or verified node | Research only; fail-closed adapter only | Do not infer retrieval from publishing; no Instagram-scope inheritance | Unmeasured | BLOCKED |
| Snapchat | Public Profile Spotlight / Stories / Saved Stories | Public Profile API is **allowlist-only**; documented media endpoints focus on AES-256-CBC encrypted uploads/management | Snapchat Business Manager OAuth app + Client ID allowlist approval + `snapchat-profile-api` scope | URL parser + fail-closed adapter + contract tests only | Direct public download URLs unverified; commercial redistribution requires Snap approval | Official quota/pricing unmeasured; wrappers unapproved | BLOCKED |
| Snapchat | Login Kit media download | Login Kit only grants `user.external_id`, `user.display_name`, `user.bitmoji.avatar` | N/A | Documentation verified | Explicitly provides **no** video, photo, Story, Snap, chat, or contact file access | N/A | UNSUPPORTED |
| Snapchat | Private Snaps / Private Stories / Chats / My Eyes Only | No authorized public/third-party API | N/A | Explicitly blocked | Never access disappearing content, private Snaps, chats, or My Eyes Only | N/A | UNSUPPORTED |
| Snapchat | Official Memories export | Official **My Data** portal (`accounts.snapchat.com`) | User's own Snapchat login + 2FA directly on Snapchat | Guidance documented (`SNAPCHAT-OWNER-SETUP.md`) | Excludes My Eyes Only; ZIP archive split for large libraries; user completes directly | No VIDLOAD API cost | GUIDANCE DOCUMENTED |
| YouTube | Metadata / official player | Data API / IFrame player | Restricted API key or required OAuth; policy-compliant player | Documentation only | No unrestricted MP4 URL | `videos.list` 1 unit; actual project quota unknown | BLOCKED / NOT IMPLEMENTED |
| YouTube | Creator export | Studio / Takeout | Own official account; eligible upload | Guidance drafted, no export accessed | Menu/download restrictions and separate Premium playback | No VIDLOAD download API used | GUIDANCE DRAFT ONLY |
| YouTube | Arbitrary audiovisual download | No generic permission established | Prior platform approval where required + rights | Remains blocked | Metadata/partner access not universal export grant | Not available | UNSUPPORTED |
| Providers | FastDL / Apify / Bright Data / Snapchat wrappers | Commercial offerings independently found | Exact source/commercial delivery/privacy contracts needed | No signup, API run or media test | None qualified | Documented prices + unknown actual billing | NOT APPROVED |
| Original local source | MP4/WAV/PNG sample | Owner catalog | Project grant | Verified V2.1 `createOriginalMediaProvider` POC/E2E regression | Local only, not social proof | Local timings only | LOCAL POC ONLY |
| Independent uploads | Compression/conversion/audio/image | Potential local FFmpeg workflow | Patched verified FFmpeg 9.1+ binary + isolated worker + owner direction behind gate | No uploads/worker enabled | Old bundled FFmpeg 6.1.1 synthetic-only; 2B not started | Sensitivity inputs only | DEFERRED |

## Historical Part 2A matrix (preserved)

| Platform | Feature | Official availability | Required permission/account | Actually tested | Limitations | Cost/quota | Readiness |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Instagram Login | Owner IMAGE/VIDEO metadata and candidate file | Current v27.0 get-started +IG Media | Business/Creator; Business app; instagram_business_basic; own/assigned account | Config-block path; simulated contracts only | No credentials; URL may be omitted; exact owner/CDN/file/provenance checks needed | BUC headers unmeasured; no mandatory paid resolver assumed | BLOCKED |
| Instagram | Reel/video/photo product workflow | Eligible owner objects documented | Same account/grant +audio/content/delivery rights | No live metadata/file/browser test | Instagram Login cannot request media_product_type; no arbitrary-public support | Unmeasured | BLOCKED |
| Instagram | Carousel collections | IG Media/children documented | Account-scoped grant, each child eligible | No live call; collection lab not implemented | Item validity/partial failure/units unknown | Per-item calls/bytes TBD | BLOCKED |
| Instagram | Stories | FB-Login Stories read documented; selected IG-Login flow unverified | Scope family/account/endpoint-specific | No live call | 24-hour active stories; exclude Live/reshare per cited reference; do not infer read from publish eligibility | Unmeasured | BLOCKED |
| Instagram | Highlights | No suitable commercial Platform route verified; Content Library is separate research product | No VIDLOAD entitlement established | Research only | Research access does not grant public downloader delivery | Unknown | UNSUPPORTED |
| Facebook | Page video retrieval | Current Page Videos read unavailable; Video source reference ambiguous | Current supported read route +Page task/asset/token/scopes/app access first | No live calls or new adapter | Publish endpoints/scopes are not read proof | Headers/TTL/billing unmeasured | BLOCKED |
| Facebook | Reel retrieval | Publishing guide exists, not retrieval proof | Separate Page grant +current supported read permission | Research only | No Instagram-scope inheritance or publishing-to-read inference | Unmeasured | BLOCKED |
| YouTube | Metadata / official player | Data API / IFrame player | Restricted API key or required OAuth; policy-compliant player | Documentation only | No unrestricted MP4 URL | videos.list 1 unit; actual project quota unknown | BLOCKED / NOT IMPLEMENTED |
| YouTube | Creator export | Studio / Takeout | Own official account; eligible upload | Guidance drafted, no export accessed | Menu/download restrictions and separate Premium playback | No VIDLOAD download API used | GUIDANCE DRAFT ONLY |
| YouTube | Arbitrary audiovisual download | No generic permission established | Prior platform approval where required +rights | Remains blocked | Metadata/partner access not universal export grant | Not available | UNSUPPORTED |
| Providers | FastDL / Apify / Bright Data | Commercial offerings independently found | Exact source/commercial delivery/privacy contracts needed | No signup, API run or media test | None qualified | Documented prices +unknown actual billing | NOT APPROVED |
| Original local source | MP4/WAV/PNG sample | Owner catalog | Project grant | Fresh 15 POC /8 browser regression checks | Local only, not social proof | Local timings only | LOCAL POC ONLY |
| Independent uploads | Compression/conversion/audio/image | Potential local FFmpeg workflow | Patched verified binary +isolated worker +owner direction behind gate | No uploads/worker enabled | Old binary synthetic-only; 2B not started | Sensitivity inputs only | DEFERRED |

Primary sources, account/app/review/TTL/quota detail: PLATFORM-INTEGRATION-RESEARCH.md. Owner steps: META-OWNER-SETUP.md and FACEBOOK-OWNER-SETUP.md. Vendor rights/pricing/retention: PROVIDER-COMPARISON.md. Live evidence: LIVE-INTEGRATION-EVIDENCE.md.

## Historical Part 1 matrix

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
