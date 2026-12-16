import { Suspense, type ReactNode } from 'react';

type LoadingStateProps = { label: string };

type LocalizedLoadingBoundaryProps = LoadingStateProps & { children: ReactNode };

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div className="page-shell" role="status" aria-label={label}>
      <div className="loading-spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function LocalizedLoadingBoundary({ label, children }: LocalizedLoadingBoundaryProps) {
  return <Suspense fallback={<LoadingState label={label} />}>{children}</Suspense>;
}
