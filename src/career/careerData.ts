import type { CareerDef } from './CareerProfile';

/** Roles add context and spawn weighting; they do not prescribe a build. */
export const CAREERS: CareerDef[] = [
  {
    id: 'backend',
    name: 'Backend Developer',
    tagline: 'Keeps the lights on, then gets paged for the lights.',
    marketRead: 'Demand: high. Blame: higher.',
    contextCollectibles: [
      'python', 'django', 'postgresql', 'redis', 'fastapi', 'sql', 'docker',
      'system-design', 'solid', 'go', 'rust', 'communication', 'mongodb', 'microservices', 'event-driven', 'git',
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend Developer',
    tagline: 'Turns “make it pop” into three responsive breakpoints.',
    marketRead: 'Everyone has an opinion. None of them opened the browser.',
    contextCollectibles: [
      'javascript', 'typescript', 'react', 'css', 'angular', 'figma', 'photoshop',
      'apis', 'oauth2', 'git', 'communication',
    ],
  },
  {
    id: 'fullstack',
    name: 'Full-Stack Developer',
    tagline: 'One person, two stacks, fourteen Slack channels.',
    marketRead: 'Two jobs, one salary, infinite meetings.',
    contextCollectibles: [
      'typescript', 'react', 'nodejs', 'postgresql', 'docker', 'sql', 'apis',
      'mongodb', 'oauth2', 'git', 'communication',
    ],
  },
  {
    id: 'ai',
    name: 'AI Engineer',
    tagline: 'Half researcher, half prompt plumber, fully powered by GPUs.',
    marketRead: 'The model is confident. The recruiter is not.',
    contextCollectibles: [
      'python', 'pytorch', 'llm', 'rag', 'mcp', 'agents', 'rust', 'docker', 'apis', 'git',
    ],
  },
  {
    id: 'ai-product',
    name: 'AI Product Engineer',
    tagline: 'Ships the demo before the model has finished thinking.',
    marketRead: 'The demo is real. The roadmap is a vibe.',
    contextCollectibles: [
      'python', 'react', 'mcp', 'llm', 'rag', 'apis', 'agents', 'oauth2',
      'communication', 'product-management',
    ],
  },
  {
    id: 'platform',
    name: 'DevOps / Platform Engineer',
    tagline: 'Automates the thing that automates the thing.',
    marketRead: 'If it breaks, it is yours. If it works, nobody notices.',
    contextCollectibles: [
      'aws', 'kubernetes', 'terraform', 'docker', 'system-design', 'linux', 'go', 'rust',
      'microservices', 'event-driven', 'git', 'cicd',
    ],
  },
  {
    id: 'qa',
    name: 'QA Engineer',
    tagline: 'Finds the bug, then gets asked if it reproduces in production.',
    marketRead: 'Last line of defense. The line is holding.',
    contextCollectibles: [
      'python', 'javascript', 'typescript', 'git', 'docker', 'cicd',
      'communication', 'ownership', 'agile',
    ],
  },
  {
    id: 'ux',
    name: 'UI/UX Designer',
    tagline: 'Makes it intuitive after five stakeholders add one more button.',
    marketRead: 'The user said it was fine. The user lied.',
    contextCollectibles: [
      'figma', 'photoshop', 'css', 'react', 'communication', 'ownership',
      'agile', 'innovation',
    ],
  },
  {
    id: 'data',
    name: 'Data Engineer',
    tagline: 'Moves data from “somewhere” to “why is the dashboard red?”',
    marketRead: 'The dashboard is red. That is the feature.',
    contextCollectibles: [
      'python', 'sql', 'postgresql', 'mongodb', 'kafka', 'aws', 'terraform',
      'system-design', 'ownership',
    ],
  },
  {
    id: 'product',
    name: 'Product Manager',
    tagline: 'Aligns everyone on a roadmap that changes after the meeting.',
    marketRead: 'The roadmap is a promise until someone opens the tracker.',
    contextCollectibles: [
      'product-management', 'communication', 'leadership', 'ownership',
      'agile', 'synergy', 'innovation', 'figma',
    ],
  },
];

export const CAREER_BY_ID: Record<string, CareerDef> = Object.fromEntries(
  CAREERS.map((career) => [career.id, career]),
);

export function getCareer(id: string): CareerDef {
  const def = CAREER_BY_ID[id];
  if (!def) throw new Error(`Unknown career: ${id}`);
  return def;
}
