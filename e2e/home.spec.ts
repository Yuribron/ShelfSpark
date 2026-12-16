import { expect, test } from '@playwright/test';

test('English home exposes the honest, localized preview UI', async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  const response = await page.goto('/en');

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('ShelfSpark');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Product visual content workspace — early preview',
  );
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(
    page.getByRole('heading', { name: 'Create product visuals with confidence.' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Preview interface' })).toBeVisible();

  const mainNavigation = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(mainNavigation.getByRole('link', { name: 'Home' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(mainNavigation.getByText('Projects')).toBeVisible();
  await expect(mainNavigation.getByText('Settings')).toBeVisible();
  await expect(mainNavigation.getByRole('link')).toHaveCount(1);

  await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.getByRole('button', { name: 'Create your first project' })).toBeDisabled();
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('language switcher navigates between supported locales', async ({ page }) => {
  await page.goto('/en');

  await page.getByRole('navigation', { name: 'Language' }).getByRole('link', { name: 'Русский' }).click();
  await expect(page).toHaveURL(/\/ru\/?$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', { name: 'Предварительный интерфейс' })).toBeVisible();

  await page.getByRole('navigation', { name: 'Язык' }).getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/?$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('root route defaults to English and remembers an explicitly selected Russian locale', async ({
  page,
}) => {
  await page.setExtraHTTPHeaders({ 'accept-language': 'en' });
  await page.goto('/');
  await expect(page).toHaveURL(/\/en\/?$/);

  await page.goto('/ru');
  await page.goto('/');
  await expect(page).toHaveURL(/\/ru\/?$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('unknown paths return localized 404 pages instead of the home page', async ({ page }) => {
  const localizedResponse = await page.goto('/en/not-a-page');
  expect(localizedResponse?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();

  await page.setExtraHTTPHeaders({ 'accept-language': 'ru' });
  await page.goto('/ru');

  const unknownLocaleResponse = await page.goto('/de');
  expect(unknownLocaleResponse?.status()).toBe(404);
  await expect(page).toHaveURL(/\/de\/?$/);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to home page' })).toHaveAttribute('href', '/en');
  await expect(page.getByRole('heading', { name: 'Страница не найдена' })).toHaveCount(0);
});

test('skip link transfers keyboard focus to main content', async ({ page }) => {
  await page.goto('/en');
  await page.keyboard.press('Tab');

  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveCSS('outline-style', 'solid');

  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(
    page.getByRole('navigation', { name: 'Language' }).getByRole('link', { name: 'Русский' }),
  ).toBeFocused();
});

test('pseudo-localized content fits a 375px viewport without horizontal overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/en');

  await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();

    while (node) {
      if (node.nodeValue?.trim()) {
        node.nodeValue = node.nodeValue.replace(/[aeiou]/gi, '$&$&');
      }
      node = walker.nextNode();
    }
  });

  const overflow = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    overflowingElements: [...document.querySelectorAll('body *')]
      .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 1)
      .map((element) => element.tagName.toLowerCase()),
  }));

  expect(overflow.documentWidth).toBeLessThanOrEqual(overflow.viewportWidth);
  expect(overflow.overflowingElements).toEqual([]);
});
