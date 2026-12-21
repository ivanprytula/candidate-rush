import type { CareerDef } from '../career/CareerProfile';
import { pickOne } from '../content/rng';
import { VACANCY_TEMPLATES } from '../content/vacancies';

export interface Vacancy {
  id: string;
  /** Content ids kept for localized copy lookup in the UI. */
  templateId: string;
  careerId: string;
  title: string;
  company: string;
  seniority: string;
  absurdRequirement: string;
}

/** Create a role-flavored job-market postcard; it is never used for scoring. */
export function generateVacancy(career: CareerDef, rng: () => number): Vacancy {
  const template = pickOne(rng, VACANCY_TEMPLATES);
  return {
    id: `${career.id}-${template.id}`,
    templateId: template.id,
    careerId: career.id,
    title: `${career.name} — ${template.seniority}`,
    company: template.company,
    seniority: template.seniority,
    absurdRequirement: template.absurdRequirement,
  };
}
