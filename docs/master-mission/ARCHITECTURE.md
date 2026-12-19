# Architecture

## Mission V2.1 update — common provider interface (2026-12-19)

Extended the shared media engine without enabling any unverified social download or new public route:
- `packages/shared/src/index.ts`: added `'snapchat'` to `Platform`, exported consistent `MediaProvider`, `ProviderHealth`, `ProviderHealthStatus`, `PermissionEvaluation`, `MediaFormat`, and `ProviderMetadata` contracts, and registered planned/blocked Snapchat entries in `routePlan` (`/` remains the only `scaffold` route).
- `packages/media-core/src/url.ts`: added strict Snapchat URL detection/normalization for official Spotlight (`/spotlight/{id}`, `/@{username}/spotlight/{id}`) and Public Story/Snap share paths (`story.snapchat.com/s/{id}`, `/p/{id}`), rejecting non-media paths (`/add/`, `/settings`) and lookalike hosts.
- Independent provider modules under `packages/providers/src/`:
  - `original-provider.ts` (`createOriginalMediaProvider`): local original-media POC provider (`status: 'available'`, `localOnly: true`, `verified: false`).
  - `instagram-provider.ts` (`createInstagramProvider`): fail-closed `INTEGRATION_BLOCKED` (HTTP 422), separate from the candidate owner lab (`instagram-feasibility.ts`).
  - `facebook-provider.ts` (`createFacebookProvider`): fail-closed `INTEGRATION_BLOCKED` (HTTP 422).
  - `snapchat-provider.ts` (`createSnapchatProvider`): fail-closed `INTEGRATION_BLOCKED` (HTTP 422) with official My Data export guidance.
  - `index.ts` (`createProviderRegistry`): wires all independent providers, exposes unified `health()` reporting, and keeps `createResolver()` backwards-compatible (including YouTube fail-closed fallback).
- `apps/api/src/app.ts` & `apps/api/src/server.ts`: optionally expose structured `providers` health array on `GET /health` with `productionReady: false`.
- `apps/web/app/tool.tsx` & `apps/web/app/page.tsx`: recognize Snapchat URLs in the client detector label and display a truthful `Snapchat: Integration blocked` capability entry. No fake downloader buttons added.

## Part 2A update

Architecture is preserved. No public adapter, new public page, worker service or infrastructure was enabled while the live gate is blocked. An owner-only Instagram candidate reader/probe sits behind a separate package subpath/CLI, never imported by the public resolver. It fixes the Graph host/version/resource contract, uses header-only credentials, validates owner identity and treats omitted media URLs as restrictions. It requires exact reviewed Meta CDN hosts and a separately verified maintained ffprobe before downloading an original owner asset. Its report cannot automatically pass product readiness. Facebook has no new adapter because a supported current read path is unverified.

The bounded network transport now supports optional JSON/error reads and authorization, preserving existing media defaults. Authorization is scoped to the original origin and is not forwarded across redirects; every destination still undergoes DNS/address/allowlist validation. The lab disables redirects completely. No raw tokens/IDs/URLs/provider bodies enter evidence. Temporary lab files are deleted by known filename and empty-directory removal, not arbitrary recursive deletion. This trusted owner lab is not a public-upload sandbox.

Biome 2.6.11 provides syntax/correctness lint for the existing TypeScript 7 code; current typescript-eslint peer range did not support TS7, so no dependency override/downgrade was forced. Native img for a short-lived signed sample is retained to avoid a server image-optimization copy/cache; this intentional lint exception does not assert a field performance result. Lint does not replace independent security/accessibility review.

## Chosen boundary

A TypeScript npm-workspaces monorepo keeps one Next.js public web app and one Fastify internal API. Shared contracts, pure URL/network logic, and independent adapters live in packages. This is a small modular system; queue/DB/storage infrastructure is not running in Part 1.

```mermaid
flowchart LR
    U[Browser] --> W[Next.js static content + small interactive form]
    W --> A[Fastify resolution API]
    A --> V[Parse + source permission policy]
    V --> P[Independent approved adapters]
    P --> C[Short metadata cache]
    P --> S[Authorized source]
    S -. permitted short-lived direct URL .-> U
    P -. processing required in Part 2 .-> Q[Redis queue]
    Q --> F[Isolated FFmpeg worker]
    F --> R[Optional temporary R2 object]
    R -. signed expiring delivery .-> U
```

Only the browser/web/API/cache/original local source path is implemented. The fixture provider maps a reserved `media.vidload.test` logical URL to a trusted loopback server. It is labeled local throughout, refuses production startup, and never resolves that domain externally. Simulated failures belong to this local lab only. Social URL parsing does not initiate source access.

## Contract and delivery

`POST /v1/resolve` accepts only `{url, permissionConfirmed}` under a 4 KiB body cap. Known failures return `{error:{code,message}}`. A local success contains a title, original-media grant description, detected MIME/extension/bytes, preview URL, signed direct link/expiry and timing. No user-supplied filename or arbitrary delivery destination is returned. Browser requests go through the Next `/api/` rewrite; the API and source listen only on 127.0.0.1.

The original-source URL is signed with an ephemeral random HMAC key, file identity and 60-second expiry. Download responses have safe attachment filenames. The API does not proxy the final download. The resolver currently reads the complete bounded sample to verify its signature; production metadata adapters must avoid downloading every full video during resolution. Direct cross-origin `download` attributes are unreliable unless the source provides attachment headers. Real source behavior, URL expiry, CORS, range support and geographic reliability must be tested before a source is approved.

## Cache and workers

Local cache: 15 seconds, 128 entries, SHA-256 keys over normalized fixture URL + fixed grant version; parallel identical work coalesces, failures are evicted, consent is checked before each access, signed delivery links are regenerated. No permanent media cache exists. This fixture-only key is insufficient for multi-tenant production: include tenant/account/grant identity, scope, format and permission version, and support revocation.

In Part 2, add Redis when distributed limits/queues are needed. Use bounded concurrency, idempotency, job TTLs, retry budgets, circuit breakers and per-provider quota reservations. FFmpeg operates without outbound networking on local validated files. R2 objects have random IDs, private buckets, short grants, immediate cleanup after use when possible, a precise application deletion schedule, and a lifecycle backstop; lifecycle expiry alone is not an exact minute-level deletion guarantee. Limit retention to the actual permission grant.

PostgreSQL is reserved for accounts/consents/jobs or abuse reports that require durable state. Anonymous resolutions do not justify retaining media URLs in a database. No database or Redis dependency is installed now.

## Stack and environment

Observed 2026-12-18 from official docs and npm stable dist-tags: Next 16.5.3, React 19.3.1, TypeScript 7.1.2, Tailwind/PostCSS 4.3.5, Fastify 5.12.10, Vitest 5.1.2, Playwright 1.66.1. Versions are pinned with package-lock.json. Installed runtime Node 24.19.0 was used for local checks. Latest observed maintained Node 24 patch is 24.24.0; `.node-version` records it. Node 26.15.1 is also active LTS, but migration has not been tested. Python 3.14.7 is used only for read-only research; Python workers are optional.

The project-local `ffmpeg-static` 5.3.0 actually bundles FFmpeg 6.1.1 on this machine. It is used only to generate synthetic fixtures, never user uploads. The official FFmpeg download page now advertises 9.1; a supported patched build and license/codec review are required for production processing. npm audit does not establish the binary's security.

Sources: [Node releases](https://nodejs.org/en/about/previous-releases), [Next support](https://nextjs.org/support-policy), [Next installation](https://nextjs.org/docs/app/getting-started/installation), [Fastify LTS](https://fastify.dev/docs/latest/Reference/LTS/), [Tailwind installation](https://tailwindcss.com/docs/installation/using-postcss), [FFmpeg distribution](https://ffmpeg.org/download.html). Exact installed package/runtime versions are retained in evidence.
