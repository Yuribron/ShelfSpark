import { getRequestConfig } from 'next-intl/server';
import { mergeMessageCatalogs } from './catalog';
import { defaultLocale, isLocale } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const rawLocale = await requestLocale;
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const fallbackMessages = (await import('../../messages/en.json')).default;
  const localizedMessages = (await import(`../../messages/${locale}.json`)).default;

  return {
    locale,
    messages:
      locale === defaultLocale
        ? localizedMessages
        : mergeMessageCatalogs(fallbackMessages, localizedMessages),
  };
});
