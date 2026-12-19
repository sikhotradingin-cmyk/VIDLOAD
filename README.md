# VIDLOAD.IN

**Current mission: Part 2A platform feasibility. Live gate BLOCKED; Part 2B has not started.** Owner confirmed no Meta app/professional test account is ready. The existing interface remains an original-media local sample. No social capability has been enabled or publicly published.

Read [Part 2A report](docs/master-mission/PART-02A-REPORT.md), [owner setup](docs/master-mission/META-OWNER-SETUP.md), [provider comparison](docs/master-mission/PROVIDER-COMPARISON.md) and [live evidence](docs/master-mission/LIVE-INTEGRATION-EVIDENCE.md). `npm run live:instagram` is an internal, credential-gated owner lab; absent configuration exits 2/BLOCKED, never success. Follow the setup guide before supplying any secret. No public OAuth callback or Facebook adapter exists.

`npm run check` now includes Biome lint. `npm run costs` creates the Part 2A sensitivity grid. `npm run verify:part2` performs a clean lockfile install and all local verification, without running live social requests. Part 1 historical documents and code are preserved in local checkpoint 7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6.

Part 1 local foundation and authorized media proof of concept. Nothing has been deployed. Instagram/Facebook adapters are blocked and YouTube downloading is unavailable. The included sample is an original two-second MP4 with a generated color card and tone.

Read [AGENTS.md](AGENTS.md) and [the Part 1 report](docs/master-mission/PART-01-REPORT.md) first.

## Local use

Requires supported Node 24 LTS and npm 11. Tested locally on Node 24.19.0; use the latest maintained 24.x patch (24.24.0 observed on 2026-12-18). No system runtime was changed.

```powershell
npm ci
npm run dev
```

Open http://127.0.0.1:3000. Choose **Use VIDLOAD sample**, then **Check media**, then **Download MP4**. API: 127.0.0.1:4000; original source: 127.0.0.1:4001. The logical `https://media.vidload.test/` URL is a local fixture identifier, not a public host or DNS record. Keep the ports free. Ctrl+C stops the local launcher; if interrupted by an external process manager, check the three ports before restarting.

```powershell
npm run check
npm run poc
npm run browser:install
npm run test:e2e
npm audit
npm run costs
```

The included media files allow testing without FFmpeg installation. `npm run fixtures:generate` regenerates them using the project-local `ffmpeg-static` development package; this bundled FFmpeg is 6.1.1 and is restricted to synthetic inputs. Production must use a reviewed current build. Browser binaries live in ignored `.cache/ms-playwright`; `npm run browser:install` is needed on a fresh checkout. Python is only needed for `npm run research`, a read-only public metadata audit. `npx tsx scripts/research-mobile.ts` captures read-only competitor mobile observations.

All current pages and API responses are noindex. `npm run build` validates compilation; it does not deploy or make this local API suitable for production. See [handoff](docs/master-mission/AGENT-HANDOFF.md) for exact blockers and next steps.
