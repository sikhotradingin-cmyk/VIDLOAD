# Architecture decision records

## Part 2A decisions — 2026-12-18

| ADR | Decision | Reason / consequence |
| --- | --- | --- |
| 013 | Gate 2B on live, permission-reviewed platform evidence | Owner explicitly prioritized social feasibility; no decorative rebuild or independent-tool pivot while blocked. |
| 014 | Isolate Instagram owner lab from product adapters | Safe credential preparation can proceed; simulated contracts/metadata cannot promote a capability flag. |
| 015 | Reject omitted media_url and incompatible field/scope families | Current documentation protects some owner media; no scraping fallback, and media_product_type is excluded from IG Login. |
| 016 | Do not add Facebook provider from publishing examples | Current Page Videos read is unavailable; credentials plus a real supported read path are required. |
| 017 | Qualify no commercial provider | Public prices/listings do not prove source/commercial delivery rights; no spending or provider trial. |
| 018 | Use Biome 2.6.11 lint without a TS downgrade | Current typescript-eslint peer range excludes TS7; retain working lockfile stack and meaningful lint. |
| 019 | Model paid/direct/retry scenarios independently | 384 hypothetical rows expose processing share, AWS ingress/egress/R2 uploads, cache/monitoring; no fabricated live metrics or viability claim. |

The following are historical Part 1 decisions.

All decisions dated 2026-12-18. Status: accepted for local Part 1, review before production.

| ADR | Decision and reason | Consequence / revisit trigger |
| --- | --- | --- |
| 001 | Use npm workspaces with apps/web, apps/api, packages/shared, media-core, providers, workers, tests, docs, scripts | Low operational overhead, distinct contracts; package exports are TS source for local tsx/Next transpilation. Add an API compilation/package pipeline before shipping. |
| 002 | Next App Router with static public content and a small client form | Metadata/rendering fit SEO goals; no catch-all page factory for unsupported tools. Server content must remain useful as capabilities grow. |
| 003 | Fastify 5 on supported Node LTS | Small schema-validated internal service with inject-based integration testing; strict schema coercion disabled. Pin and audit upgrades. |
| 004 | Approve sources by adapter/asset grants, never generic arbitrary-URL scraping | Public visibility and user checkbox do not establish rights. Social integrations fail closed until credentialed validation. |
| 005 | Prefer hybrid permitted direct delivery; R2 only for necessary processing | Reduces AWS media transfer and retention; AWS-to-R2 uploads still cost money. URL/CORS/expiry/source policy must be validated per adapter. |
| 006 | Use original synthetic MP4/WAV/PNG for the feasibility gate | Demonstrates real bytes without third-party rights ambiguity; simulated failures do not validate live platform behavior. |
| 007 | No DB, Redis, Python daemon or queue in Part 1 | None is needed to prove the local flow; introduce only with accounts/jobs/multiple API instances. No scalability claim follows. |
| 008 | All current routes noindex, disallow staging, empty sitemap | Avoids indexing unfinished/thin tools. Production release requires capability/content review and intentional SEO changes. |
| 009 | Default English unprefixed, translated locales in subdirectories | Matches approved root routes and avoids duplicate /en/. Translation publication requires reciprocal hreflang and human quality review. |
| 010 | System fonts and an original V/arrow vector mark in evergreen/cream | Fast, readable visual foundation without copied competitor assets or remote fonts. No trademark registration claim. Final brand validation remains open. |
| 011 | Node 24 maintenance LTS compatibility retained locally | Installed 24.19.0 used; recommend latest 24.x patch (24.24.0 observed). No system installation changed. Test current patched runtime before release. |
| 012 | Old bundled FFmpeg restricted to synthetic fixture generation | Production must supply current patched, sandboxed FFmpeg and review GPL/codec obligations. A current npm wrapper is not evidence of a current binary. |

Alternatives considered: standalone React SPA (weaker default server content/metadata), serverless functions for all video processing (duration/resource/bandwidth mismatch), paid resolver on every request (rights uncertainty and recurring charges), unrestricted self-hosted extraction (no demonstrated permission or stability), early microservices/Kubernetes (unnecessary operations).
