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

  it('keeps the absurd vacancy copy tied to company context, not collected skills', () => {
    const backend = generateVacancy(getCareer('backend'), mulberry32(2));
    const product = generateVacancy(getCareer('product'), mulberry32(2));
    expect(backend.absurdRequirement).toBe(product.absurdRequirement);
    expect(backend.title).not.toBe(product.title);
  });
});
