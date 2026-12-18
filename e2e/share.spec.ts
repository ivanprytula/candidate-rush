import { expect, test } from '@playwright/test';
import { encodeReceipt, type SharedReceipt } from '../src/content/share';

const receipt: SharedReceipt = {
  v: 1,
  ending: 'Rejected by a model you trained',
  reason: 'The panel was mostly avatars.',
  offered: false,
  score: 1240,
  threshold: 1310,
  variance: 14,
  absurdity: 62,
  technologies: 18,
  fragments: 41,
  rank: 'Shortlisted (Allegedly)',
  difficulty: 'Capitalism',
  streak: 7,
};

test('a shared receipt link opens a read-only card and can be dismissed', async ({ page }) => {
  await page.goto(`/#receipt=${encodeReceipt(receipt)}`);

  await expect(page.locator('.shared-receipt-overlay')).toBeVisible();
  await expect(page.locator('#shared-receipt-title')).toHaveText(receipt.ending);
  await expect(page.locator('.shared-receipt-reason')).toHaveText(receipt.reason);
  await expect(page.locator('.shared-receipt-stats')).toContainText('1,310');

  await page.locator('.shared-receipt-play').click();
  await expect(page.locator('.shared-receipt-overlay')).toBeHidden();
  expect(page.url()).not.toContain('receipt=');
});
