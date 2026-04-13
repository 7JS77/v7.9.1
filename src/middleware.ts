/**
 * src/middleware.ts — v7.9
 *
 * Adds explicit '/' matcher as a defense-in-depth measure for Vercel Edge
 * cold-start scenarios where the regex lookahead may be evaluated lazily.
 *
 * The single negative-lookahead pattern already covers '/' but explicit
 * matching of the root path ensures the redirect runs even if Vercel's
 * Edge Network caches the matcher evaluation separately.
 *
 * Static assets (logo.jpg, favicon.ico, etc.) are excluded by the
 * .*\\..* pattern which matches any path segment containing a dot.
 */
import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['de', 'en', 'es'],
  defaultLocale: 'de',
  localePrefix: 'always',
});

export const config = {
  matcher: [
    // Explicit root path — ensures / → /de redirect fires on cold starts
    '/',
    // Explicit locale paths — defence-in-depth for [locale]/* routes
    '/(de|en|es)/:path*',
    // Catch-all: exclude API, Next.js internals, Vercel internals, static files
    '/((?!api|_next|_vercel|.*\\..*).*)',
  ],
};
