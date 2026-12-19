# Snapchat owner setup — Mission V2.1

Current state: **BLOCKED — OWNER ACCOUNT, OAUTH APP, AND SNAP ALLOWLIST APPROVAL REQUIRED.**
Never share Snapchat passwords, 2FA codes, Client Secrets, or access tokens in chat, Git, logs, or screenshots.

## 1. Prerequisites

1. An owner-controlled Snapchat account with an active **Public Profile** (optional for testing Public Profile API features) and original test content only (no copyrighted music or third-party clips).
2. A **Snapchat Business Manager** account at [business.snapchat.com](https://business.snapchat.com/) linked to the owner's eligible business details.
3. Review of [SNAPCHAT-PLATFORM-RESEARCH.md](./SNAPCHAT-PLATFORM-RESEARCH.md) — understand that **Login Kit does NOT provide video or media download access**, and **Public Profile API requires explicit Snap allowlist approval**.

## 2. Create the OAuth app (owner-approved)

1. Sign in directly to [business.snapchat.com](https://business.snapchat.com/) (complete login, 2FA, or CAPTCHA yourself in the browser).
2. Open **Business Details → OAuth Apps**.
3. Click to create a new OAuth app named **VIDLOAD** (or **VIDLOAD Dev** for testing).
4. Set the **minimum required scope** for the intended Public Profile API integration:
   - `snapchat-profile-api` (only request this if pursuing creator-owned Public Profile management/read access).
   - Do **not** add Marketing/Ads spend scopes (`snapchat-marketing-api`) unless an explicit ads integration is approved.
   - Do **not** enable unrelated Snap Kit products assuming they return video files.
5. Reserve a future HTTPS callback URL (no public callback handler is deployed yet):
   - Local development proposal: `https://localhost:4010/oauth/snapchat/callback` (requires local TLS + implemented handler before use)
   - Future production reservation: `https://vidload.in/api/auth/snapchat/callback`
6. Save the **Client ID** and **Client Secret** privately. Never commit the Client Secret or paste it in chat.

## 3. Public Profile API allowlist submission

The Public Profile API is **allowlist-only**. Before submitting an application or accepting legal terms, review and approve the honest application description below:

> **Application name:** VIDLOAD (`https://vidload.in`)
> **Use case:** Authorized creator-connected media management and verification tool. Creators explicitly authenticate via OAuth 2.0 to access metadata and permitted assets from their own authorized Public Profile (Stories, Saved Stories, Spotlight). VIDLOAD does not scrape Snapchat, does not request user passwords, does not bypass platform restrictions, and does not access private Snaps, private Stories, chats, or My Eyes Only content.
> **Requested access:** Public Profile API (`snapchat-profile-api`) read/verification capabilities for owner-authorized profiles.
> **OAuth Client ID:** `<INSERT_CLIENT_ID_ONLY — NEVER SEND CLIENT SECRET>`

Submit only the **OAuth Client ID** and description through your official Snap point of contact or Snap's developer access request channel. Track approval status and exact granted capabilities/quotas here before changing any feature flag.

## 4. Reserved local environment variables (ignored `.env.local` only)

No Snapchat live lab script or public OAuth handler is enabled yet because allowlist approval has not been granted. Reserve these server-only variable names in ignored `.env.local` for when access is approved:

| Variable | Purpose |
| --- | --- |
| `SNAPCHAT_CLIENT_ID` | OAuth App Client ID from Business Manager |
| `SNAPCHAT_CLIENT_SECRET` | OAuth App Client Secret (server-side only; never commit/share) |
| `SNAPCHAT_REDIRECT_URI` | Exact registered HTTPS redirect URI |
| `SNAPCHAT_PROFILE_ID` | Owner-controlled Public Profile ID for authorized testing |
| `SNAPCHAT_ACCESS_TOKEN` | Server-side OAuth Bearer token after owner authorization |

## 5. Official Memories export assistance (available today via Snapchat directly)

Users who want to back up or download their **own** Snapchat Memories can use Snapchat's official **My Data** portal with no third-party credentials:

1. Open [accounts.snapchat.com](https://accounts.snapchat.com/) (or Snapchat app → Profile → Gear icon / Settings → **My Data**).
2. Sign in directly to Snapchat and complete any 2FA verification.
3. Toggle the data categories including **Memories** and optionally select a date range. (Note: **My Eyes Only** items are excluded from official exports.)
4. Confirm your notification email and click **Submit**.
5. Wait for Snapchat's email or check **See exports** on `accounts.snapchat.com`, then download all ZIP archive parts.

## 6. Readiness gate before enabling any Snapchat feature

Before changing `snapchat` provider status from `blocked` in code or publishing any Snapchat downloader route:
1. Receive documented Snap Public Profile API allowlist approval and confirm commercial usage terms.
2. Verify OAuth state/PKCE, token storage, revocation, and minimum-scope enforcement.
3. Execute authorized owner-only media read tests for each target content type individually (Spotlight, Public Stories, Saved Stories).
4. Record sanitized HTTP status, MIME/file validity, latency, transfer size, quota headers, and browser behavior in `LIVE-INTEGRATION-EVIDENCE.md`.
5. Keep private Snaps, private Stories, chats, and disappearing content permanently unsupported.
