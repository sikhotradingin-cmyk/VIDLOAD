# VIDLOAD V11 — Architecture

```text
Visitor Browser
  │
  ├── Mode 1: Direct Source (DIRECT_DOWNLOAD_ENABLED=true)
  │     └── Safe public HTTPS media file URL → validated locally → 0 server API calls,
  │         0 server video bytes, native <video preload="none" controls playsInline>
  │
  ├── Mode 2: Client-Side Processing (CLIENT_PROCESSING_ENABLED=true)
  │     └── User local files OR CORS-accessible authorized media
  │         → Lazy /vendor/ffmpeg/ffmpeg.js (7.5 KB MIT) + pinned @ffmpeg/core@0.12.10 (CDN)
  │         → Single-threaded WebAssembly Worker (remux / extract audio / merge A+V)
  │         → File System Access API or Blob <a download> (0 server CPU / 0 server video bytes)
  │
  └── Mode 3: Server-Side Processing (SERVER_PROCESSING_ENABLED=false by default)
        └── Instagram / Facebook / Snapchat links → POST /api/v1/resolve/
            → Fail-closed 422 INTEGRATION_BLOCKED on free serverless deployment
            → When enabled on future dedicated VPS with Cobalt 11.7.1:
                • redirect         → Mode 1 Direct Source (0 proxy bytes)
                • tunnel           → blocked unless MEDIA_PROXY_ENABLED=true
                • local-processing → validated descriptor (blocks tunnels if proxy off)
                • picker           → direct URLs where non-tunnel; proxy-gated otherwise
                • error            → sanitized error + X-Request-Id
```

## Key Architectural Rules
- **No hidden Vercel media proxy:** `/api/v1/stream/[id]` returns `403 MEDIA_PROXY_DISABLED` whenever `MEDIA_PROXY_ENABLED=false`.
- **No global COOP/COEP:** Single-threaded `@ffmpeg/core@0.12.10` runs cleanly in all modern browsers without risking third-party embeds or future ad scripts.
- **No heavy JS on SEO pages:** Verified by Playwright that `0` `@ffmpeg/*` or `.wasm` requests occur on initial page load or Mode 1 Direct Source resolution.
- **Zero permanent storage:** No server media storage; client Blob URLs are revoked on unmount/reset/save; VFS temp files deleted in `finally`.
- **Graceful server fallback:** Existing Fastify + Cobalt `deploy/all-in-one/` and `deploy/cobalt/` templates are preserved for future VPS deployment.
