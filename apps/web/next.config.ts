import type { NextConfig } from 'next';

const apiOrigin = (process.env.VIDLOAD_API_ORIGIN ?? 'http://127.0.0.1:4000').replace(/\/$/, '');
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';
const isDev = process.env.NODE_ENV !== 'production';
const fixtureOrigin = isDev ? ' http://127.0.0.1:4001' : '';
const wsOrigin = isDev ? ' ws://127.0.0.1:3000' : '';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: true,
  transpilePackages: ['@vidload/shared'],
  experimental: {
    globalNotFound: true,
  },
  async rewrites() {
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
          `style-src 'self' 'unsafe-inline'; img-src 'self' data: ${apiOrigin}${fixtureOrigin}; ` +
          `media-src 'self' ${apiOrigin}${fixtureOrigin}; connect-src 'self' ${apiOrigin}${wsOrigin}; ` +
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
