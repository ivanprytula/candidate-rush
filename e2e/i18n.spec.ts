import { expect, test } from '@playwright/test';
import { LEVELS } from '../src/levels';
import { uk } from '../src/i18n/uk';
import {
  UK_CAREERS,
  UK_LEVELS,
  UK_VACANCY_REQUIREMENTS,
} from '../src/i18n/content';
import {
  expectNoOverflow,
  expectSameLayout,
  freezeMotion,
  measureLayout,
  openApplication,
  showEra,
  switchLocale,
  startRun,
  completeRun,
  type LayoutBox,
} from './helpers';

const TITLE_ANCHORS = [
  '.cabinet-marquee',
  '.attract-billboard',
  '.attract-prompt',
  '.title-deck',
  '.title-start',
  '.menu-profile-btn',
  '.menu-help-btn',
  '.locale-toggle',
];

const TITLE_STRICT_HEIGHT = [
  '.cabinet-marquee',
  '.attract-prompt',
  '.title-deck',
  '.title-start',
  '.menu-profile-btn',
  '.menu-help-btn',
  '.locale-toggle',
];

test.describe('Ukrainian locale', { tag: '@i18n' }, () => {
  test('EN/UA toggle switches copy, persists and updates lang', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.title-start')).toContainText('APPLY NOW');
    await expect(page.locator('.locale-btn[data-locale="en"]')).toHaveAttribute('aria-pressed', 'true');

    await switchLocale(page, 'uk');

    await expect(page.locator('html')).toHaveAttribute('lang', 'uk');
    await expect(page.locator('.title-start')).toContainText(uk['title.applyNow']);
    await expect(page.locator('.menu-profile-btn')).toHaveText(uk['title.playerRecord']);
    await expect(page.locator('.menu-help-btn')).toHaveText(uk['title.howToPlay']);
    await expect(page.locator('.locale-btn[data-locale="uk"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.attract-prompt')).toContainText(uk['title.insertCoin']);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'uk');
    await expect(page.locator('.title-start')).toContainText(uk['title.applyNow']);

    await switchLocale(page, 'en');
    await expect(page.locator('.title-start')).toContainText('APPLY NOW');
  });

  test('title cabinet keeps its geometry across every era in UA', async ({ page }) => {
    await page.goto('/');
    await freezeMotion(page);

    const baseline: Record<string, Record<string, LayoutBox | null>> = {};
    for (let era = 0; era < LEVELS.length; era++) {
      await showEra(page, era);
      baseline[LEVELS[era].id] = await measureLayout(page, TITLE_ANCHORS);
      await expect(page.locator('.billboard-line')).toHaveText(LEVELS[era].attractAd.line);
    }

    await switchLocale(page, 'uk');
    await freezeMotion(page);

    for (let era = 0; era < LEVELS.length; era++) {
      const level = LEVELS[era];
      await showEra(page, era);
      const actual = await measureLayout(page, TITLE_ANCHORS);
      expectSameLayout(actual, baseline[level.id], { strictHeight: TITLE_STRICT_HEIGHT });
      expectNoOverflow(actual, [
        '.attract-billboard',
        '.attract-prompt',
        '.title-start',
        '.menu-profile-btn',
        '.menu-help-btn',
        '.locale-toggle',
      ]);
      await expect(page.locator('.billboard-line')).toHaveText(
        UK_LEVELS[level.id].attractAd.line,
      );
      await expect(page.locator('.billboard-fine')).toHaveText(
        UK_LEVELS[level.id].attractAd.fine,
      );
      await expect(page.locator('.era-bulb.active small')).toHaveText(
        UK_LEVELS[level.id].title.toUpperCase(),
      );
    }

    // The marquee bulbs can pin an era manually, in Ukrainian too.
    await page.locator('.era-bulb[data-era="2010"]').click();
    await expect(page.locator('.era-bulb[data-era="2010"]')).toHaveClass(/active/);
    await expect(page.locator('.billboard-line')).toHaveText(
      UK_LEVELS['2010'].attractAd.line,
    );
  });

  test('how-to-play panel keeps its box in UA', async ({ page }) => {
    await page.goto('/');
    await freezeMotion(page);
    await page.locator('.menu-help-btn').click();
    const before = await measureLayout(page, ['.menu-help', '.menu-help-list']);

    await switchLocale(page, 'uk');
    await freezeMotion(page);
    await page.locator('.menu-help-btn').click();
    const after = await measureLayout(page, ['.menu-help', '.menu-help-list']);

    expectSameLayout(after, before, { strictHeight: ['.menu-help'] });
    expectNoOverflow(after, ['.menu-help'], { allowVertical: true });
    await expect(page.locator('.menu-help-close')).toHaveText(uk['title.helpClose']);
    await expect(page.locator('.menu-help-note')).toHaveText(uk['title.helpNote']);
  });

  test('application form keeps its layout in UA', async ({ page }) => {
    const anchors = [
      '.apply-marquee',
      '.marquee-title h1',
      '.marquee-back',
      '.career-detail',
      '.difficulty-stamps',
      '.apply-deck',
      '.start-btn',
    ];
    const strictHeight = [
      '.apply-marquee',
      '.marquee-back',
      '.difficulty-stamps',
      '.apply-deck',
      '.start-btn',
    ];

    await openApplication(page);
    await freezeMotion(page);
    const before = await measureLayout(page, anchors);

    await page.locator('.marquee-back').click();
    await switchLocale(page, 'uk');
    await freezeMotion(page);
    await page.locator('.title-start').click();
    await expect(page.locator('#career-detail')).not.toBeEmpty();
    const after = await measureLayout(page, anchors);

    expectSameLayout(after, before, { strictHeight });
    expectNoOverflow(after, ['.start-btn', '.marquee-back', '.difficulty-stamps']);
    await expect(page.locator('.detail-head h2')).toHaveText(
      UK_CAREERS['software-developer'].name,
    );
    await expect(page.locator('.detail-tag')).toHaveText(
      UK_CAREERS['software-developer'].tagline,
    );
    await expect(page.locator('.difficulty-stamp span').first()).toHaveText(
      uk['difficulty.casual.name'],
    );
    await expect(page.locator('.difficulty-hint')).toHaveText(
      uk['difficulty.realistic.description'],
    );
  });

  test('vacancy, HUD and pause keep their boxes in UA', async ({ page }) => {
    await openApplication(page);
    await freezeMotion(page);
    await page.locator('.start-btn').click();
    await expect(page.locator('.vacancy-overlay')).toBeVisible();
    const vacancyBefore = await measureLayout(page, ['.vacancy-card', '.vacancy-continue']);
    await page.locator('.vacancy-continue').click();
    await expect(page.locator('.hud-top')).toBeVisible();
    await page.locator('.hud-pause').click();
    await expect(page.locator('.pause-overlay')).toBeVisible();
    const hudBefore = await measureLayout(page, [
      '.hud-top',
      '.journey-steps',
      '.hud-right',
      '.hud-pause',
    ]);
    const pauseBefore = await measureLayout(page, [
      '.pause-card',
      '[data-act="resume"]',
      '[data-act="journal"]',
      '[data-act="touch-mode"]',
    ]);

    await page.locator('[data-act="home"]').click();
    await switchLocale(page, 'uk');
    await freezeMotion(page);
    await page.locator('.title-start').click();
    await page.locator('.start-btn').click();
    await expect(page.locator('.vacancy-overlay')).toBeVisible();

    const vacancyAfter = await measureLayout(page, ['.vacancy-card', '.vacancy-continue']);
    expectSameLayout(vacancyAfter, vacancyBefore, { strictHeight: ['.vacancy-continue'] });
    expectNoOverflow(vacancyAfter, ['.vacancy-card', '.vacancy-continue'], {
      allowVertical: true,
    });
    await expect(page.locator('.vacancy-title')).toContainText(
      UK_CAREERS['software-developer'].name,
    );
    await expect(page.locator('.vacancy-company')).toContainText(/Сеньйор|Мідл/);
    const requirement = await page.locator('.vacancy-absurd').textContent();
    expect(Object.values(UK_VACANCY_REQUIREMENTS).some((copy) => requirement?.includes(copy))).toBe(
      true,
    );

    await page.locator('.vacancy-continue').click();
    await expect(page.locator('.hud-top')).toBeVisible();
    await page.locator('.hud-pause').click();
    await expect(page.locator('.pause-overlay')).toBeVisible();
    const hudAfter = await measureLayout(page, [
      '.hud-top',
      '.journey-steps',
      '.hud-right',
      '.hud-pause',
    ]);
    expectSameLayout(hudAfter, hudBefore, {
      strictHeight: ['.hud-top', '.hud-pause'],
    });
    expectNoOverflow(hudAfter, ['.hud-top', '.hud-pause']);
    await expect(page.locator('.hud-era')).toHaveText(UK_LEVELS[LEVELS[0].id].eraLabel);
    await expect(page.locator('.hud-level')).toContainText('РІВЕНЬ 1 / 3');
    await expect(page.locator('.journey-step').first()).toContainText(uk['hud.stepFiled']);

    const pauseAfter = await measureLayout(page, [
      '.pause-card',
      '[data-act="resume"]',
      '[data-act="journal"]',
      '[data-act="touch-mode"]',
    ]);
    expectSameLayout(pauseAfter, pauseBefore, {
      strictHeight: ['[data-act="resume"]', '[data-act="journal"]'],
    });
    expectNoOverflow(pauseAfter, ['[data-act="resume"]', '[data-act="journal"]'], {
      allowVertical: true,
    });
    await expect(page.locator('.pause-card h2')).toHaveText(uk['pause.title']);
    await expect(page.locator('[data-act="resume"]')).toContainText(uk['pause.resume']);
  });

  test('results, journal and profile keep their boxes in UA', { tag: '@full-run' }, async ({ page }) => {
    await startRun(page);
    await completeRun(page);
    await freezeMotion(page);
    const resultsBefore = await measureLayout(page, [
      '.gameover-card',
      '.result-banner',
      '.result-body',
      '.gameover-actions',
    ]);
    await page.locator('.gameover-overlay [data-act="journal"]').click();
    const journalBefore = await measureLayout(page, ['.knowledge-journal-card']);
    await page.locator('.knowledge-journal-close').click();
    await page.locator('.gameover-overlay [data-act="profile"]').click();
    const profileBefore = await measureLayout(page, ['.profile-card']);
    await page.locator('.profile-close').click();

    await page.locator('.gameover-overlay [data-act="menu"]').click();
    await switchLocale(page, 'uk');
    await startRun(page);
    await completeRun(page);
    await freezeMotion(page);

    const resultsAfter = await measureLayout(page, [
      '.gameover-card',
      '.result-banner',
      '.result-body',
      '.gameover-actions',
    ]);
    expectSameLayout(resultsAfter, resultsBefore, { strictHeight: ['.gameover-card'] });
    expectNoOverflow(resultsAfter, ['.gameover-card', '.gameover-actions'], {
      allowVertical: true,
    });
    await expect(page.locator('.gameover-actions [data-act="journal"]')).toHaveText(
      uk['results.openJournal'],
    );
    await expect(page.locator('.decision-stamp')).toHaveText(
      /^(ОФЕР|ВІДМОВА)$/,
    );

    await page.locator('.gameover-overlay [data-act="journal"]').click();
    const journalAfter = await measureLayout(page, ['.knowledge-journal-card']);
    expectSameLayout(journalAfter, journalBefore);
    expectNoOverflow(journalAfter, ['.knowledge-journal-card'], { allowVertical: true });
    await expect(page.locator('#knowledge-journal-title')).toHaveText(uk['journal.title']);
    await page.locator('.knowledge-journal-close').click();

    await page.locator('.gameover-overlay [data-act="profile"]').click();
    const profileAfter = await measureLayout(page, ['.profile-card']);
    expectSameLayout(profileAfter, profileBefore);
    expectNoOverflow(profileAfter, ['.profile-card'], { allowVertical: true });
    await expect(page.locator('#profile-title')).toHaveText(uk['profile.title']);
    await expect(page.locator('.profile-section-head h3').first()).toHaveText(
      uk['profile.achievements'],
    );
    await expect(page.locator('.achievement-name').first()).not.toHaveText(
      'Overqualified',
    );
  });

  test('@touch toggle and cabinet fit a phone without horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.locale-toggle')).toBeVisible();
    await switchLocale(page, 'uk');
    await expect(page.locator('.title-start')).toContainText(uk['title.applyNow']);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    await page.locator('.menu-help-btn').click();
    await expect(page.locator('.menu-help')).toBeVisible();
    const helpOverflow = await page.evaluate(() => {
      const el = document.querySelector('.menu-help')!;
      return el.scrollWidth - el.clientWidth;
    });
    expect(helpOverflow).toBeLessThanOrEqual(1);

    // The on-screen pad is chrome too: UA glyphs must fit the fixed buttons.
    await startRun(page);
    await expect(page.locator('.touch-controls')).toBeVisible();
    const pad = await measureLayout(page, ['.touch-jump', '.touch-left', '.touch-duck']);
    for (const [selector, box] of Object.entries(pad)) {
      expect(box, `${selector}: touch button missing`).not.toBeNull();
      expect(box!.scrollWidth, `${selector}: overflow`).toBeLessThanOrEqual(box!.clientWidth + 1);
    }
    await expect(page.locator('.touch-jump')).toHaveText(uk['touch.jumpGlyph']);
  });
});
