# Snapchat platform research — Mission V2.1

Observed 2026-12-19 UTC. Based on official Snap developer documentation (`developers.snap.com`) and official Snapchat support documentation (`accounts.snapchat.com`). No Snapchat developer account, OAuth app, allowlist approval, or API token was created or tested. No access-control bypass or scraping was performed.

## 1. Developer products evaluated

| Product | Official purpose | Media download/read capability | Access requirement | Verdict for VIDLOAD |
| --- | --- | --- | --- | --- |
| **Snap Kit — Login Kit** | User authentication and basic identity | **NONE.** Only grants `user.external_id`, `user.display_name`, and `user.bitmoji.avatar`. Explicitly does **not** grant access to videos, photos, Stories, private Snaps, chats, or contacts. | Snap Kit developer app | UNSUPPORTED for media retrieval |
| **Snap Kit — Creative Kit** | Share media/videos/stickers **into** Snapchat camera/preview | Outbound share into Snapchat only; not a media download or read API | Snap Kit developer app | UNSUPPORTED for media retrieval |
| **Snap Kit — Camera Kit** | Embed Snapchat AR Lenses/camera experiences in third-party apps | AR camera rendering only; not a media download API | Snap Kit / Camera Kit app | UNSUPPORTED for media retrieval |
| **Public Profile API** | Creator discovery and content management (Stories, Saved Stories, Spotlight) for authorized Public Profiles | Primarily publishing/management (AES-256-CBC encrypted chunked upload via `POST /v1/public_profiles/{profile_id}/media`) and profile metadata/stats. Arbitrary public video file downloading is **not** verified. | **Allowlist-only.** OAuth app in Snapchat Business Manager (`business.snapchat.com`) + Client ID sent to Snap point of contact for allowlist approval + scope `snapchat-profile-api` | **BLOCKED** pending allowlist approval and live read verification |
| **Marketing API (Ads & Brand Partnerships)** | Ad creative uploads and boosting authorized organic content as paid ads | Native ad media objects expose a read-only `download_link` for ad-account-owned creatives. Organic creator posts are imported into paid ad accounts via `claim_media_by_ad_code`, `claim_media_by_snap_reference`, or `combine_snaps` (up to 17 sequential Snaps) — designed strictly for paid advertising, **not** a general public downloader. | Snapchat Business Manager & Ads account + OAuth approval | NOT APPLICABLE for general public downloading |
| **Official Memories Export ("My Data")** | User-initiated export of their own Snapchat account data and Memories | Official ZIP archive export via `accounts.snapchat.com` (or Snapchat app → Profile → Settings → **My Data**). Excludes items inside **My Eyes Only**. Large libraries split into multiple ZIP files. | User's own Snapchat login + 2FA directly on Snapchat's portal | **GUIDANCE DOCUMENTED** (user performs export directly on Snapchat) |

## 2. Login Kit scopes — explicit boundary

Official OAuth 2.0 scopes for Login Kit are strictly limited to:
1. `https://auth.snapchat.com/oauth2/api/user.external_id` (pseudonymous app-specific ID)
2. `https://auth.snapchat.com/oauth2/api/user.display_name` (display name)
3. `https://auth.snapchat.com/oauth2/api/user.bitmoji.avatar` (Bitmoji avatar, user-toggleable)

Do **not** ask users to connect Login Kit expecting to download their Stories, Spotlight videos, or Memories.

## 3. Public Profile API details and blockers

- **Allowlist requirement:** Official documentation requires creating an OAuth app in Snapchat Business Manager (`business.snapchat.com` → Business Details → OAuth Apps) and submitting the **OAuth Client ID** (never the Client Secret) plus use-case description to a Snap point of contact / official developer access channel for allowlisting.
- **Authentication:** OAuth 2.0 Bearer token (`Authorization: Bearer <ACCESS_TOKEN>`) using scope `snapchat-profile-api`.
- **Content types:**
  - **Stories:** Ephemeral Snaps visible up to 24 hours.
  - **Saved Stories:** Permanent stories pinned to a Public Profile.
  - **Spotlight:** Short-form vertical videos on Snapchat's Spotlight platform.
- **Media workflow constraint:** Documented media endpoints focus on publishing encrypted uploads (AES-256-CBC with base64-encoded key/IV; files >32 MB split into chunks) via `POST https://businessapi.snapchat.com/v1/public_profiles/{profile_id}/media`. Direct download URLs for arbitrary public Spotlight or Story videos are **not** established by current public documentation.
- **Commercial usage:** Commercial redistribution/downloading of third-party Public Profile media requires explicit Snap approval and creator rights. Public visibility of a Spotlight or Story URL does not grant redistribution permission.

## 4. Explicitly prohibited content

VIDLOAD must **never** attempt to access, scrape, intercept, or bypass restrictions for:
- Private Snaps or disappearing Snaps
- Private or friends-only Stories
- Direct chats or saved chat media
- "My Eyes Only" encrypted Memories
- Region-locked, age-gated, deleted, or expired content

## 5. Third-party wrapper screening

Unverified third-party scraper wrappers (such as generic Apify actors or Social Fetch/anyapi-style services) advertise Snapchat public profile metadata or media URL extraction. None have been approved, signed up for, called, or paid for because source-platform authorization, commercial redistribution rights, billing certainty, retention/DPA terms, and reliability remain unverified.

## 6. Sources

- Snapchat Public Profile API overview & allowlisting: `https://developers.snap.com/` (Public Profile API & content management documentation)
- Snapchat Login Kit scopes & permissions: `https://developers.snap.com/` (Snap Kit / Login Kit docs)
- Snapchat Marketing API (Creatives, Media, Brand Partnerships): `https://developers.snap.com/` (Marketing API docs)
- Snapchat Business Manager / OAuth Apps: `https://business.snapchat.com/`
- Snapchat official Memories export ("My Data"): `https://accounts.snapchat.com/`
