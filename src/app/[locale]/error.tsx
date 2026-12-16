'use client';

import { useTranslations } from 'next-intl';

type ErrorStateProps = {
  title: string;
  description: string;
  retryLabel: string;
  onRetry: () => void;
};

export function ErrorState({ title, description, retryLabel, onRetry }: ErrorStateProps) {
  return (
    <div className="page-shell" role="alert">
      <h1>{title}</h1>
      <p>{description}</p>
      <button type="button" onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  );
}

export default function Error({ reset }: { reset: () => void }) {
  const t = useTranslations();

  return (
    <ErrorState
      title={t('error.title')}
      description={t('error.description')}
      retryLabel={t('error.retry')}
      onRetry={reset}
    />
  );
}
