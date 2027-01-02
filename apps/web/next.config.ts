import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const isVercel = process.env.VERCEL === '1';

function resolveSafeApiOrigin(raw: string | undefined, runningOnVercel: boolean): string {
  const trimmed = (raw ?? '').trim().replace(/\/$/, '');
  if (!trimmed) {
    return runningOnVercel ? '' : 'http://127.0.0.1:4000';
  }
  if (!runningOnVercel) return trimmed;
  // On Vercel, external /api/* proxying requires explicit opt-in (VIDLOAD_EXTERNAL_API_ENABLED=true)
  // so an unprovisioned domain like https://api.vidload.in never breaks built-in Next.js /api/* handlers
  // with 502 DNS_HOSTNAME_NOT_FOUND.
  if (process.env.VIDLOAD_EXTERNAL_API_ENABLED !== 'true') return '';
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase();
    const isPlaceholder =
      host.endsWith('.invalid') ||
      host.endsWith('.example') ||
      host === 'example.com' ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1';
    if (u.protocol !== 'https:' || isPlaceholder) return '';
    return u.origin;
  } catch {
    return '';
  }
}

const apiOrigin = resolveSafeApiOrigin(process.env.VIDLOAD_API_ORIGIN, isVercel);
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';
const isDev = process.env.NODE_ENV !== 'production';
const apiCspOrigin = apiOrigin ? ` ${apiOrigin}` : '';
const fixtureOrigin = isDev ? ' http://127.0.0.1:4001' : '';
const wsOrigin = isDev ? ' ws://127.0.0.1:3000' : '';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: true,
  transpilePackages: ['@vidload/shared'],
  outputFileTracingRoot: workspaceRoot,
  turbopack: {
    root: workspaceRoot,
  },
  experimental: {
    globalNotFound: true,
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.vidload.in' }],
        destination: 'https://vidload.in/:path*',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    if (!apiOrigin) return [];
    // Run beforeFiles when an active API origin is configured (local Fastify :4000, or explicit Vercel opt-in).
    // When apiOrigin is empty on Vercel, built-in App Router /api/* route handlers execute natively.
    return {
      beforeFiles: [{ source: '/api/:path*', destination: `${apiOrigin}/:path*` }],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    const securityHeaders = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      {
        key: 'Content-Security-Policy',
        value:
          `default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:${isDev ? " 'unsafe-eval'" : ''}; ` +
          `worker-src 'self' blob:; ` +
          `style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:${apiCspOrigin}${fixtureOrigin}; ` +
          `media-src 'self' blob: https:${apiCspOrigin}${fixtureOrigin}; connect-src 'self' blob: https:${apiCspOrigin}${fixtureOrigin}${wsOrigin}; ` +
          `object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`,
      },
    ];
    if (!allowIndexing) {
      securityHeaders.unshift({ key: 'X-Robots-Tag', value: 'noindex, nofollow' });
    }
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
