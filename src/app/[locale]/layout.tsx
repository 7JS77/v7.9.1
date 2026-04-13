import { unstable_setRequestLocale } from 'next-intl/server';
/**
 * [locale]/layout.tsx — Locale-scoped root layout
 *
 * FIX v7.1.1: Added `generateStaticParams` — this is REQUIRED for any dynamic
 * segment ([locale]) when the page is NOT `force-dynamic`. Without it Next.js
 * does not know which locale values to pre-render at build time, so the build
 * produces zero pages and Vercel returns 404 for every route.
 *
 * Other changes from v7.0:
 * - Removed `readFileSync` logo loading → static /logo.jpg
 * - Removed `force-dynamic` from layout (scoped to markets/intelligence pages)
 * - Title template for consistent "Page | Aurexon GmbH" format
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { locales, isValidLocale, type Locale } from '@/lib/i18n';
import { CookieProvider } from '@/contexts/CookieContext';
import { ToastProvider } from '@/components/ui/Toast';
import Navigation from '@/components/Navigation';
import LegalBanner from '@/components/LegalBanner';
import PriceTicker from '@/components/PriceTicker';
import CookieConsent from '@/components/CookieConsent';
import Footer from '@/components/Footer';
import '@/app/globals.css';

// ── CRITICAL: Tell Next.js which [locale] values exist at build time ──────────
// Without this, the build produces no pages and every route returns 404.
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  if (!isValidLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: {
      default: t('title'),
      template: `%s | Aurexon GmbH`,
    },
    description: t('description'),
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://aurexon.at'),
    icons: {
      icon: '/favicon.ico',
      shortcut: '/favicon.ico',
    },
    openGraph: {
      title: t('title'),
      description: t('description'),
      type: 'website',
      locale: locale === 'de' ? 'de_AT' : locale,
      siteName: 'Aurexon GmbH',
    },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        de: '/de',
        en: '/en',
        es: '/es',
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const { locale } = params;
  unstable_setRequestLocale(locale);
  if (!isValidLocale(locale)) notFound();

  const messages = await getMessages();

  return (
    <html
      lang={locale === 'de' ? 'de-AT' : locale}
      className="scroll-smooth"
      suppressHydrationWarning
    >
      <body className="bg-ink text-text-primary" suppressHydrationWarning>
        <NextIntlClientProvider messages={messages} locale={locale}>
          <CookieProvider>
            <ToastProvider>
              <a href="#main-content" className="skip-link">
                {locale === 'de'
                  ? 'Zum Hauptinhalt springen'
                  : locale === 'es'
                    ? 'Saltar al contenido'
                    : 'Skip to main content'}
              </a>

              <LegalBanner />
              <Navigation locale={locale as Locale} />
              <PriceTicker />

              <main id="main-content" className="pt-[138px]" tabIndex={-1}>
                {children}
              </main>

              <Footer locale={locale as Locale} />
              <CookieConsent />
            </ToastProvider>
          </CookieProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
