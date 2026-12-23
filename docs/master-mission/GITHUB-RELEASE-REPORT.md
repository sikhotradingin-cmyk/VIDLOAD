# GitHub release report — VIDLOAD.IN V6.0

Date: 2026-12-24 UTC.
Repository: **`https://github.com/sikhotradingin-cmyk/VIDLOAD`**
Branch pushed: **`main`** (preserving full linear history without force-push).

## Preserved commit chain
- `7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6` — Part 1 verified foundation checkpoint (Codex)
- `b7a9a84` — Part 2A + V2.1 checkpoint (Instagram/Facebook/Snapchat contracts & research)
- `68e46fc` — V3.0 Cobalt local MVP checkpoint (pinned `imputnet/cobalt:11`, streaming delivery)
- `38eb5dc00cb769a31eeb25fa29bcfc6334ac5236` — V5.0 Global Release (15 languages, 1,402 keywords, 27-competitor audit, 105 static routes)
- `f3c38453131077e017e34c8006b6cf1dc5721eea` — V5.0 final documentation commit
- **V6.0 release commit** — `feat: redesign VIDLOAD with premium 60-30-10 palette and streamlined downloader UX` (verify exact pushed SHA via `git rev-parse HEAD` / GitHub API)

## V6.0 production-build Lighthouse scores (`next start`, v13.9.1)
- `/` Desktop: **`100 / 100 / 100 / 66`** (`LCP 218 ms`, `CLS 0`, `TBT 0 ms`)
- `/` Mobile: **`98 / 100 / 100 / 66`** (`LCP 761 ms`, `CLS 0`, `TBT 167 ms`)
- `/instagram-reels-downloader/` Mobile: **`99 / 100 / 100 / 66`** (`LCP 824 ms`, `CLS 0`, `TBT 137 ms`)
- `/facebook-video-downloader/` Mobile: **`95 / 100 / 100 / 66`** (`LCP 764 ms`, `CLS 0`, `TBT 267 ms`)
- `/snapchat-video-downloader/` Mobile: **`99 / 100 / 100 / 66`** (`LCP 815 ms`, `CLS 0`, `TBT 131 ms`)
- `/es/` Mobile: **`97 / 100 / 100 / 66`** (`LCP 769 ms`, `CLS 0`, `TBT 186 ms`)
- `/ar/` Mobile: **`95 / 100 / 100 / 66`** (`LCP 880 ms`, `CLS 0`, `TBT 259 ms`)

## Secret & hygiene verification
- Confirmed ignored by Git (`git check-ignore -v`): `.env.local`, `cobalt/keys.json`, `tmp/`.
- Zero `node_modules`, `.next` build caches, private media, or credentials committed.

## Prior V5.0 notes (preserved)
- Environment templates included: `.env.example`, `.env.instagram.example`, `.env.cobalt.example`, `.env.vercel.example`, `cobalt/keys.example.json`.
- Notice files included: AGPL-3.0 upstream credit in `COBALT-LICENSE-REVIEW.md` and `apps/web/app/terms-of-service/page.tsx`.
