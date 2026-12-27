# VIDLOAD.IN Production Monitoring Guide

> **Privacy invariant:** Never send raw submitted social URLs, download tokens, signatures, IPs, or private media content to uptime monitors, logs, or analytics.

## 1. Recommended Free / Self-Hosted Stack
Pick **one** lightweight option (all `$0/mo` outside the VPS):
1. **External free uptime monitor (recommended for alerting when the whole VPS dies):** UptimeRobot Free (5-min checks, up to 50 monitors) or Better Stack Free (3-min checks, email/Slack).
2. **Self-hosted companion (optional):** [Uptime Kuma](https://github.com/louislam/uptime-kuma) on a separate `$0` Oracle Always Free Micro instance (never run your only outage alert on the same VPS it monitors).
3. **Host-level threshold alerts:** Lightweight cron script on the VPS posting to a private `ntfy.sh` topic or owner email webhook when RAM/disk/bandwidth thresholds trip.

## 2. Endpoints & Assertions to Monitor

| Check | URL / Target | Interval | Expected Result | Alert Condition |
| :--- | :--- | :---: | :--- | :--- |
| **Frontend home** | `https://vidload.in/` | 1–5 min | HTTP `200`, contains `VIDLOAD` | 2 consecutive failures or latency > 3 s |
| **Canonical redirect** | `https://www.vidload.in/` | 15 min | HTTP `308` → `https://vidload.in/` | Wrong status or redirect loop |
| **API liveness & readiness** | `https://vidload.in/api/health/` | 1–5 min | HTTP `200`, JSON contains `"liveness":{"ok":true` | HTTP != `200`, or `liveness.ok !== true` |
| **Cobalt readiness** | `https://vidload.in/api/health/` | 5 min | `"readiness":{"ok":true` *(once enabled)* | `readiness.ok === false` for > 5 min |
| **Truthful verification flag** | `https://vidload.in/api/health/` | Daily | `"verifiedMedia":false` *(until live gate passed)* | Unexpected drift |
| **Private route isolation** | `https://vidload.in/cobalt/` | Daily | HTTP `403` | Anything other than `403`/`404` (**P0 security alert**) |
| **TLS certificate expiry** | `vidload.in` port `443` | Daily | Valid cert > 21 days remaining | < 14 days remaining (Caddy renewal issue) |
| **SEO files** | `/robots.txt`, `/sitemap.xml` | Daily | HTTP `200` | HTTP `4xx`/`5xx` |

## 3. Example `/api/health/` Response Shape
```json
{
  "status": "ok",
  "mode": "vercel-nextjs-fail-closed",
  "productionReady": false,
  "verifiedMedia": false,
  "requestId": "a1b2c3d4e5f6",
  "liveness": { "ok": true, "checkedAt": "2026-12-27T00:00:00.000Z" },
  "readiness": { "ok": false, "mode": "vercel-nextjs-fail-closed" },
  "providers": [
    {
      "platform": "instagram",
      "status": "blocked",
      "verified": false,
      "reason": "Media download engine is not active in this deployment yet.",
      "checkedAt": "2026-12-27T00:00:00.000Z"
    }
  ],
  "cobalt": { "configured": false, "reachable": false }
}
```
Notice how `liveness.ok` distinguishes *API process alive* from `readiness.ok` (*Cobalt reachable & ready*), and `verifiedMedia: false` keeps capability claims truthful.

## 4. Container & Host Thresholds

| Metric | Command / Source | Warning | Critical | Action |
| :--- | :--- | :---: | :---: | :--- |
| **Cobalt health/restarts** | `docker ps` + `docker inspect vidload-cobalt --format '{{.RestartCount}}'` | > 1 restart/hr | `unhealthy` or > 5 restarts/hr | Follow [RECOVERY-PROCEDURE.md](./RECOVERY-PROCEDURE.md) §2 |
| **CPU usage (sustained 10m)** | `uptime` / `docker stats --no-stream` | > 75% | > 90% | Check abnormal traffic / rate limits |
| **RAM usage** | `free -m` | > 80% (3.2 GB) | > 90% (3.6 GB) | Inspect container `docker stats`; restart leaky process |
| **Root disk usage** | `df -h /` | > 75% (30 GB) | > 85% (34 GB) | Follow [RECOVERY-PROCEDURE.md](./RECOVERY-PROCEDURE.md) §5 |
| **Monthly outbound bandwidth** | Hetzner Cloud Console / `vnstat -m` | > 14 TB (70%) | > 18 TB (90%) | Enable direct redirect where allowed; plan overage budget (€1/TB) |

## 5. Lightweight Host Check Script (Optional Cron)
Install `vnstat` (`apt install -y vnstat && systemctl enable --now vnstat`) for per-month bandwidth tracking, and run a read-only check every 10 minutes:
```bash
#!/usr/bin/env bash
set -euo pipefail
DISK_PCT="$(df / --output=pcent | tail -1 | tr -dc '0-9')"
MEM_PCT="$(free | awk '/Mem:/ {printf "%.0f", $3/$2*100}')"
UNHEALTHY="$(docker ps --filter health=unhealthy --format '{{.Names}}' | tr '\n' ',')"
if [ "$DISK_PCT" -ge 80 ] || [ "$MEM_PCT" -ge 85 ] || [ -n "$UNHEALTHY" ]; then
  echo "ALERT disk=${DISK_PCT}% mem=${MEM_PCT}% unhealthy=${UNHEALTHY:-none}"
  # Send alert to owner webhook / ntfy topic without secrets or URLs.
fi
```
