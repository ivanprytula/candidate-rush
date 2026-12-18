import { describe, expect, it } from 'vitest';
import { CAREERS, getCareer } from '../src/career/careerData';
import { ALL_COLLECTIBLE_IDS } from '../src/content/collectibles';
import { mulberry32 } from '../src/content/rng';
import { generateVacancy, vacancyMatchPercent } from '../src/systems/VacancySystem';

describe('VacancySystem', () => {
  it('generates a deterministic, preset-compatible vacancy', () => {
    for (const career of CAREERS) {
      const a = generateVacancy(career, mulberry32(42));
      const b = generateVacancy(career, mulberry32(42));
      expect(a).toEqual(b);
      expect(a.requiredSkills.length).toBeGreaterThan(0);
      expect(a.requiredSkills.every((id) => career.required.includes(id))).toBe(true);
      expect(a.niceToHaveSkills.every((id) => ALL_COLLECTIBLE_IDS.includes(id))).toBe(true);
      expect(a.niceToHaveSkills.some((id) => a.requiredSkills.includes(id))).toBe(false);
    }
  });

  it('weights required skills more heavily than nice-to-have skills', () => {
    const vacancy = generateVacancy(getCareer('backend'), mulberry32(2));
    const requiredOnly = vacancyMatchPercent(vacancy, new Set(vacancy.requiredSkills));
    const niceOnly = vacancyMatchPercent(vacancy, new Set(vacancy.niceToHaveSkills));
    expect(requiredOnly).toBeGreaterThan(niceOnly);
    expect(vacancyMatchPercent(vacancy, new Set([...vacancy.requiredSkills, ...vacancy.niceToHaveSkills]))).toBe(100);
  });
});
