import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';

const pidFile = resolve('tmp/dev-full.pids.json');
if (existsSync(pidFile)) {
  try {
    const data = JSON.parse(await readFile(pidFile, 'utf8'));
    for (const [label, pid] of [
      ['API', data.apiPid],
      ['Web', data.webPid],
    ]) {
      if (typeof pid === 'number' && pid > 0) {
        try {
          process.kill(pid, 'SIGTERM');
          console.log(`Stopped ${label} process (PID ${pid}).`);
        } catch {
          console.log(`${label} process (PID ${pid}) was not running.`);
        }
      }
    }
  } catch {
    console.log('Could not parse tmp/dev-full.pids.json.');
  }
  await unlink(pidFile).catch(() => {});
} else {
  console.log('No tmp/dev-full.pids.json found.');
}

const down = spawnSync('docker', ['compose', '-f', 'docker-compose.cobalt.yml', 'down'], { stdio: 'inherit' });
if (down.status === 0) {
  console.log('Stopped Cobalt container.');
} else {
  console.log('Cobalt container stop skipped (Docker may not be running).');
}
