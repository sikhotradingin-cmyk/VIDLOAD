# Local startup guide — VIDLOAD.IN V3.0 Local MVP

> **Windows PowerShell note:** This machine's PowerShell execution policy blocks `npm.ps1`. Always run **`npm.cmd`** instead of `npm` in PowerShell.

## 1. One-command startup (full stack + Cobalt)

```powershell
npm.cmd run dev:full
```

What `dev:full` does automatically:
1. Checks ports `3000`, `4000`, and `4001` are free (and `9000` is free or already running healthy Cobalt).
2. Generates a private loopback Cobalt API key into gitignored `cobalt/keys.json` and matching `COBALT_*` variables into gitignored `.env.local` (never printed to stdout).
3. Starts Docker Desktop if not already running and waits for the Docker daemon.
4. Starts the pinned Cobalt container (`docker-compose.cobalt.yml`, `127.0.0.1:9000`, `Api-Key` required) and waits for `GET http://127.0.0.1:9000/` readiness.
5. Starts Fastify API (`127.0.0.1:4000`), original fixture source (`127.0.0.1:4001`), and Next.js Web (`127.0.0.1:3000`).
6. Writes local PIDs to `tmp/dev-full.pids.json`.

## 2. Local URLs

- **Web UI:** `http://localhost:3000` (or `http://127.0.0.1:3000`)
- **API Health:** `http://127.0.0.1:4000/health`
- **Loopback Diagnostics:** `http://127.0.0.1:4000/health/diagnostics`
- **Original Media Fixture:** `http://127.0.0.1:4001` (synthetic local sample only)
- **Cobalt Engine:** `http://127.0.0.1:9000/` (loopback-only; `POST /` requires `Api-Key`)

## 3. Health check

```powershell
npm.cmd run health
```

Checks HTTP status, latency, Cobalt version/services, API mode, cache hits, and aggregate streamed bytes.

## 4. Graceful shutdown

```powershell
npm.cmd run stop:full
```

Stops only the API and Web PIDs recorded in `tmp/dev-full.pids.json` and runs `docker compose -f docker-compose.cobalt.yml down`. Never terminates unrelated Windows processes.

## 5. Restart procedure

```powershell
npm.cmd run stop:full; npm.cmd run dev:full
```

## 6. Fail-closed mode (without Cobalt, used by Playwright regression tests)

```powershell
npm.cmd run dev
```

Starts only Web (`:3000`), Fastify (`:4000`), and Fixture (`:4001`) with `COBALT_ENABLED` unset — social platforms remain strictly fail-closed (`INTEGRATION_BLOCKED`).
