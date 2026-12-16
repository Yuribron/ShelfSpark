'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

const LOCALES = ['en', 'ru'] as const;

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations('common');

  const labels = {
    en: t('english'),
    ru: t('russian'),
  };

  return (
    <nav className="language-switcher" aria-label={t('language')}>
      {LOCALES.map((nextLocale) => {
        const isCurrent = nextLocale === locale;

        return (
          <Link
            key={nextLocale}
            href={`/${nextLocale}`}
            className={`lang-btn ${isCurrent ? 'lang-active' : ''}`}
            aria-current={isCurrent ? 'page' : undefined}
          >
            {labels[nextLocale]}
          </Link>
        );
      })}
    </nav>
  );
}
