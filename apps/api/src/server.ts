import {
  type CobaltCacheMetrics,
  createCobaltClient,
  createProviderRegistry,
} from '@vidload/providers';
import { startFixtureSource } from '@vidload/providers/fixture-source';
import type { Platform } from '@vidload/shared';
import { createApp } from './app.js';
import { createDeliveryStore } from './delivery.js';

if (process.env.NODE_ENV === 'production') {
  throw new Error('Local API is loopback-only; production startup is prohibited.');
}

const apiPort = Number(process.env.API_PORT ?? 4000);
const publicApiBase = (process.env.VIDLOAD_API_PUBLIC_BASE ?? '/api').trim().replace(/\/$/, '') || '/api';
const fixture = await startFixtureSource(4001);

const cobaltEnabled = process.env.COBALT_ENABLED === 'true';
const cobaltUrl = process.env.COBALT_URL ?? 'http://127.0.0.1:9000';
const cobaltApiKey = process.env.COBALT_API_KEY?.trim() || undefined;
const allowDirectRedirect = process.env.COBALT_DIRECT_REDIRECT !== 'false';
const allowedPlatforms = (process.env.COBALT_ALLOWED_PLATFORMS ?? 'instagram,facebook,snapchat')
  .split(',')
  .map(p => p.trim())
  .filter((p): p is Platform => ['instagram', 'facebook', 'snapchat', 'youtube'].includes(p));
const cobaltTimeoutMs = Number(process.env.COBALT_TIMEOUT_MS ?? 20_000);
const maxStreamBytes = Number(process.env.MAX_STREAM_BYTES ?? 250 * 1024 * 1024);

let cobaltClient: ReturnType<typeof createCobaltClient> | undefined;
let deliveryStore: ReturnType<typeof createDeliveryStore> | undefined;
const cacheMetrics: CobaltCacheMetrics = { cacheHits: 0, cacheMisses: 0 };

if (cobaltEnabled) {
  cobaltClient = createCobaltClient({
    baseUrl: cobaltUrl,
    apiKey: cobaltApiKey,
    timeoutMs: cobaltTimeoutMs,
  });
  deliveryStore = createDeliveryStore({
    publicBaseUrl: publicApiBase,
    cobaltOrigin: cobaltClient.baseOrigin,
    cobaltApiKey,
    maxStreamBytes,
    timeoutMs: Math.max(cobaltTimeoutMs, 25_000),
  });
}

const registry = createProviderRegistry(
  fixture,
  undefined,
  cobaltClient && deliveryStore
    ? {
        client: cobaltClient,
        registerGrant: deliveryStore.registerGrant,
        enabledPlatforms: allowedPlatforms,
        cacheMetrics,
        allowDirectRedirect,
      }
    : undefined,
);

const app = createApp(registry.resolve, 30, {
  getHealth: registry.health,
  delivery: deliveryStore,
  cobalt: cobaltClient,
  cacheMetrics,
});

try {
  await app.listen({ host: '127.0.0.1', port: apiPort });
} catch (error) {
  await fixture.close();
  throw error;
}

console.log(
  `VIDLOAD local API: ${publicApiBase} | original media source: http://127.0.0.1:4001 | Cobalt: ${cobaltEnabled ? `${cobaltUrl} (${allowedPlatforms.join(',')})` : 'disabled (fail-closed)'}`,
);

const close = async () => {
  await app.close();
  await fixture.close();
  process.exit(0);
};
process.once('SIGINT', close);
process.once('SIGTERM', close);
