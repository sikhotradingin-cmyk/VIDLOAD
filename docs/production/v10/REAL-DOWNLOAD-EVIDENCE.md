# VIDLOAD.IN V10.0 — Real Download Evidence Log

Updated: 2026-12-27 (Project Titan V10.0, Agent 3).

**Integrity rule:** No fabricated social media downloads. Every live social platform row remains `NOT TESTED` / `BLOCKED` until an owner-supplied permitted public test URL succeeds end-to-end through a live backend (owner Cobalt VPS or approved official API).

## 1. Verified Local Original-Media Fixture Evidence

This fixture exists strictly to verify the UI workflow, signed streaming delivery, HTML5 `<video>` metadata readiness, byte integrity, and expired-link recovery. It is **not** evidence of live Instagram, Facebook, or Snapchat download capability.

| Test Case | Target Asset | Observed Evidence | Status |
| --- | --- | --- | --- |
| Fixture file presence & size | `tests/fixtures/media/original.mp4` | File size verified on disk: **`22,357` bytes** | **VERIFIED WORKING (local fixture)** |
| Reference SHA-256 (prior checkpoint) | `tests/fixtures/media/original.mp4` | `316be5b12a77d329315a4996217b7830a81b30c76916b2e6fa088ea8f086324a` (recorded in `LIVE-INTEGRATION-EVIDENCE.md`) | RECORDED (prior run) |
| Browser playback (`workflow.spec.ts` contract) | `https://media.vidload.test/media/original.mp4` | `<video class="preview-video">` rendered with `controls`, `playsInline`, `preload="metadata"`, `readyState >= 1`, `640×360`, duration `1.5s–3.0s`, `paused: true` | Verified contract (re-run required post-V10 merge) |
| Byte-exact MP4 download (`workflow.spec.ts` contract) | `vidload-original.mp4` | Playwright download event matches `tests/fixtures/media/original.mp4` bytes exactly | Verified contract (re-run required post-V10 merge) |
| Expired-link recovery UI | Signed grant countdown → `0s` | Displays localized `t.expiredMsg` (`"Download link expired..."`), hides download link, and V10.0 adds one-click **`Refresh link`** button (`.retry-btn`) preserving the user's URL | **UPDATED IN V10.0** (browser re-verification pending integration run) |
| Error recovery UI | Blocked social URLs / failed fetch | Preserves submitted URL, displays `role="alert"` with localized error text, and V10.0 adds one-click **`Try again`** button (`.retry-btn`) | **UPDATED IN V10.0** (browser re-verification pending integration run) |

## 2. Simulated Backend / Delivery Tests (Prior Checkpoint)

Recorded in `docs/master-mission/LIVE-INTEGRATION-EVIDENCE.md` (not live social media downloads):

- Stateless AES-256-GCM cross-instance grant verification (`200` / `206` Range / `403` tampered or expired) — **SIMULATED**
- Remote HTTPS Cobalt SSRF guard tests (blocks `http://`, loopback, RFC1918, metadata IPs, custom ports, credentials) — **SIMULATED**
- Production fail-closed API (`createProductionApp({})`) returning `422 INTEGRATION_BLOCKED` for unconfigured social/fixture routes — **SIMULATED**

## 3. Live Social Platform Download Evidence

| Platform | URL Type | Test URL Provided by Owner | Live Backend Configured | Observed Bytes / Codec / Playback | Status |
| --- | --- | --- | --- | --- | --- |
| **Instagram** | Reel | None yet | No (owner Cobalt VPS / Meta app pending) | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Instagram** | Video / Photo | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Instagram** | Carousel | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Instagram** | Story | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Instagram** | Share link | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Facebook** | Video | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Facebook** | Reel | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Facebook** | Page video | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Facebook** | Share link (`fb.watch`) | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Snapchat** | Spotlight | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Snapchat** | Public Story | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **Snapchat** | Share link (`t.snapchat.com`) | None yet | No | None (`0` live requests executed) | **`NOT TESTED` / `BLOCKED`** |
| **YouTube** | Creator Export | N/A — official external flow | N/A | Guide route links to `studio.youtube.com` and `takeout.google.com` | **GUIDANCE ONLY** |

## 4. What Is Required to Move Any Social Row to `VERIFIED WORKING`

1. Owner provisions a live HTTPS backend (`imputnet/cobalt` VPS or approved official Meta/Snap integration) with verified credentials and secret storage.
2. Owner supplies permitted, public test URLs (owned or explicitly authorized).
3. Fresh end-to-end test records HTTP status, MIME/codec, byte count, duration, browser `<video>`/`<img>` preview, real file download, and expiry behavior — with raw submitted URLs and tokens redacted from logs and public reports.
