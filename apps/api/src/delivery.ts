import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { isPublicAddress, sanitizeFilename } from '@vidload/media-core';
import type { GrantRegistration, RegisteredGrant } from '@vidload/providers';
import { MediaError } from '@vidload/shared';

type StoredGrant = GrantRegistration & {
  id: string;
  expiresAtMs: number;
};

export type DeliveryMetrics = {
  streamSuccess: number;
  streamFailure: number;
  streamBytesTotal: number;
  activeGrants: number;
};

export type DeliveryStoreConfig = {
  publicBaseUrl: string;
  secret?: Buffer;
  statelessSecret?: Buffer | string;
  cobaltOrigin?: string;
  cobaltApiKey?: string;
  ttlMs?: number;
  maxEntries?: number;
  maxStreamBytes?: number;
  timeoutMs?: number;
};

function looksLikeHtml(chunk: Buffer): boolean {
  const sample = chunk.subarray(0, 64).toString('utf8').trimStart().toLowerCase();
  return sample.startsWith('<!doctype html') || sample.startsWith('<html') || sample.startsWith('<head');
}

function isSafeRangeHeader(value: unknown): value is string {
  return typeof value === 'string' && /^bytes=\d*-\d*$/.test(value.trim()) && value.length <= 64;
}

export function createDeliveryStore(config: DeliveryStoreConfig) {
  const isStateless = Boolean(config.statelessSecret);
  const key = config.statelessSecret
    ? createHash('sha256').update(config.statelessSecret).digest()
    : config.secret ?? randomBytes(32);
  const ttlMs = config.ttlMs ?? 90_000;
  const maxEntries = config.maxEntries ?? 512;
  const maxStreamBytes = config.maxStreamBytes ?? 250 * 1024 * 1024;
  const timeoutMs = config.timeoutMs ?? 25_000;
  const publicBase = config.publicBaseUrl.replace(/\/$/, '');

  const grants = new Map<string, StoredGrant>();
  let streamSuccess = 0;
  let streamFailure = 0;
  let streamBytesTotal = 0;

  const sign = (id: string, expiryMs: number): string =>
    createHmac('sha256', key).update(`${id}\n${expiryMs}`).digest('hex');

  const sealStateless = (payload: Omit<StoredGrant, 'id'>): string => {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, encrypted]).toString('base64url');
  };

  const openStateless = (token: string, expectedExpiryMs: number): StoredGrant => {
    let raw: Buffer;
    try {
      raw = Buffer.from(token, 'base64url');
    } catch {
      throw new MediaError('PERMISSION_REQUIRED', 'Invalid download token.', 403);
    }
    if (raw.length < 29) {
      throw new MediaError('PERMISSION_REQUIRED', 'Invalid download token.', 403);
    }
    try {
      const iv = raw.subarray(0, 12);
      const tag = raw.subarray(12, 28);
      const ciphertext = raw.subarray(28);
      const decipher = createDecipheriv('aes-256-gcm', key, iv);
      decipher.setAuthTag(tag);
      const json = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
      const parsed = JSON.parse(json) as Partial<StoredGrant>;
      if (
        typeof parsed.targetUrl !== 'string' ||
        typeof parsed.filename !== 'string' ||
        typeof parsed.mime !== 'string' ||
        typeof parsed.isCobaltTunnel !== 'boolean' ||
        parsed.expiresAtMs !== expectedExpiryMs
      ) {
        throw new Error('Malformed grant payload');
      }
      return {
        id: token,
        targetUrl: parsed.targetUrl,
        filename: parsed.filename,
        mime: parsed.mime,
        isCobaltTunnel: parsed.isCobaltTunnel,
        expiresAtMs: parsed.expiresAtMs,
      };
    } catch {
      throw new MediaError('PERMISSION_REQUIRED', 'Invalid or tampered download token.', 403);
    }
  };

  const cleanup = (now = Date.now()) => {
    if (isStateless) return;
    for (const [id, grant] of grants) {
      if (grant.expiresAtMs <= now) grants.delete(id);
    }
  };

  const registerGrant = (input: GrantRegistration): RegisteredGrant => {
    const now = Date.now();
    const expiresAtMs = now + ttlMs;
    let id: string;
    let url: string;
    if (isStateless) {
      id = 's';
      const token = sealStateless({ ...input, expiresAtMs });
      const sig = sign(token, expiresAtMs);
      url = `${publicBase}/v1/stream/${id}?t=${encodeURIComponent(token)}&expires=${expiresAtMs}&sig=${sig}`;
    } else {
      cleanup(now);
      if (grants.size >= maxEntries) {
        const oldest = grants.keys().next().value;
        if (oldest) grants.delete(oldest);
      }
      id = randomBytes(16).toString('hex');
      grants.set(id, { ...input, id, expiresAtMs });
      const sig = sign(id, expiresAtMs);
      url = `${publicBase}/v1/stream/${id}?expires=${expiresAtMs}&sig=${sig}`;
    }
    return {
      id,
      expiresAt: new Date(expiresAtMs).toISOString(),
      previewUrl: `${url}&mode=preview`,
      downloadUrl: `${url}&mode=download`,
    };
  };

  const verifyGrant = (id: string, expiresRaw: unknown, sigRaw: unknown, tokenRaw?: unknown): StoredGrant => {
    const now = Date.now();
    cleanup(now);
    const expiryMs = Number(expiresRaw);
    if (!Number.isInteger(expiryMs) || expiryMs <= now) {
      throw new MediaError('EXPIRED_MEDIA', 'This download link has expired. Check media again for a new link.', 403);
    }
    const signSubject = isStateless ? (typeof tokenRaw === 'string' ? tokenRaw : '') : id;
    if (isStateless && !signSubject) {
      throw new MediaError('PERMISSION_REQUIRED', 'Missing download token.', 403);
    }
    const expectedHex = sign(signSubject, expiryMs);
    const providedBuf = Buffer.from(typeof sigRaw === 'string' ? sigRaw : '', 'hex');
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
      throw new MediaError('PERMISSION_REQUIRED', 'Invalid download signature.', 403);
    }
    if (isStateless) {
      return openStateless(signSubject, expiryMs);
    }
    const grant = grants.get(id);
    if (!grant) {
      throw new MediaError('EXPIRED_MEDIA', 'This download link is no longer available. Check media again.', 404);
    }
    return grant;
  };

  const validateUpstream = async (grant: StoredGrant) => {
    const u = new URL(grant.targetUrl);
    if (u.username || u.password || u.hash) {
      throw new MediaError('UNSAFE_DESTINATION', 'Rejected unsafe media destination.', 502);
    }
    if (grant.isCobaltTunnel) {
      if (!config.cobaltOrigin || u.origin !== config.cobaltOrigin || !u.pathname.startsWith('/tunnel')) {
        throw new MediaError('UNSAFE_DESTINATION', 'Rejected unexpected tunnel origin.', 502);
      }
      const parsed = new URL(config.cobaltOrigin);
      const isLoopback = parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost';
      if (isLoopback) {
        return {
          url: u,
          address: parsed.hostname === 'localhost' ? '127.0.0.1' : parsed.hostname,
          family: 4 as const,
          isTunnel: true,
        };
      }
      if (u.protocol !== 'https:' || (u.port && u.port !== '443')) {
        throw new MediaError('UNSAFE_DESTINATION', 'Remote Cobalt tunnels must use HTTPS on port 443.', 502);
      }
      const records = await lookup(u.hostname, { all: true, verbatim: true });
      if (!records.length || records.some(r => !isPublicAddress(r.address))) {
        throw new MediaError('UNSAFE_DESTINATION', 'Private or reserved network addresses are blocked.', 502);
      }
      return {
        url: u,
        address: records[0].address,
        family: records[0].family as 4 | 6,
        isTunnel: true,
      };
    }
    if (u.protocol !== 'https:' || (u.port && u.port !== '443')) {
      throw new MediaError('UNSAFE_DESTINATION', 'Only HTTPS destinations on port 443 are permitted.', 502);
    }
    const records = await lookup(u.hostname, { all: true, verbatim: true });
    if (!records.length || records.some(r => !isPublicAddress(r.address))) {
      throw new MediaError('UNSAFE_DESTINATION', 'Private or reserved network addresses are blocked.', 502);
    }
    return {
      url: u,
      address: records[0].address,
      family: records[0].family as 4 | 6,
      isTunnel: false,
    };
  };

  const streamGrant = async (
    request: FastifyRequest,
    reply: FastifyReply,
    id: string,
    query: { expires?: string; sig?: string; mode?: string; t?: string },
  ) => {
    const grant = verifyGrant(id, query.expires, query.sig, query.t);
    const mode = query.mode === 'preview' ? 'preview' : 'download';
    const upstream = await validateUpstream(grant);

    const requestHeaders: Record<string, string> = {
      'User-Agent': 'VIDLOAD-API/3.0',
      'Accept-Encoding': 'identity',
      ...(upstream.isTunnel && config.cobaltApiKey ? { Authorization: `Api-Key ${config.cobaltApiKey}` } : {}),
      ...(isSafeRangeHeader(request.headers.range) ? { Range: request.headers.range.trim() } : {}),
    };

    await new Promise<void>((resolveDone, rejectDone) => {
      let finished = false;
      let upstreamReq: http.ClientRequest | undefined;
      const done = (err?: Error) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        if (err) {
          streamFailure++;
          rejectDone(err);
        } else {
          resolveDone();
        }
      };

      const timer = setTimeout(() => {
        upstreamReq?.destroy();
        done(new MediaError('PROVIDER_TIMEOUT', 'Media stream timed out.', 504));
      }, timeoutMs);
      timer.unref?.();

      reply.raw.on('close', () => {
        if (!reply.raw.writableEnded) {
          upstreamReq?.destroy();
          done();
        }
      });

      const transport = upstream.url.protocol === 'https:' ? https : http;
      upstreamReq = transport.request(
        upstream.url,
        {
          method: 'GET',
          agent: false,
          family: upstream.family,
          headers: requestHeaders,
          lookup: (_host, _opts, cb) => cb(null, upstream.address, upstream.family),
        },
        res => {
          const status = res.statusCode ?? 502;
          if (status !== 200 && status !== 206) {
            res.destroy();
            done(
              status === 410
                ? new MediaError('EXPIRED_MEDIA', 'The upstream media link expired.', 410)
                : status === 404
                  ? new MediaError('UNAVAILABLE_MEDIA', 'The upstream media is unavailable.', 404)
                  : status === 401 || status === 403
                    ? new MediaError('RESTRICTED_MEDIA', 'The upstream media is restricted.', 403)
                    : status === 429
                      ? new MediaError('RATE_LIMITED', 'The upstream media source is busy.', 429)
                      : new MediaError('PROVIDER_FAILURE', 'The upstream media could not be streamed.', 502),
            );
            return;
          }

          const contentLength = Number(res.headers['content-length']);
          if (Number.isFinite(contentLength) && contentLength > maxStreamBytes) {
            res.destroy();
            done(new MediaError('RESOURCE_TOO_LARGE', 'This media exceeds the maximum allowed size.', 413));
            return;
          }

          const rawType = String(res.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
          if (rawType === 'text/html' || rawType === 'application/xhtml+xml') {
            res.destroy();
            done(new MediaError('INVALID_MEDIA', 'The source returned HTML instead of media.', 422));
            return;
          }

          const finalMime = rawType && rawType !== 'application/octet-stream' ? rawType : grant.mime;
          const safeFilename = sanitizeFilename(grant.filename, grant.filename.split('.').at(-1) ?? 'mp4');
          let bytesSent = 0;
          let checkedFirstChunk = false;
          let headersSent = false;

          const sendHeaders = () => {
            if (headersSent) return;
            headersSent = true;
            reply.hijack();
            reply.raw.writeHead(status, {
              'Content-Type': finalMime,
              ...(Number.isFinite(contentLength) && contentLength >= 0 ? { 'Content-Length': String(contentLength) } : {}),
              ...(res.headers['content-range'] ? { 'Content-Range': String(res.headers['content-range']) } : {}),
              ...(res.headers['accept-ranges'] ? { 'Accept-Ranges': String(res.headers['accept-ranges']) } : { 'Accept-Ranges': 'none' }),
              'Content-Disposition': `${mode === 'preview' ? 'inline' : 'attachment'}; filename="${safeFilename}"`,
              'Cache-Control': 'private, no-store',
              'X-Content-Type-Options': 'nosniff',
              'Referrer-Policy': 'no-referrer',
              'X-Robots-Tag': 'noindex, nofollow',
            });
          };

          res.on('data', (chunk: Buffer) => {
            if (finished) return;
            bytesSent += chunk.length;
            if (bytesSent > maxStreamBytes) {
              res.destroy();
              if (!headersSent) {
                done(new MediaError('RESOURCE_TOO_LARGE', 'This media exceeded the maximum allowed size.', 413));
              } else {
                reply.raw.destroy();
                done();
              }
              return;
            }
            if (!checkedFirstChunk) {
              checkedFirstChunk = true;
              if (looksLikeHtml(chunk)) {
                res.destroy();
                done(new MediaError('INVALID_MEDIA', 'The source returned HTML instead of valid media.', 422));
                return;
              }
              sendHeaders();
            }
            if (!reply.raw.write(chunk)) {
              res.pause();
              reply.raw.once('drain', () => res.resume());
            }
          });

          res.on('end', () => {
            if (finished) return;
            if (!headersSent) sendHeaders();
            streamSuccess++;
            streamBytesTotal += bytesSent;
            reply.raw.end();
            done();
          });

          res.on('error', () => {
            if (finished) return;
            if (!headersSent) {
              done(new MediaError('PROVIDER_FAILURE', 'Upstream media stream failed.', 502));
            } else {
              reply.raw.destroy();
              done();
            }
          });
        },
      );

      upstreamReq.on('error', () => {
        done(new MediaError('PROVIDER_FAILURE', 'Could not connect to media source.', 502));
      });
      upstreamReq.end();
    });
  };

  return {
    registerGrant,
    streamGrant,
    metrics: (): DeliveryMetrics => {
      cleanup();
      return {
        streamSuccess,
        streamFailure,
        streamBytesTotal,
        activeGrants: grants.size,
      };
    },
  };
}
