# VIDLOAD.IN All-in-One Deployment Stack (Single VPS)

> **Status:** Prepared for owner-approved deployment only. No server has been purchased, no DNS has been changed, and no live credentials are committed.

This stack runs the complete VIDLOAD.IN platform on a single Ubuntu 24.04 LTS VPS (recommended: Hetzner `CAX11`, €6.49/mo, 2 vCPU ARM64, 4 GB RAM, 40 GB NVMe, 20 TB EU traffic):

| Service | Image | Internal Port | Host Ports | Memory Limit |
| :--- | :--- | :---: | :---: | :---: |
| `caddy` | `caddy:2-alpine` | `80`, `443`, `2019` | **`80`, `443` only** | `256 MB` |
| `web` | `node:24-slim` (or `WEB_IMAGE`) | `3000` | none | `768 MB` |
| `api` | `node:24-slim` (or `API_IMAGE`) | `4000` | none | `512 MB` |
| `cobalt` | `ghcr.io/imputnet/cobalt@sha256:28540f81...` (`11.7.1`) | `9000` | **none (private)** | `1 GB` |

Total memory ceiling: **~2.5 GB** (leaving ~1.5 GB headroom on a 4 GB VPS for OS page cache, Docker overhead, and traffic spikes).

> **Note on `api` networking & SSRF:** Because Cobalt runs on the private `vidload_internal` Docker network (`http://cobalt:9000`), verify that `apps/api` allows the Docker internal hostname or configure `COBALT_URL` according to your chosen API entrypoint mode (see `docs/production/v10/SERVER-SETUP.md`). Keep `COBALT_ENABLED=false` until authorized live verification passes.

## 1. Prerequisites
1. Provisioned Ubuntu 24.04 LTS VPS with Docker Engine + Docker Compose v2 plugin and Node 24 LTS (to build `apps/web` once on the host if not using pre-built registry images).
2. DNS `A`/`AAAA` records pointing `vidload.in` and `www.vidload.in` to the VPS public IP.
3. UFW enabled allowing only ports `22`, `80`, and `443`. See [SERVER-SETUP.md](../../docs/production/v10/SERVER-SETUP.md).

## 2. First-Time Install
```bash
cd /opt/vidload
npm ci
npm run build --workspace @vidload/web

cd /opt/vidload/deploy/all-in-one
cp .env.all-in-one.example .env.all-in-one
chmod 600 .env.all-in-one
cp Caddyfile.example Caddyfile

# Generate a Cobalt API key matching COBALT_API_KEY in .env.all-in-one
API_KEY="$(python3 -c 'import uuid; print(uuid.uuid4())')"
printf '{\n  "keys": ["%s"]\n}\n' "$API_KEY" > keys.json
chmod 600 keys.json
sed -i "s/REPLACE_WITH_RANDOM_UUID_MATCHING_KEYS_JSON/$API_KEY/" .env.all-in-one

# Generate VIDLOAD_DELIVERY_SECRET
SECRET="$(openssl rand -base64 48 | tr -d '\n')"
sed -i "s|REPLACE_WITH_64_CHAR_RANDOM_SECRET|$SECRET|" .env.all-in-one

docker compose config --quiet
docker compose up -d
```

## 3. Hardening Checks
- Verify Cobalt is **not** reachable publicly: `ss -tulpn` must show only `22`, `80`, `443` on public interfaces (never `9000`, `4000`, or `3000`).
- Verify `curl -sI https://www.vidload.in/` returns `HTTP/2 308` with `location: https://vidload.in/`.
- Verify `curl -sf https://vidload.in/api/health/` returns JSON with `"liveness":{"ok":true,...}`, `"readiness":{...}`, and `"verifiedMedia":false`.
- Verify `curl -s -o /dev/null -w '%{http_code}\n' https://vidload.in/cobalt/` returns `403`.
- Review `docs/master-mission/COBALT-LICENSE-REVIEW.md` (GNU AGPL-3.0 Section 13) before public launch.

## 4. Update Procedure
```bash
cd /opt/vidload
git fetch --tags
git checkout <verified-tag-or-commit>
npm ci
npm run build --workspace @vidload/web
cd deploy/all-in-one
docker compose up -d --force-recreate web api
```
To upgrade Cobalt, replace only the immutable `@sha256:...` digest in `docker-compose.yml` after staging tests, then run `docker compose up -d cobalt`.

## 5. Rollback Procedure
```bash
cd /opt/vidload
git checkout <previous-known-good-tag>   # e.g. checkpoint-v10-start
npm ci
npm run build --workspace @vidload/web
cd deploy/all-in-one
docker compose up -d --force-recreate web api
```
See [RECOVERY-PROCEDURE.md](../../docs/production/v10/RECOVERY-PROCEDURE.md) for incident-specific playbooks.
