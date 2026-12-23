# Security audit — Project Global Domination V5.0

Updated 2026-12-24 UTC. Internal engineering verification — **not** an independent third-party penetration test.

## 1. Automated & runtime checks
- **`npm.cmd audit --json`:** **`0` vulnerabilities** (`info:0, low:0, moderate:0, high:0, critical:0, total:0`) — [audit-v5.json](../evidence/v5/audit-v5.json).
- **Biome security/a11y lint:** **`86` files checked, `0` errors** (fixed `noDangerouslySetInnerHtml` in `json-ld.tsx` by rendering escaped JSON string directly as JSX child).
- **URL/SSRF/Filename guards (`tests/url-security.test.ts`, 53 tests):** HTTPS-only, no userinfo/ports/backslashes/control chars, private/reserved IP blocking, DNS lookup validation, safe `Content-Disposition` filenames.
- **Cobalt isolation & streaming (`tests/cobalt-integration.test.ts`, 8 tests):** Loopback-only `COBALT_URL`, `Api-Key` enforcement, HMAC-signed streaming grants (90s TTL), `Range` `206`, HTML-spoof `422`, oversize `413`, disconnect abort, circuit breaker, secret redaction in diagnostics.
- **Environment & Git hygiene:** `.env.local`, `cobalt/keys.json`, `cobalt/cookies.json`, and `tmp/` remain strictly gitignored.
- **Vercel backend separation:** `VIDLOAD_API_ORIGIN` env var prevents hardcoding `localhost` in production builds; `NEXT_PUBLIC_ALLOW_INDEXING` prevents accidental preview indexing.

## 2. Outstanding items before public production launch
- External HTTPS backend hosting with TLS/HSTS, distributed rate limiting, WAF/bot protection, and secret rotation.
- Root `devDependencies` `ffmpeg-static` 5.3.0 (FFmpeg 6.1.1) remains strictly prohibited for untrusted media; Cobalt `local-processing` stays disabled.
- Legal counsel review of AGPL-3.0 obligations, Terms, Privacy, and Copyright procedures (`[OWNER ... PENDING]`).
