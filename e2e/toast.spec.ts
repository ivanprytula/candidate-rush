import { expect, test } from '@playwright/test';
import { startRun } from './helpers';

test.describe('toast feedback', () => {
  test('milestones land as crooked, bouncing stickers', { tag: '@toast' }, async ({ page }) => {
    await startRun(page);

    await page.evaluate(() => {
      const game = (window as any).__careerSurvival;
      game.player.x = game.level.milestones[0].x + 2;
    });

    const toast = page.locator('.toast-milestone');
    await expect(toast).toBeVisible();
    await expect(toast.locator('.toast-badge')).toHaveText('MILESTONE');

    const style = await toast.evaluate((el) => {
      const computed = getComputedStyle(el);
      return {
        animation: computed.animationName,
        duration: computed.animationDuration,
        background: computed.backgroundColor,
      };
    });
    expect(style.animation).toBe('milestone-sticker');
    expect(style.duration).toBe('1.6s');
    // Paper-coloured sticker, not the usual dark HUD slip.
    expect(style.background).not.toBe('rgba(31, 39, 32, 0.96)');
  });
});
