# VIDLOAD.IN Incident & Recovery Procedures

All commands assume working directory `/opt/vidload/deploy/all-in-one` as the `deploy` user unless noted. Always confirm the exact cause before mutating state, and never paste real tokens or user media URLs into incident notes.

## 1. Server Reboot Recovery
1. Wait 60–90 seconds after reboot and SSH in: `ssh deploy@<server-ip>`.
2. Confirm Docker & all 4 containers auto-started (`restart: unless-stopped`):
   ```bash
   docker ps --format "table {{.Names}}\t{{.Status}}"
   ```
3. Verify health & firewall:
   ```bash
   curl -sf https://vidload.in/api/health/ | jq '{status,liveness,readiness,cobalt}'
   sudo ufw status
   ```
4. If containers did not start, run `docker compose up -d` and inspect `docker compose logs --tail=50`.

## 2. Cobalt Container Crash / Unhealthy
1. Check status, exit code, and recent logs:
   ```bash
   docker inspect vidload-cobalt --format 'status={{.State.Status}} health={{.State.Health.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}'
   docker compose logs --tail=80 cobalt
   ```
2. Common causes:
   - **`oom=true`:** Reduce concurrent downloads or raise `mem_limit` carefully (keep ≥ 1 GB free for OS + API + Web).
   - **Missing/corrupt `keys.json`:** Confirm file exists, valid JSON `{"keys":["<uuid>"]}`, `chmod 600`.
   - **Read-only filesystem / tmpfs full:** Recreate container (`docker compose up -d --force-recreate cobalt`) to clear `/tmp`.
3. Verify internal reachability:
   ```bash
   docker compose exec api node -e "fetch('http://cobalt:9000/').then(r=>console.log(r.status)).catch(console.error)"
   ```
4. Confirm API stays safely fail-closed (`readiness.ok: false`, HTTP `422` on resolve) while Cobalt is down—do **not** bypass auth.

## 3. Fastify API Crash / Restart Loop
1. Inspect logs & OOM flag:
   ```bash
   docker inspect vidload-api --format 'status={{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}'
   docker compose logs --tail=100 api
   ```
2. Validate config without leaking values:
   ```bash
   docker compose config --quiet
   ```
3. Recreate API container:
   ```bash
   docker compose up -d --force-recreate api
   curl -sf https://vidload.in/api/health/ | jq '.liveness,.readiness'
   ```

## 4. Expired or Failing TLS Certificates (Caddy)
1. Check current cert expiry:
   ```bash
   echo | openssl s_client -servername vidload.in -connect vidload.in:443 2>/dev/null | openssl x509 -noout -dates
   ```
2. Inspect Caddy ACME logs:
   ```bash
   docker compose logs --tail=120 caddy | grep -iE 'tls|acme|certificate|error'
   ```
3. Common fixes:
   - Confirm DNS `A`/`AAAA` for `vidload.in` and `www.vidload.in` still point to this VPS IP.
   - Confirm ports `80/tcp` and `443/tcp` are open in both `ufw` and Hetzner Cloud Firewall.
   - Reload Caddy cleanly: `docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile`.
   - If rate-limited by Let's Encrypt, do **not** repeatedly wipe `caddy_data`; fix DNS/firewall first, then restart once.

## 5. Disk Exhaustion (> 85% Used)
1. Identify largest directories immediately:
   ```bash
   df -h /
   du -sh /var/lib/docker/* /var/log/* /opt/vidload/* 2>/dev/null | sort -h
   ```
2. Safe cleanup order:
   ```bash
   docker image prune -af --filter "until=48h"
   docker builder prune -af
   sudo journalctl --vacuum-size=100M
   ```
3. Check for oversized container logs (should never happen with `max-size: 10m`): `sudo ls -lh /var/lib/docker/containers/*/*-json.log`.
4. Confirm disk drops below 70% before re-enabling traffic.

## 6. Upstream Platform / Provider Outage
Symptoms: `/api/health/` shows `liveness.ok: true` and `readiness.ok: true`, but Instagram/Facebook/Snapchat resolves return HTTP `422`/`502`/`504`.
1. Do **not** disable rate limits, auth, or SSRF checks.
2. Confirm whether the outage is upstream (platform layout change, IP rate-limiting, temporary upstream HTTP 5xx).
3. If needed to protect user experience during a prolonged outage, temporarily set `COBALT_ENABLED=false` (or remove only the affected platform from `COBALT_ALLOWED_PLATFORMS`) in `.env.all-in-one` and recreate `api`:
   ```bash
   docker compose up -d --force-recreate api
   ```
   The site cleanly falls back to truthful `422 INTEGRATION_BLOCKED` messaging and marks the provider `blocked` in `/api/health/`.
4. Re-enable only after authorized test-media verification passes again.

## 7. Bad Environment Variable / Misconfiguration
1. If containers fail to boot or behave incorrectly after an `.env.all-in-one` edit:
   - Restore the last known-good encrypted backup (see `SERVER-SETUP.md` §8) or fix the offending key.
   - Verify syntax: `docker compose config --quiet`.
   - Recreate only affected services: `docker compose up -d --force-recreate web api cobalt`.
2. Double-check `COBALT_API_KEY` matches `keys.json` verbatim, `VIDLOAD_DELIVERY_SECRET` is unchanged (changing it immediately invalidates active 90s signed download links), and `NEXT_PUBLIC_ALLOW_INDEXING` is still set intentionally.

## 8. Failed Release Rollback (Reference: `checkpoint-v10-start`)
If a new release introduces regressions, broken builds, or failed health checks:
```bash
cd /opt/vidload
git status
# Roll back to the previous verified tag/commit (example: baseline checkpoint)
git checkout checkpoint-v10-start
npm ci
npm run build --workspace @vidload/web

cd /opt/vidload/deploy/all-in-one
docker compose up -d --force-recreate web api
```
If a Cobalt digest upgrade caused the failure, revert the `image: ghcr.io/imputnet/cobalt@sha256:...` line to the known-good `11.7.1` digest:
`ghcr.io/imputnet/cobalt@sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`
and run:
```bash
docker compose up -d cobalt
```
Verify recovery:
```bash
curl -sf https://vidload.in/api/health/ | jq '{status,liveness,readiness,verifiedMedia,cobalt}'
curl -sI https://vidload.in/ | head -n 5
```
Document root cause, timeline, and follow-up test required before re-attempting the release.
