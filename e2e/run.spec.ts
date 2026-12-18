import { expect, test } from '@playwright/test';
import { completeRun, startRun } from './helpers';

test('a complete run reaches the final market decision', { tag: '@full-run' }, async ({ page }) => {
  await startRun(page, 0);
  await completeRun(page);

  await expect(page.locator('.decision-stamp')).toBeVisible();
  await expect(page.locator('.result-total .val')).toBeVisible();
  await expect(page.locator('.run-stat-grid')).toBeVisible();
});

test('journal and player record open from the results screen', { tag: '@full-run' }, async ({ page }) => {
  await startRun(page, 0);
  await completeRun(page);

  await page.locator('.gameover-overlay [data-act="journal"]').click();
  await expect(page.locator('.knowledge-journal-overlay')).toBeVisible();
  await page.locator('.knowledge-journal-close').click();
  await expect(page.locator('.knowledge-journal-overlay')).toBeHidden();

  await page.locator('.gameover-overlay [data-act="profile"]').click();
  await expect(page.locator('.profile-overlay')).toBeVisible();
  await page.locator('.profile-close').click();
  await expect(page.locator('.profile-overlay')).toBeHidden();
});
