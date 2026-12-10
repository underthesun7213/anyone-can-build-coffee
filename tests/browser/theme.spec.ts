// The light/dark button (2026-12-11): light by default, dark when picked, remembered.

import { expect, test } from '@playwright/test';
import { blockTiles } from './helpers.ts';

test.use({ colorScheme: 'dark' }); // the device is in dark mode; the site still opens light

const bg = (page: import('@playwright/test').Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);

test('opens light even when the device is dark, and remembers dark once picked', async ({ page }) => {
  await blockTiles(page);
  await page.goto('/en/');
  const button = page.getByRole('button', { name: 'Dark mode' });
  expect(await bg(page)).toBe('rgb(255, 255, 255)');
  await expect(button).toHaveAttribute('aria-pressed', 'false');

  await button.click();
  expect(await bg(page)).toBe('rgb(31, 31, 31)');
  await expect(button).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  expect(await bg(page)).toBe('rgb(31, 31, 31)');
  await page.goto('/ja/about/');
  expect(await bg(page)).toBe('rgb(31, 31, 31)');
  await expect(page.getByRole('button', { name: 'ダークモード' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'ダークモード' }).click();
  await page.reload();
  expect(await bg(page)).toBe('rgb(255, 255, 255)');
});
