import http from 'node:http';
import https from 'node:https';
import { lookup } from 'node:dns/promises';
import ipaddr from 'ipaddr.js';
import { MediaError } from '@vidload/shared';

export function isPublicAddress(address: string): boolean {
  try { return ipaddr.process(address).range() === 'unicast'; } catch { return false; }
}
export type FetchPolicy = { allowedHosts: readonly string[]; maxBytes: number; timeoutMs: number; maxRedirects?: number; fixtureOrigin?: string;
  authorization?: string; accept?: string; readHttpErrors?: boolean };
export function validateDestination(url: URL, policy: FetchPolicy): boolean {
  if (url.username || url.password || url.hash) return false;
  // Only the explicitly constructed loopback fixture origin can use HTTP/private networking.
  if (policy.fixtureOrigin && url.origin === policy.fixtureOrigin && url.hostname === '127.0.0.1' && url.protocol === 'http:') return true;
  return url.protocol === 'https:' && (!url.port || url.port === '443') && policy.allowedHosts.includes(url.hostname);
}
export async function safeRead(input: string, policy: FetchPolicy): Promise<{ bytes: Buffer; mime: string; finalUrl: string; status: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), policy.timeoutMs);
  timer.unref();
  try {
    let u = new URL(input);
    const credentialOrigin = u.origin;
    for (let hop = 0; hop <= (policy.maxRedirects ?? 2); hop++) {
      if (!validateDestination(u, policy)) throw new MediaError('UNSAFE_DESTINATION', 'The source destination was rejected.');
      const fixture = u.origin === policy.fixtureOrigin;
      const records = fixture ? [{ address: '127.0.0.1', family: 4 }] : await Promise.race([
        lookup(u.hostname, { all: true, verbatim: true }),
        new Promise<never>((_, reject) => controller.signal.addEventListener('abort', () => reject(new MediaError('PROVIDER_TIMEOUT', 'The source timed out.', 504)), { once: true }))
      ]);
      if (controller.signal.aborted) throw new MediaError('PROVIDER_TIMEOUT', 'The source timed out.', 504);
      if (!records.length || (!fixture && records.some(r => !isPublicAddress(r.address)))) throw new MediaError('UNSAFE_DESTINATION', 'Private or reserved network addresses are blocked.');
      const pinned = records[0];
      const result = await new Promise<{ bytes: Buffer; mime: string; status: number; location?: string }>((resolve, reject) => {
        const request = (u.protocol === 'https:' ? https : http).request(u, {
          method: 'GET', agent: false, family: pinned.family, signal: controller.signal,
          headers: { Accept: policy.accept ?? 'video/mp4,audio/wav,image/png', 'Accept-Encoding': 'identity', 'User-Agent': 'VIDLOAD-Authorized-POC/0.1',
            ...(policy.authorization && u.origin === credentialOrigin ? { Authorization: policy.authorization } : {}) },
          lookup: (_host, _options, cb) => cb(null, pinned.address, pinned.family)
        }, response => {
          const status = response.statusCode ?? 502;
          if ([301, 302, 303, 307, 308].includes(status) && response.headers.location) {
            response.destroy(); resolve({ bytes: Buffer.alloc(0), mime: '', status, location: response.headers.location }); return;
          }
          const failure = status === 410 ? new MediaError('EXPIRED_MEDIA', 'This media has expired.', 410)
            : [401, 403].includes(status) ? new MediaError('RESTRICTED_MEDIA', 'This media is private or restricted.', 403)
            : status === 404 ? new MediaError('UNAVAILABLE_MEDIA', 'This media is unavailable.', 404)
            : status !== 200 ? new MediaError('PROVIDER_FAILURE', 'The source could not provide this media.', 502) : undefined;
          if (failure && !policy.readHttpErrors) { response.destroy(); reject(failure); return; }
          if ((response.headers['content-encoding'] && response.headers['content-encoding'] !== 'identity') || Number(response.headers['content-length']) > policy.maxBytes) {
            response.destroy(); reject(new MediaError('RESOURCE_TOO_LARGE', 'This resource exceeds the permitted size.', 413)); return;
          }
          let total = 0;
          const chunks: Buffer[] = [];
          response.on('data', (chunk: Buffer) => {
            total += chunk.length;
            if (total > policy.maxBytes) { response.destroy(); reject(new MediaError('RESOURCE_TOO_LARGE', 'This resource exceeds the permitted size.', 413)); }
            else chunks.push(chunk);
          });
          response.on('end', () => resolve({ bytes: Buffer.concat(chunks), mime: String(response.headers['content-type'] ?? '').split(';')[0], status }));
          response.on('error', reject);
        });
        request.on('error', reject); request.end();
      });
      if (result.location) { u = new URL(result.location, u); continue; }
      return { bytes: result.bytes, mime: result.mime, finalUrl: u.toString(), status: result.status };
    }
    throw new MediaError('UNSAFE_DESTINATION', 'The source redirected too many times.');
  } catch (e) {
    if (controller.signal.aborted) throw new MediaError('PROVIDER_TIMEOUT', 'The source timed out. Try again later.', 504);
    if (e instanceof MediaError) throw e;
    throw new MediaError('PROVIDER_FAILURE', 'The source could not be reached.', 502);
  } finally { clearTimeout(timer); }
}
export function detectFormat(bytes: Buffer, claimedMime: string): { mime: string; extension: string } {
  const mime = bytes.length >= 12 && bytes.toString('ascii', 4, 8) === 'ftyp' ? 'video/mp4'
    : bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WAVE' ? 'audio/wav'
    : bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? 'image/png' : '';
  if (!mime || claimedMime !== mime) throw new MediaError('INVALID_MEDIA', 'The source returned an unsupported or mismatched media type.', 422);
  return { mime, extension: mime === 'video/mp4' ? 'mp4' : mime === 'audio/wav' ? 'wav' : 'png' };
}
