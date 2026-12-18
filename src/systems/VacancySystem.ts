import type { CareerDef } from '../career/CareerProfile';
import { ALL_COLLECTIBLE_IDS } from '../content/collectibles';
import { pickOne } from '../content/rng';
import { VACANCY_TEMPLATES } from '../content/vacancies';

export interface Vacancy {
  id: string;
  title: string;
  company: string;
  seniority: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  absurdRequirement: string;
}

function chooseMany(rng: () => number, values: readonly string[], count: number): string[] {
  const pool = [...values];
  const chosen: string[] = [];
  while (pool.length > 0 && chosen.length < count) {
    const [item] = pool.splice(Math.floor(rng() * pool.length), 1);
    chosen.push(item);
  }
  return chosen;
}

/** Create one seeded, preset-aware vacancy for the whole three-era run. */
export function generateVacancy(career: CareerDef, rng: () => number): Vacancy {
  const template = pickOne(rng, VACANCY_TEMPLATES);
  const requiredSkills = chooseMany(rng, career.required, Math.min(3, career.required.length));
  const preferredNiceToHave = career.optional.filter((id) => !requiredSkills.includes(id));
  const fallbackNiceToHave = ALL_COLLECTIBLE_IDS.filter(
    (id) => !requiredSkills.includes(id) && !preferredNiceToHave.includes(id),
  );
  const niceToHaveSkills = chooseMany(
    rng,
    preferredNiceToHave.length > 0 ? preferredNiceToHave : fallbackNiceToHave,
    3,
  );

  return {
    id: `${career.id}-${template.id}`,
    title: `${career.name} — ${template.seniority}`,
    company: template.company,
    seniority: template.seniority,
    requiredSkills,
    niceToHaveSkills,
    absurdRequirement: template.absurdRequirement,
  };
}

export function vacancyMatchPercent(vacancy: Vacancy, collectedSkills: ReadonlySet<string>): number {
  const requiredHits = vacancy.requiredSkills.filter((id) => collectedSkills.has(id)).length;
  const niceHits = vacancy.niceToHaveSkills.filter((id) => collectedSkills.has(id)).length;
  const requiredScore = vacancy.requiredSkills.length > 0 ? requiredHits / vacancy.requiredSkills.length : 1;
  const niceScore = vacancy.niceToHaveSkills.length > 0 ? niceHits / vacancy.niceToHaveSkills.length : 1;
  return Math.round((requiredScore * 0.75 + niceScore * 0.25) * 100);
}
