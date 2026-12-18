import { expect, test } from '@playwright/test';
import { BASE_LEVELS, LEVELS } from '../src/levels';
import { finishLevel, reachLevel, startRun } from './helpers';

test.describe('optional 2030 era', () => {
  test('2026 shows a provisional verdict and can continue into 2030', { tag: '@optional' }, async ({ page }) => {
    await startRun(page);
    await reachLevel(page, BASE_LEVELS.length - 1);
    await finishLevel(page);

    await page.waitForFunction(
      () => (window as any).__careerSurvival.currentState === 'GAMEOVER',
    );
    await expect(page.locator('.gameover-overlay h1')).toContainText('Provisional');
    await expect(page.locator('.gameover-overlay [data-act="continue"]')).toBeVisible();

    await page.locator('.gameover-overlay [data-act="continue"]').click();
    await expect(page.locator('.hud-era')).toHaveText(LEVELS[3].eraLabel);
    await expect(page.locator('.hud-level')).toContainText(
      `LEVEL 4 / ${LEVELS.length}`,
    );
    await expect(page.locator('.gameover-overlay')).toBeHidden();
  });

  test('taking the 2026 result finalizes it without a continue button', { tag: '@optional' }, async ({ page }) => {
    await startRun(page);
    await reachLevel(page, BASE_LEVELS.length - 1);
    await finishLevel(page);

    await page.waitForFunction(
      () => (window as any).__careerSurvival.currentState === 'GAMEOVER',
    );
    await page.locator('.gameover-overlay [data-act="finalize"]').click();

    await expect(page.locator('.gameover-overlay h1')).not.toContainText('Provisional');
    await expect(page.locator('.gameover-overlay [data-act="continue"]')).toHaveCount(0);
    await expect(page.locator('.gameover-overlay [data-act="replay"]')).toBeVisible();
  });
});
