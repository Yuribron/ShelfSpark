import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { LocalizedLoadingBoundary } from '@/components/LoadingState';
import { isLocale, type Locale } from '@/i18n/routing';
import enMessages from '../../../messages/en.json';
import ruMessages from '../../../messages/ru.json';

type HomePageProps = { params: Promise<{ locale: string }> };

const loadingLabels: Record<Locale, string> = {
  en: enMessages.loading.title,
  ru: ruMessages.loading.title,
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return (
    <LocalizedLoadingBoundary label={loadingLabels[locale]}>
      <HomeContent locale={locale} />
    </LocalizedLoadingBoundary>
  );
}

async function HomeContent({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t('common.skipToContent')}
      </a>
      <header className="site-header">
        <span className="brand" aria-label={t('common.productName')}>
          {t('common.productName')}
        </span>
        <nav aria-label={t('common.mainNavigation')}>
          <Link className="nav-item nav-current" href={`/${locale}`} aria-current="page">
            {t('navigation.home')}
          </Link>
          <span className="nav-item nav-disabled" aria-disabled="true">
            {t('navigation.projects')}
            {' — '}
            <span className="coming-soon-tag">{t('home.comingSoon')}</span>
          </span>
          <span className="nav-item nav-disabled" aria-disabled="true">
            {t('navigation.settings')}
            {' — '}
            <span className="coming-soon-tag">{t('home.comingSoon')}</span>
          </span>
        </nav>
        <LanguageSwitcher />
      </header>
      <main id="main-content" className="page-shell" tabIndex={-1}>
        <section className="hero" aria-labelledby="page-title">
          <p className="eyebrow">{t('home.eyebrow')}</p>
          <h1 id="page-title">{t('home.title')}</h1>
          <p className="description">{t('home.description')}</p>
        </section>
        <section className="empty-state" aria-labelledby="empty-title">
          <div className="empty-icon" aria-hidden="true">✦</div>
          <h2 id="empty-title">{t('home.emptyTitle')}</h2>
          <p>{t('home.emptyDescription')}</p>
          <button type="button" disabled aria-disabled="true" className="btn-disabled">
            {t('home.createProject')}
          </button>
          <p className="status-note">{t('home.comingSoon')}</p>
        </section>
      </main>
    </>
  );
}
