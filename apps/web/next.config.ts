import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const explicitApiOrigin = (process.env.VIDLOAD_API_ORIGIN ?? '').trim().replace(/\/$/, '');
const isVercel = process.env.VERCEL === '1';
// On Vercel Services, top-level vercel.json routes /api/* directly to the api service (zero localhost dependency).
// Locally or on standalone frontend deployments, proxy /api/* to VIDLOAD_API_ORIGIN (or loopback 4000 locally).
const apiOrigin = explicitApiOrigin || (isVercel ? '' : 'http://127.0.0.1:4000');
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
  async rewrites() {
    if (!apiOrigin) return [];
    return [{ source: '/api/:path*', destination: `${apiOrigin}/:path*` }];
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
          `default-src 'self'; script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}; ` +
          `style-src 'self' 'unsafe-inline'; img-src 'self' data: https:${apiCspOrigin}${fixtureOrigin}; ` +
          `media-src 'self' https:${apiCspOrigin}${fixtureOrigin}; connect-src 'self'${apiCspOrigin}${wsOrigin}; ` +
          `frame-ancestors 'none'; base-uri 'self'; form-action 'self'`,
      },
    ];
    if (!allowIndexing) {
      securityHeaders.unshift({ key: 'X-Robots-Tag', value: 'noindex, nofollow' });
    }
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
