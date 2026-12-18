import { expect, test } from '@playwright/test';
import { openApplication } from './helpers';

test.describe('title cabinet', () => {
  test('shows attract mode without a moving footer line', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('.cabinet')).toBeVisible();
    await expect(page.locator('.marquee-logo')).toContainText('CANDIDATE');
    await expect(page.locator('.era-bulb')).toHaveCount(4);
    await expect(page.locator('.era-bulb.active')).toHaveCount(1);
    await expect(page.locator('.attract-billboard')).toBeVisible();
    await expect(page.locator('.attract-prompt')).toContainText('INSERT COIN');
    await expect(page.locator('.cabinet-ticker')).toHaveCount(0);
    await expect(page.locator('.title-start')).toBeFocused();

    const backingStore = await page.locator('#game').evaluate((canvas: HTMLCanvasElement) => {
      const rect = canvas.getBoundingClientRect();
      return {
        width: canvas.width,
        height: canvas.height,
        displayedPixels: rect.width * window.devicePixelRatio,
      };
    });
    // The backing store adapts to the display: it is at least the logical
    // 960x540 resolution, at most 2x, and never more pixels than the screen
    // can actually show (which is what keeps phones and laptops fast).
    expect(backingStore.width / backingStore.height).toBeCloseTo(16 / 9, 2);
    expect(backingStore.width).toBeGreaterThanOrEqual(960);
    expect(backingStore.width).toBeLessThanOrEqual(1920);
    expect(backingStore.width).toBeLessThanOrEqual(Math.ceil(backingStore.displayedPixels));
  });
});

test('shows a single software developer dossier', async ({ page }) => {
  await openApplication(page);

  await expect(page.locator('.career-card')).toHaveCount(0);
  await expect(page.locator('.career-detail h2')).toHaveText('Software Developer');
  await expect(page.locator('.career-detail .detail-tag')).not.toBeEmpty();
  await expect(page.locator('.career-detail .detail-rank')).not.toBeEmpty();
  await expect(page.locator('.difficulty-stamp')).toHaveCount(4);
  await expect(page.locator('.rank-track')).toBeVisible();
});

test('market conditions are stamped and submitted', async ({ page }) => {
  await openApplication(page);

  for (const name of ['Casual', 'Realistic', 'Capitalism', 'AI Apocalypse']) {
    const stamp = page.locator('.difficulty-stamp').filter({ hasText: name });
    await stamp.click();
    await expect(stamp.locator('input')).toBeChecked();
  }

  await page.locator('.start-btn').click();

  await expect(page.locator('.vacancy-overlay')).toBeVisible();
  await expect(page.locator('.vacancy-title')).toContainText('Software Developer');
});
