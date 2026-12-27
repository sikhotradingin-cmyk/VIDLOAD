# VIDLOAD.IN Project Titan V10.0 — Security & Reliability Report

- **Checkpoint commit:** `b09adcad1c7e7ab073a2fb6e210e786f461cfe82`
- **Automated suite:** [v10-titan-readiness.test.ts](file:///c:/Users/9823a/Desktop/Vidload/tests/v10-titan-readiness.test.ts) (`25/25` passed, `1.15s`)
- **Static lint:** `npx.cmd biome lint tests/v10-titan-readiness.test.ts` (exit `0`, 0 issues)
- **Dependency audit:** [npm-audit-v10.json](file:///c:/Users/9823a/Desktop/Vidload/docs/evidence/v10/npm-audit-v10.json) (exit `0`, `0` vulnerabilities)
- **Production readiness status:** **Not production-ready** (`productionReady: false`, `verifiedMedia: false`, live social integrations remain **fail-closed / blocked** until Cobalt VPS and authorized live verification pass).

---

## 1. Defensive Controls Verified

| Control | Location | Verification Summary |
| --- | --- | --- |
| **Input & URL validation** | [api-runtime.ts](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/lib/api-runtime.ts) (`detectPlatformUrl`, `validateRemoteHttps`, `handleResolveRequest`) | Enforces JSON body (`<= 4096` bytes), strict key allowlist (`url`, `permissionConfirmed`, `videoQuality`, `downloadMode`), explicit `permissionConfirmed === true`, enum checks on quality/mode, HTTPS-only on default port `443`, rejects embedded credentials/hashes and unsupported hosts. Verified by V10 tests. |
| **Tracking-parameter stripping** | `api-runtime.ts` (`detectPlatformUrl`, `TRACKING_PARAMS`) | Strips `utm_*`, `igsh`, `igshid`, `fbclid`, `si`, `ref`, `mibextid` and URL fragments before forwarding upstream, while preserving media-identifying parameters (e.g., Facebook `v=`). Verified by V10 mocked-fetch test. |
| **SSRF / DNS / private-IP blocking** | `api-runtime.ts` (`isPublicIp`, `validateRemoteHttps`, `handleStreamRequest`) | Blocks `localhost`, `.localhost`, `.local`, loopback/RFC1918/CGNAT/link-local/multicast IPv4, `::`/`::1`/`fc`/`fd`/`fe8-feb`/`ff` IPv6, and `::ffff:`-mapped IPv4. Re-resolves DNS via `lookup(..., { all: true, verbatim: true })` and fails closed if any returned address is non-public. Verifies tunnel destinations match `cfg.cobaltOrigin` + `/tunnel`. |
| **Redirect restrictions** | `api-runtime.ts` (`handleStreamRequest`), [next.config.ts](file:///c:/Users/9823a/Desktop/Vidload/apps/web/next.config.ts) | Stream fetches set `redirect: 'error'` so upstream servers cannot bounce requests to internal hosts. Site config defines permanent redirect from `www.vidload.in` to `https://vidload.in/:path*`. |
| **Rate limiting** | `api-runtime.ts` (`checkRateLimit`) | Sliding 60 s window, max `30` requests per client IP (`x-forwarded-for` / `x-real-ip`), bounded `1024`-bucket in-memory map, responds `429 RATE_LIMITED` with `Retry-After`. |
| **AES-256-GCM expiring grants** | `api-runtime.ts` (`registerStatelessGrant`, `handleStreamRequest`) | Encodes upstream target, filename, MIME, tunnel flag, and expiry (`90s` TTL) using AES-256-GCM (random 12-byte IV + auth tag) and signs `(token, expiresAtMs)` with HMAC-SHA256 verified via `timingSafeEqual`. Emits stateless `/api/v1/stream/s?t=...` URLs for single media, carousel picker items, thumbnails, and audio tracks without leaking raw upstream URLs when `COBALT_DIRECT_REDIRECT` is off. Verified by V10 picker test. |
| **Safe filenames & stream guards** | `api-runtime.ts` (`safeFilename`, `handleStreamRequest`) | Sanitizes filenames to `[a-zA-Z0-9._-]+`, caps length at `80` chars, appends fallback extension. Stream proxy validates `Range` header (`/^bytes=\d*-\d*$/`, length `<= 64`), rejects `text/html` / `application/xhtml+xml` responses, and enforces `MAX_STREAM_BYTES` (`100 MB` default). |
| **Sanitized errors & request tracing** | `api-runtime.ts` (`jsonError`, `baseApiHeaders`), [api-client.ts](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/lib/api-client.ts) | API responses carry `X-Request-Id`, `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: no-referrer`. Upstream errors return generic user-facing copy with no stack traces or raw edge bodies. |
| **Bounded transient retry & fail-closed health** | `api-runtime.ts` (`handleHealthRequest`, `handleResolveRequest`) | Retries Cobalt once on HTTP `502`/`503`/`504` after `400 ms` only when within the total deadline. Health returns `liveness.ok: true`, `readiness.ok: false`, `verifiedMedia: false`, `productionReady: false`, and `status: 'blocked'` for `instagram`, `facebook`, and `snapchat` when Cobalt is unconfigured or unreachable. Verified by V10 tests. |
| **CSP & HTTP security headers** | `apps/web/next.config.ts` | Disables `X-Powered-By`, sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, CSP with `default-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, and adds `X-Robots-Tag: noindex, nofollow` unless `NEXT_PUBLIC_ALLOW_INDEXING === 'true'`. |
| **SEO / crawl boundaries** | [robots.ts](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/robots.ts), [sitemap.ts](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/sitemap.ts) | `robots.ts` blocks everything when indexing is disabled and disallows `['/api/', '/dev-lab/']` when enabled. `sitemap.ts` excludes `/contact/`, `/copyright/`, and `/dev-lab/`. Verified by V10 tests. |
| **AGPL-3.0 Cobalt isolation** | [docker-compose.cobalt.yml](file:///c:/Users/9823a/Desktop/Vidload/docker-compose.cobalt.yml) | Runs unmodified, separate `ghcr.io/imputnet/cobalt` pinned by SHA-256 digest (`28540f81...f5dbe`), `read_only: true`, `no-new-privileges:true`, `cap_drop: [ALL]`, `tmpfs` (`noexec,nosuid,size=256m`), `mem_limit: 1g`, `cpus: "1.5"`, loopback-only binding `127.0.0.1:9000:9000`, `API_AUTH_REQUIRED: "1"`, and read-only `keys.json` mount. |

---

## 2. Dependency Audit (`npm audit --json`)

Source: [npm-audit-v10.json](file:///c:/Users/9823a/Desktop/Vidload/docs/evidence/v10/npm-audit-v10.json) (captured via `npm.cmd audit --json`, exit `0`).

| Severity | Count |
| --- | --- |
| Critical | `0` |
| High | `0` |
| Moderate | `0` |
| Low | `0` |
| Info | `0` |
| **Total vulnerabilities** | **`0`** |

Dependency graph scanned: `299` total (`95` prod, `127` dev, `153` optional, `21` peer, `0` peerOptional).

---

## 3. Privacy Invariants

- **Zero raw URLs/tokens in analytics or logs:** `trackEvent` in [site-config.ts](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/lib/site-config.ts) is a no-op unless `NEXT_PUBLIC_GA4_ID` is explicitly configured and only accepts `{ platform, locale, page, mediaType, errorCode }`. Raw submitted URLs, download tokens, and private media content are never passed to analytics.
- **Zero social credentials:** No login forms, password fields, cookie imports, or OAuth scraping flows exist.
- **Minimal browser storage (`localStorage`):** Confirmed across `apps/web/app/`:
  - `vidload_quality` and `vidload_mode` in [tool.tsx](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/tool.tsx) — validated enum preferences only (`max|1080|720|480|360`, `auto|audio`).
  - `vidload_locale` in [language-switcher.tsx](file:///c:/Users/9823a/Desktop/Vidload/apps/web/app/components/language-switcher.tsx) — selected locale code only.
  - No `sessionStorage` usage found in `apps/web/app/`.
- **Public copy hygiene:** Placeholder/dev-jargon scan across `apps/web/app/(en)/` (excluding `dev-lab/`) and `apps/web/app/llms.txt/route.ts` returned **0 hits** for `[OWNER`, `OWNER PENDING`, `(DRAFT)`, `Live verification pending`, `Lorem ipsum`, `Pixel 7 Chromium`, `local MVP`, and `60 seconds for the local sample`.

---

## 4. Test Verification Summary

Command: `npx.cmd vitest run tests/v10-titan-readiness.test.ts`

- **Result:** `1` test file passed, `25/25` tests passed (`1.15s`):
  - Brand & favicon integrity (9 PNG signature + exact IHDR dimension checks, multi-size `favicon.ico` with `>= 3` images, `site.webmanifest` JSON & icon paths, 5 brand SVGs + `app/icon.svg`).
  - Manifest & SEO controls (`manifest()`, permanent `www.vidload.in` → `https://vidload.in` redirect, `robots.ts` enabled/disabled, `sitemap.ts` exclusions).
  - Zero public placeholders / dev jargon across `(en)/` (excluding `dev-lab/`) and `llms.txt`.
  - 15-locale completeness (21 required UI/platform/footer keys + 5 `toolTitles` per locale, RTL & localized string checks for `ar` and `ur`).
  - API Runtime V10.0 contracts (health fail-closed unconfigured & unreachable, resolve fail-closed + unsafe URL rejection, tracking-param stripping preserving `v=`, carousel `picker` with signed stateless URLs and zero leaked upstream URLs, single bounded retry on HTTP `503`).

### What Could Not Be Verified Here

- Live end-to-end Instagram, Facebook, or Snapchat downloads against a running Cobalt VPS (no live Cobalt instance or authorized production credentials configured).
- Production hosting headers, TLS termination, DNS/redirect behavior on live `vidload.in` / `www.vidload.in`, and full `npm run check` / `npm run test:e2e` (outside this subagent's targeted scope).
- Note: `handleStreamRequest` DNS/IPv6 rebinding and `RANGE` streaming were reviewed in source but not executed end-to-end with a live socket server inside `v10-titan-readiness.test.ts`.

---

## 5. Open Security Items Before Public Launch

1. **Cobalt VPS hardening, firewall, and auth:** Before setting `COBALT_ENABLED=true` in production, deploy the pinned Cobalt container behind TLS with strict firewall/allowlist access (or private VPN/mTLS), enforce `API_AUTH_REQUIRED=1` with a rotated high-entropy `COBALT_API_KEY`, configure a persistent `VIDLOAD_DELIVERY_SECRET` (`>= 32` random bytes, never fallback ephemeral key across serverless invocations), and verify container isolation.
2. **Live contact, privacy, copyright & legal pages:** Replace the pre-launch "being finalized prior to public launch" notices in `/contact/`, `/copyright/`, `/privacy/`, and `/terms/` with monitored mailboxes and finalized jurisdiction-specific legal review before enabling public indexing.
3. **Rate-limit scaling beyond single serverless instance:** The in-memory `buckets` `Map` (`MAX_BUCKETS = 1024`) in `api-runtime.ts` resets per cold start and does not share state across concurrent instances. Add edge WAF / CDN rate limiting and/or a distributed store (e.g., Redis/Upstash) before public traffic growth.
4. **Defense-in-depth IPv6/IPv4 reserved-range hardening (optional):** Consider reusing `ipaddr.js` (already in root `package.json`) inside `api-runtime.ts` `isPublicIp()` to cover additional special-use ranges (e.g., NAT64 `64:ff9b::/96`, benchmarking `198.18.0.0/15`, documentation ranges `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`).
5. **AGPL-3.0 compliance review:** Confirm public deployment disclosures and source-availability obligations for the unmodified networked `imputnet/cobalt` container remain satisfied.
