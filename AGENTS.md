# VIDLOAD persistent agent instructions

VIDLOAD / https://vidload.in is fixed. This repository was empty at Part 1 start. Read this file, docs/master-mission/MASTER-PLAN.md, PROJECT-STATUS.md, AGENT-HANDOFF.md, and the latest PART report before changing code. Preserve useful work. Work on a dedicated branch and coordinate before another agent edits the same files.

The current authorization is Part 1 only. Do not deploy, publish unfinished routes, push, purchase, change DNS, enable ads/analytics, or begin Parts 2–5 automatically. No social passwords, scraping access controls, private-content bypass, DRM bypass, or fabricated platform results. Open-source tooling does not grant source rights.

Every adapter must enforce a documented permission policy. Fail closed without credentials or verified permission. Local original-media tests and simulated failure endpoints must be labeled. Keep raw submitted URLs, tokens, and private content out of logs/analytics. Never commit real .env credentials. Public routes require useful functional content and truthful capability labels.

Run npm run check, npm run poc, npm run test:e2e, and npm audit after meaningful security or media changes. Record exact outcomes and blockers in the status, handoff, changelog, and active part report. Do not describe local tests as production readiness. Keep the dependency lockfile. Keep local services loopback-only. No sub-agent delegation is required by this file.
