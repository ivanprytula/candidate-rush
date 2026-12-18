import { expect, test } from '@playwright/test';
import { completeRun, startRun } from './helpers';

/** Synthetic pointer events keep a virtual button held across frames. */
async function hold(page: import('@playwright/test').Page, selector: string, id: number): Promise<void> {
  await page.locator(selector).dispatchEvent('pointerdown', {
    pointerId: id,
    pointerType: 'touch',
    isPrimary: true,
    bubbles: true,
  });
}

async function release(page: import('@playwright/test').Page, selector: string, id: number): Promise<void> {
  await page.locator(selector).dispatchEvent('pointerup', {
    pointerId: id,
    pointerType: 'touch',
    isPrimary: true,
    bubbles: true,
  });
}

test.describe('touch controls', { tag: '@touch' }, () => {
  test('on-screen pad steers and jumps during a run', async ({ page }) => {
    await startRun(page);
    await expect(page.locator('.touch-controls')).toBeVisible();

    const playerX = () =>
      page.evaluate(() => (window as any).__careerSurvival.player.x as number);

    // Use ids that cannot collide with Playwright's mouse pointer (id 1) from
    // the clicks in startRun(); setPointerCapture on a stale id drops the hold.
    const before = await playerX();
    await hold(page, '.touch-left', 11);
    await expect(page.locator('.touch-left')).toHaveClass(/pressed/);
    await page.waitForFunction(
      (start) => (window as any).__careerSurvival.player.x < start,
      before,
    );
    await release(page, '.touch-left', 11);
    await expect(page.locator('.touch-left')).not.toHaveClass(/pressed/);

    await hold(page, '.touch-jump', 12);
    await page.waitForFunction(() => !(window as any).__careerSurvival.player.grounded);
    await release(page, '.touch-jump', 12);
  });

  test('pause, touch-mode toggle and resume work without a keyboard', async ({ page }) => {
    await startRun(page);
    await page.locator('.hud-pause').tap();
    await expect(page.locator('.pause-overlay')).toBeVisible();

    const toggle = page.locator('[data-act="touch-mode"]');
    await expect(toggle).toContainText('Auto');
    await toggle.tap();
    await expect(toggle).toContainText('On');
    await toggle.tap();
    await expect(toggle).toContainText('Off');
    await toggle.tap();
    await expect(toggle).toContainText('Auto');

    await page.locator('[data-act="resume"]').tap();
    await expect(page.locator('.pause-overlay')).toBeHidden();
    await expect(page.locator('.touch-controls')).toBeVisible();
  });

  test('journal and profile are tappable from the results screen', async ({ page }) => {
    await startRun(page);
    await completeRun(page);

    await page.locator('.gameover-overlay [data-act="journal"]').tap();
    await expect(page.locator('.knowledge-journal-overlay')).toBeVisible();
    await page.locator('.knowledge-journal-close').tap();
    await expect(page.locator('.knowledge-journal-overlay')).toBeHidden();

    await page.locator('.gameover-overlay [data-act="profile"]').tap();
    await expect(page.locator('.profile-overlay')).toBeVisible();
    await page.locator('.profile-close').tap();
    await expect(page.locator('.profile-overlay')).toBeHidden();
  });
});
