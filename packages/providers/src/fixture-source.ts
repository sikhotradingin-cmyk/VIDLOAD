/** LOCAL LAB ONLY: real original files plus explicitly simulated source failures. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AddressInfo } from 'node:net';

const mime: Record<string, string> = { mp4: 'video/mp4', wav: 'audio/wav', png: 'image/png' };
export async function startFixtureSource(port = 0) {
  if (process.env.NODE_ENV === 'production') throw new Error('The local fixture source is prohibited in production.');
  const secret = randomBytes(32);
  const stats = { reads: 0, deliveredBytes: 0 };
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const sign = (path: string, expiry: number) => createHmac('sha256', secret).update(`${path}\n${expiry}`).digest('hex');
  const server = createServer(async (req, res) => {
    const u = new URL(req.url ?? '/', 'http://fixture.invalid');
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    if (req.method !== 'GET') { res.writeHead(405).end(); return; }
    const delivery = u.pathname.startsWith('/delivery/');
    if (delivery) {
      const expiry = Number(u.searchParams.get('expires'));
      const provided = Buffer.from(u.searchParams.get('sig') ?? '', 'hex');
      const expected = Buffer.from(sign(u.pathname, expiry), 'hex');
      if (!Number.isInteger(expiry) || expiry < Date.now() || expiry > Date.now() + 61000 || provided.length !== expected.length || !timingSafeEqual(provided, expected)) { res.writeHead(403).end(); return; }
    } else {
      stats.reads++;
      const failure = u.pathname.split('/').at(-1)?.split('.')[0];
      if (failure === 'expired') { res.writeHead(410).end(); return; }
      if (failure === 'restricted') { res.writeHead(403).end(); return; }
      if (failure === 'unavailable') { res.writeHead(404).end(); return; }
      if (failure === 'redirect') { res.writeHead(302, { Location: '/media/original.mp4' }).end(); return; }
      if (failure === 'redirect-loop') { res.writeHead(302, { Location: '/media/redirect-loop.mp4' }).end(); return; }
      if (failure === 'malicious-redirect') { res.writeHead(302, { Location: 'http://169.254.169.254/latest/meta-data/' }).end(); return; }
      if (failure === 'timeout') { const timer = setTimeout(() => { timers.delete(timer); res.writeHead(504).end(); }, 1500); timers.add(timer); return; }
      if (failure === 'oversized') { res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': 100_000_000 }).end(); return; }
      if (failure === 'chunked-oversized') { res.writeHead(200, { 'Content-Type': 'video/mp4' }); res.end(Buffer.alloc(2_100_000)); return; }
      if (failure === 'bad-mime') { res.writeHead(200, { 'Content-Type': 'video/mp4' }).end('<html>Not media</html>'); return; }
    }
    const filename = u.pathname.split('/').at(-1) ?? '';
    if (!/^original\.(mp4|wav|png)$/.test(filename) || !/^\/(media|delivery)\/original\./.test(u.pathname)) { res.writeHead(404).end(); return; }
    try {
      const bytes = await readFile(resolve('tests/fixtures/media', filename));
      res.writeHead(200, { 'Content-Type': mime[filename.split('.').at(-1)!], 'Content-Length': bytes.length,
        ...(delivery && !filename.endsWith('.png') ? { 'Content-Disposition': `attachment; filename="vidload-${filename}"` } : {}) });
      if (delivery) stats.deliveredBytes += bytes.length;
      res.end(bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise<void>(resolve => server.listen(port, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { origin, stats,
    signedUrl(filename: string, expiry = Date.now() + 60000) {
      if (!/^original\.(mp4|wav|png)$/.test(filename)) throw new Error('Unregistered fixture');
      const path = `/delivery/${filename}`;
      return { url: `${origin}${path}?expires=${expiry}&sig=${sign(path, expiry)}`, expiresAt: new Date(expiry).toISOString() };
    },
    async close() { timers.forEach(clearTimeout); server.closeAllConnections(); await new Promise<void>((resolve, reject) => server.close(e => e ? reject(e) : resolve())); }
  };
}
