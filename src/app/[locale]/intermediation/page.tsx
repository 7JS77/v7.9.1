import { locales, type Locale } from '@/lib/i18n';
import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import IntermediationClient from '@/components/IntermediationClient';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: Locale };
}): Promise<Metadata> {
  const titles: Record<Locale, string> = {
    de: 'Vermittlungsunterstützung',
    en: 'Intermediation Support',
    es: 'Apoyo de Intermediación',
  };
  return { title: titles[locale] };
}

export default async function IntermediationPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  unstable_setRequestLocale(locale);
  return <IntermediationClient />;
}
