import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { readFile } from 'node:fs/promises';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  createCobaltBackedProvider,
  createCobaltClient,
  createProviderRegistry,
} from '@vidload/providers';
import { mapCobaltErrorCode, validateCobaltResponse } from '@vidload/providers/cobalt-client';
import { startFixtureSource } from '@vidload/providers/fixture-source';
import { parseSource } from '@vidload/media-core';
import { createApp } from '../apps/api/src/app.js';
import { createDeliveryStore } from '../apps/api/src/delivery.js';

describe('Cobalt response validation and error mapping (SIMULATED)', () => {
  it('accepts valid tunnel, redirect, picker, local-processing, and error responses', () => {
    expect(validateCobaltResponse({ status: 'tunnel', url: 'http://127.0.0.1:9000/tunnel?id=1', filename: 'clip.mp4' }).status).toBe('tunnel');
    expect(validateCobaltResponse({ status: 'redirect', url: 'https://cdn.example/video.mp4', filename: 'clip.mp4' }).status).toBe('redirect');
    expect(validateCobaltResponse({ status: 'picker', picker: [{ type: 'video', url: 'https://cdn.example/1.mp4', thumb: 'https://cdn.example/t.jpg' }] }).status).toBe('picker');
    expect(validateCobaltResponse({ status: 'local-processing', type: 'merge', service: 'youtube', tunnel: ['http://127.0.0.1:9000/tunnel?id=1'], output: { type: 'video/mp4', filename: 'out.mp4' } }).status).toBe('local-processing');
    expect(validateCobaltResponse({ status: 'error', error: { code: 'error.api.rate_exceeded' } }).status).toBe('error');
  });

  it('rejects malformed or unknown response shapes', () => {
    for (const bad of [null, [], {}, { status: 'unknown' }, { status: 'tunnel', url: '' }, { status: 'picker', picker: [] }, { status: 'picker', picker: [{ type: 'audio', url: 'https://x' }] }]) {
      expect(() => validateCobaltResponse(bad)).toThrow();
    }
  });

  it('maps Cobalt error codes cleanly without exposing secrets', () => {
    expect(mapCobaltErrorCode('error.api.rate_exceeded').code).toBe('RATE_LIMITED');
    expect(mapCobaltErrorCode('error.api.content.video.private').code).toBe('RESTRICTED_MEDIA');
    expect(mapCobaltErrorCode('error.api.content.video.unavailable').code).toBe('UNAVAILABLE_MEDIA');
    expect(mapCobaltErrorCode('error.api.link.unsupported').code).toBe('UNSUPPORTED_URL');
    expect(mapCobaltErrorCode('error.api.auth.key.missing').code).toBe('PROVIDER_FAILURE');
    expect(mapCobaltErrorCode('error.api.auth.key.missing').message).not.toContain('secret');
  });

  it('enforces loopback-only baseUrl and blocks private redirect targets', () => {
    expect(() => createCobaltClient({ baseUrl: 'https://public.example' })).toThrow();
    const client = createCobaltClient({ baseUrl: 'http://127.0.0.1:9000' });
    expect(client.validateDestinationUrl('http://127.0.0.1:9000/tunnel?id=abc', true).isCobaltTunnel).toBe(true);
    expect(() => client.validateDestinationUrl('http://127.0.0.1:4001/media/original.mp4', true)).toThrow();
    expect(() => client.validateDestinationUrl('https://169.254.169.254/latest/meta-data/', false)).toThrow();
    expect(() => client.validateDestinationUrl('https://127.0.0.1/private.mp4', false)).toThrow();
    expect(() => client.validateDestinationUrl('http://cdn.example/video.mp4', false)).toThrow();
    expect(() => client.validateDestinationUrl('https://user:pass@cdn.example/video.mp4', false)).toThrow();
  });

  it('retries once on transient 503 network failure, never on 429, and opens circuit breaker', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response('bad', { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'redirect', url: 'https://cdn.example/ok.mp4', filename: 'ok.mp4' }), { status: 200 }));
    const client = createCobaltClient({ baseUrl: 'http://127.0.0.1:9000', maxRetries: 1, fetchImpl: fetchMock as unknown as typeof fetch });
    const res = await client.resolveMedia('https://www.instagram.com/reel/abc/');
    expect(res.status).toBe('redirect');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const rateMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'error', error: { code: 'error.api.rate_exceeded' } }), { status: 429 }));
    const rateClient = createCobaltClient({ baseUrl: 'http://127.0.0.1:9000', maxRetries: 1, fetchImpl: rateMock as unknown as typeof fetch });
    await expect(rateClient.resolveMedia('https://www.instagram.com/reel/abc/')).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    expect(rateMock).toHaveBeenCalledTimes(1);

    const failMock = vi.fn().mockRejectedValue(new TypeError('ECONNREFUSED'));
    const breakerClient = createCobaltClient({
      baseUrl: 'http://127.0.0.1:9000',
      maxRetries: 0,
      circuitFailureThreshold: 2,
      circuitResetMs: 60_000,
      fetchImpl: failMock as unknown as typeof fetch,
    });
    await expect(breakerClient.resolveMedia('https://www.instagram.com/reel/a/')).rejects.toThrow();
    await expect(breakerClient.resolveMedia('https://www.instagram.com/reel/b/')).rejects.toThrow();
    expect(breakerClient.diagnostics().circuitState).toBe('open');
    await expect(breakerClient.resolveMedia('https://www.instagram.com/reel/c/')).rejects.toMatchObject({ status: 503 });
    expect(failMock).toHaveBeenCalledTimes(2);
  });
});

describe('Cobalt provider, caching, and streaming delivery (SIMULATED loopback tunnel)', () => {
  let tunnelServer: ReturnType<typeof createServer>;
  let tunnelOrigin = '';
  let fixture: Awaited<ReturnType<typeof startFixtureSource>>;
  let originalBytes: Buffer;
  let lastAuthHeader = '';

  beforeAll(async () => {
    originalBytes = await readFile('tests/fixtures/media/original.mp4');
    fixture = await startFixtureSource();
    tunnelServer = createServer((req, res) => {
      lastAuthHeader = String(req.headers.authorization ?? '');
      if (req.url?.startsWith('/tunnel-html')) {
        res.writeHead(200, { 'Content-Type': 'video/mp4' }).end('<html>not video</html>');
        return;
      }
      if (req.url?.startsWith('/tunnel-big')) {
        res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': 10_000_000 }).end();
        return;
      }
      if (req.url?.startsWith('/tunnel')) {
        const range = req.headers.range;
        if (range === 'bytes=0-15') {
          res.writeHead(206, {
            'Content-Type': 'video/mp4',
            'Content-Range': `bytes 0-15/${originalBytes.length}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': 16,
          });
          res.end(originalBytes.subarray(0, 16));
          return;
        }
        res.writeHead(200, {
          'Content-Type': 'video/mp4',
          'Accept-Ranges': 'bytes',
          'Content-Length': originalBytes.length,
        });
        res.end(originalBytes);
        return;
      }
      res.writeHead(404).end();
    });
    await new Promise<void>(resolve => tunnelServer.listen(0, '127.0.0.1', resolve));
    tunnelOrigin = `http://127.0.0.1:${(tunnelServer.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => tunnelServer.close(e => (e ? reject(e) : resolve())));
    await fixture.close();
  });

  it('requires permission, coalesces concurrent requests, and streams valid MP4 with Range support', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'tunnel', url: `${tunnelOrigin}/tunnel?id=test1`, filename: 'ig-reel.mp4' }), { status: 200 }),
    );
    const client = createCobaltClient({ baseUrl: tunnelOrigin, apiKey: 'test-api-key', fetchImpl: fetchMock as unknown as typeof fetch });
    const delivery = createDeliveryStore({ publicBaseUrl: 'http://127.0.0.1:4000', cobaltOrigin: tunnelOrigin, cobaltApiKey: 'test-api-key', maxStreamBytes: 5_000_000 });
    const cacheMetrics = { cacheHits: 0, cacheMisses: 0 };
    const registry = createProviderRegistry(fixture, undefined, { client, registerGrant: delivery.registerGrant, enabledPlatforms: ['instagram'], cacheMetrics });
    const app = createApp(registry.resolve, 30, { getHealth: registry.health, delivery, cobalt: client, cacheMetrics });

    // Permission denied BEFORE contacting Cobalt.
    await expect(registry.resolve('https://www.instagram.com/reel/Abc_1/', false)).rejects.toMatchObject({ code: 'PERMISSION_REQUIRED' });
    expect(fetchMock).toHaveBeenCalledTimes(0);

    // Concurrent duplicate requests coalesce into one upstream Cobalt call.
    const [r1, r2] = await Promise.all([
      registry.resolve('https://www.instagram.com/reel/Abc_1/?igsh=1', true),
      registry.resolve('https://instagram.com/reels/Abc_1/', true),
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect([r1.cacheHit, r2.cacheHit].sort()).toEqual([false, true]);
    expect(r1.engine).toBe('cobalt');
    expect(r1.fixture).toBe(false);

    // Full download via Fastify streaming route.
    const dlUrl = new URL(r1.formats[0].downloadUrl);
    const fullResp = await app.inject({ method: 'GET', url: dlUrl.pathname + dlUrl.search });
    expect(fullResp.statusCode).toBe(200);
    expect(fullResp.headers['content-disposition']).toContain('attachment; filename="ig-reel.mp4"');
    expect(fullResp.rawPayload.equals(originalBytes)).toBe(true);
    expect(lastAuthHeader).toBe('Api-Key test-api-key');

    // Byte-range preview request returns 206 partial content.
    const pvUrl = new URL(r1.previewUrl);
    const rangeResp = await app.inject({ method: 'GET', url: pvUrl.pathname + pvUrl.search, headers: { range: 'bytes=0-15' } });
    expect(rangeResp.statusCode).toBe(206);
    expect(rangeResp.headers['content-disposition']).toContain('inline;');
    expect(rangeResp.rawPayload.equals(originalBytes.subarray(0, 16))).toBe(true);

    // Tampered signature rejected.
    const badSig = await app.inject({ method: 'GET', url: `${dlUrl.pathname}${dlUrl.search.replace(/sig=[a-f0-9]+/, 'sig=deadbeef')}` });
    expect(badSig.statusCode).toBe(403);

    // Diagnostics loopback endpoint reports non-sensitive aggregate metrics.
    const diag = await app.inject({ method: 'GET', url: '/health/diagnostics' });
    expect(diag.statusCode).toBe(200);
    const diagJson = diag.json();
    expect(diagJson.delivery.streamBytesTotal).toBe(originalBytes.length + 16);
    expect(JSON.stringify(diagJson)).not.toContain('test-api-key');

    await app.close();
  });

  it('rejects HTML disguised as video and oversized tunnel streams', async () => {
    const client = createCobaltClient({ baseUrl: tunnelOrigin, apiKey: 'k' });
    const delivery = createDeliveryStore({ publicBaseUrl: 'http://127.0.0.1:4000', cobaltOrigin: tunnelOrigin, maxStreamBytes: 1_000_000 });
    const app = createApp(createProviderRegistry(fixture).resolve, 30, { delivery });

    const htmlGrant = delivery.registerGrant({ targetUrl: `${tunnelOrigin}/tunnel-html`, filename: 'fake.mp4', mime: 'video/mp4', isCobaltTunnel: true });
    const htmlUrl = new URL(htmlGrant.downloadUrl);
    const htmlResp = await app.inject({ method: 'GET', url: htmlUrl.pathname + htmlUrl.search });
    expect(htmlResp.statusCode).toBe(422);

    const bigGrant = delivery.registerGrant({ targetUrl: `${tunnelOrigin}/tunnel-big`, filename: 'big.mp4', mime: 'video/mp4', isCobaltTunnel: true });
    const bigUrl = new URL(bigGrant.downloadUrl);
    const bigResp = await app.inject({ method: 'GET', url: bigUrl.pathname + bigUrl.search });
    expect(bigResp.statusCode).toBe(413);

    await app.close();
    expect(client.diagnostics().configured).toBe(true);
  });

  it('normalizes multi-item picker responses safely', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({
        status: 'picker',
        picker: [
          { type: 'photo', url: 'https://cdn.example/1.jpg' },
          { type: 'video', url: 'https://cdn.example/2.mp4', thumb: 'https://cdn.example/2-thumb.jpg' },
        ],
      }), { status: 200 }),
    );
    const client = createCobaltClient({ baseUrl: tunnelOrigin, fetchImpl: fetchMock as unknown as typeof fetch });
    const delivery = createDeliveryStore({ publicBaseUrl: 'http://127.0.0.1:4000', cobaltOrigin: tunnelOrigin });
    const provider = createCobaltBackedProvider('instagram', client, delivery.registerGrant);
    const result = await provider.resolve(parseSource('https://www.instagram.com/p/Carousel1/'), true);
    expect(result.mediaType).toBe('carousel');
    expect(result.items).toHaveLength(2);
    expect(result.formats).toHaveLength(2);
  });
});
