import { startFixtureSource } from '@vidload/providers/fixture-source';
import { createResolver } from '@vidload/providers';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { MediaError } from '@vidload/shared';
const fixture = await startFixtureSource();
const resolver = createResolver(fixture);
const started = performance.now(); const cpu = process.cpuUsage(); const mem = process.memoryUsage();
const scenarios = [
  ['valid media', 'https://media.vidload.test/media/original.mp4', 'SUCCESS'],
  ['invalid URL', 'not a URL', 'INVALID_URL'], ['unsupported platform', 'https://example.com/video', 'UNSUPPORTED_PLATFORM'],
  ['expired resource (simulated)', 'https://media.vidload.test/media/expired.mp4', 'EXPIRED_MEDIA'],
  ['restricted resource (simulated)', 'https://media.vidload.test/media/restricted.mp4', 'RESTRICTED_MEDIA'],
  ['permitted redirect (simulated)', 'https://media.vidload.test/media/redirect.mp4', 'SUCCESS'],
  ['unavailable resource (simulated)', 'https://media.vidload.test/media/unavailable.mp4', 'UNAVAILABLE_MEDIA'],
  ['oversized resource (simulated)', 'https://media.vidload.test/media/oversized.mp4', 'RESOURCE_TOO_LARGE'],
  ['malicious destination', 'https://169.254.169.254/latest/meta-data/', 'UNSAFE_DESTINATION'],
  ['provider timeout (simulated)', 'https://media.vidload.test/media/timeout.mp4', 'PROVIDER_TIMEOUT'],
  ['duplicate normalized request', 'https://media.vidload.test/media/original.mp4?tracking=unused', 'SUCCESS'],
  ['missing permission', 'https://media.vidload.test/media/original.mp4', 'PERMISSION_REQUIRED'],
  ['unconfigured Instagram', 'https://instagram.com/reel/test/', 'INTEGRATION_BLOCKED'],
  ['unconfigured Facebook', 'https://facebook.com/reel/123/', 'INTEGRATION_BLOCKED'],
  ['unconfigured Snapchat', 'https://www.snapchat.com/spotlight/test_spotlight_1', 'INTEGRATION_BLOCKED'],
  ['YouTube download unavailable', 'https://youtu.be/abcdefghijk', 'INTEGRATION_BLOCKED']
];
const results: object[] = []; let failures = 0;
try {
  for (const [name, url, expected] of scenarios) {
    const begin = performance.now();
    try {
      const result = await resolver(url, name !== 'missing permission');
      const downloadStart = performance.now();
      const response = await fetch(result.formats[0].downloadUrl); const bytes = Buffer.from(await response.arrayBuffer());
      const original = await readFile('tests/fixtures/media/original.mp4');
      const passed = expected === 'SUCCESS' && response.ok && bytes.equals(original) && (name !== 'duplicate normalized request' || result.cacheHit);
      if (!passed) failures++;
      results.push({ name, expected, actual: 'SUCCESS', passed, cacheHit: result.cacheHit, format: result.formats[0].mime, method: result.formats[0].method,
        sourceBytes: result.measurements.sourceBytes, downloadedBytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), resolveMs: result.measurements.resolveMs, downloadMs: +(performance.now() - downloadStart).toFixed(2) });
    } catch (e) {
      const actual = e instanceof MediaError ? e.code : 'UNEXPECTED_ERROR'; const passed = actual === expected;
      if (!passed) failures++;
      results.push({ name, expected, actual, passed, elapsedMs: +(performance.now() - begin).toFixed(2) });
    }
  }
  const report = { timestamp: new Date().toISOString(), mode: 'LOCAL ORIGINAL MEDIA; failures simulated; no live social credentials or integration', node: process.version,
    scenarios: results, failures, resourceMeasurements: { wallMs: +(performance.now() - started).toFixed(2), cpuMicroseconds: process.cpuUsage(cpu), rssStartBytes: mem.rss, rssEndBytes: process.memoryUsage().rss, heapUsedEndBytes: process.memoryUsage().heapUsed, note: 'Single local process sample; RSS is not peak and includes the fixture server. Not a capacity benchmark.' } };
  await mkdir('docs/evidence', { recursive: true }); await writeFile('docs/evidence/poc-results.json', JSON.stringify(report, null, 2) + '\n'); console.log(JSON.stringify(report, null, 2));
} finally { await fixture.close(); }
process.exitCode = failures ? 1 : 0;
