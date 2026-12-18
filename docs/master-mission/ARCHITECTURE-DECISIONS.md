# Architecture decision records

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
