# Instagram owner setup — read-only Part 2A lab

Current state: **BLOCKED**. The owner confirmed no Meta app or professional test account is ready. No password/token should be sent in chat, committed, exposed to a browser bundle or included in screenshots.

## 1. Account and application

Use an owner-controlled Instagram **Business or Creator professional account**, preferably a dedicated public test account with only original test media and no licensed library audio. A linked Facebook Page is not required for the selected Instagram Login route. Do not convert another person's account or assume personal/public posts are covered.

Current Meta setup instructions: at [Meta apps](https://developers.facebook.com/apps/), create an app, choose **Other** use case and **Business** app type, supply owner-controlled app/contact information, and add the **Instagram** product. Its **API setup with Instagram login** is the intended product configuration. Existing apps with another type need a separate eligible app. Dashboard wording can change; use the linked current official guide rather than adding unrelated products. [Official app setup](https://developers.facebook.com/documentation/instagram-platform/create-an-instagram-app).

Assign the owner/tester role, add the test Instagram professional account in the Instagram setup, and accept any account/tester invitation. Standard Access is restricted to eligible accounts owned/managed and assigned to the app; it does not authorize arbitrary visitors. Before public release Meta requires business verification/app review/access appropriate to the app's use. The exact dashboard access decision is not known until the owner creates the app.

## 2. Minimum permissions and initial supported authentication

For this read-only candidate, grant only `instagram_business_basic`. Do not add content publishing, messaging, comments, insights or ads solely to make a setup checklist green. The old `business_basic` spelling and Facebook-Login `instagram_basic` are different/obsolete for this flow.

For the initial owner lab, the official get-started guide supports **Instagram → API setup with Instagram business login → Generate token** beside the authorized account; sign in **on Meta/Instagram's own page**. Dashboard tokens are documented as 60-day tokens. Confirm the account, app, grant, scopes and expiration in Meta's tools and retain private permission evidence locally. VIDLOAD never receives the Instagram password. The lab's scope field is an operator attestation, not an independent introspection result, so successful data capture still requires review. [Get started](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/get-started/).

## 3. Credentials and local environment

Copy `.env.instagram.example` to ignored `.env.local` in the repository root and enter values privately using an editor. Do not put secrets in shell arguments, URLs, Git or NEXT_PUBLIC_ variables. The Node launcher reads the local file only for the owner-lab command.

| Variable | Source / purpose |
| --- | --- |
| INSTAGRAM_ACCESS_TOKEN | Token from the supported owner dashboard flow; never output |
| INSTAGRAM_EXPECTED_USER_ID | Owner's actual Instagram account user_id from authorized /me; not a username or guessed shortcode |
| INSTAGRAM_TEST_MEDIA_ID | Numeric media ID from that same authorized account's media listing |
| INSTAGRAM_API_VERSION | Explicit supported app version; current docs show v27.0; confirm dashboard compatibility |
| INSTAGRAM_GRANTED_SCOPES | Exactly instagram_business_basic after reviewing the actual grant |
| INSTAGRAM_ALLOWED_MEDIA_HOSTS | Exact Meta CDN hostname(s) from an authorized media response, comma-separated, max eight; no URL/query/wildcard |
| VIDLOAD_TEST_ASSET_RIGHTS_CONFIRMED | true only for owner-controlled original test media including audio rights |
| VIDLOAD_PLATFORM_TERMS_REVIEWED | true only after reviewing the intended read/delivery use and source restrictions |
| VIDLOAD_FFPROBE_PATH | Absolute path to a separately reviewed maintained ffprobe executable; never the old ffmpeg-static binary |
| VIDLOAD_FFPROBE_SHA256 | Publisher-checksum-verified SHA-256 for that exact executable; recording a self-calculated hash alone does not establish provenance |
| INSTAGRAM_APP_ID / INSTAGRAM_APP_SECRET | Reserved for future full business OAuth implementation; use Instagram App ID/Secret shown in the Instagram business-login settings, not a Facebook token product by accident |
| INSTAGRAM_REDIRECT_URI | Reserved exact full OAuth callback URI; see below; unused by the dashboard-token lab |

Account/media identifiers are private local configuration. The evidence collector records no identifiers, titles, raw provider errors, tokens, signed URLs or raw responses. Do not open .env.local through an agent tool merely to prove configuration; presence/key checks are sufficient until running the lab.

## 4. OAuth callback configuration

The public website **does not yet implement OAuth login or a callback handler**. The supported dashboard-token lab needs no VIDLOAD callback. Do not register an unimplemented callback and expect it to work.

For a later full OAuth flow, set the exact owner-approved HTTPS development callback in **Instagram → Set up Instagram business login → Business login settings → OAuth Redirect URIs** and use the identical URI in authorize and code exchange. Reserve path `/oauth/instagram/callback`. `https://localhost:4010/oauth/instagram/callback` is only a proposed local listener shape; it requires a trusted TLS setup, a real handler and Meta dashboard acceptance. No listener/certificate/tunnel is installed here. If Meta rejects local callbacks, an owner-authorized HTTPS development endpoint is required; do not deploy or expose a tunnel automatically.

The future public URI may be `https://vidload.in/api/auth/instagram/callback`, but that endpoint is not deployed or configured. Full OAuth must use unpredictable one-time state bound to the initiating session, strict redirect matching and expiry, server-side exchange, no query/access logging, and deauthorization/data-deletion handlers. Documented authorization endpoint: `https://www.instagram.com/oauth/authorize`; code exchange: `https://api.instagram.com/oauth/access_token`; long-lived exchange/refresh: graph.instagram.com. Only request the minimum scope; do not implement a handoff that leaks the code/token into analytics. [Official business-login contract](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/business-login/).

## 5. Test assets and command

Publish a short original silent/tone video/Reel, a photo and optionally a separate carousel on the owner-controlled account through Instagram. Enable downloads where available. Do not use licensed Instagram audio or copyrighted samples. Owner publication is a manual setup action; the agent has not posted anything. Initially select one IMAGE/VIDEO media ID. The lab does not implement Stories/carousel/Highlights. A missing media_url is an actual restriction, not a reason to switch to scraping.

Before downloading, provision a maintained ffprobe from a publisher linked by [FFmpeg](https://ffmpeg.org/download.html), review [security information](https://ffmpeg.org/security.html), verify publisher provenance/checksum and licensing, and pin its digest. Current source release advertised is 9.1. This session did not install a new binary or enable uploads; that belongs behind the approved capability gate. The collector rejects versions older than 9.1 and limits its inputs to owner test assets, 20 MB, ≤4096 pixels per dimension, ≤300-second video, single-thread probing and an eight-second probe timeout. This is not a hardened public upload sandbox.

```powershell
npm run live:instagram
```

Without configuration, exit 2 and `BLOCKED / OWNER_CONFIGURATION_MISSING` are expected, with zero network calls. With configuration, it verifies /me identity and media owner, refuses omitted/unchecked delivery URLs, retrieves the actual bounded source, checks MIME/magic and ffprobe validity, hashes the file, records timing, and deletes its private temporary file/directory. Any missing requirement stops the operation. No automatic retries or commercial provider fallback run.

PowerShell/process-manager wrappers may surface the nonzero result as 1; explicit child-process measurement here confirmed 2. Read the BLOCKED reason in the JSON rather than treating a wrapper difference as an integration success/failure to bypass.

## 6. Readiness review and production prerequisites

Successful bytes produce **LIVE_EVIDENCE_CAPTURED_REVIEW_REQUIRED**, never an automatic product pass. Review actual OAuth scope/app/asset permission evidence, CDN attachment/CORS/expiry in a browser, revoked/private/expired/rate-limited live behavior, measured quota headers, retention and commercial terms. Re-run safe regression/security checks, then explicitly approve the feature's capability flag. The existing fixture resolver stays blocked for social media regardless of lab output.

Before external customers: app review/Advanced Access and business verification as applicable; complete privacy/terms/contact/deletion/deauthorization flows; secure token encryption/rotation/revocation, tenant-aware grants/caches and reporting; approved staging/release instructions. Instagram Login approval for connected creators would still not create an unrestricted anonymous public-post downloader.
