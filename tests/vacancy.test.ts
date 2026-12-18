import { describe, expect, it } from 'vitest';
import { CAREERS, getCareer } from '../src/career/careerData';
import { mulberry32 } from '../src/content/rng';
import { generateVacancy } from '../src/systems/VacancySystem';

describe('VacancySystem', () => {
  it('generates satirical role context without qualification lists', () => {
    for (const career of CAREERS) {
      const a = generateVacancy(career, mulberry32(42));
      const b = generateVacancy(career, mulberry32(42));
      expect(a).toEqual(b);
      expect(a.title).toContain(career.name);
      expect(a.company.length).toBeGreaterThan(0);
      expect(a.absurdRequirement.length).toBeGreaterThan(10);
      expect(a).not.toHaveProperty('requiredSkills');
      expect(a).not.toHaveProperty('niceToHaveSkills');
    }
  });

  it('keeps the absurd copy tied to the posting, not collected skills', () => {
    const a = generateVacancy(getCareer('software-developer'), mulberry32(2));
    const b = generateVacancy(getCareer('software-developer'), mulberry32(2));
    expect(a).toEqual(b);
    expect(a.title).toContain(CAREERS[0].name);
    expect(a.absurdRequirement.length).toBeGreaterThan(10);
    expect(a).not.toHaveProperty('requiredSkills');
  });
});
