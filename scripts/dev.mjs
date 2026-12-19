import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
const tasks = [
  spawn(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'apps/api/src/server.ts'], { stdio: 'inherit' }),
  spawn(process.execPath, [resolve('node_modules/next/dist/bin/next'), 'dev', '--hostname', '127.0.0.1', '--port', process.env.WEB_PORT ?? '3000'], { cwd: 'apps/web', stdio: 'inherit', env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } })
];
// npm workspaces hoist Next to the repository root.
tasks[1].on('error', error => { console.error(error); stop(); });
let stopping = false;
function stop() { if (stopping) return; stopping = true; tasks.forEach(child => { child.kill('SIGTERM'); }); }
tasks.forEach(child => { child.on('exit', code => { if (!stopping) { process.exitCode = code ?? 1; stop(); } }); });
process.once('SIGINT', stop); process.once('SIGTERM', stop);
