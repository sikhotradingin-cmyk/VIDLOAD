# Changelog

## 2026-12-19 — Mission V2.1: Common provider engine, Snapchat prep, Meta console check

- Checked live Meta for Developers console (`https://developers.facebook.com/`) in the built-in browser; paused cleanly at `business.facebook.com/business/loginpage` for owner sign-in (tab kept open for resumption).
- Extended shared contracts (`packages/shared/src/index.ts`) with `'snapchat'`, `MediaProvider`, `ProviderHealth`, `PermissionEvaluation`, `MediaFormat`, `ProviderMetadata`, and blocked/planned Snapchat entries in `routePlan`.
- Added strict Snapchat URL detection/normalization (`packages/media-core/src/url.ts`) for Spotlight and Public Story share URLs while rejecting non-media paths and lookalikes.
- Added independent provider modules (`original-provider.ts`, `instagram-provider.ts`, `facebook-provider.ts`, `snapchat-provider.ts`) and `createProviderRegistry()` with backwards-compatible `createResolver()` and truthful `/health` provider status.
- Added Snapchat recognition and truthful `Integration blocked` capability entry in `apps/web/app/tool.tsx` and `apps/web/app/page.tsx` without fake download buttons.
- Researched Snapchat developer ecosystem (Login Kit identity-only, Public Profile API allowlist-only, Marketing API ads-only, official My Data Memories export) and clarified Facebook `/{page-id}/video_reels` is POST-only publishing.
- Created `SNAPCHAT-PLATFORM-RESEARCH.md`, `SNAPCHAT-OWNER-SETUP.md`, `SOCIAL-INTEGRATION-STATUS.md`, and `PART-02A-UNBLOCK-REPORT.md`; updated `PROVIDER-CAPABILITY-MATRIX.md`, `COST-MODEL.md`, `ARCHITECTURE.md`, `SECURITY-REQUIREMENTS.md`, `LIVE-INTEGRATION-EVIDENCE.md`, `PROJECT-STATUS.md`, and `AGENT-HANDOFF.md`.
- Fresh V2.1 verification via `npm.cmd`: `check` exit 0 (51 linted, 121/121 Vitest, Next 16.5.3 build), `poc` exit 0 (16/16), `test:e2e` exit 0 (8/8), `audit` exit 0 (0 vulnerabilities), `live:instagram` exit 2 (`BLOCKED / OWNER_CONFIGURATION_MISSING`, 0 requests, $0).

## 2026-12-18 — Part 2A research/preparation; live gate BLOCKED

- Preserved all Part 1 work in local checkpoint 7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6 and created part-02/platform-feasibility; no remote push or global Git setting change.
- Reinstalled baseline from lockfile and revalidated 69 tests, 15 POC, 8 browser checks, build/typecheck/audit. Owner confirmed no Meta app/professional test account.
- Researched current official Meta/YouTube and three vendor offerings; recorded 36 primary-source fingerprints. Documented omitted protected media_url, IG Login field/scope differences, unavailable Page Videos reads and no qualifying commercial provider.
- Added internal credential-gated Instagram candidate lab, secure env template, bounded authorization/JSON transport, redacted errors and explicit exit-2 live block evidence. No public adapter/OAuth or Facebook retrieval implementation.
- Added 38 simulated-contract/local-HTTP/cost checks, Biome lint compatible with current TS stack, a clean-install verification runner and 384 cost sensitivity scenarios including retries/transfer/cache/monitoring. Kept fixture and social evidence separate.
- Added requested research/setup/provider/live/2A/full reports, unpublished YouTube guide, and updated persistent mission/security/architecture/capability/handoff documents. Exact final command results are in docs/evidence/part-02/final-commands.json.
- Part 2B, worker/uploads/FFmpeg replacement and Part 3 remain deferred behind the actual gate. No service purchase, billing, deployment, DNS, ads/indexing launch or product pivot.

## 2026-12-18 — Part 1 local execution

- Verified empty Vidload workspace, installed tools and absent Git/FFmpeg; initialized part-01/foundation without a commit or remote.
- Added modular TypeScript workspace, original branded Next interface, Fastify API, permission-aware original-media resolver, SSRF/size/time guards, signed direct source delivery and bounded metadata cache.
- Generated original MP4/WAV/PNG and provenance; tested actual source bytes, metadata/MIME, preview and downloads. Labeled every simulated source failure and blocked live social adapters.
- Added and passed 69 unit/API/security/locale checks, 15 POC scenarios and 8 desktop/mobile browser checks; static build/typecheck succeeded; npm advisory audit zero.
- Fixed initial HTTP RequestOptions typing (family pinning), trailing slash compatibility, package fixture export, workspace launcher path, ambiguous Next alert test locator, research-browser import timing, Windows UTF-8 research output, and pruned two extraneous npm packages. Re-ran relevant checks after fixes. Added client grant expiry/recovery and tested it with a virtual browser clock.
- Audited public competitor HTML/robots/sitemaps and read-only mobile views; recorded inaccessible Snapinsta, PSI 429 and inconsistent dated Semrush snapshots without fabrication.
- Added required planning/status/requirements/research/architecture/capability/cost/security/SEO/international/keyword/tracking/performance/handoff/report documents, original brand and analytics plans, and machine-readable evidence.
- No production deployment, purchase, push, DNS change, social login, ads or product analytics activation. Parts 2–5 remain unstarted.
