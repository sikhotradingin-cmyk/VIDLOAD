import Fastify from 'fastify';
import { MediaError, type ProviderHealth } from '@vidload/shared';
import type { createResolver } from '@vidload/providers';

export function createApp(
  resolveMedia: ReturnType<typeof createResolver>,
  maxPerMinute = 30,
  getHealth?: () => ProviderHealth[],
) {
  const app = Fastify({ logger: false, bodyLimit: 4096, trustProxy: false, requestTimeout: 5000, routerOptions: { ignoreTrailingSlash: true }, ajv: { customOptions: { coerceTypes: false, removeAdditional: false } } });
  const buckets = new Map<string, { count: number; expires: number }>();
  app.addHook('onRequest', async (request, reply) => {
    reply.headers({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
    if (request.method !== 'POST') return;
    const now = Date.now();
    for (const [key, bucket] of buckets) if (bucket.expires < now) buckets.delete(key);
    let bucket = buckets.get(request.ip);
    if (!bucket) {
      if (buckets.size >= 1024) throw new MediaError('RATE_LIMITED', 'The service is busy. Try again shortly.', 429);
      bucket = { count: 0, expires: now + 60000 }; buckets.set(request.ip, bucket);
    }
    if (++bucket.count > maxPerMinute) { reply.header('Retry-After', Math.ceil((bucket.expires - now) / 1000)); throw new MediaError('RATE_LIMITED', 'Too many requests. Try again shortly.', 429); }
  });
  app.setErrorHandler((error, _request, reply) => {
    const known = error instanceof MediaError;
    const framework = error as { validation?: unknown; statusCode?: number };
    const status = known ? error.status : framework.statusCode && framework.statusCode < 500 ? framework.statusCode : 500;
    reply.status(status).send({ error: { code: known ? error.code : status < 500 ? 'INVALID_REQUEST' : 'INTERNAL_ERROR',
      message: known ? error.message : status < 500 ? 'The request body is invalid or too large.' : 'The service could not complete this request.' } });
  });
  app.get('/health', async () => ({
    status: 'ok',
    mode: 'local-original-media-poc',
    productionReady: false,
    ...(getHealth ? { providers: getHealth() } : {}),
  }));
  app.post<{ Body: { url: string; permissionConfirmed: boolean } }>('/v1/resolve', { schema: { body: {
    type: 'object', additionalProperties: false, required: ['url', 'permissionConfirmed'], properties: {
      url: { type: 'string', minLength: 1, maxLength: 2048 }, permissionConfirmed: { type: 'boolean' }
    }
  } } }, async request => resolveMedia(request.body.url, request.body.permissionConfirmed));
  app.setNotFoundHandler((_req, reply) => reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'This API route does not exist.' } }));
  return app;
}
