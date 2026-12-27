# VIDLOAD.IN V10.0 — Provider Status Matrix

Updated: 2026-12-27 (Project Titan V10.0, Agent 3).

This document separates **local original-media fixture verification** from **live production social media support**. Open-source availability (`imputnet/cobalt`) or URL-parser support never equals verified live production access.

## Status Definitions

| Status | Meaning |
| --- | --- |
| `VERIFIED WORKING` | End-to-end URL submission, resolution, playback/preview, and byte-exact download verified with real observed evidence in the stated environment. |
| `LIMITED` | Upstream or official mechanism has material constraints (ephemeral lifetime, login walls, allowlist-only access, or partial item types). |
| `BLOCKED` | Fail-closed in app awaiting owner-supplied credentials, live Cobalt VPS deployment, official platform approval, or authorized public test URLs. |
| `UNSUPPORTED` | Intentionally disabled or no permitted/authorized download route exists. |
| `NOT TESTED` | Code or upstream module exists, but zero live authorized end-to-end tests have been executed against real media URLs. |

## Platform & Feature Matrix

| Platform | Feature / URL Type | Local Fixture / Dev Environment | Live Production (`vidload.in`) | Official API / Export Path | Notes |
| --- | --- | --- | --- | --- | --- |
| **Original fixture** | `media.vidload.test/media/original.mp4` (`22,357` B) | **VERIFIED WORKING** (local only) | **BLOCKED** (disabled in production fail-closed API) | Owner-owned test catalog | Byte-exact local MP4 download, HTML5 `<video>` metadata check, and expiry recovery. Not social proof. |
| **Instagram** | Reels (`/reel/`, `/reels/`, `/share/reel/`) | **BLOCKED** (fail-closed without live Cobalt/Meta credentials) | **NOT TESTED** / **BLOCKED** | Meta Instagram Login requires Business/Creator account + app review | Consumer UI shows truthful `"Temporarily unavailable"` badge. |
| **Instagram** | Video posts (`/tv/`, video `/p/`) | **BLOCKED** | **NOT TESTED** / **BLOCKED** | Same as above | Awaiting owner Cobalt VPS + permitted public test URL. |
| **Instagram** | Photo posts (`/p/`) | **BLOCKED** | **NOT TESTED** / **BLOCKED** | Same as above | Awaiting live authorized test. |
| **Instagram** | Carousels (multi-item `/p/`) | **BLOCKED** (picker UI implemented, tested simulated only) | **NOT TESTED** / **BLOCKED** | `/children` requires account-scoped grant | Zero live Instagram carousel downloads captured. |
| **Instagram** | Stories (`/stories/{user}/{id}`) | **LIMITED** / **BLOCKED** | **NOT TESTED** / **BLOCKED** | 24-hour active stories only; excludes Live/reshares | Ephemeral, login-gated, and copyright-audio restricted items may legitimately fail. |
| **Instagram** | Share links (`/share/`) | **BLOCKED** | **NOT TESTED** / **BLOCKED** | No generic public share-link API | Redirect expansion requires verified SSRF-safe live test. |
| **Instagram** | Highlights (`/stories/highlights/{id}`) | **UNSUPPORTED** | **UNSUPPORTED** | No verified commercial Platform route | Not supported by public downloader flow. |
| **Facebook** | Videos (`/videos/`, `watch?v=`) | **BLOCKED** | **NOT TESTED** / **BLOCKED** | Owner Page + Meta Business app (`pages_show_list` / `pages_read_engagement`) | Consumer UI shows truthful `"Temporarily unavailable"` badge. |
| **Facebook** | Reels (`/reel/`) | **BLOCKED** | **NOT TESTED** / **BLOCKED** | `/{page-id}/video_reels` is POST-only publishing | Cannot infer read support from publishing endpoints. |
| **Facebook** | Page videos | **BLOCKED** | **NOT TESTED** / **BLOCKED** | Candidate read endpoint requires live owner Page verification | Zero live Facebook Page downloads captured. |
| **Facebook** | Share links (`fb.watch`, `/share/`) | **BLOCKED** | **NOT TESTED** / **BLOCKED** | No generic public share-link API | Awaiting live authorized test via Cobalt VPS. |
| **Snapchat** | Spotlight (`/spotlight/`) | **BLOCKED** | **NOT TESTED** / **BLOCKED** | Snap Public Profile API is allowlist-only | Consumer UI shows truthful `"Temporarily unavailable"` badge. |
| **Snapchat** | Public Stories (`story.snapchat.com`) | **LIMITED** / **BLOCKED** | **NOT TESTED** / **BLOCKED** | Snap Public Profile API allowlist approval required | Ephemeral public availability; private stories strictly excluded. |
| **Snapchat** | Share links (`t.snapchat.com`) | **BLOCKED** | **NOT TESTED** / **BLOCKED** | No generic public share-link API | Awaiting live authorized test. |
| **Snapchat** | My Data / Memories export | **LIMITED** (official guidance only) | **LIMITED** (user exports directly on Snapchat) | Official portal (`accounts.snapchat.com`) | User signs in directly to Snapchat; VIDLOAD never requests Snapchat passwords. |
| **YouTube** | Creator Export Guide (Studio / Takeout) | **VERIFIED WORKING** (guide route live) | **LIMITED** (official external tools) | YouTube Studio (`studio.youtube.com`) & Google Takeout (`takeout.google.com`) | Routed to `/youtube-creator-download-guide/` (localized across all 15 locales). |
| **YouTube** | Arbitrary third-party download | **UNSUPPORTED** | **UNSUPPORTED** | Not authorized by YouTube Data API | Intentionally excluded from downloader adapters. |
| **All platforms** | Private / login-gated / DRM / disabled downloads | **UNSUPPORTED** | **UNSUPPORTED** | Prohibited | Never bypassed; no social passwords requested. |

## Consumer Status Label Policy (V10.0)

Developer-facing labels such as `"Live verification pending"` and `"V8.0 GLOBAL PLATFORM"` have been removed from all 15 locales in [i18n.ts](../../../apps/web/app/lib/i18n.ts). Consumer-facing platform rows now display localized `"Temporarily unavailable"` badges until live end-to-end verification passes with authorized owner test URLs.
