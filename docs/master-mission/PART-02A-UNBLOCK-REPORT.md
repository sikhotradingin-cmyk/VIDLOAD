# VIDLOAD.IN — SOCIAL INTEGRATION UNBLOCK REPORT (PART 2A V2.1)

Date: 2026-12-19 UTC.
Verdict: **BLOCKED — OWNER ACTION OR PLATFORM APPROVAL REQUIRED**

No live social integration has passed credentialed end-to-end verification. No production deployment, DNS change, Git push, paid API trial, subscription, or Part 3 work occurred.

## 1. Existing project state

- Workspace: `C:\Users\9823a\Desktop\Vidload`
- Branch: `part-02/platform-feasibility`
- Historical checkpoint preserved: `7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6` (96 files)
- All prior Codex Part 1 and Part 2A uncommitted work and evidence files were preserved without recreation.
- Local `.env.local`: absent (`Test-Path .env.local` returned `False`).

## 2. Meta developer app setup status

- Opened `https://developers.facebook.com/` in the built-in browser pane.
- Host-verified visited origins: `https://developers.facebook.com`, `https://business.facebook.com` (`blocked_origins: none`).
- Browser paused cleanly at the **Meta for Business** login screen:
  - URL: `https://business.facebook.com/business/loginpage/?next=https%3A%2F%2Fdevelopers.facebook.com%2F`
  - Options visible: `Continue with Facebook`, `Create new account`, `Log in with a Managed Meta Account`.
  - No input fields until a login option is chosen.
- Browser tab remains open and idle so the owner can sign in directly (no passwords or OTPs requested in chat) and we can immediately continue to `https://developers.facebook.com/apps/` to inspect/create the `VIDLOAD` Business app.

## 3. Instagram account setup status

- Blocked behind Meta developer login (above) and owner preparation of an eligible Instagram **Business or Creator** professional test account with original test media.
- Local lab command `npm run live:instagram` returned exit `2`, `BLOCKED` / `OWNER_CONFIGURATION_MISSING`, `requestsAttempted: 0`, `providerChargesUSD: 0`, `sensitiveDataStored: false`.

## 4. Instagram tested capabilities

- **Live tested:** None (zero authenticated requests, zero media bytes retrieved).
- **Documented / research refined:**
  - Instagram Login (`graph.instagram.com`, v27.0) with minimum `instagram_business_basic` scope.
  - Stories edge `GET /{ig-user-id}/stories` (24-hour active stories only; excludes Live/reshares).
  - Carousel children edge `GET /{ig-media-id}/children?fields=id,media_type,media_url,thumbnail_url` (`permalink` unavailable on individual child photos).
  - Reels & video `media_url` omission rule: Meta omits `media_url` when licensed/copyright audio or disabled downloads apply, even for owner media.
  - Highlights: **UNSUPPORTED** (no commercial Platform route verified; Content Library is research-only).
- **Code/simulated tested:** `createInstagramProvider` enforces fail-closed `INTEGRATION_BLOCKED` (HTTP 422) with zero fixture/network reads; `instagram-feasibility.test.ts` (31 simulated contract tests) passes.

## 5. Facebook setup status

- Blocked behind the same Meta login gate, plus owner Facebook Page setup and live endpoint verification.
- Primary-source resolution on Part 2A's ambiguity:
  - **`/{page-id}/video_reels` is POST-only** (3-phase publishing: start → binary upload → finish). Issuing `GET /{page-id}/video_reels` returns *"You cannot perform this operation on this endpoint"*.
  - Reading existing Page videos/Reels must target `GET /{page-id}/videos` or video node fields (`/{video-id}?fields=source`) with a Page Access Token and candidate scopes `pages_show_list` / `pages_read_engagement`.
  - Current `page/videos` reference restrictions and the removed-after-v3.2 notice on the Video `source` field still require verification under an actual owner Business app and Page before any Facebook adapter can be unblocked.

## 6. Facebook tested capabilities

- **Live tested:** None (zero authenticated requests).
- **Code/simulated tested:** `createFacebookProvider` enforces fail-closed `INTEGRATION_BLOCKED` (HTTP 422) with zero fixture/network reads.

## 7. Snapchat developer setup status

- New platform category integrated into the shared contract, URL parser, fail-closed provider registry, frontend detector/capabilities table, tests, and POC.
- Developer console (`developers.snap.com` / `business.snapchat.com`) has **not** been authenticated yet (paused on Meta login first to avoid disrupting the open Meta auth tab).
- Research and owner setup guides created:
  - [SNAPCHAT-PLATFORM-RESEARCH.md](./SNAPCHAT-PLATFORM-RESEARCH.md)
  - [SNAPCHAT-OWNER-SETUP.md](./SNAPCHAT-OWNER-SETUP.md)

## 8. Snapchat approval requirements

- **Login Kit** grants **identity scopes only** (`user.external_id`, `user.display_name`, `user.bitmoji.avatar`). It does **not** grant video, photo, Story, Snap, chat, or contact access.
- **Creative Kit / Camera Kit** are for outbound sharing into Snapchat / AR Lenses, not media downloading.
- **Public Profile API** is **allowlist-only**: requires an OAuth app created in Snapchat Business Manager (`business.snapchat.com` → Business Details → OAuth Apps), scope `snapchat-profile-api`, and submitting the **OAuth Client ID** (never Client Secret) with an honest use-case description to Snap for approval. Documented media endpoints focus on encrypted uploads (AES-256-CBC); direct public downloads remain unverified.
- **Marketing API** `download_link` applies to ad-account-owned native ad creatives; organic Brand Partnerships `claim_media_by_ad_code` / `claim_media_by_snap_reference` / `combine_snaps` are for paid ads, not general public downloads.
- **Official Memories export** (`accounts.snapchat.com` → **My Data**) lets users export their own Memories ZIP archive directly from Snapchat (excludes **My Eyes Only**).

## 9. Snapchat tested capabilities

- **Live tested:** None (no Snapchat account, OAuth app, or allowlist approval).
- **Code/simulated tested:**
  - URL detection & strict normalization for Spotlight (`/spotlight/{id}`, `/@{username}/spotlight/{id}`) and Public Story/Snap share paths (`story.snapchat.com/s/{id}`, `/p/{id}`), rejecting `/add/`, `/settings`, and lookalike hosts.
  - `createSnapchatProvider` fails closed with `INTEGRATION_BLOCKED` (HTTP 422), referencing official My Data export guidance.
  - Desktop and mobile E2E verified truthful Snapchat blocked alert with zero download buttons.

## 10. YouTube existing capability status

- Preserved Codex's prior research and unpublished creator guide (`docs/content/youtube-creator-download-guide.md`).
- Arbitrary YouTube video/audio downloading remains **UNSUPPORTED** by the official Data API.
- Provider registry fallback fails closed with `INTEGRATION_BLOCKED` (HTTP 422) directing creators to YouTube Studio or Google Takeout.
- `GET /health` truthfully reports `youtube: { status: 'unsupported', verified: false }`.

## 11. Remaining owner actions

1. **P0:** Sign into Meta for Developers directly in the open browser pane (`https://business.facebook.com/business/loginpage/?next=https%3A%2F%2Fdevelopers.facebook.com%2F`). Never paste passwords or OTPs in chat.
2. **P0:** Once signed in, confirm creating/configuring the Business Meta app named `VIDLOAD`, linking an owner-controlled Instagram Business/Creator test account (`instagram_business_basic` only), and posting an original test asset.
3. **P0:** Identify/create an owner-controlled Facebook Page with an original test video/Reel to test `GET /{page-id}/videos` and `GET /{video-id}?fields=source`.
4. **P0:** Populate ignored `.env.local` locally from `.env.instagram.example` and approve installing/verifying a maintained FFmpeg/ffprobe 9.1+ release (publisher SHA-256 checked, e.g., Gyan.dev linked from `ffmpeg.org/download.html`).
5. **P1:** Sign into Snapchat Business Manager (`business.snapchat.com`), create an OAuth app, approve the honest description in `SNAPCHAT-OWNER-SETUP.md`, and submit Client ID only for Public Profile API allowlist approval.
6. **P2:** Decide whether to configure a restricted YouTube Data API v3 key for metadata/embed or keep YouTube strictly as official creator export guidance.

## 12. Actual API and bandwidth costs

- Actual API requests attempted to social platforms: **0**
- Actual provider/subscription spend: **$0.00**
- Actual cost per successful social download: **undefined** (no live social downloads completed)
- Hypothetical 384-scenario cost sensitivity grid remains documented in [COST-MODEL.md](./COST-MODEL.md) with a Snapchat cost note added.

## 13. Files created and modified in V2.1

Created:
- `packages/providers/src/original-provider.ts`
- `packages/providers/src/instagram-provider.ts`
- `packages/providers/src/facebook-provider.ts`
- `packages/providers/src/snapchat-provider.ts`
- `tests/providers-contract.test.ts`
- `docs/master-mission/SNAPCHAT-PLATFORM-RESEARCH.md`
- `docs/master-mission/SNAPCHAT-OWNER-SETUP.md`
- `docs/master-mission/SOCIAL-INTEGRATION-STATUS.md`
- `docs/master-mission/PART-02A-UNBLOCK-REPORT.md`
- `docs/evidence/part-02/v21-audit.json`

Modified:
- `packages/shared/src/index.ts`
- `packages/media-core/src/url.ts`
- `packages/providers/src/index.ts`
- `apps/api/src/app.ts`
- `apps/api/src/server.ts`
- `apps/web/app/tool.tsx`
- `apps/web/app/page.tsx`
- `tests/url-security.test.ts`
- `tests/media-integration.test.ts`
- `tests/e2e/workflow.spec.ts`
- `scripts/run-poc.ts`
- `docs/master-mission/LIVE-INTEGRATION-EVIDENCE.md`
- `docs/master-mission/PROVIDER-CAPABILITY-MATRIX.md`
- `docs/master-mission/COST-MODEL.md`
- `docs/master-mission/ARCHITECTURE.md`
- `docs/master-mission/SECURITY-REQUIREMENTS.md`
- `docs/master-mission/PROJECT-STATUS.md`
- `docs/master-mission/AGENT-HANDOFF.md`
- `docs/master-mission/CHANGELOG.md`

Refreshed local test evidence outputs:
- `docs/evidence/unit-results.json`
- `docs/evidence/poc-results.json`
- `docs/evidence/e2e-results.json`
- `docs/evidence/desktop-chromium.png`
- `docs/evidence/mobile-chromium.png`
- `docs/evidence/part-02/instagram-live-gate.json`

## 14. Verification and testing results (fresh V2.1 runs)

| Command | Exit | Exact result |
| --- | --- | --- |
| `npm.cmd run check` | `0` | Biome lint: 51 files checked (no fixes); root + web `tsc --noEmit`: pass; Vitest: **7 files / 121 tests passed**; Next.js 16.5.3 Turbopack build: pass |
| `npm.cmd run poc` | `0` | **16/16 scenarios passed** (`failures: 0`), incl. `unconfigured Snapchat` (`INTEGRATION_BLOCKED`), MP4 SHA-256 `316be5b12a77d329315a4996217b7830a81b30c76916b2e6fa088ea8f086324a` |
| `npm.cmd run test:e2e` | `0` | **8/8 passed** (15.1s) across `desktop-chromium` and `mobile-chromium` (incl. Snapchat blocked UI check) |
| `npm.cmd audit --json` | `0` | `info:0, low:0, moderate:0, high:0, critical:0, total:0` |
| `npm.cmd run live:instagram` | `2` | `BLOCKED` / `OWNER_CONFIGURATION_MISSING`, `requestsAttempted: 0`, `providerChargesUSD: 0`, `productionReady: false` |

*(PowerShell execution policy blocks `npm.ps1` on this host, so `npm.cmd` was used directly.)*

## 15. Security findings

- Zero known npm dependency vulnerabilities (`audit total: 0`).
- Strict SSRF/DNS/redirect/MIME/size/time guards preserved across all transports.
- Snapchat URL normalization strictly allows exact official hosts and Spotlight/Public Story paths; rejects `/add/`, `/settings`, lookalikes, userinfo, custom ports, and private/local IPs.
- All social providers fail closed with zero network/fixture reads and report `verified: false`.
- **Outstanding blocker:** bundled `ffmpeg-static` 5.3.0 (FFmpeg 6.1.1) remains strictly prohibited for downloaded or user-submitted media; maintained FFmpeg/ffprobe 9.1+ with publisher SHA-256 verification is required before live probing or Part 2B uploads.
- No `.env.local`, tokens, passwords, or private media URLs exist in repo/evidence.

## 16. Exact next steps

1. Owner completes login in the open Meta browser tab (`business.facebook.com/business/loginpage`).
2. Agent resumes the existing browser tab via `send_message` to inspect `https://developers.facebook.com/apps/`, create/configure `VIDLOAD`, set up Instagram Login (`instagram_business_basic`), and test Facebook Page read eligibility.
3. Provision/verify maintained `ffprobe` 9.1+ (publisher SHA-256) and populate `.env.local` privately; execute `npm run live:instagram` on one owner-original asset.
4. Repeat browser-guided setup on `developers.snap.com` / `business.snapchat.com` to prepare the owner-approved Snapchat OAuth app and Public Profile API allowlist request.
5. Keep Part 2B tool publication and Part 3 blocked until live authorized media tests pass and are reviewed.
