import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import type { CobaltCacheMetrics, CobaltClient, createResolver } from '@vidload/providers';
import { MediaError, type ProviderHealth, type ResolveOptions } from '@vidload/shared';
import type { createDeliveryStore } from './delivery.js';

export type AppExtras = {
  getHealth?: () => ProviderHealth[];
  delivery?: ReturnType<typeof createDeliveryStore>;
  cobalt?: CobaltClient;
  cacheMetrics?: CobaltCacheMetrics;
  trustProxy?: boolean;
  mode?: string;
};

export function createApp(
  resolveMedia: ReturnType<typeof createResolver>,
  maxPerMinute = 30,
  getHealthOrExtras?: (() => ProviderHealth[]) | AppExtras,
) {
  const extras: AppExtras =
    typeof getHealthOrExtras === 'function'
      ? { getHealth: getHealthOrExtras }
      : getHealthOrExtras ?? {};

  const app = Fastify({
    logger: false,
    bodyLimit: 4096,
    trustProxy: extras.trustProxy ?? false,
    requestTimeout: 30_000,
    routerOptions: { ignoreTrailingSlash: true },
    ajv: { customOptions: { coerceTypes: false, removeAdditional: false } },
  });

  const buckets = new Map<string, { count: number; expires: number }>();
  let requestsTotal = 0;
  let resolveSuccess = 0;
  let resolveFailure = 0;
  let lastResolveMs: number | null = null;

  app.addHook('onRequest', async (request, reply) => {
    const reqId = randomUUID().slice(0, 12);
    (request as { vidloadReqId?: string }).vidloadReqId = reqId;
    reply.headers({
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Request-Id': reqId,
    });
    if (request.method !== 'POST') return;
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.expires < now) buckets.delete(key);
    }
    let bucket = buckets.get(request.ip);
    if (!bucket) {
      if (buckets.size >= 1024) {
        throw new MediaError('RATE_LIMITED', 'The service is busy. Try again shortly.', 429);
      }
      bucket = { count: 0, expires: now + 60_000 };
      buckets.set(request.ip, bucket);
    }
    if (++bucket.count > maxPerMinute) {
      reply.header('Retry-After', Math.ceil((bucket.expires - now) / 1000));
      throw new MediaError('RATE_LIMITED', 'Too many requests. Try again shortly.', 429);
    }
  });

  app.setErrorHandler((error, request, reply) => {
    if (reply.raw.headersSent) {
      reply.raw.destroy();
      return;
    }
    const reqId = (request as { vidloadReqId?: string }).vidloadReqId ?? randomUUID().slice(0, 12);
    const known = error instanceof MediaError;
    const framework = error as { validation?: unknown; statusCode?: number };
    const status = known
      ? error.status
      : framework.statusCode && framework.statusCode < 500
        ? framework.statusCode
        : 500;
    reply.status(status).send({
      error: {
        code: known ? error.code : status < 500 ? 'INVALID_REQUEST' : 'INTERNAL_ERROR',
        message: known
          ? error.message
          : status < 500
            ? 'The request body is invalid or too large.'
            : 'The service could not complete this request.',
        requestId: reqId,
      },
    });
  });

  const mountRoutes = (prefix: '' | '/api') => {
    app.get(`${prefix}/health`, async () => {
      let cobaltSummary: { configured: boolean; reachable: boolean; version?: string; servicesCount?: number } | undefined;
      if (extras.cobalt) {
        try {
          const info = await extras.cobalt.info();
          cobaltSummary = {
            configured: true,
            reachable: true,
            version: info.version,
            servicesCount: info.services.length,
          };
        } catch {
          cobaltSummary = { configured: true, reachable: false };
        }
      } else if (extras.mode?.startsWith('vercel')) {
        cobaltSummary = { configured: false, reachable: false };
      }
      return {
        status: 'ok',
        mode: extras.mode ?? (extras.cobalt ? 'local-mvp-cobalt' : 'local-original-media-poc'),
        productionReady: false,
        ...(extras.getHealth ? { providers: extras.getHealth() } : {}),
        ...(cobaltSummary ? { cobalt: cobaltSummary } : {}),
      };
    });

    app.get(`${prefix}/health/diagnostics`, async (request, reply) => {
      const ip = request.ip;
      if (ip !== '127.0.0.1' && ip !== '::1' && ip !== '::ffff:127.0.0.1') {
        return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Diagnostics are loopback-only.' } });
      }
      return {
        status: 'ok',
        productionReady: false,
        api: { requestsTotal, resolveSuccess, resolveFailure, lastResolveMs },
        cache: extras.cacheMetrics ?? { cacheHits: 0, cacheMisses: 0 },
        delivery: extras.delivery ? extras.delivery.metrics() : null,
        cobalt: extras.cobalt ? extras.cobalt.diagnostics() : { configured: false },
      };
    });

    app.post<{
      Body: {
        url: string;
        permissionConfirmed: boolean;
        videoQuality?: ResolveOptions['videoQuality'];
        downloadMode?: ResolveOptions['downloadMode'];
      };
    }>(
      `${prefix}/v1/resolve`,
      {
        schema: {
          body: {
            type: 'object',
            additionalProperties: false,
            required: ['url', 'permissionConfirmed'],
            properties: {
              url: { type: 'string', minLength: 1, maxLength: 2048 },
              permissionConfirmed: { type: 'boolean' },
              videoQuality: { type: 'string', enum: ['max', '1080', '720', '480', '360'] },
              downloadMode: { type: 'string', enum: ['auto', 'audio'] },
            },
          },
        },
      },
      async request => {
        requestsTotal++;
        const start = performance.now();
        try {
          const opts: ResolveOptions | undefined =
            request.body.videoQuality || request.body.downloadMode
              ? {
                  ...(request.body.videoQuality ? { videoQuality: request.body.videoQuality } : {}),
                  ...(request.body.downloadMode ? { downloadMode: request.body.downloadMode } : {}),
                }
              : undefined;
          const result = await resolveMedia(request.body.url, request.body.permissionConfirmed, opts);
          resolveSuccess++;
          lastResolveMs = Math.round((performance.now() - start) * 100) / 100;
          return result;
        } catch (error) {
          resolveFailure++;
          lastResolveMs = Math.round((performance.now() - start) * 100) / 100;
          throw error;
        }
      },
    );

    if (extras.delivery) {
      const delivery = extras.delivery;
      app.get<{
        Params: { id: string };
        Querystring: { expires?: string; sig?: string; mode?: string; t?: string };
      }>(`${prefix}/v1/stream/:id`, async (request, reply) => {
        await delivery.streamGrant(request, reply, request.params.id, request.query);
      });
    }
  };

  // Mount at both root (local Next rewrite / standalone) and /api (Vercel Services top-level rewrite).
  mountRoutes('');
  mountRoutes('/api');

  app.setNotFoundHandler((_req, reply) =>
    reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'This API route does not exist.' } }),
  );
  return app;
}
