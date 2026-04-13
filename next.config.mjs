/**
 * next.config.mjs — v7.5
 *
 * Key changes from v7.4:
 * - REMOVED output: 'standalone' — that setting is for Docker/Render/Railway
 *   only. It breaks Vercel deployment (Vercel cannot serve a standalone
 *   Node.js server bundle). Leave it absent for Vercel.
 * - REMOVED redirects() block — next-intl middleware with localePrefix:
 *   'always' already handles the / → /de redirect automatically. Having
 *   both caused a double-redirect on every root request.
 * - RESTORED full CSP security headers (were stripped by previous fix).
 * - All other settings preserved from v7.2.
 */
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/lib/i18n.ts');

const isDev = process.env.NODE_ENV === 'development';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // output: 'standalone' — DO NOT enable for Vercel.
  // Uncomment ONLY for Docker / self-hosted (Render, Railway, AWS) deployments.

  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [],
    formats: ['image/avif', 'image/webp'],
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options',  value: 'nosniff' },
          { key: 'X-Frame-Options',         value: 'DENY' },
          { key: 'X-XSS-Protection',        value: '1; mode=block' },
          { key: 'Referrer-Policy',          value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',       value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' ${isDev ? "'unsafe-eval' 'unsafe-inline'" : "'unsafe-inline'"}`,
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "img-src 'self' data: blob:",
              `connect-src 'self'${isDev ? ' wss://localhost:* ws://localhost:*' : ''}`,
              "frame-ancestors 'none'",
            ].join('; '),
          },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/api/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'no-store, must-revalidate' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
