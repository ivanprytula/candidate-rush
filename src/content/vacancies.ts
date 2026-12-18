export interface VacancyTemplate {
  id: string;
  company: string;
  seniority: 'Mid-level' | 'Senior';
  absurdRequirement: string;
}

export const VACANCY_TEMPLATES: VacancyTemplate[] = [
  {
    id: 'ai-product',
    company: 'SynergyLoop',
    seniority: 'Senior',
    absurdRequirement: 'Five years of experience with a tool released last year.',
  },
  {
    id: 'platform',
    company: 'CloudNine-ish',
    seniority: 'Mid-level',
    absurdRequirement: 'Must be comfortable owning the entire infrastructure solo.',
  },
  {
    id: 'fullstack',
    company: 'Pivotly',
    seniority: 'Senior',
    absurdRequirement: 'Independent self-starter who thrives in a highly collaborative team of one.',
  },
  {
    id: 'backend',
    company: 'Roundabout Systems',
    seniority: 'Mid-level',
    absurdRequirement: 'Must have shipped production software before your first internship.',
  },
];
