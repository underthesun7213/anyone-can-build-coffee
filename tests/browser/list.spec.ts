// List page in a real browser (plans 04, 08 and 13): what the page tests can't see.

import { expect, test } from '@playwright/test';
import { blockTiles, LISTED } from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await blockTiles(page);
  await page.goto('/en/');
  await expect(page.locator('[data-map]')).toHaveAttribute('data-state', 'ready');
});

const card = (page: import('@playwright/test').Page, id: string) => page.locator(`.cafe-card[data-cafe-id="${id}"]`);
const pin = (page: import('@playwright/test').Page, name: string) => page.locator(`.leaflet-marker-icon[title="${name}"]`);

test.describe('layout (plan 13)', () => {
  test('is one screen: the page never scrolls, the list scrolls in its own box', async ({ page }) => {
    const sizes = await page.evaluate(() => ({ doc: document.documentElement.scrollHeight, view: innerHeight }));
    expect(sizes.doc).toBeLessThanOrEqual(sizes.view);
    await expect(page.locator('.list-panel')).toHaveCSS('overflow-y', 'auto');
    await expect(page.locator('h1')).toHaveText(/5 cafes with an espresso machine/);
  });

  test('puts the map beside the list on a computer and above it on a phone', async ({ page }, info) => {
    const map = (await page.locator('[data-map]').boundingBox())!;
    const list = (await page.locator('.list-panel').boundingBox())!;
    if (info.project.name === 'computer') {
      expect(map.x).toBeGreaterThanOrEqual(list.x + list.width - 1);
      expect(map.height).toBeGreaterThan(600);
    } else {
      expect(map.y + map.height).toBeLessThanOrEqual(list.y + 1);
      // The first cafe is on the first screen, below the map.
      await expect(page.locator('.cafe-card').first()).toBeInViewport();
    }
  });

  test('lists only cafes with a machine, one pin each', async ({ page }) => {
    await expect(page.locator('.cafe-card')).toHaveCount(LISTED.length);
    await expect(page.locator('.leaflet-marker-icon')).toHaveCount(LISTED.length);
    await expect(card(page, 'sample-drip-house')).toHaveCount(0);
  });
});

test.describe('map', () => {
  test('lets one finger move the map on a phone', async ({ page }, info) => {
    test.skip(info.project.name !== 'phone', 'touch');
    // Leaflet adds this class only when dragging is on with touch; its CSS sets touch-action: none,
    // so a one-finger drag goes to the map instead of scrolling the page.
    await expect(page.locator('[data-map]')).toHaveClass(/leaflet-touch-drag/);
    await expect(page.locator('[data-map]')).toHaveCSS('touch-action', 'none');
    await expect(page.locator('.map-toggle, .map-hint')).toHaveCount(0);
  });

  test('moves by dragging on a computer', async ({ page }, info) => {
    test.skip(info.project.name !== 'computer', 'mouse drag');
    const map = page.locator('[data-map]');
    const pane = page.locator('.leaflet-map-pane');
    const before = await pane.getAttribute('style');
    const box = (await map.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2 + 60, { steps: 8 });
    await page.mouse.up();
    await expect.poll(() => pane.getAttribute('style')).not.toBe(before);
  });

  test('zooms with the wheel on a computer, without scrolling the page', async ({ page }, info) => {
    test.skip(info.project.name !== 'computer', 'no mouse wheel on a phone');
    const zoomOut = page.locator('.leaflet-control-zoom-out');
    const box = (await page.locator('[data-map]').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const scale = () => page.locator('.leaflet-tile-container').first().evaluate((el) => el.closest('.leaflet-tile-pane')!.innerHTML.length);
    const before = await scale();
    await page.mouse.wheel(0, -400);
    await expect.poll(scale).not.toBe(before);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(zoomOut).toBeVisible();
  });

  test('picking a pin highlights its row, scrolls it into view and keeps the pin marked', async ({ page }) => {
    // The last cafe in the list, so the list has to scroll to it.
    const last = await page.locator('.cafe-card').last();
    const id = (await last.getAttribute('data-cafe-id'))!;
    const name = (await last.locator('.cafe-name').textContent())!.trim();
    await pin(page, name).dispatchEvent('click');
    await expect(card(page, id)).toHaveAttribute('data-active', 'true');
    await expect(card(page, id)).toBeInViewport();
    await expect(pin(page, name)).toHaveClass(/is-picked/);
    await expect(page.locator('.leaflet-popup')).toContainText(name);

    // Picking another pin moves the mark.
    const firstName = (await page.locator('.cafe-card .cafe-name').first().textContent())!.trim();
    await pin(page, firstName).dispatchEvent('click');
    await expect(pin(page, firstName)).toHaveClass(/is-picked/);
    await expect(pin(page, name)).not.toHaveClass(/is-picked/);
    await expect(card(page, id)).toHaveAttribute('data-active', 'false');
  });

  test("hovering a row lifts its pin (computer)", async ({ page }, info) => {
    test.skip(info.project.name !== 'computer', 'no hover on a phone');
    const first = page.locator('.cafe-card').first();
    const name = (await first.locator('.cafe-name').textContent())!.trim();
    await first.hover();
    await expect(pin(page, name)).toHaveClass(/is-active/);
    await page.mouse.move(5, 5);
    await expect(pin(page, name)).not.toHaveClass(/is-active/);
  });
});

test.describe('filter', () => {
  test('shows only cafes with the chosen method, on the list and the map, and clears', async ({ page }) => {
    await page.getByRole('button', { name: 'Filter' }).click();
    const dialog = page.locator('[data-filter-dialog]');
    await expect(dialog).toBeVisible();
    await dialog.getByText('Hand drip', { exact: false }).click();
    await expect(dialog.locator('[data-apply]')).toHaveText('Show 2 cafes');
    await dialog.locator('[data-apply]').click();
    await expect(dialog).toBeHidden();
    await expect(page.locator('.cafe-card:visible')).toHaveCount(2);
    await expect(page.locator('[data-count]')).toHaveText('2 cafes');
    await expect(page.locator('.leaflet-marker-icon')).toHaveCount(2);
    await expect(page.locator('[data-filter-count]')).toHaveText('1');

    await page.getByRole('button', { name: 'Filter' }).click();
    await dialog.locator('[data-clear-filters]').click();
    await expect(page.locator('.cafe-card:visible')).toHaveCount(LISTED.length);
    await expect(page.locator('.leaflet-marker-icon')).toHaveCount(LISTED.length);
  });

  // Found a bug on first run: Escape applied the filter in Chromium (fixed in src/client/list.ts).
  test('closes without changing anything on Escape', async ({ page }, info) => {
    test.skip(info.project.name !== 'computer', 'keyboard');
    await page.getByRole('button', { name: 'Filter' }).click();
    await page.locator('[data-filter-dialog]').getByText('Hand drip', { exact: false }).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('.cafe-card:visible')).toHaveCount(LISTED.length);
    await expect(page.locator('[data-filter-count]')).toBeHidden();
    // Opening it again shows what the list shows, not the cancelled choice.
    await page.getByRole('button', { name: 'Filter' }).click();
    await expect(page.locator('input[name="method"][value="hand_drip"]')).not.toBeChecked();
  });
});

test.describe('near me', () => {
  test.use({ geolocation: { latitude: 35.6626, longitude: 139.6991 }, permissions: ['geolocation'] });

  test('sorts nearest first with distances, then back by station', async ({ page }) => {
    const order = () => page.locator('.cafe-card').evaluateAll((cards) => cards.map((c) => (c as HTMLElement).dataset.cafeId));
    const byStation = await order();
    await page.getByRole('button', { name: 'Near me' }).click();
    await expect(page.locator('[data-status-line]')).toHaveText('Nearest first');
    await expect(page.locator('.cafe-card').first()).toHaveAttribute('data-cafe-id', 'sample-espresso-bar');
    await expect(page.locator('.cafe-card').first().locator('[data-distance]')).toHaveText(/\d+ m/);
    await expect(page.getByRole('button', { name: 'Near me' })).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: 'By station' }).click();
    expect(await order()).toEqual(byStation);
    await expect(page.locator('.cafe-card').first().locator('[data-distance]')).toHaveText('');
  });
});

test.describe('near me, location refused', () => {
  test.use({ permissions: [] });

  test('says location is off and keeps the station order', async ({ page }, info) => {
    test.skip(info.project.name !== 'computer', 'permission prompts differ by browser; checked in Chromium');
    await page.context().clearPermissions();
    await page.getByRole('button', { name: 'Near me' }).click();
    await expect(page.locator('[data-status-line]')).not.toHaveClass(/sr-only/);
    await expect(page.getByRole('button', { name: 'By station' })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('keyboard', () => {
  test('reaches the cafes before the map pins (plan 13)', async ({ page }, info) => {
    test.skip(info.project.name !== 'computer', 'Tab order is checked on the computer');
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const where = await page.evaluate(() => {
        const a = document.activeElement as HTMLElement;
        return a.closest('.list-panel') ? 'list' : a.closest('[data-map]') ? 'map' : 'other';
      });
      if (where !== 'other') {
        expect(where).toBe('list');
        return;
      }
    }
    throw new Error('Tab never reached the list or the map');
  });
});
