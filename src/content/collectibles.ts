/**
 * Technologies, tools, concepts and skills the player can collect.
 * Pure content — no logic lives here.
 */
export type Rarity = 'common' | 'rare' | 'special';

export type Category =
  | 'language'
  | 'framework'
  | 'database'
  | 'cloud'
  | 'tool'
  | 'concept'
  | 'skill'
  | 'architecture'
  | 'infrastructure'
  | 'ai';

export interface CollectibleDef {
  id: string;
  name: string;
  category: Category;
  rarity: Rarity;
  /** Short factual summary shown in career briefs and knowledge views. */
  description: string;
  /** Other technologies this item commonly works with. */
  relatedIds: string[];
  /** Career ids this item is thematically associated with (descriptive metadata). */
  careers: string[];
  /** Fragment ids spawned when this item is collected. */
  fragments: string[];
}

type CollectibleSeed = Omit<CollectibleDef, 'description' | 'relatedIds'> &
  Partial<Pick<CollectibleDef, 'description' | 'relatedIds'>>;

const COLLECTIBLE_SEEDS: CollectibleSeed[] = [
  {
    id: 'python',
    name: 'Python',
    category: 'language',
    rarity: 'common',
    careers: ['backend', 'ai', 'ai-product'],
    fragments: ['gil', 'asyncio', 'generators'],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'language',
    rarity: 'common',
    careers: ['frontend', 'fullstack'],
    fragments: ['event-loop', 'closures', 'promises'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'language',
    rarity: 'common',
    careers: ['frontend', 'fullstack'],
    fragments: ['generics', 'structural-typing', 'type-inference'],
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'language',
    rarity: 'common',
    careers: ['frontend'],
    fragments: ['flexbox', 'specificity', 'custom-properties'],
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'language',
    rarity: 'common',
    careers: ['backend', 'fullstack'],
    fragments: ['joins', 'indexes', 'acid'],
  },
  {
    id: 'react',
    name: 'React',
    category: 'framework',
    rarity: 'common',
    careers: ['frontend', 'fullstack', 'ai-product'],
    fragments: ['hooks', 'virtual-dom', 'reconciliation'],
  },
  {
    id: 'django',
    name: 'Django',
    category: 'framework',
    rarity: 'rare',
    careers: ['backend'],
    fragments: ['orm', 'migrations', 'admin'],
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    category: 'framework',
    rarity: 'rare',
    careers: ['backend'],
    fragments: ['pydantic', 'dependency-injection', 'asgi'],
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'framework',
    rarity: 'common',
    careers: ['fullstack', 'backend'],
    fragments: ['npm', 'streams', 'node-event-loop'],
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'database',
    rarity: 'common',
    careers: ['backend', 'fullstack'],
    fragments: ['mvcc', 'explain-plan', 'vacuum'],
  },
  {
    id: 'redis',
    name: 'Redis',
    category: 'database',
    rarity: 'rare',
    careers: ['backend', 'fullstack'],
    fragments: ['cache-aside', 'ttl', 'pub-sub'],
  },
  {
    id: 'docker',
    name: 'Docker',
    category: 'tool',
    rarity: 'common',
    careers: ['backend', 'platform', 'fullstack'],
    fragments: ['containers-vs-vms', 'images-layers', 'dockerfile'],
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    category: 'tool',
    rarity: 'rare',
    careers: ['platform', 'backend'],
    fragments: ['pods', 'deployments', 'control-plane'],
  },
  {
    id: 'aws',
    name: 'AWS',
    category: 'cloud',
    rarity: 'common',
    careers: ['platform', 'backend'],
    fragments: ['iam', 's3', 'regions-azs'],
  },
  {
    id: 'terraform',
    name: 'Terraform',
    category: 'tool',
    rarity: 'rare',
    careers: ['platform'],
    fragments: ['state', 'providers', 'plan-apply'],
  },
  {
    id: 'llm',
    name: 'LLM',
    category: 'concept',
    rarity: 'common',
    careers: ['ai', 'ai-product'],
    fragments: ['tokens', 'context-window', 'temperature'],
  },
  {
    id: 'rag',
    name: 'RAG',
    category: 'concept',
    rarity: 'rare',
    careers: ['ai', 'ai-product'],
    fragments: ['embeddings', 'vector-search', 'chunking'],
  },
  {
    id: 'mcp',
    name: 'MCP',
    category: 'concept',
    rarity: 'special',
    careers: ['ai-product', 'ai'],
    fragments: ['tools-resources', 'transports', 'servers-clients'],
  },
  {
    id: 'pytorch',
    name: 'PyTorch',
    category: 'framework',
    rarity: 'rare',
    careers: ['ai'],
    fragments: ['tensors', 'autograd', 'training-loop'],
  },
  {
    id: 'system-design',
    name: 'System Design',
    category: 'skill',
    rarity: 'rare',
    careers: ['backend', 'platform', 'fullstack'],
    fragments: ['load-balancing', 'caching', 'cap-theorem'],
  },
  {
    id: 'communication',
    name: 'Communication',
    category: 'skill',
    rarity: 'common',
    careers: ['backend', 'frontend', 'ai', 'ai-product', 'platform', 'fullstack', 'unicorn'],
    fragments: ['active-listening', 'star-method', 'written-updates'],
  },
  {
    id: 'apis',
    name: 'APIs',
    category: 'concept',
    rarity: 'common',
    careers: ['fullstack', 'ai-product', 'backend'],
    fragments: ['rest', 'idempotency', 'rate-limiting'],
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'database',
    rarity: 'rare',
    description: 'A document database that stores flexible, JSON-like records.',
    relatedIds: ['nodejs', 'python', 'microservices'],
    careers: ['backend', 'fullstack'],
    fragments: ['documents', 'aggregation-pipeline', 'replica-sets'],
  },
  {
    id: 'git',
    name: 'Git',
    category: 'tool',
    rarity: 'common',
    description: 'Distributed version control for tracking and collaborating on code.',
    relatedIds: ['linux', 'docker'],
    careers: ['backend', 'frontend', 'ai', 'ai-product', 'platform', 'fullstack'],
    fragments: ['commits', 'branches', 'merge-conflicts'],
  },
  {
    id: 'linux',
    name: 'Linux',
    category: 'infrastructure',
    rarity: 'common',
    description: 'A family of operating systems widely used on servers and developer machines.',
    relatedIds: ['docker', 'aws', 'kubernetes'],
    careers: ['backend', 'platform'],
    fragments: ['processes', 'permissions', 'shell'],
  },
  {
    id: 'microservices',
    name: 'Microservices',
    category: 'architecture',
    rarity: 'rare',
    description: 'An architecture that splits a system into independently deployable services.',
    relatedIds: ['apis', 'docker', 'kubernetes'],
    careers: ['backend', 'platform', 'fullstack'],
    fragments: ['service-boundaries', 'service-discovery', 'distributed-failures'],
  },
  {
    id: 'oauth2',
    name: 'OAuth 2.0',
    category: 'concept',
    rarity: 'rare',
    description: 'A framework for delegated authorization between applications.',
    relatedIds: ['apis', 'aws'],
    careers: ['backend', 'frontend', 'fullstack', 'ai-product'],
    fragments: ['access-tokens', 'authorization-code', 'scopes'],
  },
  {
    id: 'agents',
    name: 'AI Agents',
    category: 'ai',
    rarity: 'special',
    description: 'Systems that use models and tools to pursue a goal over multiple steps.',
    relatedIds: ['llm', 'mcp', 'rag'],
    careers: ['ai', 'ai-product'],
    fragments: ['tool-calling', 'agent-loops', 'guardrails'],
  },
  {
    id: 'event-driven',
    name: 'Event-Driven Systems',
    category: 'architecture',
    rarity: 'rare',
    description: 'Systems that communicate by publishing and reacting to events.',
    relatedIds: ['microservices', 'redis', 'apis'],
    careers: ['backend', 'platform', 'ai-product'],
    fragments: ['event-producers', 'event-consumers', 'delivery-semantics'],
  },
];

const CATEGORY_LABELS: Record<Category, string> = {
  language: 'programming language',
  framework: 'framework or runtime',
  database: 'data platform',
  cloud: 'cloud platform',
  tool: 'engineering tool',
  concept: 'engineering concept',
  skill: 'professional skill',
  architecture: 'architecture topic',
  infrastructure: 'infrastructure technology',
  ai: 'AI engineering technology',
};

const CAREER_LABELS: Record<string, string> = {
  backend: 'backend',
  frontend: 'frontend',
  ai: 'AI engineering',
  'ai-product': 'AI product',
  platform: 'platform',
  fullstack: 'full-stack',
  unicorn: 'all engineering',
};

export const COLLECTIBLES: CollectibleDef[] = COLLECTIBLE_SEEDS.map((item) => ({
  ...item,
  description:
    item.description ??
    `A ${CATEGORY_LABELS[item.category]} used in ${item.careers
      .map((careerId) => CAREER_LABELS[careerId] ?? careerId)
      .join(', ')} work.`,
  relatedIds:
    item.relatedIds ??
    COLLECTIBLE_SEEDS.filter(
      (other) =>
        other.id !== item.id &&
        other.careers.some((careerId) => item.careers.includes(careerId)),
    )
      .slice(0, 3)
      .map((other) => other.id),
}));

export const COLLECTIBLE_BY_ID: Record<string, CollectibleDef> = Object.fromEntries(
  COLLECTIBLES.map((c) => [c.id, c]),
);

/** All collectible ids, in catalog order. */
export const ALL_COLLECTIBLE_IDS: string[] = COLLECTIBLES.map((c) => c.id);

export function getCollectible(id: string): CollectibleDef {
  const def = COLLECTIBLE_BY_ID[id];
  if (!def) throw new Error(`Unknown collectible: ${id}`);
  return def;
}
