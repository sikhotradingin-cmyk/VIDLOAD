# Agent handoff — Codex to owner / ChatGPT / Antigravity

Read AGENTS.md, MASTER-PLAN.md, PROJECT-STATUS.md and PART-01-REPORT.md before editing. Current authorization ended at Part 1; no later implementation, public deployment, purchase, DNS change, remote push or advertising is authorized by this handoff.

## Repository state

- Exact workspace: `C:\Users\9823a\Desktop\Vidload`; it was empty at inspection. Dedicated branch `part-01/foundation`; no commits and no remotes. Current work is uncommitted. Do not invent a commit SHA. A commit can be created after owner review; do not push automatically.
- Source boundaries: apps/web (static Next home +client tool), apps/api (loopback Fastify), packages/shared (contracts/routes/locales), packages/media-core (URL and network guard), packages/providers (local resolver/source only), workers (processing contract reserved), scripts, tests, docs.
- Source and preview are actual original media, not mocks. Fault endpoints are deliberately simulated. `media.vidload.test` is a logical local identifier, not DNS or public media. Both source and API refuse production mode.
- Local services are stopped after checks. Start with `npm run dev`; ports 3000, 4000 and 4001 must be free. The Next API rewrite assumes API port 4000. Use default ports for the reviewed setup.

## Verification and evidence

`npm run check`: typecheck +69 Vitest checks +static build passed. `npm run poc`: 15 scenarios passed. `npm run test:e2e`: 8 desktop/mobile Chromium checks passed, including real source/download byte equality and expiry recovery. `npm audit`: 0 known package advisories. JSON evidence and screenshots are under docs/evidence. These do not validate live social sources, binary security, production capacity or field Core Web Vitals.

To reproduce from the repository: `npm ci`, `npm run check`, `npm run poc`, `npm run browser:install`, `npm run test:e2e`, `npm audit`. Browser install is project-local and may download a large test binary. Committed fixture media avoids requiring FFmpeg at test time. Synthetic regeneration uses a development-only old bundled binary; replace it before accepting uploads.

## Credential and decision requirements (never paste values into docs)

| Need | Exact requirement | Current state |
| --- | --- | --- |
| Instagram official prototype | Owner Meta app ID/secret held server-side, Instagram Login configuration and registered callback URL, professional account assigned an app/test role, approved `instagram_business_basic` access and generated test token; confirm account/media eligibility and app access level | None supplied; BLOCKED |
| Facebook prototype | Owner Meta app +current supported Graph version, eligible Page/creator test asset, approved read scopes for chosen endpoint, Page/user asset token, review/business verification where applicable | None supplied; stale reference cannot establish current permission |
| YouTube metadata | Restricted Google project API key, YouTube Data API enabled/quota; OAuth client only for protected owner data | None supplied; metadata/player not implemented |
| YouTube generic download | Platform prior written approval where required +source content rights and exact allowed use | Not established; UNSUPPORTED |
| Third-party fallback | Written commercial use/delivery/source-rights terms, retention/DPA, failed-request billing/limits/SLA, budget cap and owner purchase approval | No vendor approved; no trial run |
| Future AWS/R2/analytics/search | Separate least-privilege credentials/roles, owner accounts, secure secret delivery and explicit later-phase instructions | Not needed for Part 1; do not request production secrets now |
| Public identity/reporting | Approved operator/contact details and actual copyright/abuse intake process | Not supplied; policy routes stay unpublished |

## Recommended next implementation, only after instruction

1. Establish a patched runtime and current reviewed FFmpeg build. Add isolated upload-only processing with deterministic limits and cleanup; no outbound FFmpeg network. Benchmark representative original media.
2. Add one useful complete compressor/converter workflow, real format/size options and error recovery. Introduce a bounded queue/cache only when required; no broad page generation.
3. Independently validate one official Meta owned-account read/delivery path with secure credentials, current docs and permission evidence. Record exact scopes/version/limitations and keep unsupported sources blocked.
4. Keep all staging pages noindex and require useful reviewed content before publishing. Add nonce CSP, tenant-aware permission/cache design, production packaging, distributed abuse controls and observability before release work.

Known blockers are in MEDIA-FEASIBILITY.md, PROVIDER-CAPABILITY-MATRIX.md and SECURITY-REQUIREMENTS.md. Price inputs and exclusions are in COST-MODEL.md; regenerate arithmetic rather than copying an outdated table. Trackers contain historical owner estimates/unvalidated seeds and blank measurements; do not treat them as current demand or observed rankings. Coordinate edits through a branch/task boundary; no second agent currently owns files.
