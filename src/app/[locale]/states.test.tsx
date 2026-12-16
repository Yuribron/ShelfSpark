import { NextIntlClientProvider } from 'next-intl';
import { createElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import enMessages from '../../../messages/en.json';
import ErrorBoundary, { ErrorState } from './error';
import { LocalizedLoadingBoundary, LoadingState } from '../../components/LoadingState';

describe('localized recovery states', () => {
  it('renders loading content as an accessible status', () => {
    const markup = renderToStaticMarkup(createElement(LoadingState, { label: 'Loading preview' }));

    expect(markup).toContain('role="status"');
    expect(markup).toContain('aria-label="Loading preview"');
    expect(markup).toContain('Loading preview');
  });

  it('shows its localized fallback when the boundary child suspends', () => {
    const pending = new Promise<void>(() => {});
    function PendingContent(): never {
      throw pending;
    }

    const markup = renderToString(
      <LocalizedLoadingBoundary label="Loading preview">
        <PendingContent />
      </LocalizedLoadingBoundary>,
    );

    expect(markup).toContain('role="status"');
    expect(markup).toContain('Loading preview');
  });

  it('renders a safe error message and retry action without exposing details', () => {
    const onRetry = vi.fn();
    const markup = renderToStaticMarkup(
      createElement(ErrorState, {
        title: 'Something went wrong',
        description: 'Please try again.',
        retryLabel: 'Try again',
        onRetry,
      }),
    );

    expect(markup).toContain('role="alert"');
    expect(markup).toContain('Something went wrong');
    expect(markup).toContain('Please try again.');
    expect(markup).toContain('Try again');
    expect(markup).not.toContain('stack');
  });

  it('uses localized messages in the Next.js error boundary', () => {
    const reset = vi.fn();
    const markup = renderToStaticMarkup(
      <NextIntlClientProvider locale="en" messages={enMessages} timeZone="UTC">
        <ErrorBoundary reset={reset} />
      </NextIntlClientProvider>,
    );

    expect(markup).toContain('Something went wrong');
    expect(markup).toContain('Try again');
  });
});
