import type { NextConfig } from 'next';

/**
 * /api/auth/* is proxied to krishihaat-server so BetterAuth's cookies are FIRST-PARTY on this origin (ARCHITECTURE section 4, Option A).
 * All other API calls go straight from the browser to NEXT_PUBLIC_API_URL with a Bearer JWT.
 */
const apiOrigin = (process.env.API_ORIGIN ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000').replace(/\/+$/, '');

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    return [{ source: '/api/auth/:path*', destination: `${apiOrigin}/api/auth/:path*` }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};
export default config;
