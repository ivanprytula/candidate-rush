import { afterEach, describe, expect, it } from 'vitest';
import { en, getLocale, readLocale, setLocale, t, tp, writeLocale } from '../src/i18n';
import { uk } from '../src/i18n/uk';
import {
  UK_ACHIEVEMENTS,
  UK_CAREERS,
  UK_CHALLENGES,
  UK_ENDINGS,
  UK_LEVELS,
  UK_RANKS,
  UK_VACANCY_REQUIREMENTS,
  achievementName,
  challengeOptionResponse,
  difficultyName,
  endingLabel,
  endingReason,
  eraLabel,
  levelTitle,
  rankTitle,
  vacancyTitle,
} from '../src/i18n/content';
import { LEVELS } from '../src/levels';
import { VACANCY_TEMPLATES } from '../src/content/vacancies';
import { ACHIEVEMENTS } from '../src/content/achievements';
import { RECRUITMENT_CHALLENGES } from '../src/content/challenges';
import { FINAL_ENDINGS } from '../src/content/endings';
import { CAREERS } from '../src/career/careerData';
import { dossierRank } from '../src/content/ranks';

function placeholders(value: string): string[] {
  return [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
}

afterEach(() => setLocale('en'));

describe('locale storage', () => {
  function fakeStorage(initial: Record<string, string> = {}) {
    const data = { ...initial };
    return {
      data,
      getItem: (key: string) => data[key] ?? null,
      setItem: (key: string, value: string) => {
        data[key] = value;
      },
    };
  }

  it('defaults to English and persists a valid choice', () => {
    const storage = fakeStorage();
    expect(readLocale(storage)).toBe('en');
    writeLocale('uk', storage);
    expect(readLocale(storage)).toBe('uk');
  });

  it('ignores unknown stored values', () => {
    expect(readLocale(fakeStorage({ 'candidate-rush.locale': 'de' }))).toBe('en');
  });

  it('survives storage that throws', () => {
    const throwing = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readLocale(throwing)).toBe('en');
    expect(() => writeLocale('uk', throwing)).not.toThrow();
  });
});

describe('message catalog', () => {
  it('has the same keys and no empty Ukrainian values', () => {
    expect(Object.keys(uk).sort()).toEqual(Object.keys(en).sort());
    for (const [key, value] of Object.entries(uk)) {
      expect(value.trim(), key).not.toBe('');
    }
  });

  it('keeps every interpolation placeholder in both languages', () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(uk[key]), key).toEqual(placeholders(en[key]));
    }
  });

  it('interpolates and falls back to English', () => {
    expect(t('hud.level', { current: 2, total: 3 })).toBe('LEVEL 2 / 3');
    setLocale('uk');
    expect(t('hud.level', { current: 2, total: 3 })).toBe('РІВЕНЬ 2 / 3');
    expect(t('title.applyNow')).toBe(uk['title.applyNow']);
    setLocale('en');
    expect(getLocale()).toBe('en');
  });

  it('selects Ukrainian plural forms', () => {
    expect(tp('plural.items', 1)).toBe('1 item');
    expect(tp('plural.items', 2)).toBe('2 items');
    setLocale('uk');
    expect(tp('plural.items', 1)).toBe('1 запис');
    expect(tp('plural.items', 2)).toBe('2 записи');
    expect(tp('plural.items', 5)).toBe('5 записів');
    expect(tp('plural.items', 21)).toBe('21 запис');
    expect(tp('plural.items', 0)).toBe('0 записів');
  });
});

describe('content translations', () => {
  it('covers every level and keeps the English copy as fallback', () => {
    for (const level of LEVELS) {
      const copy = UK_LEVELS[level.id];
      expect(copy, level.id).toBeDefined();
      expect(copy.title.trim()).not.toBe('');
      expect(copy.eraLabel.trim()).not.toBe('');
      expect(copy.attractAd.kicker.trim()).not.toBe('');
      expect(copy.attractAd.line.trim()).not.toBe('');
      expect(copy.attractAd.fine.trim()).not.toBe('');
      expect(levelTitle(level)).toBe(level.title);
      expect(eraLabel(level)).toBe(level.eraLabel);
    }
    setLocale('uk');
    expect(levelTitle(LEVELS[0])).toBe(UK_LEVELS[LEVELS[0].id].title);
    expect(eraLabel(LEVELS[0])).toBe(UK_LEVELS[LEVELS[0].id].eraLabel);
  });

  it('covers every vacancy template', () => {
    for (const template of VACANCY_TEMPLATES) {
      expect(UK_VACANCY_REQUIREMENTS[template.id], template.id).toBeTruthy();
    }
  });

  it('covers every achievement', () => {
    for (const achievement of ACHIEVEMENTS) {
      const copy = UK_ACHIEVEMENTS[achievement.id];
      expect(copy, achievement.id).toBeDefined();
      expect(copy.name.trim()).not.toBe('');
      expect(copy.description.trim()).not.toBe('');
      expect(achievementName(achievement.id, achievement.name)).toBe(achievement.name);
    }
    setLocale('uk');
    expect(achievementName(ACHIEVEMENTS[0].id, ACHIEVEMENTS[0].name)).toBe(
      UK_ACHIEVEMENTS[ACHIEVEMENTS[0].id].name,
    );
  });

  it('covers every challenge prompt and all four options', () => {
    for (const challenge of RECRUITMENT_CHALLENGES) {
      const copy = UK_CHALLENGES[challenge.id];
      expect(copy, challenge.id).toBeDefined();
      expect(copy.prompt.trim()).not.toBe('');
      expect(copy.options).toHaveLength(challenge.options.length);
      for (const option of copy.options) {
        expect(option.label.trim()).not.toBe('');
        expect(option.response.trim()).not.toBe('');
      }
      expect(challengeOptionResponse(challenge.id, 0, challenge.options[0].response)).toBe(
        challenge.options[0].response,
      );
    }
    setLocale('uk');
    const first = RECRUITMENT_CHALLENGES[0];
    expect(challengeOptionResponse(first.id, 0, first.options[0].response)).toBe(
      UK_CHALLENGES[first.id].options[0].response,
    );
  });

  it('covers every ending label and reason', () => {
    for (const ending of FINAL_ENDINGS) {
      const copy = UK_ENDINGS[ending.id];
      expect(copy, ending.id).toBeDefined();
      expect(copy.label.trim()).not.toBe('');
      expect(copy.reasons).toHaveLength(ending.reasons.length);
      for (const reason of copy.reasons) expect(reason.trim()).not.toBe('');
      expect(endingLabel(ending.id, ending.label)).toBe(ending.label);
      expect(endingReason(ending.id, 0, ending.reasons[0])).toBe(ending.reasons[0]);
    }
    setLocale('uk');
    expect(endingLabel('job-offer', 'JOB OFFER')).toBe(UK_ENDINGS['job-offer'].label);
  });

  it('covers every rank and career', () => {
    expect(UK_RANKS[dossierRank(0, 0, 0).id]).toBeTruthy();
    expect(dossierRank(0, 0, 0).nextId).toBe('paper-candidate');
    expect(rankTitle('applicant', 'Applicant')).toBe('Applicant');
    for (const career of CAREERS) {
      const copy = UK_CAREERS[career.id];
      expect(copy, career.id).toBeDefined();
      expect(copy.name.trim()).not.toBe('');
      expect(copy.tagline.trim()).not.toBe('');
      expect(copy.marketRead.trim()).not.toBe('');
    }
    setLocale('uk');
    expect(rankTitle('applicant', 'Applicant')).toBe(UK_RANKS.applicant);
  });

  it('falls back to English for unknown ids', () => {
    setLocale('uk');
    expect(rankTitle(undefined, 'Fallback')).toBe('Fallback');
    expect(rankTitle('nope', 'Fallback')).toBe('Fallback');
    expect(endingLabel('nope', 'Fallback')).toBe('Fallback');
    expect(endingReason('nope', 0, 'Fallback')).toBe('Fallback');
    expect(difficultyName('nope', 'Fallback')).toBe('Fallback');
  });

  it('localizes a vacancy title from its content ids', () => {
    const vacancy = {
      title: 'Software Developer — Senior',
      seniority: 'Senior',
      careerId: 'software-developer',
    };
    expect(vacancyTitle(vacancy)).toBe('Software Developer — Senior');
    setLocale('uk');
    expect(vacancyTitle(vacancy)).toContain(UK_CAREERS['software-developer'].name);
    expect(vacancyTitle(vacancy)).toContain('Сеньйор');
  });
});
