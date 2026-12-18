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
  | 'ai'
  | 'buzzword';

export interface CollectibleDef {
  id: string;
  name: string;
  /** Brief association shown during gameplay; full context lives in the journal. */
  mnemonic: string;
  category: Category;
  rarity: Rarity;
  /** Full factual context shown in knowledge views after collection. */
  description: string;
  /** Other technologies this item commonly works with. */
  relatedIds: string[];
  /** Role ids this item is thematically associated with (descriptive metadata). */
  careers: string[];
  /** Fragment ids spawned when this item is collected. */
  fragments: string[];
}

type CollectibleSeed = Omit<CollectibleDef, 'description' | 'relatedIds' | 'mnemonic'> &
  Partial<Pick<CollectibleDef, 'description' | 'relatedIds' | 'mnemonic'>>;

const COLLECTIBLE_SEEDS: CollectibleSeed[] = [
  {
    id: 'python',
    name: 'Python',
    category: 'language',
    rarity: 'common',
    careers: ['backend', 'ai', 'ai-product', 'qa', 'data'],
    fragments: ['gil', 'asyncio', 'generators'],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'language',
    rarity: 'common',
    careers: ['frontend', 'fullstack', 'qa'],
    fragments: ['event-loop', 'closures', 'promises'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'language',
    rarity: 'common',
    careers: ['frontend', 'fullstack', 'qa'],
    fragments: ['generics', 'structural-typing', 'type-inference'],
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'language',
    rarity: 'common',
    careers: ['frontend', 'ux'],
    fragments: ['flexbox', 'specificity', 'custom-properties'],
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'language',
    rarity: 'common',
    careers: ['backend', 'fullstack', 'data'],
    fragments: ['joins', 'indexes', 'acid'],
  },
  {
    id: 'react',
    name: 'React',
    category: 'framework',
    rarity: 'common',
    careers: ['frontend', 'fullstack', 'ai-product', 'ux'],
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
    careers: ['backend', 'frontend', 'ai', 'ai-product', 'platform', 'fullstack', 'qa', 'ux', 'data', 'product'],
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
    careers: ['backend', 'frontend', 'ai', 'ai-product', 'platform', 'fullstack', 'qa', 'data'],
    fragments: ['commits', 'branches', 'merge-conflicts'],
  },
  {
    id: 'linux',
    name: 'Linux',
    category: 'infrastructure',
    rarity: 'common',
    description: 'A family of operating systems widely used on servers and developer machines.',
    relatedIds: ['docker', 'aws', 'kubernetes'],
    careers: ['backend', 'platform', 'data'],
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
  {
    id: 'angular',
    name: 'Angular',
    category: 'framework',
    rarity: 'rare',
    description: 'A TypeScript-based framework for building structured web applications.',
    relatedIds: ['typescript', 'react', 'apis'],
    careers: ['frontend', 'fullstack'],
    fragments: ['angular-components', 'change-detection', 'angular-di'],
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'tool',
    rarity: 'common',
    description: 'A collaborative interface design tool for wireframes, prototypes and design systems.',
    relatedIds: ['css', 'react', 'photoshop'],
    careers: ['frontend', 'ux', 'product'],
    fragments: ['auto-layout', 'figma-components', 'design-tokens'],
  },
  {
    id: 'photoshop',
    name: 'Photoshop',
    category: 'tool',
    rarity: 'common',
    description: 'An image-editing tool used to create and refine digital graphics.',
    relatedIds: ['figma', 'css'],
    careers: ['frontend', 'ux'],
    fragments: ['image-layers', 'layer-masks', 'smart-objects'],
  },
  {
    id: 'kafka',
    name: 'Kafka',
    category: 'tool',
    rarity: 'rare',
    description: 'A distributed event-streaming platform for high-volume, durable event pipelines.',
    relatedIds: ['event-driven', 'microservices', 'aws'],
    careers: ['backend', 'platform', 'data'],
    fragments: ['topics-partitions', 'consumer-groups', 'kafka-offsets'],
  },
  {
    id: 'cicd',
    name: 'CI/CD',
    category: 'concept',
    rarity: 'common',
    description: 'Automated integration, testing and delivery pipelines for software changes.',
    relatedIds: ['git', 'docker', 'kubernetes'],
    careers: ['platform', 'qa', 'data'],
    fragments: ['continuous-integration', 'continuous-delivery', 'pipeline-gates'],
  },
  {
    id: 'solid',
    name: 'SOLID',
    category: 'concept',
    rarity: 'rare',
    description: 'Five design principles intended to make object-oriented systems easier to maintain.',
    relatedIds: ['system-design', 'typescript', 'python'],
    careers: ['backend', 'frontend', 'fullstack'],
    fragments: ['single-responsibility', 'open-closed', 'liskov-substitution'],
  },
  {
    id: 'go',
    name: 'Go',
    category: 'language',
    rarity: 'rare',
    description: 'A compiled language designed for simple, efficient services and concurrent programs.',
    relatedIds: ['kafka', 'docker', 'microservices'],
    careers: ['backend', 'platform', 'data'],
    fragments: ['goroutines', 'go-channels', 'go-interfaces'],
  },
  {
    id: 'rust',
    name: 'Rust',
    category: 'language',
    rarity: 'special',
    description: 'A systems language focused on memory safety without a garbage collector.',
    relatedIds: ['go', 'linux', 'system-design'],
    careers: ['backend', 'platform', 'ai'],
    fragments: ['rust-ownership', 'rust-borrowing', 'rust-lifetimes'],
  },
  {
    id: 'leadership',
    name: 'Leadership',
    category: 'skill',
    rarity: 'rare',
    description: 'Helping a group make decisions, coordinate work and move toward shared goals.',
    relatedIds: ['communication', 'ownership', 'product-management'],
    careers: ['product'],
    fragments: ['delegation', 'decision-making', 'mentoring'],
  },
  {
    id: 'ownership',
    name: 'Ownership',
    category: 'skill',
    rarity: 'common',
    description: 'Following work through its consequences, including the awkward bits after launch.',
    relatedIds: ['communication', 'leadership', 'agile'],
    careers: ['backend', 'qa', 'ux', 'data', 'product', 'ai-product'],
    fragments: ['accountability', 'follow-through', 'scope-creep'],
  },
  {
    id: 'agile',
    name: 'Agile',
    category: 'buzzword',
    rarity: 'common',
    description: 'An iterative approach to planning and delivery, sometimes mistaken for more meetings.',
    relatedIds: ['communication', 'ownership', 'product-management'],
    careers: ['qa', 'ux', 'product', 'ai-product'],
    fragments: ['sprints', 'standups', 'retrospectives'],
  },
  {
    id: 'synergy',
    name: 'Synergy',
    category: 'buzzword',
    rarity: 'special',
    description: 'A promise that collaboration will produce more than the sum of its calendars.',
    relatedIds: ['communication', 'leadership', 'agile'],
    careers: ['product'],
    fragments: ['alignment', 'leverage', 'synergy-math'],
  },
  {
    id: 'innovation',
    name: 'Innovation',
    category: 'buzzword',
    rarity: 'rare',
    description: 'A new idea, ideally more useful than the slide deck announcing it.',
    relatedIds: ['agents', 'figma', 'product-management'],
    careers: ['ux', 'product', 'ai-product'],
    fragments: ['disruption', 'innovation-theater', 'thought-leadership'],
  },
  {
    id: 'product-management',
    name: 'Product Management',
    category: 'skill',
    rarity: 'common',
    description: 'Connecting user needs, business goals and delivery decisions into a product direction.',
    relatedIds: ['communication', 'leadership', 'figma'],
    careers: ['product', 'ai-product'],
    fragments: ['product-roadmap', 'prioritization', 'stakeholder-alignment'],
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
  buzzword: 'recruitment buzzword',
};

const COLLECTIBLE_MNEMONICS: Record<string, string> = {
  python: 'Dynamic typing',
  javascript: 'Browser scripting',
  typescript: 'JavaScript with guardrails',
  css: 'Browser styling',
  sql: 'Relational queries',
  react: 'Reusable UI components',
  django: 'Batteries-included backend',
  fastapi: 'Typed async APIs',
  nodejs: 'JavaScript server runtime',
  postgresql: 'Relational database',
  redis: 'In-memory data store',
  docker: 'Container packaging',
  kubernetes: 'Container orchestration',
  aws: 'Cloud services buffet',
  terraform: 'Infrastructure as code',
  llm: 'Text prediction engine',
  rag: 'Retrieval plus generation',
  mcp: 'AI tool handshake',
  pytorch: 'Deep-learning tensors',
  'system-design': 'Scale and trade-offs',
  communication: 'Clearer collaboration',
  apis: 'Software talking points',
  mongodb: 'Flexible document database',
  git: 'Version history machine',
  linux: 'Server operating system',
  microservices: 'Independently deployed services',
  oauth2: 'Delegated authorization',
  agents: 'Models using tools',
  'event-driven': 'Publish, then react',
  angular: 'Structured TypeScript framework',
  figma: 'Collaborative interface design',
  photoshop: 'Digital image editing',
  kafka: 'Distributed event streaming',
  cicd: 'Automated delivery pipeline',
  solid: 'Object design principles',
  go: 'Simple concurrent services',
  rust: 'Memory-safe systems language',
  leadership: 'Guide a team',
  ownership: 'Follow through',
  agile: 'Iterate, inspect, adapt',
  synergy: 'Calendar-powered collaboration',
  innovation: 'New idea theater',
  'product-management': 'User needs, business goals',
};

const COLLECTIBLE_DESCRIPTIONS: Record<string, string> = {
  python: 'A readable, general-purpose programming language used for applications, automation and data work.',
  javascript: 'The programming language of the web, also used on servers and in desktop applications.',
  typescript: 'JavaScript with a static type system that catches many mistakes before code runs.',
  css: 'The style-sheet language that controls how web documents are laid out and presented.',
  sql: 'A declarative language for querying and changing data in relational databases.',
  react: 'A JavaScript library for building interfaces from reusable, stateful components.',
  django: 'A batteries-included Python web framework with routing, an ORM and an admin interface.',
  fastapi: 'A Python web framework for building APIs with type-driven validation and async support.',
  nodejs: 'A JavaScript runtime that uses the V8 engine to run programs outside the browser.',
  postgresql: 'An open-source relational database with transactions, indexing and extensible data types.',
  redis: 'An in-memory data store commonly used for caching, messaging and fast key-value access.',
  docker: 'A platform for packaging applications and dependencies into portable containers.',
  kubernetes: 'A system for scheduling, scaling and maintaining containerized workloads across machines.',
  aws: 'A cloud platform offering on-demand compute, storage, databases and other managed services.',
  terraform: 'An infrastructure-as-code tool that describes and applies changes to cloud resources.',
  llm: 'A large language model predicts and generates text from a context of input tokens.',
  rag: 'Retrieval-augmented generation supplies relevant external information to a model at response time.',
  mcp: 'An open protocol that lets AI applications connect to tools and contextual data sources.',
  pytorch: 'A machine-learning framework for building and training models with tensor computations.',
  'system-design': 'The practice of shaping a system’s components, data flows and trade-offs to meet its needs.',
  communication: 'Sharing information clearly, listening actively and adapting detail to the people involved.',
  apis: 'Interfaces that define how software components request data or actions from one another.',
};

const CAREER_LABELS: Record<string, string> = {
  backend: 'backend',
  frontend: 'frontend',
  ai: 'AI engineering',
  'ai-product': 'AI product',
  platform: 'platform',
  fullstack: 'full-stack',
  qa: 'quality assurance',
  ux: 'design',
  data: 'data engineering',
  product: 'product management',
};

export const COLLECTIBLES: CollectibleDef[] = COLLECTIBLE_SEEDS.map((item) => ({
  ...item,
  mnemonic: item.mnemonic ?? COLLECTIBLE_MNEMONICS[item.id] ?? item.name,
  description:
    item.description ??
    COLLECTIBLE_DESCRIPTIONS[item.id] ??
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
