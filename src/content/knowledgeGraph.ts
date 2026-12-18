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
    description: 'AsyncIO, event loops and promises: concurrency without blocking on every wait.',
    requiredFragments: ['asyncio', 'event-loop', 'promises'],
    bonusPoints: 15,
  },
  {
    id: 'database-performance',
    name: 'Database Performance',
    description: 'Indexes, query plans and vacuuming: measure first, then tune the database.',
    requiredFragments: ['indexes', 'explain-plan', 'vacuum'],
    bonusPoints: 15,
  },
  {
    id: 'container-orchestration',
    name: 'Container Orchestration',
    description: 'Build images, deploy workloads and understand the Kubernetes control plane.',
    requiredFragments: ['dockerfile', 'deployments', 'control-plane'],
    bonusPoints: 15,
  },
  {
    id: 'grounded-ai',
    name: 'Grounded AI',
    description: 'Retrieval, embeddings and chunking make model context more useful.',
    requiredFragments: ['embeddings', 'vector-search', 'chunking'],
    bonusPoints: 15,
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
