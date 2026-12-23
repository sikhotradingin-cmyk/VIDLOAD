# Cobalt local setup — VIDLOAD.IN V3.0

## 1. Installation method

Official unmodified Docker image pinned by immutable SHA-256 digest via `docker-compose.cobalt.yml`:

- **Image:** `ghcr.io/imputnet/cobalt@sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`
- **Source tag:** `ghcr.io/imputnet/cobalt:11` (API `11.7.1`, created `2026-10-24T17:59:07Z`, `linux/amd64`, `456,652,743` bytes)
- **Container name:** `vidload-cobalt`
- **Host environment:** Windows 10 Home 64-bit (`10.0.19045`), Docker Desktop `29.10.1`, Docker Compose `v5.8.1`, WSL 2

## 2. Hardening settings applied

- **Loopback-only port binding:** `127.0.0.1:9000:9000` (never exposed to LAN or public internet).
- **Read-only root filesystem:** `read_only: true` with `/tmp:rw,noexec,nosuid,size=256m` tmpfs.
- **Privilege drop:** `init: true`, `security_opt: ["no-new-privileges:true"]`, `cap_drop: ["ALL"]`.
- **Resource limits:** `mem_limit: 1g`, `cpus: "1.5"`.
- **Authentication enforced:** `API_AUTH_REQUIRED=1`, `API_KEY_URL=file:///keys.json` mounted read-only (`./cobalt/keys.json:/keys.json:ro`).
- **CORS restricted:** `CORS_WILDCARD=0`, `CORS_URL=http://127.0.0.1:3000`.
- **Rate limits & bounds:** `RATELIMIT_WINDOW=60`, `RATELIMIT_MAX=30`, `TUNNEL_LIFESPAN=90`, `DURATION_LIMIT=1800`.
- **Healthcheck:** `node -e "fetch('http://127.0.0.1:9000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"` every 15s.

## 3. Secrets & configuration files

- Tracked templates: `cobalt/keys.example.json`, `.env.cobalt.example`.
- Gitignored runtime files (never committed or printed): `cobalt/keys.json`, `.env.local`.
- Generated automatically by `node scripts/ensure-cobalt-key.mjs` (invoked by `npm.cmd run dev:full` and `npm.cmd run cobalt:up`).

## 4. Windows Docker note

When started from a non-daemon PowerShell command runner, Windows closes child Job Objects when the command finishes. `scripts/dev-full.mjs` detects whether Docker Desktop is running and keeps the process alive cleanly when launched as a persistent daemon (or run manually in your own terminal with `npm.cmd run dev:full`).
