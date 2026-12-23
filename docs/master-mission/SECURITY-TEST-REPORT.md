# Security test report — VIDLOAD.IN V3.0 Local MVP

Updated 2026-12-19 UTC. Internal engineering verification — **not** an independent third-party penetration test.

## 1. Automated security & boundary checks executed

| Control | Test / command | Result |
| --- | --- | --- |
| URL parsing, lookalikes, credentials, custom ports, private IPs, control chars, backslashes | `tests/url-security.test.ts` (53 tests) | **PASS** |
| Filename sanitization (traversal `../`, `..\\`, quotes, `\r\n` header injection, spaces, empty) | `tests/url-security.test.ts` | **PASS** |
| SSRF, DNS blocking, redirect loop/malicious redirect, byte caps, bad MIME, timeouts | `tests/media-integration.test.ts` (26 tests) + `poc` (16/16) | **PASS** |
| Cobalt response schema validation, error mapping, secret redaction | `tests/cobalt-integration.test.ts` (8 tests) | **PASS** |
| Cobalt loopback-only `baseUrl`, private redirect rejection, wrong-origin tunnel rejection | `tests/cobalt-integration.test.ts` | **PASS** |
| Streaming delivery HMAC signature, tampered sig `403`, `Range` `206`, HTML-disguised-as-video `422`, oversized `413` | `tests/cobalt-integration.test.ts` | **PASS** (after fixing `reply.raw` disconnect + `finished` guard + `reply.hijack()` in `delivery.ts`) |
| Loopback diagnostics excludes API keys & raw URLs | `tests/cobalt-integration.test.ts` + live `GET /health/diagnostics` | **PASS** |
| Live Cobalt `Api-Key` enforcement (unauthenticated `POST /`) | Live `fetch('http://127.0.0.1:9000/', ...)` | **PASS** (`400 error.api.auth.key.missing`) |
| Dependency vulnerabilities | `npm.cmd audit --json` (`docs/evidence/part-03-audit.json`) | **PASS** (`0` vulnerabilities) |
| Biome lint (incl. security & a11y rules) | `biome lint .` | **PASS** (`66` files, `0` errors) |
| Docker container hardening (`vidload-cobalt`) | `docker-compose.cobalt.yml` | `read_only: true`, `cap_drop: ALL`, `no-new-privileges:true`, loopback `127.0.0.1:9000`, `1g` mem / `1.5` CPU, `tmpfs` `noexec,nosuid` |

## 2. Known remaining security limitations (before public launch)

- Local MVP uses an in-memory grant store and fixed-window IP rate limiter; production requires distributed rate limiting, WAF/bot protection, and secret manager rotation.
- Local CSP permits `'unsafe-inline'` (and `'unsafe-eval'` in dev) plus `http://127.0.0.1:4000` / `4001`; production requires strict nonce/hash CSP over HTTPS/HSTS.
- Bundled `ffmpeg-static` 5.3.0 (FFmpeg 6.1.1) inside VIDLOAD's root `devDependencies` remains strictly prohibited for untrusted user media. Cobalt runs its own isolated Linux container (`read_only`, `cap_drop: ALL`).
- Cobalt `local-processing` remains disabled to avoid running unverified client/server FFmpeg remuxing.
- Live social media responses from real platforms have not yet been fuzz-tested; keep `COBALT_ALLOWED_PLATFORMS` loopback-only and private until verified.
