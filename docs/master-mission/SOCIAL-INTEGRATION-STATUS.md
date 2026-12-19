# Social integration status — Mission V2.1

Updated 2026-12-19 UTC. Consolidated live readiness view across all VIDLOAD target platforms. No live social platform capability has passed authorized end-to-end verification yet.

| Platform | Console setup status | Code adapter status | Verified live capabilities | Blocked / unverified capabilities | Primary blocker |
| --- | --- | --- | --- | --- | --- |
| **Original local POC (`owned-test`)** | Local fixture server (`127.0.0.1:4001`) | `createOriginalMediaProvider` (`available`, `localOnly: true`, `verified: false`) | Local MP4/WAV/PNG resolve, preview, signed expiring download, cache coalescing, simulated failure states | Not for production; synthetic fixtures only | Local POC only (by design) |
| **Instagram** | Browser opened `https://developers.facebook.com/` → paused on Meta login page (`business.facebook.com/business/loginpage`) | `createInstagramProvider` (fail-closed `INTEGRATION_BLOCKED`, HTTP 422); separate owner lab in `instagram-feasibility.ts` | None | Video, Reels, Photos, Carousel children, Stories, Highlights (UNSUPPORTED), creator-owned media, previews, downloads | Owner sign-in to Meta for Developers, Business app `VIDLOAD`, IG Business/Creator test account, `instagram_business_basic` grant, maintained `ffprobe` 9.1+ with publisher SHA-256 |
| **Facebook** | Same Meta login gate (`business.facebook.com/business/loginpage`) | `createFacebookProvider` (fail-closed `INTEGRATION_BLOCKED`, HTTP 422) | None | Page videos, Reels, previews, formats, download delivery | Owner Meta app + owner Facebook Page + verified current read endpoint (`/{page-id}/video_reels` is POST-only publishing; `/{page-id}/videos` read and `/{video-id}?fields=source` require official/live confirmation) |
| **Snapchat** | Not yet signed into `business.snapchat.com` / `developers.snap.com` | `createSnapchatProvider` (fail-closed `INTEGRATION_BLOCKED`, HTTP 422); URL parser supports Spotlight & Public Stories | None (My Data export documented only) | Spotlight, Public Stories, Saved Stories, owner-authorized media delivery. Login Kit media access & private Snaps/Stories/chats are UNSUPPORTED | Owner Snapchat Business Manager OAuth app + **Public Profile API allowlist approval** from Snap + live authorized read verification |
| **YouTube** | No Data API key configured | Handled by provider registry fallback (fail-closed `INTEGRATION_BLOCKED`, HTTP 422) | None (creator guidance drafted in `docs/content/youtube-creator-download-guide.md`) | Metadata API / official embed player (unimplemented); arbitrary audiovisual download (UNSUPPORTED) | Official Data API does not grant unrestricted audiovisual downloading; restricted API key needed only for metadata/embed |

## Remaining owner actions (priority order)

1. **P0 — Meta / Instagram sign-in:** Complete login directly in the open browser pane (`https://business.facebook.com/business/loginpage/?next=https%3A%2F%2Fdevelopers.facebook.com%2F`) using `Continue with Facebook`, `Create new account`, or `Log in with a Managed Meta Account`. Do **not** share passwords or OTPs in chat.
2. **P0 — Meta app & Instagram test account:** Once signed in, authorize inspecting/creating the **Business** app named `VIDLOAD`, configure **API setup with Instagram login** (`instagram_business_basic` only), link an owner-controlled Instagram Business/Creator test account, and post an original silent/original-audio test asset.
3. **P0 — Facebook test Page:** Identify or create an owner-controlled Facebook Page with an original test video/Reel so we can test actual Page read endpoints (`GET /{page-id}/videos` and `GET /{video-id}?fields=source` — confirming `video_reels` is POST-only).
4. **P0 — Local lab secrets & maintained `ffprobe`:** Populate ignored `.env.local` from `.env.instagram.example` locally (never in chat/Git) and approve installing/verifying a maintained FFmpeg/ffprobe 9.1+ release with publisher SHA-256 verification before running `npm run live:instagram`.
5. **P1 — Snapchat Business Manager & allowlist:** Create/sign in to Snapchat Business Manager (`business.snapchat.com`), create an OAuth app (Client ID only for submission), approve the honest use-case description in `SNAPCHAT-OWNER-SETUP.md`, and submit for Public Profile API allowlisting.
6. **P2 — YouTube decision:** Confirm whether to add a restricted YouTube Data API v3 key for metadata/embed or keep YouTube strictly as official Studio/Takeout creator guidance.

## Hard boundaries preserved

- No production deployment, DNS changes, Git push, paid subscriptions, third-party API trials, ad scripts, or product analytics enabled.
- Part 2B website tool rollout and Part 3 remain deferred until live capability gates pass.
