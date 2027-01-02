import {
  type CobaltCacheMetrics,
  createCobaltClient,
  createProviderRegistry,
} from '@vidload/providers';
import { MediaError, type Platform } from '@vidload/shared';
import { createApp } from './app.js';
import { createDeliveryStore } from './delivery.js';

export function createProductionApp(env: NodeJS.ProcessEnv = process.env) {
  const serverProcessingEnabled = env.SERVER_PROCESSING_ENABLED === 'true';
  const directDownloadEnabled = env.DIRECT_DOWNLOAD_ENABLED !== 'false';
  const mediaProxyEnabled = env.MEDIA_PROXY_ENABLED === 'true';
  const cobaltEnabled = serverProcessingEnabled && env.COBALT_ENABLED === 'true';
  const cobaltUrl = (env.COBALT_URL ?? '').trim();
  const cobaltApiKey = env.COBALT_API_KEY?.trim() || undefined;
  const allowDirectRedirect =
    directDownloadEnabled && (!mediaProxyEnabled || env.COBALT_DIRECT_REDIRECT === 'true');
  const allowedPlatforms = (env.COBALT_ALLOWED_PLATFORMS ?? 'instagram,facebook,snapchat')
    .split(',')
    .map(p => p.trim())
    .filter((p): p is Platform => ['instagram', 'facebook', 'snapchat', 'youtube'].includes(p));
  const cobaltTimeoutMs = Number(env.COBALT_TIMEOUT_MS ?? 20_000);
  const maxStreamBytes = Number(env.MAX_STREAM_BYTES ?? 100 * 1024 * 1024);
  const publicBaseUrl = (env.VIDLOAD_API_PUBLIC_BASE ?? '/api').trim().replace(/\/$/, '') || '/api';
  const statelessSecret = env.VIDLOAD_DELIVERY_SECRET?.trim() || undefined;

  const cacheMetrics: CobaltCacheMetrics = { cacheHits: 0, cacheMisses: 0 };
  let cobaltClient: ReturnType<typeof createCobaltClient> | undefined;
  let deliveryStore: ReturnType<typeof createDeliveryStore> | undefined;

  if (cobaltEnabled && cobaltUrl) {
    try {
      cobaltClient = createCobaltClient({
        baseUrl: cobaltUrl,
        apiKey: cobaltApiKey,
        allowRemoteHttps: true,
        timeoutMs: cobaltTimeoutMs,
      });
      deliveryStore = createDeliveryStore({
        publicBaseUrl,
        ...(statelessSecret ? { statelessSecret } : {}),
        cobaltOrigin: cobaltClient.baseOrigin,
        cobaltApiKey,
        maxStreamBytes,
        timeoutMs: Math.max(cobaltTimeoutMs, 25_000),
      });
    } catch {
      // Fail closed if COBALT_URL is invalid or violates remote HTTPS SSRF policy.
      cobaltClient = undefined;
      deliveryStore = undefined;
    }
  }

  const disabledGrantRegistrar = () => {
    throw new MediaError(
      'MEDIA_PROXY_DISABLED',
      'Server media proxying is disabled on this deployment.',
      422,
    );
  };

  // Production / Vercel never mounts the local original-media fixture source.
  const registry = createProviderRegistry(
    undefined,
    undefined,
    cobaltClient
      ? {
          client: cobaltClient,
          registerGrant: mediaProxyEnabled && deliveryStore ? deliveryStore.registerGrant : disabledGrantRegistrar,
          enabledPlatforms: allowedPlatforms,
          cacheMetrics,
          allowDirectRedirect,
        }
      : undefined,
  );

  return createApp(registry.resolve, 30, {
    getHealth: registry.health,
    delivery: mediaProxyEnabled ? deliveryStore : undefined,
    cobalt: cobaltClient,
    cacheMetrics,
    trustProxy: true,
    mode: cobaltClient ? 'vercel-services-cobalt' : 'vercel-serverless-fail-closed',
  });
}
