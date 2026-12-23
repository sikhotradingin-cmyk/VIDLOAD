# Media delivery architecture — VIDLOAD.IN V3.0

## 1. Delivery layers compared

| Method | Where used | Server memory | VIDLOAD bandwidth | Seek/Range | Current status |
| --- | --- | --- | --- | --- | --- |
| **A. Direct signed source** | Original local fixture (`127.0.0.1:4001`) | Low (local file stream) | Fixture server only; API relays 0 bytes | Standard HTTP | **Verified locally** |
| **B. Controlled streaming delivery (`GET /v1/stream/:id`)** | Cobalt `tunnel`, `redirect`, and `picker` items | **Constant / backpressure-paused** (no full-file buffering) | Streams bytes through Fastify (`250 MB` cap) | Forwards validated `Range` headers (`206 Partial Content`) | **Verified on simulated loopback tunnel; live social pending** |
| **C. Direct external browser redirect** | Future permitted public CDN links with confirmed CORS/attachment headers | Zero | Zero | Handled by CDN | Deferred until real CDN CORS/TTL headers are verified |
| **D. Temporary processing/R2** | Future transcoding/remuxing when needed | Isolated worker | AWS/worker egress + R2 upload | Signed object URL | Deferred (no paid cloud services) |

## 2. Why streaming delivery uses HMAC-signed grants (no open proxy)

`apps/api/src/delivery.ts` never accepts an arbitrary URL from the browser. Instead:
1. Only server-side resolution (`cobalt-provider.ts`) can register a grant via `registerGrant()`.
2. Each grant gets a random 128-bit ID, a 90-second expiry, and an HMAC-SHA256 signature checked with `timingSafeEqual`.
3. Before connecting upstream, `validateUpstream()`:
   - For Cobalt tunnels: verifies exact `cobaltOrigin` match and `/tunnel` path prefix, and attaches `Authorization: Api-Key <key>` (never exposed to browsers).
   - For external direct URLs: enforces HTTPS port 443, resolves DNS (`all: true, verbatim: true`), verifies every A/AAAA record passes `isPublicAddress()`, and pins the socket lookup to prevent DNS rebinding.
4. Enforces `maxStreamBytes` (default 250 MB) on both `Content-Length` and live streamed byte count.
5. Inspects response `Content-Type` and first chunk magic bytes to reject HTML error pages disguised as video (`422 INVALID_MEDIA`).
6. Cancels upstream requests immediately when the browser disconnects (`request.raw.on('close')`).
7. Sanitizes every `Content-Disposition` filename (`sanitizeFilename`) against traversal, quotes, and header injection.
8. Sets `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `X-Robots-Tag: noindex, nofollow`.

## 3. Native preview safety

- `<video controls playsInline preload="metadata">` (never autoplays with sound).
- `<img src=...>` for photos and thumbnail posters.
- Multi-item `picker` gallery lets visitors preview and download each item individually.
- Unsupported preview formats display a truthful notice rather than a broken player.
