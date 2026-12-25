import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { readFile } from 'node:fs/promises';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createCobaltBackedProvider, createCobaltClient } from '@vidload/providers';
import { parseSource } from '@vidload/media-core';
import { createProductionApp } from '../apps/api/src/production-app.js';
import { createApp } from '../apps/api/src/app.js';
import { createDeliveryStore } from '../apps/api/src/delivery.js';
import { createProviderRegistry } from '@vidload/providers';

describe('V7.0 Vercel Services configuration & production API mode', () => {
  it('uses current Vercel Services syntax (not deprecated experimentalServices) with /api priority', async () => {
    const raw = await readFile('vercel.json', 'utf8');
    const cfg = JSON.parse(raw) as {
      experimentalServices?: unknown;
      services?: Record<string, { root: string; framework?: string; entrypoint?: string }>;
      rewrites?: Array<{ source: string; destination: { service: string } }>;
    };
    expect(cfg.experimentalServices).toBeUndefined();
    expect(cfg.services?.web).toEqual({ root: 'apps/web/', framework: 'nextjs' });
    expect(cfg.services?.api).toEqual({ root: 'apps/api/', entrypoint: 'src/vercel.ts' });
    expect(cfg.rewrites?.[0]).toEqual({ source: '/api/(.*)', destination: { service: 'api' } });
    expect(cfg.rewrites?.[1]).toEqual({ source: '/(.*)', destination: { service: 'web' } });
  });

  it('declares explicit workspace dependencies and Next.js monorepo roots for filtered Linux builds', async () => {
    const readPkg = async (p: string) => JSON.parse(await readFile(p, 'utf8'));
    const webPkg = await readPkg('apps/web/package.json');
    const apiPkg = await readPkg('apps/api/package.json');
    const providersPkg = await readPkg('packages/providers/package.json');
    const mediaCorePkg = await readPkg('packages/media-core/package.json');
    const sharedPkg = await readPkg('packages/shared/package.json');
    const nextCfg = await readFile('apps/web/next.config.ts', 'utf8');

    expect(webPkg.dependencies['@vidload/shared']).toBe('0.1.0');
    expect(apiPkg.dependencies).toMatchObject({
      '@vidload/media-core': '0.1.0',
      '@vidload/providers': '0.1.0',
      '@vidload/shared': '0.1.0',
      fastify: '5.12.10',
      'ipaddr.js': '2.3.0',
    });
    expect(providersPkg.dependencies).toMatchObject({
      '@vidload/media-core': '0.1.0',
      '@vidload/shared': '0.1.0',
    });
    expect(mediaCorePkg.dependencies).toMatchObject({
      '@vidload/shared': '0.1.0',
      'ipaddr.js': '2.3.0',
    });
    expect(sharedPkg.main).toBe('./src/index.ts');
    expect(sharedPkg.types).toBe('./src/index.ts');
    expect(sharedPkg.exports['.']).toEqual({
      types: './src/index.ts',
      import: './src/index.ts',
      default: './src/index.ts',
    });
    expect(nextCfg).toContain('outputFileTracingRoot: workspaceRoot');
    expect(nextCfg).toContain('turbopack:');
  });

  it('fails closed cleanly on both /api/* and /* without Cobalt or local fixtures', async () => {
    const app = createProductionApp({});

    for (const path of ['/health', '/api/health']) {
      const res = await app.inject({ method: 'GET', url: path });
      expect(res.statusCode).toBe(200);
      const body = res.json();
      expect(body.status).toBe('ok');
      expect(body.mode).toBe('vercel-serverless-fail-closed');
      expect(body.productionReady).toBe(false);
      expect(body.cobalt).toEqual({ configured: false, reachable: false });
      expect(body.providers.map((p: { platform: string }) => p.platform)).not.toContain('owned-test');
    }

    // Social platforms AND local fixture URLs fail closed in production.
    for (const url of [
      'https://www.instagram.com/reel/test_reel/',
      'https://www.facebook.com/watch/?v=12345',
      'https://www.snapchat.com/spotlight/test_spot',
      'https://youtu.be/abcdefghijk',
      'https://media.vidload.test/media/original.mp4',
    ]) {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/resolve',
        payload: { url, permissionConfirmed: true },
      });
      expect(res.statusCode).toBe(422);
      expect(res.json().error.code).toBe('INTEGRATION_BLOCKED');
    }

    // Non-loopback diagnostics requests are strictly forbidden.
    const diag = await app.inject({
      method: 'GET',
      url: '/api/health/diagnostics',
      remoteAddress: '203.0.113.10',
    });
    expect(diag.statusCode).toBe(403);

    await app.close();
  });

  it('enforces strict remote HTTPS Cobalt URL validation when allowRemoteHttps is true', () => {
    const remote = createCobaltClient({ baseUrl: 'https://cobalt.example.com', allowRemoteHttps: true });
    expect(remote.baseOrigin).toBe('https://cobalt.example.com');

    for (const badUrl of [
      'http://cobalt.example.com',
      'https://127.0.0.1',
      'https://169.254.169.254',
      'https://localhost',
      'https://cobalt.example.com:8443',
      'https://user:pass@cobalt.example.com',
      'https://10.0.0.5',
    ]) {
      expect(() => createCobaltClient({ baseUrl: badUrl, allowRemoteHttps: true }), badUrl).toThrow();
    }

    // Default (local) remains loopback-only.
    expect(() => createCobaltClient({ baseUrl: 'https://cobalt.example.com' })).toThrow();
  });

  it('fails closed when production app receives an invalid COBALT_URL', async () => {
    const app = createProductionApp({
      COBALT_ENABLED: 'true',
      COBALT_URL: 'http://cobalt.example.com',
    });
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json().mode).toBe('vercel-serverless-fail-closed');
    expect(res.json().cobalt.configured).toBe(false);
    await app.close();
  });
});

describe('V7.0 stateless AES-256-GCM delivery grants & direct-redirect optimization', () => {
  let tunnelServer: ReturnType<typeof createServer>;
  let tunnelOrigin = '';
  let originalBytes: Buffer;

  beforeAll(async () => {
    originalBytes = await readFile('tests/fixtures/media/original.mp4');
    tunnelServer = createServer((req, res) => {
      if (req.url?.startsWith('/tunnel')) {
        if (req.headers.range === 'bytes=0-15') {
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
  });

  it('registers on instance A and streams from independent instance B with shared statelessSecret', async () => {
    const sharedSecret = 'v7-test-shared-stateless-secret-32bytes';
    const storeA = createDeliveryStore({
      publicBaseUrl: '/api',
      statelessSecret: sharedSecret,
      cobaltOrigin: tunnelOrigin,
      maxStreamBytes: 5_000_000,
    });
    const storeB = createDeliveryStore({
      publicBaseUrl: '/api',
      statelessSecret: sharedSecret,
      cobaltOrigin: tunnelOrigin,
      maxStreamBytes: 5_000_000,
    });
    const storeWrong = createDeliveryStore({
      publicBaseUrl: '/api',
      statelessSecret: 'different-secret-value-0000000000',
      cobaltOrigin: tunnelOrigin,
      maxStreamBytes: 5_000_000,
    });

    const grant = storeA.registerGrant({
      targetUrl: `${tunnelOrigin}/tunnel?id=stateless1`,
      filename: 'reel.mp4',
      mime: 'video/mp4',
      isCobaltTunnel: true,
    });
    expect(grant.downloadUrl.startsWith('/api/v1/stream/')).toBe(true);
    expect(grant.downloadUrl).not.toContain('stateless1');

    const registry = createProviderRegistry();
    const appB = createApp(registry.resolve, 30, { delivery: storeB, trustProxy: true, mode: 'vercel-services-cobalt' });
    const appWrong = createApp(registry.resolve, 30, { delivery: storeWrong, trustProxy: true });

    const okFull = await appB.inject({ method: 'GET', url: grant.downloadUrl });
    expect(okFull.statusCode).toBe(200);
    expect(okFull.rawPayload.equals(originalBytes)).toBe(true);

    const okRange = await appB.inject({
      method: 'GET',
      url: grant.previewUrl,
      headers: { range: 'bytes=0-15' },
    });
    expect(okRange.statusCode).toBe(206);
    expect(okRange.rawPayload.equals(originalBytes.subarray(0, 16))).toBe(true);

    // Wrong secret rejected.
    const wrongRes = await appWrong.inject({ method: 'GET', url: grant.downloadUrl });
    expect(wrongRes.statusCode).toBe(403);

    // Tampered token rejected.
    const tampered = grant.downloadUrl.replace('?t=', '?t=x');
    const tamperRes = await appB.inject({ method: 'GET', url: tampered });
    expect(tamperRes.statusCode).toBe(403);

    // Expired grant rejected.
    const expired = grant.downloadUrl.replace(/expires=\d+/, `expires=${Date.now() - 5000}`);
    const expiredRes = await appB.inject({ method: 'GET', url: expired });
    expect(expiredRes.statusCode).toBe(403);

    await appB.close();
    await appWrong.close();
  });

  it('uses direct-authorized URL on redirect when allowDirectRedirect is enabled, and streams tunnel responses', async () => {
    const redirectMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ status: 'redirect', url: 'https://cdn.example.com/direct-clip.mp4', filename: 'direct.mp4' }),
        { status: 200 },
      ),
    );
    const client = createCobaltClient({ baseUrl: tunnelOrigin, fetchImpl: redirectMock as unknown as typeof fetch });
    const delivery = createDeliveryStore({ publicBaseUrl: '/api', cobaltOrigin: tunnelOrigin });
    const provider = createCobaltBackedProvider('instagram', client, delivery.registerGrant, {
      allowDirectRedirect: true,
    });
    const directRes = await provider.resolve(parseSource('https://www.instagram.com/reel/Direct1/'), true);
    expect(directRes.formats[0].method).toBe('direct-authorized');
    expect(directRes.formats[0].downloadUrl).toBe('https://cdn.example.com/direct-clip.mp4');

    const tunnelMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ status: 'tunnel', url: `${tunnelOrigin}/tunnel?id=t2`, filename: 'tunneled.mp4' }),
        { status: 200 },
      ),
    );
    const tunnelClient = createCobaltClient({ baseUrl: tunnelOrigin, fetchImpl: tunnelMock as unknown as typeof fetch });
    const tunnelProvider = createCobaltBackedProvider('instagram', tunnelClient, delivery.registerGrant, {
      allowDirectRedirect: true,
    });
    const tunnelRes = await tunnelProvider.resolve(parseSource('https://www.instagram.com/reel/Tunnel2/'), true);
    expect(tunnelRes.formats[0].method).toBe('cobalt-stream');
    expect(tunnelRes.formats[0].downloadUrl.startsWith('/api/v1/stream/')).toBe(true);
  });
});
