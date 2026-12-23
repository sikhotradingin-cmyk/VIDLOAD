# Cobalt integration architecture — VIDLOAD.IN V3.0

## 1. Replaceable engine boundary

Cobalt is isolated behind `@vidload/providers` so the frontend and API contracts never depend on Cobalt-specific response fields:

- **`packages/providers/src/cobalt-client.ts`**:
  - Enforces loopback-only `COBALT_URL` (`http://127.0.0.1:<port>` or `http://localhost:<port>`).
  - Sends `Authorization: Api-Key <key>` (read from gitignored `.env.local`, never logged) and `User-Agent: VIDLOAD-API/3.0`.
  - Validates every response type (`tunnel`, `redirect`, `picker`, `local-processing`, `error`) with strict runtime checks; rejects unknown or malformed payloads.
  - Validates every destination URL returned by Cobalt (`tunnel` must match exact `cobaltOrigin` + `/tunnel`; `redirect` and external `picker` items must be HTTPS port 443 with no userinfo or private/reserved IPs).
  - Controlled retry: max 1 retry for transient transport/5xx errors; zero retry for 4xx/429/permanent restrictions.
  - Circuit breaker: opens after 5 consecutive transient failures for 30 seconds; exposes `circuitState` in loopback diagnostics.
- **`packages/providers/src/cobalt-provider.ts`**:
  - Implements the shared `MediaProvider` interface for any Cobalt-enabled platform (`instagram`, `facebook`, `snapchat`, optional `youtube`).
  - Checks `permissionConfirmed === true` **before** calling Cobalt.
  - Bounded in-memory cache (45s TTL, max 128 entries) keyed by SHA-256 of `cobalt-v1:${platform}:${normalizedUrl}:${videoQuality}:${downloadMode}`. Coalesces concurrent identical requests; evicts failures immediately.
  - Maps `tunnel`, `redirect`, and `picker` responses into normalized `MediaResult` with short-lived scoped preview/download grants (`registerGrant`).
  - Rejects `local-processing` cleanly (requires client-side FFmpeg remuxing not yet enabled).
- **`packages/providers/src/index.ts`**:
  - When `cobalt` config is omitted (default `npm run dev` and regression tests), all social platforms stay strictly fail-closed (`INTEGRATION_BLOCKED`, HTTP 422).
  - When `cobalt` config is provided (`npm run dev:full` with `COBALT_ENABLED=true`), allowed platforms route through Cobalt while keeping `original-provider.ts` untouched and `instagram-feasibility.ts` preserved for official Meta Graph verification.

## 2. Safe error mapping

| Cobalt error code pattern | VIDLOAD ErrorCode | HTTP | Retried? |
| --- | --- | --- | --- |
| `rate_exceeded`, `rate_limit` | `RATE_LIMITED` | 429 | No |
| `link.unsupported`, `service.unsupported`, `service.disabled` | `UNSUPPORTED_URL` | 400 | No |
| `link.invalid` | `INVALID_URL` | 400 | No |
| `content.*.private`, `login`, `auth.required` | `RESTRICTED_MEDIA` | 403 | No |
| `content.*.unavailable`, `content.empty`, `fetch.empty` | `UNAVAILABLE_MEDIA` | 404 | No |
| `too_long`, `too_big` | `RESOURCE_TOO_LARGE` | 413 | No |
| `api.auth.*` | `PROVIDER_FAILURE` | 502 | No (never leaks auth details) |
| `timeout` | `PROVIDER_TIMEOUT` | 504 | Yes (max 1) |
| `fetch.fail`, `fetch.critical` | `PROVIDER_FAILURE` | 502 | No |
