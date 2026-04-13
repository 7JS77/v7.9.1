import { locales, type Locale } from '@/lib/i18n';
import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import ContactPageClient from '@/components/ContactPageClient';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: Locale };
}): Promise<Metadata> {
  const titles: Record<Locale, string> = {
    de: 'Kontakt',
    en: 'Contact',
    es: 'Contacto',
  };
  return { title: titles[locale] };
}

export default async function ContactPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  unstable_setRequestLocale(locale);
  return <ContactPageClient />;
}
