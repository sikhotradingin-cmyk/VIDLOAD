import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { startFixtureSource } from '@vidload/providers/fixture-source';
import { createResolver } from '@vidload/providers';
import { safeRead } from '@vidload/media-core';
import { createApp } from '../apps/api/src/app.js';
let fixture: Awaited<ReturnType<typeof startFixtureSource>>;
let resolver: ReturnType<typeof createResolver>;
beforeAll(async () => { fixture = await startFixtureSource(); resolver = createResolver(fixture); });
afterAll(async () => { await fixture.close(); });
const url = (name: string) => `https://media.vidload.test/media/${name}`;
describe('actual HTTP original-media workflow (no live social integration)', () => {
  it.each([['original.mp4', 'video/mp4'], ['original.wav', 'audio/wav'], ['original.png', 'image/png']])('resolves and downloads actual %s', async (filename, mime) => {
    const result = await resolver(url(filename), true);
    expect(result.formats[0].mime).toBe(mime); expect(result.fixture).toBe(true);
    const response = await fetch(result.formats[0].downloadUrl);
    expect(response.status).toBe(200);
    const bytes = Buffer.from(await response.arrayBuffer());
    const original = await readFile(`tests/fixtures/media/${filename}`);
    expect(bytes.equals(original)).toBe(true);
    expect(result.formats[0].bytes).toBe(bytes.length);
    expect(createHash('sha256').update(bytes).digest('hex')).toHaveLength(64);
    expect((await fetch(result.previewUrl)).headers.get('content-type')).toBe('image/png');
  });
  it('normalizes tracking and coalesces simultaneous duplicate requests', async () => {
    const isolated = createResolver(fixture); const reads = fixture.stats.reads;
    const results = await Promise.all(Array.from({ length: 10 }, (_, i) => isolated(url('original.mp4') + `?utm_source=${i}`, true)));
    expect(fixture.stats.reads - reads).toBe(1); expect(results.filter(x => x.cacheHit)).toHaveLength(9);
    expect(results[0].formats[0].method).toBe('direct-signed');
  });
  it('rechecks permission even for cached metadata', async () => {
    await resolver(url('original.mp4'), true);
    await expect(resolver(url('original.mp4'), false)).rejects.toMatchObject({ code: 'PERMISSION_REQUIRED' });
  });
  it('rejects unregistered media without contacting the source', async () => {
    const before = fixture.stats.reads;
    await expect(resolver(url('not-owned.mp4'), true)).rejects.toMatchObject({ code: 'PERMISSION_REQUIRED' });
    expect(fixture.stats.reads).toBe(before);
  });
  it('follows a permitted redirect', async () => expect((await resolver(url('redirect.mp4'), true)).formats[0].mime).toBe('video/mp4'));
  it.each([
    ['expired.mp4', 'EXPIRED_MEDIA'], ['restricted.mp4', 'RESTRICTED_MEDIA'], ['unavailable.mp4', 'UNAVAILABLE_MEDIA'],
    ['oversized.mp4', 'RESOURCE_TOO_LARGE'], ['chunked-oversized.mp4', 'RESOURCE_TOO_LARGE'],
    ['malicious-redirect.mp4', 'UNSAFE_DESTINATION'], ['redirect-loop.mp4', 'UNSAFE_DESTINATION'], ['timeout.mp4', 'PROVIDER_TIMEOUT'], ['bad-mime.mp4', 'INVALID_MEDIA']
  ])('reports simulated source state %s', async (filename, code) => { await expect(resolver(url(filename), true)).rejects.toMatchObject({ code }); });
  it('does not cache failures', async () => {
    const reads = fixture.stats.reads;
    for (let i = 0; i < 2; i++) await expect(resolver(url('unavailable.mp4'), true)).rejects.toThrow();
    expect(fixture.stats.reads - reads).toBe(2);
  });
  it('rejects expired and tampered direct delivery grants', async () => {
    expect((await fetch(fixture.signedUrl('original.mp4', Date.now() - 1).url)).status).toBe(403);
    const signed = fixture.signedUrl('original.mp4').url;
    expect((await fetch(signed.replace(/sig=[a-f0-9]+/, 'sig=deadbeef'))).status).toBe(403);
  });
  it.each(['https://instagram.com/reel/test/', 'https://facebook.com/reel/123/', 'https://www.snapchat.com/spotlight/test_spotlight_1', 'https://youtu.be/abcdefghijk'])('fails closed for unconfigured social integration %s', async social => {
    const reads = fixture.stats.reads;
    await expect(resolver(social, true)).rejects.toMatchObject({ code: 'INTEGRATION_BLOCKED' });
    expect(fixture.stats.reads).toBe(reads);
  });
  it('blocks private DNS before a connection is attempted', async () => {
    await expect(safeRead('https://localhost/a', { allowedHosts: ['localhost'], maxBytes: 10, timeoutMs: 2000 })).rejects.toMatchObject({ code: 'UNSAFE_DESTINATION' });
  });
});
describe('internal API', () => {
  it('returns a structured result and noindex headers', async () => {
    const app = createApp(resolver);
    const response = await app.inject({ method: 'POST', url: '/v1/resolve/', payload: { url: url('original.mp4'), permissionConfirmed: true } });
    expect(response.statusCode).toBe(200); expect(response.json().fixture).toBe(true); expect(response.headers['x-robots-tag']).toContain('noindex');
    await app.close();
  });
  it('rejects invalid schema, extra fields, string consent, and oversized bodies', async () => {
    const app = createApp(resolver);
    for (const payload of [{}, { url: url('original.mp4'), permissionConfirmed: 'true' }, { url: url('original.mp4'), permissionConfirmed: true, secret: 'no' }]) {
      const r = await app.inject({ method: 'POST', url: '/v1/resolve', payload });
      expect(r.statusCode).toBe(400); expect(r.body).not.toContain('stack');
    }
    expect((await app.inject({ method: 'POST', url: '/v1/resolve', payload: { url: 'x'.repeat(5000), permissionConfirmed: true } })).statusCode).toBe(413);
    await app.close();
  });
  it('rate limits without trusting spoofed forwarding headers', async () => {
    const app = createApp(resolver, 1); const req = { method: 'POST' as const, url: '/v1/resolve', payload: { url: url('original.mp4'), permissionConfirmed: true } };
    expect((await app.inject(req)).statusCode).toBe(200);
    const response = await app.inject({ ...req, headers: { 'x-forwarded-for': '8.8.8.8' } });
    expect(response.statusCode).toBe(429); expect(response.headers['retry-after']).toBeDefined(); await app.close();
  });
});
