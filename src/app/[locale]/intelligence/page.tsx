import { unstable_setRequestLocale } from 'next-intl/server';
/**
 * /intelligence — News & market insights feed
 * Static page shell — live news is fetched client-side via SWR in <NewsGrid />
 * generateStaticParams: registers all locale routes at build time
 * NOTE: Do NOT add force-dynamic here — it conflicts with generateStaticParams()
 */

import { locales, type Locale } from '@/lib/i18n';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import NewsGrid from '@/components/NewsGrid';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: Locale };
}): Promise<Metadata> {
  const titles: Record<Locale, string> = {
    de: 'Intelligence & Marktinformationen',
    en: 'Intelligence & Market Insights',
    es: 'Inteligencia & Análisis de Mercado',
  };
  return { title: titles[locale] };
}

export default async function IntelligencePage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'intelligence' });

  return (
    <div className="px-4 md:px-12 py-20 max-w-7xl mx-auto">
      <div className="section-eyebrow">{t('eyebrow')}</div>
      <h1 className="section-title">{t('title')}</h1>
      <p className="section-subtitle">{t('subtitle')}</p>
      <NewsGrid />
    </div>
  );
}
