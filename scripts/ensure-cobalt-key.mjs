/**
 * Ensures a private loopback Cobalt API key exists in gitignored cobalt/keys.json
 * and matching COBALT_* defaults exist in gitignored .env.local.
 * Never prints secret values to stdout or stderr.
 */
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const keysPath = resolve('cobalt/keys.json');
const envPath = resolve('.env.local');

function parseEnv(content) {
  const map = new Map();
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    map.set(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
  }
  return map;
}

let existingEnv = '';
if (existsSync(envPath)) {
  existingEnv = await readFile(envPath, 'utf8');
}
const envMap = parseEnv(existingEnv);

let key = envMap.get('COBALT_API_KEY');
if (!key || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) {
  if (existsSync(keysPath)) {
    try {
      const parsed = JSON.parse(await readFile(keysPath, 'utf8'));
      const first = Object.keys(parsed).find(k => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(k));
      if (first) key = first;
    } catch {
      // Regenerate below if unreadable.
    }
  }
}

if (!key) {
  key = randomUUID();
}

await mkdir(resolve('cobalt'), { recursive: true });
const keyFile = {
  [key]: {
    name: 'vidload-local-api',
    limit: 60,
    userAgents: ['VIDLOAD-API/*'],
  },
};
await writeFile(keysPath, `${JSON.stringify(keyFile, null, 2)}\n`, { mode: 0o600 });

const updates = [
  ['COBALT_ENABLED', envMap.get('COBALT_ENABLED') || 'true'],
  ['COBALT_URL', envMap.get('COBALT_URL') || 'http://127.0.0.1:9000'],
  ['COBALT_API_KEY', key],
  ['COBALT_ALLOWED_PLATFORMS', envMap.get('COBALT_ALLOWED_PLATFORMS') || 'instagram,facebook,snapchat'],
  ['COBALT_TIMEOUT_MS', envMap.get('COBALT_TIMEOUT_MS') || '20000'],
  ['MAX_STREAM_BYTES', envMap.get('MAX_STREAM_BYTES') || '262144000'],
];

const lines = existingEnv ? existingEnv.split(/\r?\n/) : [];
for (const [name, value] of updates) {
  const idx = lines.findIndex(line => line.trim().startsWith(`${name}=`));
  const entry = `${name}=${value}`;
  if (idx >= 0) lines[idx] = entry;
  else lines.push(entry);
}
const finalEnv = `${lines.filter((l, i, arr) => i < arr.length - 1 || l !== '').join('\n')}\n`;
await writeFile(envPath, finalEnv, { mode: 0o600 });

console.log('Cobalt local key and .env.local verified (values redacted).');
