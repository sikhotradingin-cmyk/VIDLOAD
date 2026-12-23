# Cobalt upstream research — Master Execution V3.0

Observed 2026-12-19 UTC from the official upstream repository [imputnet/cobalt](https://github.com/imputnet/cobalt).

## 1. Selected version and immutable image pin

- **Official repository:** `https://github.com/imputnet/cobalt`
- **API package version:** `@imput/cobalt-api` **`11.7.1`** (`api/package.json`)
- **Latest `main` commit inspected:** `a636575b09de1fc55d9b8cd98cac88f5f2f16b42` (`2026-04-06T11:59:51Z`)
- **Official container image tag:** `ghcr.io/imputnet/cobalt:11`
- **Pinned immutable digest:** `ghcr.io/imputnet/cobalt@sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`
- **Image metadata:** Created `2026-10-24T17:59:07.022045109Z`, Architecture `amd64`, OS `linux`, Compressed/Layer Size `456,652,743` bytes (~435.5 MB).
- **No `:latest` tag** and **no third-party public Cobalt API servers** are used.

## 2. Official documentation reviewed

- API specification: `https://github.com/imputnet/cobalt/blob/main/docs/api.md`
- Instance setup: `https://github.com/imputnet/cobalt/blob/main/docs/run-an-instance.md`
- Environment variables: `https://github.com/imputnet/cobalt/blob/main/docs/api-env-variables.md`
- Instance protection / API keys: `https://github.com/imputnet/cobalt/blob/main/docs/protect-an-instance.md`
- License: `https://github.com/imputnet/cobalt/blob/main/LICENSE` (GNU AGPL-3.0)

## 3. Upstream service modules inspected (`api/src/processing/services`)

21 service modules exist in upstream `main`:
`bilibili`, `bluesky`, `dailymotion`, `facebook`, `instagram`, `loom`, `newgrounds`, `ok`, `pinterest`, `reddit`, `rutube`, `snapchat`, `soundcloud`, `streamable`, `tiktok`, `tumblr`, `twitch`, `twitter`, `vimeo`, `vk`, `youtube`.

**Important:** Upstream presence does **not** mean live verified working for VIDLOAD. Each platform/feature requires real authorized testing against the running instance.

## 4. API contract summary (v11)

- `GET /`: instance metadata (`cobalt.version`, `cobalt.url`, `cobalt.startTime`, `cobalt.services[]`, `git.commit`, `git.branch`).
- `POST /`: main resolver endpoint requiring `Accept: application/json` and `Content-Type: application/json`, plus `Authorization: Api-Key <uuid>` when `API_AUTH_REQUIRED=1`.
- Response `status` values:
  - `tunnel`: proxied/remuxed file served via `GET /tunnel`
  - `redirect`: direct upstream media URL
  - `picker`: multi-item array (`photo`, `video`, `gif`, optional `thumb`) plus optional `audio` / `audioFilename`
  - `local-processing`: requires client-side FFmpeg remux (`merge`, `mute`, `audio`, `gif`, `remux`) — intentionally **disabled** in VIDLOAD local MVP until maintained binaries are provisioned
  - `error`: `{ error: { code, context? } }`
- `GET /tunnel`: streaming response returning `Content-Length` or `Estimated-Content-Length`.

## 5. Runtime dependencies & limitations

- Container ships its own Node runtime and `ffmpeg-static` (`^5.3.0`) inside an isolated Linux container (`read_only: true`, `cap_drop: ALL`, `no-new-privileges:true`, loopback-only `127.0.0.1:9000`).
- Upstream `youtube` often relies on optional `yt-session-generator` (`poToken` / `visitor_data`) and cookie auth; VIDLOAD keeps `youtube` disabled in `COBALT_ALLOWED_PLATFORMS` by default and directs creators to YouTube Studio / Google Takeout.
- Public hosted instances (`api.cobalt.tools`) use bot protection and prohibit unauthorized third-party app usage — VIDLOAD runs only its own self-hosted local container.
- Platform anti-bot rules, private accounts, disabled downloads, copyrighted audio, or expired links can legitimately cause upstream failures. VIDLOAD never bypasses those controls.
