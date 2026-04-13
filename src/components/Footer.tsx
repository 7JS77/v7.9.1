/**
 * Footer.tsx
 *
 * CHANGED FROM v7.0:
 * - Removed logoB64 prop — logo now served as static /logo.jpg
 */
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { Locale } from '@/lib/i18n';

interface FooterProps {
  locale: Locale;
}

export default function Footer({ locale }: FooterProps) {
  const t = useTranslations('footer');
  const nt = useTranslations('nav');

  return (
    <footer className="bg-ink border-t border-border-default pt-16 pb-8 px-4 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Top grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10 pb-10 border-b border-border-subtle">
          {/* Brand */}
          <div>
            <Link href={`/${locale}`} className="flex items-center gap-3 mb-4">
              <img
                src="/logo.jpg"
                alt="Aurexon GmbH Logo"
                width={26}
                height={23}
                className="object-contain"
                loading="lazy"
              />
              <span className="font-display text-xl font-medium tracking-wide leading-none">
                Aurexon <strong className="text-gold font-medium">GmbH</strong>
              </span>
            </Link>
            <p className="text-xs text-text-tertiary leading-relaxed max-w-56">{t('tagline')}</p>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-bold tracking-ultra uppercase text-text-secondary mb-4">{t('platform')}</h4>
            <ul className="flex flex-col gap-2.5 list-none">
              {[
                { href: '/intermediation', label: nt('intermediation') },
                { href: '/markets',        label: t('markets') },
                { href: '/intelligence',   label: t('intelligence') },
                { href: '/contact',        label: t('contact') },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={`/${locale}${href}`}
                    className="text-xs text-text-tertiary hover:text-gold transition-colors duration-fast"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-bold tracking-ultra uppercase text-text-secondary mb-4">{t('legal')}</h4>
            <ul className="flex flex-col gap-2.5 list-none">
              {[
                { href: '/impressum',          label: t('impressum') },
                { href: '/datenschutz',        label: t('datenschutz') },
                { href: '/agb',                label: t('agb') },
                { href: '/haftungsausschluss', label: t('haftung') },
                { href: '/incoterms',          label: t('incoterms') },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={`/${locale}${href}`}
                    className="text-xs text-text-tertiary hover:text-gold transition-colors duration-fast"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold tracking-ultra uppercase text-text-secondary mb-4">{t('contactTitle')}</h4>
            <ul className="flex flex-col gap-3 list-none">
              <li className="text-xs text-text-tertiary leading-relaxed">{t('address')}</li>
              <li>
                <a
                  href="mailto:office@aurexon.at"
                  className="text-xs text-text-tertiary hover:text-gold transition-colors"
                >
                  office@aurexon.at
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-tertiary">
            © {new Date().getFullYear()} Aurexon GmbH · Wien · {t('rights')}
          </p>
          <p className="text-xs text-text-tertiary font-mono text-center md:text-right max-w-xl leading-relaxed">
            {t('disclaimer')}
          </p>
        </div>
      </div>
    </footer>
  );
}
