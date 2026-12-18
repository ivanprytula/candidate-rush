import { expect, test } from '@playwright/test';
import { openApplication } from './helpers';

test.describe('title cabinet', () => {
  test('shows attract mode without a moving footer line', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('.cabinet')).toBeVisible();
    await expect(page.locator('.marquee-logo')).toContainText('CANDIDATE');
    await expect(page.locator('.era-bulb')).toHaveCount(3);
    await expect(page.locator('.era-bulb.active')).toHaveCount(1);
    await expect(page.locator('.attract-billboard')).toBeVisible();
    await expect(page.locator('.attract-prompt')).toContainText('INSERT COIN');
    await expect(page.locator('.cabinet-ticker')).toHaveCount(0);
    await expect(page.locator('.title-start')).toBeFocused();

    const backingStore = await page
      .locator('#game')
      .evaluate((canvas: HTMLCanvasElement) => ({ width: canvas.width, height: canvas.height }));
    expect(backingStore).toEqual({ width: 1920, height: 1080 });
  });
});

test('all ten archetypes update the applicant file', async ({ page }) => {
  await openApplication(page);

  const cards = page.locator('.career-card');
  await expect(cards).toHaveCount(10);
  const names = await cards.locator('.card-name').allTextContents();
  expect(new Set(names).size).toBe(10);

  for (let index = 0; index < names.length; index++) {
    const card = cards.nth(index);
    await card.click();
    await expect(card).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.career-detail h2')).toHaveText(names[index]);
    await expect(page.locator('.career-detail .detail-tag')).not.toBeEmpty();
    // The tagline belongs to the file, not to the roster card.
    await expect(card.locator('.detail-tag, .cb-tag')).toHaveCount(0);
  }
});

test('market conditions are stamped and submitted', async ({ page }) => {
  await openApplication(page);

  for (const name of ['Casual', 'Realistic', 'Capitalism', 'AI Apocalypse']) {
    const stamp = page.locator('.difficulty-stamp').filter({ hasText: name });
    await stamp.click();
    await expect(stamp.locator('input')).toBeChecked();
  }

  const card = page.locator('.career-card').nth(3);
  const role = (await card.locator('.card-name').textContent())?.trim() ?? '';
  await card.click();
  await page.locator('.start-btn').click();

  await expect(page.locator('.vacancy-overlay')).toBeVisible();
  await expect(page.locator('.vacancy-title')).toContainText(role);
});
