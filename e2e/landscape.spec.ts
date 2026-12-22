import { expect, test } from '@playwright/test';
import { startRun } from './helpers';

/** 5" through 6.7" phones held sideways. */
const LANDSCAPE_PHONES = [
  { width: 568, height: 320 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
];

test.describe('Landscape phone chrome', { tag: '@touch' }, () => {
  for (const viewport of LANDSCAPE_PHONES) {
    test(`HUD, toasts and pause stay compact at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await startRun(page);
      // Keep the auto-run from queuing events under the assertions.
      await page.evaluate(() => {
        (window as any).__careerSurvival.loop.stop();
      });

      // The HUD is one slim row, not a dashboard across the track.
      const hud = await page.locator('.hud-top').boundingBox();
      expect(hud).not.toBeNull();
      expect(hud!.height).toBeLessThanOrEqual(52);

      // The on-screen pad stays tappable while shrinking out of the track.
      const jump = await page.locator('.touch-jump').boundingBox();
      expect(jump).not.toBeNull();
      expect(jump!.width).toBeGreaterThanOrEqual(44);
      expect(jump!.height).toBeGreaterThanOrEqual(44);

      // Toasts are small stickers and never span half the screen.
      await page.evaluate(() => {
        const hudUi = (window as any).__careerSurvival.ui.hud;
        hudUi.toast({ kind: 'fragment', title: 'Collected: TypeScript', points: 10 });
      });
      const toast = await page.locator('.toast').last().boundingBox();
      expect(toast).not.toBeNull();
      expect(toast!.width).toBeLessThanOrEqual(240);

      // The pause card fits inside the screen without inner scrolling.
      await page.locator('.hud-pause').click();
      await expect(page.locator('.pause-overlay')).toBeVisible();
      const card = await page.locator('.pause-card').boundingBox();
      expect(card).not.toBeNull();
      expect(card!.y).toBeGreaterThanOrEqual(0);
      expect(card!.y + card!.height).toBeLessThanOrEqual(viewport.height + 1);
      const overflow = await page.evaluate(() => {
        const el = document.querySelector<HTMLElement>('.pause-card')!;
        return { x: el.scrollWidth - el.clientWidth, y: el.scrollHeight - el.clientHeight };
      });
      expect(overflow.x).toBeLessThanOrEqual(0);
      expect(overflow.y).toBeLessThanOrEqual(0);

      // Nothing spills out of the viewport horizontally.
      const pageOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(pageOverflow).toBeLessThanOrEqual(1);
    });
  }
});
