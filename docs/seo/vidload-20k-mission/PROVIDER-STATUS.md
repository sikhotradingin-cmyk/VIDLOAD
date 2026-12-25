# Provider Status — VIDLOAD.IN V8.0

| Platform | Engine / Method | Local Fixture | Live Social Status | Production (`vidload-amber.vercel.app`) | Blocker / Next Step |
| :--- | :--- | :---: | :---: | :---: | :--- |
| Original Test Clip | `media.vidload.test` | **VERIFIED** (`22,357` B MP4) | N/A | **Disabled** (`422 INTEGRATION_BLOCKED`) | Intentional — never expose fixture in prod |
| Instagram (Reels/Video/Photo/Carousel) | Self-hosted Cobalt `11.7.1` / Official Meta Graph | Simulated PASS | **`LIVE VERIFICATION PENDING`** | Fail-closed (`422 INTEGRATION_BLOCKED`) | Needs persistent Cobalt host + permitted Reel URL |
| Facebook (Videos/Reels) | Self-hosted Cobalt `11.7.1` / Official Meta Graph | Simulated PASS | **`LIVE VERIFICATION PENDING`** | Fail-closed (`422 INTEGRATION_BLOCKED`) | Needs persistent Cobalt host + permitted Video URL |
| Snapchat (Spotlight/Public Stories) | Self-hosted Cobalt `11.7.1` / Snap Public Profile API | Simulated PASS | **`LIVE VERIFICATION PENDING`** | Fail-closed (`422 INTEGRATION_BLOCKED`) | Needs Cobalt host or Snap allowlist approval + URL |
| YouTube | Official Creator Export (`studio.youtube.com` / `takeout.google.com`) | N/A | **Guidance Only** | Dedicated Creator Export Card | Unrestricted YT download unsupported by Data API |
