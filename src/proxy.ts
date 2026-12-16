import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { defaultLocale, isLocale, locales } from './i18n/routing';

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
});

function getUnsupportedLocalePrefix(pathname: string): string | undefined {
  const encodedPrefix = pathname.split('/')[1];
  if (!encodedPrefix) return undefined;

  let prefix: string;
  try {
    prefix = decodeURIComponent(encodedPrefix);
  } catch {
    return undefined;
  }

  const localeLike = /^[a-z]{2}(?:-[a-z]{2})?$/i.test(prefix);
  return localeLike && !isLocale(prefix) ? prefix : undefined;
}

export default function proxy(request: NextRequest) {
  const unsupportedLocale = getUnsupportedLocalePrefix(request.nextUrl.pathname);

  if (unsupportedLocale) {
    const destination = request.nextUrl.clone();
    destination.pathname = `/${defaultLocale}${request.nextUrl.pathname}`;
    return NextResponse.rewrite(destination);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
