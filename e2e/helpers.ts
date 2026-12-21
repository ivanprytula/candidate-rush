import { expect, type Page } from '@playwright/test';
import { LEVELS } from '../src/levels';

export type Locale = 'en' | 'uk';

export interface LayoutBox {
  x: number;
  y: number;
  width: number;
  height: number;
  scrollWidth: number;
  scrollHeight: number;
  clientWidth: number;
  clientHeight: number;
}

/** Seed the stored locale before the app boots (fast path for layout tests). */
export async function useLocale(page: Page, locale: Locale): Promise<void> {
  await page.addInitScript((value: string) => {
    try {
      localStorage.setItem('candidate-rush.locale', value);
    } catch {
      // Private mode: the app falls back to English, which is also a valid run.
    }
  }, locale);
}

/** Click the title-screen toggle and wait for the reload it triggers. */
export async function switchLocale(page: Page, locale: Locale): Promise<void> {
  const current = await page.locator('html').getAttribute('lang');
  if (current === locale) return;
  await Promise.all([
    page.waitForEvent('load'),
    page.locator(`.locale-toggle [data-locale="${locale}"]`).click(),
  ]);
  await expect(page.locator('html')).toHaveAttribute('lang', locale);
}

/** Kill blinking, stamps and drop-ins so boxes can be compared deterministically. */
export async function freezeMotion(page: Page): Promise<void> {
  await page.addStyleTag({
    content:
      '*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition-duration: 0s !important; }',
  });
}

/**
 * Stop the attract loop and force one era on the cabinet. Dev-only handle:
 * e2e runs against `npm run dev`, where `window.__careerSurvival` exists.
 */
export async function showEra(page: Page, index: number): Promise<void> {
  await page.evaluate((eraIndex) => {
    const game = (window as any).__careerSurvival;
    game.loop.stop();
    game.ui.mainMenu.eraIndex = -1;
    game.ui.mainMenu.setEra(eraIndex);
  }, index);
}

export async function measureLayout(
  page: Page,
  selectors: string[],
): Promise<Record<string, LayoutBox | null>> {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate((sels) => {
    const out: Record<string, LayoutBox | null> = {};
    for (const selector of sels) {
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) {
        out[selector] = null;
        continue;
      }
      const rect = el.getBoundingClientRect();
      out[selector] = {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        scrollWidth: el.scrollWidth,
        scrollHeight: el.scrollHeight,
        clientWidth: el.clientWidth,
        clientHeight: el.clientHeight,
      };
    }
    return out;
  }, selectors);
}

/**
 * Widths and horizontal positions must match across locales; heights are only
 * locked for the selectors listed in `strictHeight` (fixed controls/rails).
 */
export function expectSameLayout(
  actual: Record<string, LayoutBox | null>,
  baseline: Record<string, LayoutBox | null>,
  options: { tolerance?: number; strictHeight?: string[] } = {},
): void {
  const tolerance = options.tolerance ?? 1;
  const strictHeight = new Set(options.strictHeight ?? []);
  for (const [selector, before] of Object.entries(baseline)) {
    const after = actual[selector];
    expect(before, `${selector}: missing baseline`).not.toBeNull();
    expect(after, `${selector}: missing after locale switch`).not.toBeNull();
    if (!before || !after) continue;
    expect(Math.abs(after.width - before.width), `${selector}: width`).toBeLessThanOrEqual(tolerance);
    expect(Math.abs(after.x - before.x), `${selector}: x`).toBeLessThanOrEqual(tolerance);
    if (strictHeight.has(selector)) {
      expect(Math.abs(after.height - before.height), `${selector}: height`).toBeLessThanOrEqual(tolerance);
    }
  }
}

/** Assert text does not spill out of the given boxes. */
export function expectNoOverflow(
  boxes: Record<string, LayoutBox | null>,
  selectors: string[],
  options: { allowVertical?: boolean } = {},
): void {
  for (const selector of selectors) {
    const box = boxes[selector];
    expect(box, `${selector}: missing`).not.toBeNull();
    if (!box) continue;
    expect(box.scrollWidth, `${selector}: horizontal overflow`).toBeLessThanOrEqual(box.clientWidth + 1);
    if (!options.allowVertical) {
      expect(box.scrollHeight, `${selector}: vertical overflow`).toBeLessThanOrEqual(box.clientHeight + 1);
    }
  }
}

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
  // Locale-agnostic: the heading is translated, the dossier is not empty.
  await expect(page.locator('.marquee-title h1')).toBeVisible();
  await expect(page.locator('#career-detail')).not.toBeEmpty();
}

export async function startRun(page: Page): Promise<void> {
  await openApplication(page);
  await page.locator('.start-btn').click();
  await expect(page.locator('.vacancy-overlay')).toBeVisible();
  await page.locator('.vacancy-continue').click();
  await expect(page.locator('.hud-top')).toBeVisible();
}

/** Finishes the level currently being played without waiting for the auto-run. */
export async function finishLevel(page: Page): Promise<void> {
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
      await page.waitForFunction(() => {
        const state = (window as any).__careerSurvival.currentState;
        return state === 'LEVEL_TRANSITION' || state === 'GAMEOVER';
      });
      const state = await page.evaluate(
        () => (window as any).__careerSurvival.currentState as string,
      );
      if (state === 'LEVEL_TRANSITION') await page.locator('.tr-continue').click();
      else await page.locator('.gameover-overlay [data-act="continue"]').click();
      await page.waitForFunction(
        () => (window as any).__careerSurvival.currentState === 'PLAYING',
      );
    }
  }
}

/**
 * Completes the standard run, accepts the optional 2030 era, then finishes it.
 * Exercises the provisional verdict, the continue flow and the final results
 * without waiting for minutes of auto-running.
 */
export async function completeRun(page: Page): Promise<void> {
  await reachLevel(page, ERAS.length - 1);
  await finishLevel(page);

  await page.waitForFunction(
    () => (window as any).__careerSurvival.currentState === 'GAMEOVER',
  );
  await expect(page.locator('.gameover-overlay')).toBeVisible();
  await expect(page.locator('.gameover-overlay [data-act="continue"]')).toHaveCount(0);
}
