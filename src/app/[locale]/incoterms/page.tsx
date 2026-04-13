import { locales, type Locale } from '@/lib/i18n';
import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import IncotermsClient from '@/components/IncotermsClient';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: Locale };
}): Promise<Metadata> {
  const titles: Record<Locale, string> = {
    de: 'Incoterms 2020',
    en: 'Incoterms 2020',
    es: 'Incoterms 2020',
  };
  return { title: titles[locale] };
}

export default async function IncotermsPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  unstable_setRequestLocale(locale);
  return <IncotermsClient />;
}
