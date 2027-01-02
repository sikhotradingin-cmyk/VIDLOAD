# VIDLOAD V11 — Known Limitations & Honest Boundaries

1. **Social page URLs cannot be extracted purely in a browser:**
   Instagram (`instagram.com/reel/...`), Facebook (`facebook.com/watch/...`), and Snapchat (`snapchat.com/spotlight/...`) block direct browser `fetch()` via CORS, authentication, anti-bot gates, and expiring signed URLs. Extracting them requires a separate backend resolver (`SERVER_PROCESSING_ENABLED=true` + Cobalt VPS), which is intentionally off during V11 (`\$0` new infrastructure).
2. **Cross-origin `download` attribute & CORS processing:**
   Modern browsers may ignore `<a download>` on cross-origin direct URLs and open the video in a new tab instead (users can save via the native three-dot player menu / Save As). Likewise, Mode 2 on-device processing of a remote URL only works when the remote host sends `Access-Control-Allow-Origin` headers — VIDLOAD never bypasses CORS.
3. **Cobalt `local-processing` still uses tunnel bandwidth:**
   Cobalt's `local-processing` response frequently returns `/tunnel` URLs rather than browser-accessible CDN URLs. V11 refuses to disguise tunnels as direct-source URLs and blocks them whenever `MEDIA_PROXY_ENABLED=false`.
4. **Mobile FFmpeg.wasm single-threaded memory & speed:**
   Without global COOP/COEP (`SharedArrayBuffer`), FFmpeg.wasm runs single-threaded — ideal for lossless remuxing (`-c copy`) and A+V muxing, slower for full re-encoding. Files are conservatively capped at `150 MB` (mobile) / `350 MB` (desktop).
5. **External CDN dependency for `@ffmpeg/core@0.12.10`:**
   When a user clicks Process on-device for the first time, the browser downloads the pinned `@ffmpeg/core@0.12.10` WASM bundle (~32 MB compressed / ~64 MB unpacked) from `cdn.jsdelivr.net` (fallback `unpkg.com`). Users on slow/offline networks may see a retryable load error.
6. **YouTube downloads:**
   Arbitrary YouTube downloading remains `UNSUPPORTED` by policy. Creators should export their own uploads via YouTube Studio or Google Takeout and optionally remux/extract audio in the Local Media Studio.
7. **Unverified physical devices & live links:**
   Physical Android/iOS devices, Firefox/WebKit/Edge, native-speaker non-English QA, and all 30 real-world social test links (10 IG + 10 FB + 10 Snap) remain unverified until real hardware and owner-approved backend/test URLs are available.
