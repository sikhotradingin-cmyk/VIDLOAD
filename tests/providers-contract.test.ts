import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startFixtureSource } from '@vidload/providers/fixture-source';
import {
  createFacebookProvider,
  createInstagramProvider,
  createOriginalMediaProvider,
  createProviderRegistry,
  createSnapchatProvider,
} from '@vidload/providers';
import { createApp } from '../apps/api/src/app.js';

let fixture: Awaited<ReturnType<typeof startFixtureSource>>;

beforeAll(async () => {
  fixture = await startFixtureSource();
});

afterAll(async () => {
  await fixture.close();
});

describe('common media provider interface and registry', () => {
  it('exposes consistent MediaProvider contract for all independent providers', () => {
    const providers = [
      createOriginalMediaProvider(fixture),
      createInstagramProvider(),
      createFacebookProvider(),
      createSnapchatProvider(),
    ];
    for (const provider of providers) {
      expect(typeof provider.detect).toBe('function');
      expect(typeof provider.normalize).toBe('function');
      expect(typeof provider.evaluatePermission).toBe('function');
      expect(typeof provider.getMetadata).toBe('function');
      expect(typeof provider.listFormats).toBe('function');
      expect(typeof provider.getPreview).toBe('function');
      expect(typeof provider.getDelivery).toBe('function');
      expect(typeof provider.health).toBe('function');
      expect(typeof provider.resolve).toBe('function');
    }
  });

  it('reports truthful health status without claiming live verification', () => {
    const registry = createProviderRegistry(fixture);
    const statuses = registry.health();
    const byPlatform = new Map(statuses.map(item => [item.platform, item]));

    expect(byPlatform.get('owned-test')).toMatchObject({
      status: 'available',
      verified: false,
      localOnly: true,
    });
    expect(byPlatform.get('instagram')).toMatchObject({
      status: 'blocked',
      verified: false,
    });
    expect(byPlatform.get('facebook')).toMatchObject({
      status: 'blocked',
      verified: false,
    });
    expect(byPlatform.get('snapchat')).toMatchObject({
      status: 'blocked',
      verified: false,
    });
    expect(byPlatform.get('youtube')).toMatchObject({
      status: 'unsupported',
      verified: false,
    });
  });

  it.each([
    ['instagram', 'https://instagram.com/reel/test_reel/'],
    ['facebook', 'https://www.facebook.com/watch/?v=123456'],
    ['snapchat', 'https://www.snapchat.com/spotlight/test_spotlight_1'],
    ['youtube', 'https://youtu.be/abcdefghijk'],
  ])('fails closed with zero fixture reads for %s', async (platform, url) => {
    const registry = createProviderRegistry(fixture);
    const before = fixture.stats.reads;
    await expect(registry.resolve(url, true)).rejects.toMatchObject({
      code: 'INTEGRATION_BLOCKED',
      status: 422,
    });
    expect(fixture.stats.reads).toBe(before);

    const provider = registry.getProvider(platform as 'instagram' | 'facebook' | 'snapchat');
    if (provider) {
      expect(provider.detect(url)).toBe(true);
      expect(provider.evaluatePermission(provider.normalize(url), true)).toMatchObject({
        allowed: false,
        code: 'INTEGRATION_BLOCKED',
      });
      expect(provider.listFormats({
        platform: provider.platform,
        title: '',
        permission: '',
        resource: '',
        mime: '',
        extension: '',
        bytes: 0,
        filename: '',
        cacheHit: false,
        sourceBytes: 0,
      })).toEqual([]);
    }
  });

  it('exposes structured provider health on GET /health when wired', async () => {
    const registry = createProviderRegistry(fixture);
    const app = createApp(registry.resolve, 30, registry.health);
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.productionReady).toBe(false);
    expect(Array.isArray(body.providers)).toBe(true);
    expect(body.providers.map((p: { platform: string }) => p.platform)).toEqual(
      expect.arrayContaining(['owned-test', 'instagram', 'facebook', 'snapchat', 'youtube']),
    );
    await app.close();
  });
});
