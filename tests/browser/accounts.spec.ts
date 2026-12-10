// Sign-in, My list and the submit form in a real browser (plan 05).
// Google sign-in itself can't run in a test; "signed in" here is a made-up session
// (helpers.ts) against the stand-in Supabase. The real RLS rules are tested in tests/db.

import { expect, test } from '@playwright/test';
import { blockTiles, signIn } from './helpers.ts';

test.beforeEach(async ({ page }) => blockTiles(page));

test.describe('signed out', () => {
  test('cafe page offers "Sign in to save", coming back to the same cafe', async ({ page }) => {
    await page.goto('/en/cafe/sample-roastery/');
    const link = page.getByRole('link', { name: 'Sign in to save' });
    await expect(link).toHaveAttribute('href', '/en/account/?next=%2Fen%2Fcafe%2Fsample-roastery%2F');
    await expect(page.locator('[data-save-cafe]')).toBeHidden();
    await expect(page.locator('[data-account-link]')).toHaveText('Sign in');
  });

  test('"Sign in" in the header comes back to the page you were on (2026-12-11)', async ({ page }) => {
    await page.goto('/en/cafe/sample-roastery/');
    await expect(page.locator('[data-account-link]')).toHaveAttribute('href', '/en/account/?next=%2Fen%2Fcafe%2Fsample-roastery%2F');
    await page.goto('/ja/');
    await expect(page.locator('[data-account-link]')).toHaveAttribute('href', '/ja/account/?next=%2Fja%2F');
  });

  test('"Continue with Google" always asks which Google account (2026-12-11)', async ({ page }) => {
    let authorize = '';
    await page.route('**/auth/v1/authorize**', (route) => {
      authorize = route.request().url();
      return route.fulfill({ status: 200, body: 'stopped before Google' });
    });
    await page.goto('/en/account/');
    await page.getByRole('button', { name: 'Continue with Google' }).click();
    await expect.poll(() => authorize).toContain('provider=google');
    expect(new URL(authorize).searchParams.get('prompt')).toBe('select_account');
  });

  test('My list and the submit form ask to sign in first', async ({ page }) => {
    await page.goto('/en/my-list/');
    await expect(page.locator('[data-my-list]')).toHaveAttribute('data-state', 'signed-out');
    await expect(page.locator('[data-my-list] [data-sign-in-link]')).toHaveAttribute('href', /next=%2Fen%2Fmy-list%2F/);
    // The button sits on its own line under the sentence (2026-12-11), not glued to its end.
    const sentence = await page.locator('[data-my-list] .sign-in-prompt p').boundingBox();
    const button = await page.locator('[data-my-list] [data-sign-in-link]').boundingBox();
    expect(button!.y).toBeGreaterThanOrEqual(sentence!.y + sentence!.height);
    expect(Math.abs(button!.x - sentence!.x)).toBeLessThan(1);
    await page.goto('/en/submit/');
    await expect(page.locator('[data-submit]')).toHaveAttribute('data-state', 'signed-out');
  });

  test('the sign-in page shows the Google button', async ({ page }) => {
    await page.goto('/en/account/');
    await expect(page.getByRole('button', { name: /Google/ })).toBeVisible();
  });
});

test.describe('signed in', () => {
  // Each browser project is its own person, so parallel runs don't share a list.
  test.beforeEach(async ({ page }, info) => signIn(page, `test-${info.project.name}-${info.title.length}`));

  test('saves a cafe, shows it on My list, and removes it', async ({ page }) => {
    await page.goto('/en/cafe/sample-roastery/');
    await expect(page.locator('[data-account-link]')).toHaveText('Account');
    const save = page.locator('[data-save-cafe]');
    await expect(save).toHaveText('Save to My list');
    await save.click();
    await expect(save).toHaveText('✓ Saved');
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    // Saved looks pressed, in the status block's grey (2026-12-11).
    const grey = await page.locator('[data-section="espresso"]').evaluate((el) => getComputedStyle(el).backgroundColor);
    await expect(save).toHaveCSS('background-color', grey);

    await page.goto('/en/my-list/');
    await expect(page.locator('[data-my-list]')).toHaveAttribute('data-state', 'list');
    await expect(page.locator('.saved-name')).toHaveText(['Sample Roastery']);
    await page.getByRole('button', { name: 'Remove: Sample Roastery' }).click();
    await expect(page.locator('[data-my-list]')).toHaveAttribute('data-state', 'empty');

    await page.goto('/en/cafe/sample-roastery/');
    await expect(save).toHaveText('Save to My list');
  });

  test('checks the submit form, then sends it', async ({ page }) => {
    await page.goto('/en/submit/');
    await expect(page.locator('[data-submit]')).toHaveAttribute('data-state', 'form');
    await page.locator('[data-submit-button]').click();
    await expect(page.locator('[data-error-for="cafe_name"]')).toHaveText('Required');
    await expect(page.locator('#f-name')).toBeFocused();
    await expect(page.locator('#f-name')).toHaveAttribute('aria-invalid', 'true');

    await page.locator('#f-name').fill('Test Espresso Stand');
    await page.locator('#f-location').fill('Near Shibuya station');
    await page.locator('[data-submit-button]').click();
    await expect(page.locator('[data-error-for="seen"]')).toHaveText('Required');
    // The link field appears only for "I saw it online" (2026-12-11).
    await expect(page.locator('[name="source_url"]')).toBeHidden();
    await page.getByLabel('I saw it online').check();
    await page.locator('[name="source_url"]').fill('not a link');
    await page.locator('[data-submit-button]').click();
    await expect(page.locator('[data-error-for="source_url"]')).not.toHaveText('');

    await page.locator('[name="source_url"]').fill('https://example.com/menu');
    await page.locator('[data-submit-button]').click();
    await expect(page.locator('[data-submit]')).toHaveAttribute('data-state', 'sent');
  });

  test('sends what was seen at the cafe without a link', async ({ page }) => {
    await page.goto('/en/submit/?cafe=sample-roastery');
    await expect(page.locator('[data-submit]')).toHaveAttribute('data-state', 'form');
    await expect(page.locator('label[for="f-details"] [data-for-kind="correction"]')).toBeVisible();
    await expect(page.locator('label[for="f-details"] [data-for-kind="new_cafe"]')).toBeHidden();
    await page.getByLabel('I saw it at the cafe').check();
    await expect(page.locator('[name="source_url"]')).toBeHidden();
    await page.locator('#f-details').fill('They have an espresso machine now.');
    await page.locator('[data-submit-button]').click();
    await expect(page.locator('[data-submit]')).toHaveAttribute('data-state', 'sent');
  });

  test('the header says "Account" once the account page knows you are signed in', async ({ page }) => {
    await page.goto('/en/account/');
    await expect(page.locator('[data-account]')).toHaveAttribute('data-state', 'signed-in');
    await expect(page.locator('[data-account-link]')).toHaveText('Account');
  });

  // Founder, 2026-12-11: one click was too easy. Nothing is deleted in this test.
  test('deleting the account takes two steps and the email typed in', async ({ page }, info) => {
    await page.goto('/en/account/');
    const email = `test-${info.project.name}-${info.title.length}@example.test`;
    await page.getByRole('button', { name: 'Delete my account' }).click();
    const panel = page.locator('[data-delete-panel]');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('cannot be undone');
    await expect(panel.locator('[data-delete-email]')).toHaveText(email);
    const forever = page.getByRole('button', { name: 'Delete forever' });
    await expect(forever).toBeDisabled();
    await page.locator('[data-delete-input]').fill('someone-else@example.test');
    await expect(forever).toBeDisabled();
    await page.locator('[data-delete-input]').fill(email.toUpperCase());
    await expect(forever).toBeEnabled();
    await page.getByRole('button', { name: 'Keep my account' }).click();
    await expect(panel).toBeHidden();
    await expect(page.getByRole('button', { name: 'Delete my account' })).toBeVisible();
  });

  test('"Suggest a correction" fills in the cafe', async ({ page }) => {
    await page.goto('/en/submit/?cafe=sample-roastery');
    await expect(page.locator('input[name="kind"][value="correction"]')).toBeChecked();
    await expect(page.locator('#f-name')).toHaveValue('Sample Roastery');
  });
});
