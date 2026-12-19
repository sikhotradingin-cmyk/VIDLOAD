# Live integration evidence — Part 2A / Mission V2.1

Updated 2026-12-19 UTC. **BLOCKED — OWNER ACTION OR PLATFORM APPROVAL REQUIRED.**

| Requirement | Actual evidence | Status |
| --- | --- | --- |
| Meta developer console check (V2.1) | Browser visited `developers.facebook.com` → redirected to `business.facebook.com/business/loginpage/?next=https%3A%2F%2Fdevelopers.facebook.com%2F` (host-verified, `blocked_origins: none`); paused for owner login | BLOCKED (AUTH REQUIRED) |
| Instagram professional account/app | No credentials configured (`.env.local` absent) | BLOCKED |
| Supported authentication / scope | `npm.cmd run live:instagram` exited `2` (`OWNER_CONFIGURATION_MISSING`, 0 requests, $0) | NOT RUN |
| Ownership / metadata / media validity / preview | Zero live social requests or bytes | NOT RUN |
| Facebook supported current read route | `/{page-id}/video_reels` confirmed POST-only publishing; `/{page-id}/videos` read & Video `source` require official/live owner Page test | BLOCKED |
| Facebook token/Page/asset | None configured/accessed | NOT RUN |
| Snapchat console / OAuth / Public Profile allowlist | Not yet authenticated; Login Kit confirmed identity-only (no media access); Public Profile API is allowlist-only | BLOCKED |
| Snapchat Memories export | Official My Data (`accounts.snapchat.com`) guidance documented; no account accessed | GUIDANCE DOCUMENTED |
| YouTube metadata/player | Official products researched; no key/player integration | NOT RUN |
| Creator export (YouTube) | Official Studio/Takeout guidance drafted; no account accessed | RESEARCH ONLY |
| Commercial provider | FastDL/Apify/Bright Data + Snapchat wrappers unapproved; no trial/API request | NOT RUN |

### Fresh V2.1 local regression evidence (2026-12-19 UTC)

- `npm.cmd run check` → exit `0`: Biome lint 51 files (no fixes), root + web `tsc --noEmit`, Vitest **7 files / 121 tests passed**, Next.js 16.5.3 Turbopack build passed.
- `npm.cmd run poc` → exit `0`: **16/16 scenarios passed** (`failures: 0`), including `unconfigured Snapchat` (`INTEGRATION_BLOCKED`), original MP4 SHA-256 `316be5b12a77d329315a4996217b7830a81b30c76916b2e6fa088ea8f086324a`.
- `npm.cmd run test:e2e` → exit `0`: **8/8 passed** (15.1s) on desktop & mobile Chromium, including Snapchat blocked alert check.
- `npm.cmd audit --json` → exit `0`: `0` vulnerabilities across all severities (`docs/evidence/part-02/v21-audit.json`).
- `npm.cmd run live:instagram` → exit `2`: `BLOCKED / OWNER_CONFIGURATION_MISSING`, `requestsAttempted: 0`, `providerChargesUSD: 0`, `sensitiveDataStored: false`.

## Prior Part 2A record (preserved)

`npm run live:instagram` ran without credentials and exited **2**. docs/evidence/part-02/instagram-live-gate.json records BLOCKED, OWNER_CONFIGURATION_MISSING, requestsAttempted=0, providerChargesUSD=0 and productionReady=false. This is fail-closed behavior, not a passed live integration. Live quota/latency/source size are unmeasured; cost per successful real social download is undefined.

The child-process exit status was explicitly measured as 2 in docs/evidence/part-02/live-command-exit.json. The PowerShell tool wrapper can normalize nonzero exits to 1; neither value means a passed integration.

The new read-only owner lab is absent from the public API/UI. It prepares fixed-host Instagram Login reads, exact identity/owner checks, missing-URL refusal, bounded delivery and a separately reviewed maintained ffprobe requirement. It records no tokens/account/media identifiers/raw URLs/responses. A later successful capture still returns LIVE_EVIDENCE_CAPTURED_REVIEW_REQUIRED: actual permissions/terms, browser delivery/expiry, live failure cases and quota evidence must be reviewed before a capability flag changes.

Fresh original-lockfile `npm ci` and baseline typecheck/build, 69 tests, 15 POC scenarios, 8 browser checks and package audit passed. Original MP4/WAV/PNG loopback retrieval and download are real local operations, not platform evidence. Baseline command output/snapshots are under docs/evidence/part-02/baseline-*.

New Instagram tests explicitly simulate contracts/errors to verify least privilege, ownership, omitted protected URLs, types, host rejection and redaction. Existing source-expiry/private/timeout scenarios are simulated local endpoints. No upload/processing feature was enabled; malicious-upload, worker-isolation and cleanup coverage remains mandatory before accepting uploads in Part 2B.

To pass the live gate later, record supported app/OAuth grant and scope/asset permission, actual permitted metadata, availability and bounded download, MIME/container/hash, real preview/browser delivery/expiry, revoked/private/expired/missing/rate-limit behavior, latency/resources and actual quota/billing implications. Redact credentials, identifiers, raw source/signed URLs and private content. Metadata-only or mock results cannot pass this gate.
