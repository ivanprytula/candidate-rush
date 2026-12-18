import { COLLECTIBLES } from './collectibles';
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
