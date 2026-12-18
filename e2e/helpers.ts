import { expect, type Page } from '@playwright/test';
import { LEVELS } from '../src/levels';

export interface Era {
  /** Level id, also used as the Playwright tag (e.g. `@1998`). */
  id: string;
  /** Zero-based index into `LEVELS`. */
  index: number;
  /** Expected `hud-era` copy. */
  eraLabel: string;
}

/** Derived from the game's level data so new eras are covered automatically. */
export const ERAS: Era[] = LEVELS.map((level, index) => ({
  id: level.id,
  index,
  eraLabel: level.eraLabel,
}));

export async function openApplication(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cabinet')).toBeVisible();
  await page.locator('.title-start').click();
  await expect(page.locator('.marquee-title h1')).toHaveText('APPLICATION FORM');
}

export async function startRun(page: Page, careerIndex = 0): Promise<void> {
  await openApplication(page);
  await page.locator('.career-card').nth(careerIndex).click();
  await page.locator('.start-btn').click();
  await expect(page.locator('.vacancy-overlay')).toBeVisible();
  await page.locator('.vacancy-continue').click();
  await expect(page.locator('.hud-top')).toBeVisible();
}

/** Finishes the level currently being played without waiting for the auto-run. */
async function finishLevel(page: Page): Promise<void> {
  await page.evaluate(() => {
    // Dev-only handle; private fields are plain properties in the dev build.
    const game = (window as any).__careerSurvival;
    // Teleporting past event obstacles would queue their dialogs before the
    // finish-line check, so treat them as already handled.
    for (const obstacle of game.obstacles) {
      if (obstacle.def.kind === 'event') obstacle.triggered = true;
    }
    game.player.x = game.level.length;
  });
}

/** Advances through finished levels until the zero-based target level is playing. */
export async function reachLevel(page: Page, target: number): Promise<void> {
  for (let level = 0; level <= target; level++) {
    await finishLevel(page);

    if (level < target) {
      await page.waitForFunction(
        () => (window as any).__careerSurvival.currentState === 'LEVEL_TRANSITION',
      );
      await page.locator('.tr-continue').click();
      await page.waitForFunction(
        () => (window as any).__careerSurvival.currentState === 'PLAYING',
      );
    }
  }
}

/**
 * Completes the three eras by moving the runner to each finish line. This
 * exercises the real win condition, era transition and final results flow
 * without waiting for minutes of auto-running.
 */
export async function completeRun(page: Page): Promise<void> {
  await reachLevel(page, ERAS.length - 1);

  await page.waitForFunction(
    () => (window as any).__careerSurvival.currentState === 'GAMEOVER',
  );
  await expect(page.locator('.gameover-overlay')).toBeVisible();
}
