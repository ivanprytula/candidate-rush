import { COLLECTIBLES, COLLECTIBLE_BY_ID } from './collectibles';
import { FRAGMENTS } from './knowledge';

export interface KnowledgeEdge {
  from: string;
  to: string;
  kind: 'contains' | 'related';
}

export interface SkillCombination {
  id: string;
  name: string;
  mnemonic: string;
  description: string;
  requiredFragments: string[];
  bonusPoints: number;
}

/** Related concept links are content data, independent of the runner systems. */
export const FRAGMENT_RELATIONSHIPS: Record<string, string[]> = {
  asyncio: ['event-loop', 'promises'],
  'event-loop': ['asyncio', 'node-event-loop', 'promises'],
  promises: ['asyncio', 'event-loop'],
  indexes: ['explain-plan', 'vacuum'],
  'explain-plan': ['indexes', 'mvcc', 'vacuum'],
  vacuum: ['indexes', 'mvcc', 'explain-plan'],
  dockerfile: ['containers-vs-vms', 'deployments'],
  deployments: ['dockerfile', 'control-plane', 'pods'],
  'control-plane': ['deployments', 'pods'],
  embeddings: ['vector-search', 'chunking'],
  'vector-search': ['embeddings', 'chunking'],
  'tool-calling': ['agent-loops', 'servers-clients'],
  'agent-loops': ['tool-calling', 'guardrails'],
  guardrails: ['agent-loops', 'tools-resources'],
};

/** Combinations are awarded once per run when all required fragments are found. */
export const SKILL_COMBINATIONS: SkillCombination[] = [
  {
    id: 'async-systems',
    name: 'Async Systems',
    mnemonic: 'Concurrent without blocking',
    description: 'AsyncIO, event loops and promises: concurrency without blocking on every wait.',
    requiredFragments: ['asyncio', 'event-loop', 'promises'],
    bonusPoints: 15,
  },
  {
    id: 'database-performance',
    name: 'Database Performance',
    mnemonic: 'Measure, tune, repeat',
    description: 'Indexes, query plans and vacuuming: measure first, then tune the database.',
    requiredFragments: ['indexes', 'explain-plan', 'vacuum'],
    bonusPoints: 15,
  },
  {
    id: 'container-orchestration',
    name: 'Container Orchestration',
    mnemonic: 'Ship the image fleet',
    description: 'Build images, deploy workloads and understand the Kubernetes control plane.',
    requiredFragments: ['dockerfile', 'deployments', 'control-plane'],
    bonusPoints: 15,
  },
  {
    id: 'grounded-ai',
    name: 'Grounded AI',
    mnemonic: 'Retrieve before generating',
    description: 'Retrieval, embeddings and chunking make model context more useful.',
    requiredFragments: ['embeddings', 'vector-search', 'chunking'],
    bonusPoints: 15,
  },
  {
    id: 'backend-goblin',
    name: 'Backend Goblin',
    mnemonic: 'Queries with consequences',
    description: 'Python, an ORM and database snapshots. The pager is part of the outfit.',
    requiredFragments: ['asyncio', 'orm', 'mvcc'],
    bonusPoints: 18,
  },
  {
    id: 'frontend-specialist',
    name: 'Frontend Specialist',
    mnemonic: 'Polished pixels, typed props',
    description: 'Typed components, layout rules and one more pixel-perfect pass.',
    requiredFragments: ['generics', 'hooks', 'flexbox'],
    bonusPoints: 18,
  },
  {
    id: 'platform-wizard',
    name: 'Platform Wizard',
    mnemonic: 'Infrastructure, now with YAML',
    description: 'Build the image, roll out the cluster, then explain the Terraform plan.',
    requiredFragments: ['dockerfile', 'deployments', 'state'],
    bonusPoints: 18,
  },
  {
    id: 'ai-evangelist',
    name: 'AI Evangelist',
    mnemonic: 'Model plus tools',
    description: 'Tokens, retrieval and tool calls: the demo now has a demo.',
    requiredFragments: ['tokens', 'embeddings', 'tools-resources'],
    bonusPoints: 18,
  },
  {
    id: 'future-manager',
    name: 'Future Manager',
    mnemonic: 'Delegation, status, roadmap',
    description: 'Leadership, communication and ownership. Please update the roadmap.',
    requiredFragments: ['delegation', 'active-listening', 'accountability'],
    bonusPoints: 18,
  },

  // ── Label-only "bizarre combos": collect anything, get a punchline ────
  // These deliberately award 0 points. Existing scoring weights stay put.
  {
    id: 'meetings-about-meetings',
    name: 'Meetings About Meetings',
    mnemonic: 'Alignment on alignment',
    description: 'Sprints, standups and stakeholder alignment. The meeting has a meeting.',
    requiredFragments: ['sprints', 'standups', 'alignment', 'synergy-math'],
    bonusPoints: 0,
  },
  {
    id: 'prompt-plumber',
    name: 'Prompt Plumber',
    mnemonic: 'Model plus toolbox',
    description: 'Tokens, tool calls, containers and guardrails. Someone has to unblock the model.',
    requiredFragments: ['tokens', 'tools-resources', 'dockerfile', 'guardrails'],
    bonusPoints: 0,
  },
  {
    id: 'certified-human',
    name: 'Certified Human, Probably',
    mnemonic: 'Please confirm',
    description: 'Boundaries, feedback and an escalation path. The panel was mostly avatars.',
    requiredFragments: ['say-no', 'feedback-loop', 'escalation-path'],
    bonusPoints: 0,
  },
  {
    id: 'buzzword-jar',
    name: 'The Buzzword Jar',
    mnemonic: 'Shake before interviewing',
    description: 'Synergy, leverage, disruption and innovation theater. The jar is the deliverable.',
    requiredFragments: ['synergy-math', 'leverage', 'disruption', 'innovation-theater'],
    bonusPoints: 0,
  },
  {
    id: 'fullstack-existential',
    name: 'Full-Stack Existential Crisis',
    mnemonic: 'Both ends, no answers',
    description: 'Typed components, an ORM, CSS layout and a rollout. You are the whole department.',
    requiredFragments: ['generics', 'orm', 'flexbox', 'deployments'],
    bonusPoints: 0,
  },
  {
    id: 'pager-poet',
    name: 'Pager Poet',
    mnemonic: 'Rhyme under pressure',
    description: 'Async loops, MVCC, accountability and written updates. The pager has a stanza.',
    requiredFragments: ['asyncio', 'mvcc', 'accountability', 'written-updates'],
    bonusPoints: 0,
  },
  {
    id: 'ats-whisperer',
    name: 'ATS Whisperer',
    mnemonic: 'Keywords with feelings',
    description: 'STAR answers, active listening and a scope boundary. The scanner noticed, maybe.',
    requiredFragments: ['star-method', 'active-listening', 'scope-boundary'],
    bonusPoints: 0,
  },
  {
    id: 'one-more-meeting',
    name: 'One More Meeting',
    mnemonic: 'Before the meeting',
    description: 'Retrospectives, standups, prioritization and a polite no. There is always one more.',
    requiredFragments: ['retrospectives', 'standups', 'prioritization', 'say-no'],
    bonusPoints: 0,
  },
  {
    id: 'cloud-accountant',
    name: 'Cloud Accountant',
    mnemonic: 'Count the regions',
    description: 'Permissions, buckets, failure zones and a compensation band. Nobody approved the spend.',
    requiredFragments: ['iam', 's3', 'regions-azs', 'compensation-band'],
    bonusPoints: 0,
  },
  {
    id: 'human-backup',
    name: 'Human Backup',
    mnemonic: 'For when the model is confident',
    description: 'Guardrails, tool calls, boundaries and a walk-away option. You are the fallback.',
    requiredFragments: ['guardrails', 'tool-calling', 'say-no', 'batna'],
    bonusPoints: 0,
  },
  {
    id: 'deadline-sommelier',
    name: 'Deadline Sommelier',
    mnemonic: 'Notes of scope creep',
    description: 'Sprints, scope creep, escalation and specificity. Every date has a vintage.',
    requiredFragments: ['sprints', 'scope-creep', 'escalation-path', 'feedback-specificity'],
    bonusPoints: 0,
  },
  {
    id: 'interview-with-feeling',
    name: 'Interview, With Feeling',
    mnemonic: 'Situation, action, feeling',
    description: 'STAR answers, specific feedback, two-way feedback and an anchor. The room is a spreadsheet.',
    requiredFragments: ['star-method', 'feedback-specificity', 'two-way-feedback', 'anchor'],
    bonusPoints: 0,
  },
];

export interface KnowledgeGraph {
  technologyIds: string[];
  fragmentIds: string[];
  edges: KnowledgeEdge[];
}

export function buildKnowledgeGraph(): KnowledgeGraph {
  const edges: KnowledgeEdge[] = [];
  for (const collectible of COLLECTIBLES) {
    for (const fragmentId of collectible.fragments) {
      edges.push({ from: collectible.id, to: fragmentId, kind: 'contains' });
    }
  }
  for (const [from, related] of Object.entries(FRAGMENT_RELATIONSHIPS)) {
    for (const to of related) edges.push({ from, to, kind: 'related' });
  }
  return {
    technologyIds: COLLECTIBLES.map((item) => item.id),
    fragmentIds: Object.keys(FRAGMENTS),
    edges,
  };
}

export function possibleCombinationBonus(fragmentIds: ReadonlySet<string>): number {
  return SKILL_COMBINATIONS.reduce(
    (total, combination) =>
      combination.requiredFragments.every((id) => fragmentIds.has(id))
        ? total + combination.bonusPoints
        : total,
    0,
  );
}

const FRANKENSTACK_ENDINGS = [
  'Walk Into a Barrier',
  'Still No Offer',
  'With Honors',
  'After Five Rounds',
  'Situation, Action, Result',
  'and One More Meeting',
];

/**
 * A deterministic, silly title assembled from whatever the player actually
 * collected. No RNG state, no score effect — just a punchline for the dossier.
 */
export function frankenstackTitle(collectedTechnologyIds: readonly string[]): string {
  if (collectedTechnologyIds.length === 0) return 'Empty Dossier, High Hopes';
  const sorted = [...collectedTechnologyIds].sort();
  const names = sorted.slice(0, 3).map((id) => COLLECTIBLE_BY_ID[id]?.name ?? id);
  const seed = [...sorted.join('|')].reduce(
    (hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0,
    7,
  );
  return `${names.join(' + ')} ${FRANKENSTACK_ENDINGS[seed % FRANKENSTACK_ENDINGS.length]}`;
}
