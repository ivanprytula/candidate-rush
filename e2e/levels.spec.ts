import { expect, test } from '@playwright/test';
import { BASE_LEVELS, LEVELS } from '../src/levels';
import { ERAS, reachLevel, startRun } from './helpers';

// One test per game era, tagged with its level id so a single era can be run
// with `npx playwright test --grep @1998` (etc.) or the npm scripts below.
for (const era of ERAS) {
  test(
    `era ${era.id} loads its own level, HUD and obstacles`,
    { tag: `@${era.id}` },
    async ({ page }) => {
      await startRun(page);
      await reachLevel(page, era.index);

      await expect(page.locator('.hud-era')).toHaveText(era.eraLabel);
      const levelCount = era.id === '2030' ? LEVELS.length : BASE_LEVELS.length;
      await expect(page.locator('.hud-level')).toContainText(
        `LEVEL ${era.index + 1} / ${levelCount}`,
      );
      await expect(page.locator('.hud')).toHaveAttribute('data-era', era.id);

      const spawned = await page.evaluate(() => {
        const game = (window as any).__careerSurvival;
        return {
          id: game.level.id as string,
          pool: game.level.obstaclePool as string[],
          obstacles: game.obstacles.map((obstacle: any) => obstacle.def.id as string),
        };
      });
      expect(spawned.id).toBe(era.id);
      expect(spawned.obstacles.length).toBeGreaterThan(0);
      expect(spawned.obstacles.every((id) => spawned.pool.includes(id))).toBe(true);
    },
  );
}
