import { expect, test } from '@playwright/test';
import { completeRun, ERAS, reachLevel, startRun } from './helpers';

test.describe('keyboard-first', { tag: '@keyboard' }, () => {
  test('Enter continues a level transition with focus on the button', async ({ page }) => {
    await startRun(page);
    await reachLevel(page, 0);

    await expect(page.locator('.tr-continue')).toBeFocused();
    await page.keyboard.press('Enter');

    await page.waitForFunction(
      () => (window as any).__careerSurvival.currentState === 'PLAYING',
    );
    expect(
      await page.evaluate(() => (window as any).__careerSurvival.level.id),
    ).toBe(ERAS[1].id);
  });

  test('Enter replays after closing the journal from results', async ({ page }) => {
    await startRun(page);
    await completeRun(page);

    await page.locator('.gameover-overlay [data-act="journal"]').click();
    await page.locator('.knowledge-journal-close').click();

    await expect(page.locator('.gameover-overlay [data-act="replay"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.vacancy-overlay')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('.hud-top')).toBeVisible();
  });

  test('career arrow keys follow the rendered grid columns', async ({ page }) => {
    await page.goto('/');
    await page.addStyleTag({
      content: '.career-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }',
    });
    await page.locator('.title-start').click();
    await expect(page.locator('.career-card').first()).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(page.locator('.career-card').nth(2)).toHaveAttribute('aria-pressed', 'true');
  });

  test('Tab cycles through every actionable toast link during play', async ({ page }) => {
    await startRun(page);
    await page.evaluate(() => {
      const toasts = document.querySelector('.toasts')!;
      toasts.innerHTML = `
        <div class="toast"><a class="toast-link" href="#">First</a></div>
        <div class="toast"><a class="toast-link" href="#">Second</a></div>`;
      document.getElementById('game')?.focus({ preventScroll: true });
    });

    const active = () => page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
    await page.keyboard.press('Tab');
    expect(await active()).toBe('First');
    await page.keyboard.press('Tab');
    expect(await active()).toBe('Second');
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('game');
  });
});
