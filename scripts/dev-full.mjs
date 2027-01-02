import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import net from 'node:net';
import { join, resolve } from 'node:path';

const WEB_PORT = Number(process.env.WEB_PORT ?? 3000);
const API_PORT = Number(process.env.API_PORT ?? 4000);
const FIXTURE_PORT = 4001;
const COBALT_PORT = 9000;
const COBALT_URL = `http://127.0.0.1:${COBALT_PORT}`;
const pidFile = resolve('tmp/dev-full.pids.json');

function isPortOpen(port) {
  return new Promise(done => {
    const socket = net.connect({ host: '127.0.0.1', port });
    socket.setTimeout(600);
    socket.once('connect', () => { socket.destroy(); done(true); });
    socket.once('error', () => done(false));
    socket.once('timeout', () => { socket.destroy(); done(false); });
  });
}

async function isCobaltHealthy() {
  try {
    const res = await fetch(`${COBALT_URL}/`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

function isDockerReady() {
  const res = spawnSync('docker', ['info', '--format', '{{.ServerVersion}}'], { encoding: 'utf8' });
  return res.status === 0 && !!res.stdout.trim();
}

function parseEnvFile(text) {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq > 0) out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
  return out;
}

const wait = ms => new Promise(r => setTimeout(r, ms));

for (const port of [WEB_PORT, API_PORT, FIXTURE_PORT]) {
  if (await isPortOpen(port)) {
    console.error(`Port ${port} is already in use on 127.0.0.1. Stop the existing process (or run npm run stop:full) first.`);
    process.exit(1);
  }
}

console.log('Ensuring private local Cobalt key and .env.local...');
execFileSync(process.execPath, [resolve('scripts/ensure-cobalt-key.mjs')], { stdio: 'inherit' });

let dockerProc;
if (!(await isCobaltHealthy())) {
  if (await isPortOpen(COBALT_PORT)) {
    console.error(`Port ${COBALT_PORT} is occupied by a non-Cobalt service. Free port ${COBALT_PORT} first.`);
    process.exit(1);
  }
  if (!isDockerReady()) {
    const dockerExe = join(process.env.LOCALAPPDATA ?? '', 'Programs', 'DockerDesktop', 'Docker Desktop.exe');
    if (!existsSync(dockerExe)) {
      console.error('Docker daemon is not running and Docker Desktop was not found. Start Docker Desktop manually and retry.');
      process.exit(1);
    }
    console.log('Starting Docker Desktop...');
    dockerProc = spawn(dockerExe, [], { stdio: 'ignore', windowsHide: true });
    let ready = false;
    for (let i = 0; i < 24; i++) {
      await wait(3000);
      if (isDockerReady()) {
        ready = true;
        break;
      }
      if ((i + 1) % 3 === 0) console.log(`Waiting for Docker daemon... (${(i + 1) * 3}s)`);
    }
    if (!ready) {
      console.error('Timed out waiting for Docker Desktop daemon.');
      process.exit(1);
    }
  }
  console.log('Starting pinned Cobalt container (127.0.0.1:9000)...');
  const up = spawnSync('docker', ['compose', '-f', 'docker-compose.cobalt.yml', 'up', '-d'], { stdio: 'inherit' });
  if (up.status !== 0) {
    console.error('Failed to start Cobalt container.');
    process.exit(up.status ?? 1);
  }
  let healthy = false;
  for (let i = 0; i < 20; i++) {
    await wait(1500);
    if (await isCobaltHealthy()) {
      healthy = true;
      break;
    }
  }
  if (!healthy) {
    console.error('Cobalt container did not become healthy at http://127.0.0.1:9000/.');
    spawnSync('docker', ['logs', '--tail', '30', 'vidload-cobalt'], { stdio: 'inherit' });
    process.exit(1);
  }
}

const envLocal = existsSync('.env.local') ? parseEnvFile(await readFile('.env.local', 'utf8')) : {};
const apiEnv = {
  ...process.env,
  ...envLocal,
  API_PORT: String(API_PORT),
  VIDLOAD_API_PUBLIC_BASE: envLocal.VIDLOAD_API_PUBLIC_BASE ?? '/api',
  COBALT_DIRECT_REDIRECT: envLocal.COBALT_DIRECT_REDIRECT ?? 'true',
  COBALT_ENABLED: envLocal.COBALT_ENABLED ?? 'true',
  COBALT_URL: envLocal.COBALT_URL ?? COBALT_URL,
};

const apiProc = spawn(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'apps/api/src/server.ts'], {
  stdio: 'inherit',
  env: apiEnv,
});

const webProc = spawn(
  process.execPath,
  [resolve('node_modules/next/dist/bin/next'), 'dev', '--hostname', '127.0.0.1', '--port', String(WEB_PORT)],
  {
    cwd: 'apps/web',
    stdio: 'inherit',
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  },
);

await mkdir(resolve('tmp'), { recursive: true });
await writeFile(
  pidFile,
  `${JSON.stringify({ startedAt: new Date().toISOString(), apiPid: apiProc.pid, webPid: webProc.pid, dockerLauncherPid: dockerProc?.pid ?? null }, null, 2)}\n`,
);

console.log('\n=== VIDLOAD LOCAL MVP SERVICES ===');
console.log(`Web UI:   http://127.0.0.1:${WEB_PORT} (also http://localhost:${WEB_PORT})`);
console.log(`API:      http://127.0.0.1:${API_PORT}/health`);
console.log(`Diag:     http://127.0.0.1:${API_PORT}/health/diagnostics`);
console.log(`Fixture:  http://127.0.0.1:${FIXTURE_PORT}`);
console.log(`Cobalt:   ${COBALT_URL} (loopback, Api-Key auth required)`);
console.log('Press Ctrl+C to stop web/API (run npm run stop:full to also stop Cobalt container).\n');

let stopping = false;
const stop = () => {
  if (stopping) return;
  stopping = true;
  apiProc.kill('SIGTERM');
  webProc.kill('SIGTERM');
};

apiProc.on('exit', code => {
  if (!stopping) {
    process.exitCode = code ?? 1;
    stop();
  }
});
webProc.on('exit', code => {
  if (!stopping) {
    process.exitCode = code ?? 1;
    stop();
  }
});
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
