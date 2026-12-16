import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';

export default async function NotFound() {
  const t = await getTranslations();
  const locale = await getLocale();

  return (
    <div className="page-shell" role="alert">
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.description')}</p>
      <Link href={`/${locale}`}>{t('notFound.goHome')}</Link>
    </div>
  );
}
