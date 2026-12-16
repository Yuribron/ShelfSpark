import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import ru from '../../messages/ru.json';
import { mergeMessageCatalogs } from './catalog';
import { isLocale } from './routing';

function flattenKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];

  return Object.entries(value).flatMap(([key, child]) =>
    flattenKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('translation catalogs', () => {
  it('have matching keys in English and Russian', () => {
    expect(flattenKeys(en).sort()).toEqual(flattenKeys(ru).sort());
  });

  it.each([
    ['en', en],
    ['ru', ru],
  ] as const)('contains non-empty user-facing strings in %s', (_locale, catalog) => {
    for (const key of flattenKeys(catalog)) {
      const value = key.split('.').reduce<unknown>((current, part) => {
        if (typeof current !== 'object' || current === null) return undefined;
        return (current as Record<string, unknown>)[part];
      }, catalog);
      expect(value, key).toEqual(expect.any(String));
      expect(String(value).trim(), key).not.toBe('');
    }
  });

  it('falls back to English for missing localized messages', () => {
    const merged = mergeMessageCatalogs(
      { common: { title: 'English title', help: 'English help' }, footer: 'English footer' },
      { common: { title: 'Заголовок' } },
    );

    expect(merged).toEqual({
      common: { title: 'Заголовок', help: 'English help' },
      footer: 'English footer',
    });
  });

  it('accepts only supported public locales', () => {
    expect(isLocale('en')).toBe(true);
    expect(isLocale('ru')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});
