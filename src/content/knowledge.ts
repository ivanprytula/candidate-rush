/**
 * Knowledge fragments: small collectibles spawned by a technology.
 * Pure content — no logic lives here.
 */
export interface FragmentDef {
  id: string;
  /** Display title, e.g. "GIL — Global Interpreter Lock". */
  name: string;
  /** Compact label for the in-world pickup; falls back to name. */
  shortName?: string;
  /** Short association shown in pickup feedback; explanations live in the journal. */
  mnemonic?: string;
  /** Full explanation shown in the knowledge journal. */
  explanation: string;
  /** Optional difficulty metadata for future knowledge challenges. */
  difficulty?: 1 | 2 | 3;
  /** Optional external reference for curious players. */
  readingUrl?: string;
}

export const FRAGMENTS: Record<string, FragmentDef> = {
  // ── Python ────────────────────────────────────────────────────────────
  gil: {
    id: 'gil',
    name: 'GIL — Global Interpreter Lock',
    shortName: 'GIL',
    explanation:
      'A mechanism in CPython that traditionally allows only one thread at a time to execute Python bytecode.',
  },
  asyncio: {
    id: 'asyncio',
    name: 'AsyncIO',
    explanation:
      "Python's built-in framework for concurrent code with async/await, ideal for I/O-bound work.",
  },
  generators: {
    id: 'generators',
    name: 'Generators',
    explanation:
      'Functions that yield values lazily, producing items one at a time instead of building the whole list in memory.',
  },

  // ── JavaScript ────────────────────────────────────────────────────────
  'event-loop': {
    id: 'event-loop',
    name: 'Event Loop',
    explanation:
      "JavaScript's scheduler: it takes callbacks from the task queue and runs them once the call stack is empty.",
  },
  closures: {
    id: 'closures',
    name: 'Closures',
    explanation:
      'A function that remembers variables from the scope where it was created, even after that scope has returned.',
  },
  promises: {
    id: 'promises',
    name: 'Promises',
    explanation:
      'Objects representing a future value. They let you chain asynchronous work with .then() and async/await.',
  },

  // ── TypeScript ────────────────────────────────────────────────────────
  generics: {
    id: 'generics',
    name: 'Generics',
    explanation:
      'Type parameters that let one function or class work with many types while keeping full type safety.',
  },
  'structural-typing': {
    id: 'structural-typing',
    name: 'Structural Typing',
    explanation:
      'TypeScript compares types by their shape, not their name — any object with the right fields matches.',
  },
  'type-inference': {
    id: 'type-inference',
    name: 'Type Inference',
    explanation:
      "The compiler works out types from the values you write, so you only annotate what it can't deduce.",
  },

  // ── CSS ───────────────────────────────────────────────────────────────
  flexbox: {
    id: 'flexbox',
    name: 'Flexbox',
    explanation:
      'A one-dimensional layout model for distributing space and aligning items along a row or a column.',
  },
  specificity: {
    id: 'specificity',
    name: 'Specificity',
    explanation:
      'The rule that decides which CSS declaration wins when selectors conflict — IDs beat classes, classes beat tags.',
  },
  'custom-properties': {
    id: 'custom-properties',
    name: 'Custom Properties',
    explanation:
      'CSS variables declared with --name and read with var(). They cascade and can be changed at runtime.',
  },

  // ── SQL ───────────────────────────────────────────────────────────────
  joins: {
    id: 'joins',
    name: 'JOINs',
    explanation:
      'Clauses that combine rows from two tables using a related column, such as matching a customer to their orders.',
  },
  indexes: {
    id: 'indexes',
    name: 'Indexes',
    explanation:
      'Data structures that let the database find rows without scanning the whole table, trading writes and storage for speed.',
  },
  acid: {
    id: 'acid',
    name: 'ACID',
    explanation:
      'The four transaction guarantees: Atomicity, Consistency, Isolation and Durability.',
  },

  // ── React ─────────────────────────────────────────────────────────────
  hooks: {
    id: 'hooks',
    name: 'Hooks',
    explanation:
      'Functions like useState and useEffect that let function components hold state and react to lifecycle events.',
  },
  'virtual-dom': {
    id: 'virtual-dom',
    name: 'Virtual DOM',
    explanation:
      'An in-memory tree of UI elements that React diffs against the previous one before touching the real DOM.',
  },
  reconciliation: {
    id: 'reconciliation',
    name: 'Reconciliation',
    explanation:
      "React's algorithm for comparing two virtual trees and applying only the minimal set of DOM updates.",
  },

  // ── Django ────────────────────────────────────────────────────────────
  orm: {
    id: 'orm',
    name: 'ORM',
    explanation:
      'Object-Relational Mapping: query and save database rows using Python objects instead of raw SQL.',
  },
  migrations: {
    id: 'migrations',
    name: 'Migrations',
    explanation:
      'Version-controlled files that describe schema changes, so databases can be upgraded step by step.',
  },
  admin: {
    id: 'admin',
    name: 'Django Admin',
    explanation:
      'A generated back-office interface for managing model data — free CRUD screens from your models.',
  },

  // ── FastAPI ───────────────────────────────────────────────────────────
  pydantic: {
    id: 'pydantic',
    name: 'Pydantic',
    explanation:
      'A Python data-validation library. FastAPI uses it to parse and validate request bodies from type hints.',
  },
  'dependency-injection': {
    id: 'dependency-injection',
    name: 'Dependency Injection',
    shortName: 'Dep. Injection',
    explanation:
      "FastAPI's Depends() mechanism: declare what a route needs and the framework supplies it, which also makes testing easy.",
  },
  asgi: {
    id: 'asgi',
    name: 'ASGI',
    explanation:
      'The asynchronous server gateway interface that lets FastAPI handle WebSockets and long-lived async connections.',
  },

  // ── Node.js ───────────────────────────────────────────────────────────
  npm: {
    id: 'npm',
    name: 'npm',
    explanation: "Node's package manager and the world's largest registry of JavaScript packages.",
  },
  streams: {
    id: 'streams',
    name: 'Streams',
    explanation:
      'Objects that process data piece by piece instead of loading it all into memory — useful for files and network I/O.',
  },
  'node-event-loop': {
    id: 'node-event-loop',
    name: "Node's Event Loop",
    explanation:
      "The loop that drives Node's non-blocking I/O across timers, I/O callbacks and promise microtasks.",
  },

  // ── PostgreSQL ────────────────────────────────────────────────────────
  mvcc: {
    id: 'mvcc',
    name: 'MVCC',
    explanation:
      'Multi-Version Concurrency Control: readers see a consistent snapshot of the data, so they never block writers.',
  },
  'explain-plan': {
    id: 'explain-plan',
    name: 'EXPLAIN Plan',
    explanation:
      'A query plan showing how PostgreSQL intends to execute a statement, revealing missing indexes or bad joins.',
  },
  vacuum: {
    id: 'vacuum',
    name: 'VACUUM',
    explanation:
      'The maintenance process that removes dead row versions left by MVCC and prevents table bloat.',
  },

  // ── Redis ─────────────────────────────────────────────────────────────
  'cache-aside': {
    id: 'cache-aside',
    name: 'Cache-Aside',
    explanation:
      'The pattern where the app checks the cache first, loads from the database on a miss, and writes the result back.',
  },
  ttl: {
    id: 'ttl',
    name: 'TTL',
    explanation:
      'Time To Live: an expiry set on a key so cached data disappears automatically after a while.',
  },
  'pub-sub': {
    id: 'pub-sub',
    name: 'Pub/Sub',
    explanation:
      'Redis channels where publishers send messages and subscribers receive them without knowing who is listening.',
  },

  // ── Docker ────────────────────────────────────────────────────────────
  'containers-vs-vms': {
    id: 'containers-vs-vms',
    name: 'Containers vs VMs',
    shortName: 'Containers',
    explanation:
      'Containers share the host OS kernel and package only the app and its libraries; VMs each run a full guest OS.',
  },
  'images-layers': {
    id: 'images-layers',
    name: 'Images & Layers',
    explanation:
      'A Docker image is a stack of read-only layers built from each Dockerfile instruction; layers are cached and reused.',
  },
  dockerfile: {
    id: 'dockerfile',
    name: 'Dockerfile',
    explanation:
      'A text recipe for building an image: start from a base, copy files, install dependencies, set a command.',
  },

  // ── Kubernetes ────────────────────────────────────────────────────────
  pods: {
    id: 'pods',
    name: 'Pods',
    explanation:
      'The smallest deployable unit in Kubernetes — one or more containers that share a network and storage.',
  },
  deployments: {
    id: 'deployments',
    name: 'Deployments',
    explanation:
      'A controller that manages ReplicaSets to roll out new versions and roll back safely.',
  },
  'control-plane': {
    id: 'control-plane',
    name: 'Control Plane',
    explanation:
      "The cluster's brain: the API server, scheduler, controller manager and etcd store that keep the desired state true.",
  },

  // ── AWS ───────────────────────────────────────────────────────────────
  iam: {
    id: 'iam',
    name: 'IAM',
    explanation:
      'Identity and Access Management: who can call which AWS APIs and under what conditions.',
  },
  s3: {
    id: 's3',
    name: 'S3',
    explanation:
      'Simple Storage Service: object storage for any amount of data, from backups to static websites.',
  },
  'regions-azs': {
    id: 'regions-azs',
    name: 'Regions & AZs',
    explanation:
      "AWS regions are geographic areas; each is split into isolated Availability Zones so one failure doesn't take everything down.",
  },

  // ── Terraform ─────────────────────────────────────────────────────────
  state: {
    id: 'state',
    name: 'State',
    explanation:
      "Terraform's record of the real-world resources it manages. It is how Terraform knows what already exists before planning changes.",
  },
  providers: {
    id: 'providers',
    name: 'Providers',
    explanation:
      "Plugins that let Terraform talk to a platform's API — AWS, Kubernetes, Cloudflare and hundreds more.",
  },
  'plan-apply': {
    id: 'plan-apply',
    name: 'Plan & Apply',
    explanation:
      'Terraform plans changes by comparing config, state and reality, then applies only the difference after you approve.',
  },

  // ── LLM ───────────────────────────────────────────────────────────────
  tokens: {
    id: 'tokens',
    name: 'Tokens',
    explanation:
      'The chunks of text models read and generate — roughly a word or part of a word. Pricing and context limits are measured in them.',
  },
  'context-window': {
    id: 'context-window',
    name: 'Context Window',
    explanation:
      'The maximum number of tokens a model can consider at once, including the prompt and its reply.',
  },
  temperature: {
    id: 'temperature',
    name: 'Temperature',
    explanation:
      'A sampling setting that makes output more predictable at low values and more varied and creative at high ones.',
  },

  // ── RAG ───────────────────────────────────────────────────────────────
  embeddings: {
    id: 'embeddings',
    name: 'Embeddings',
    explanation:
      'Dense vectors that represent meaning, so texts with similar content end up close together in vector space.',
  },
  'vector-search': {
    id: 'vector-search',
    name: 'Vector Search',
    explanation:
      "Finding the embeddings nearest to a query's vector, which lets retrieval work by meaning rather than exact keywords.",
  },
  chunking: {
    id: 'chunking',
    name: 'Chunking',
    explanation:
      'Splitting documents into small passages before embedding them, so retrieval can return focused, relevant pieces.',
  },

  // ── MCP ───────────────────────────────────────────────────────────────
  'tools-resources': {
    id: 'tools-resources',
    name: 'Tools & Resources',
    shortName: 'Tools',
    explanation:
      'MCP primitives: tools are callable actions a model can invoke, while resources are read-only data it can load.',
  },
  transports: {
    id: 'transports',
    name: 'Transports',
    explanation:
      'How MCP clients and servers exchange JSON-RPC messages — over stdio for local tools or HTTP for remote ones.',
  },
  'servers-clients': {
    id: 'servers-clients',
    name: 'Servers & Clients',
    explanation:
      'An MCP server exposes tools or data; a host application runs a client that connects to it and gives the model access.',
  },

  // ── PyTorch ───────────────────────────────────────────────────────────
  tensors: {
    id: 'tensors',
    name: 'Tensors',
    explanation:
      'Multi-dimensional arrays with GPU acceleration — the basic data structure every PyTorch model is built from.',
  },
  autograd: {
    id: 'autograd',
    name: 'Autograd',
    explanation:
      "PyTorch's automatic differentiation engine, which records operations and computes gradients for backpropagation.",
  },
  'training-loop': {
    id: 'training-loop',
    name: 'Training Loop',
    explanation:
      'The repeated cycle of forward pass, loss calculation, backward pass and optimizer step that fits a model to data.',
  },

  // ── System Design ─────────────────────────────────────────────────────
  'load-balancing': {
    id: 'load-balancing',
    name: 'Load Balancing',
    explanation:
      'Distributing incoming requests across several servers so no single machine becomes a bottleneck or a single point of failure.',
  },
  caching: {
    id: 'caching',
    name: 'Caching',
    explanation:
      'Storing the results of expensive work temporarily in fast storage to serve repeat requests sooner.',
  },
  'cap-theorem': {
    id: 'cap-theorem',
    name: 'CAP Theorem',
    explanation:
      'A distributed data store can fully guarantee only two of consistency, availability and partition tolerance at once.',
  },

  // ── Communication ─────────────────────────────────────────────────────
  'active-listening': {
    id: 'active-listening',
    name: 'Active Listening',
    explanation:
      'Listening to understand rather than to reply: asking clarifying questions and restating what you heard.',
  },
  'star-method': {
    id: 'star-method',
    name: 'STAR Method',
    explanation:
      'A structure for behavioural answers: Situation, Task, Action, Result — end with a measurable outcome.',
  },
  'written-updates': {
    id: 'written-updates',
    name: 'Written Updates',
    explanation:
      'Short written status notes that let teammates and managers follow progress without another meeting.',
  },

  // ── APIs ──────────────────────────────────────────────────────────────
  rest: {
    id: 'rest',
    name: 'REST',
    explanation:
      'An architectural style where resources are addressed by URLs and manipulated with standard HTTP methods.',
  },
  idempotency: {
    id: 'idempotency',
    name: 'Idempotency',
    explanation:
      "An operation that produces the same result no matter how many times it's repeated — safe to retry after a timeout.",
  },
  'rate-limiting': {
    id: 'rate-limiting',
    name: 'Rate Limiting',
    explanation:
      'Restricting how many requests a client can make in a period, protecting services from abuse and overload.',
  },
  documents: {
    id: 'documents',
    name: 'Documents',
    explanation: 'MongoDB stores records as BSON documents, allowing nested fields and flexible schemas.',
    difficulty: 1,
  },
  'aggregation-pipeline': {
    id: 'aggregation-pipeline',
    name: 'Aggregation Pipeline',
    shortName: 'Aggregation',
    explanation: 'A sequence of stages that filters, groups, reshapes and summarizes MongoDB documents.',
    difficulty: 2,
  },
  'replica-sets': {
    id: 'replica-sets',
    name: 'Replica Sets',
    explanation: 'A group of MongoDB servers that maintain copies of data and elect a primary for writes.',
    difficulty: 2,
  },
  commits: {
    id: 'commits',
    name: 'Commits',
    explanation: 'A commit records a snapshot of changes with a message, forming a durable point in project history.',
    difficulty: 1,
  },
  branches: {
    id: 'branches',
    name: 'Branches',
    explanation: 'Branches let developers work on parallel lines of change before merging work together.',
    difficulty: 1,
  },
  'merge-conflicts': {
    id: 'merge-conflicts',
    name: 'Merge Conflicts',
    explanation: 'A conflict occurs when Git cannot automatically reconcile overlapping edits from separate branches.',
    difficulty: 2,
  },
  processes: {
    id: 'processes',
    name: 'Processes',
    explanation: 'A process is a running program with its own address space and operating-system resources.',
    difficulty: 1,
  },
  permissions: {
    id: 'permissions',
    name: 'Permissions',
    explanation: 'Linux permissions determine which users may read, modify or execute a file or directory.',
    difficulty: 1,
  },
  shell: {
    id: 'shell',
    name: 'Shell',
    explanation: 'A shell interprets commands and connects programs, files and operating-system services.',
    difficulty: 1,
  },
  'service-boundaries': {
    id: 'service-boundaries',
    name: 'Service Boundaries',
    shortName: 'Boundaries',
    explanation: 'Good service boundaries keep related behavior together and reduce unnecessary coupling.',
    difficulty: 2,
  },
  'service-discovery': {
    id: 'service-discovery',
    name: 'Service Discovery',
    explanation: 'A mechanism that lets services find the current network locations of other services.',
    difficulty: 2,
  },
  'distributed-failures': {
    id: 'distributed-failures',
    name: 'Distributed Failures',
    shortName: 'Distributed',
    explanation: 'Networks fail partially: requests can time out, arrive late or succeed without a response.',
    difficulty: 3,
  },
  'access-tokens': {
    id: 'access-tokens',
    name: 'Access Tokens',
    explanation: 'A credential that grants scoped access to a protected resource for a limited purpose or duration.',
    difficulty: 1,
  },
  'authorization-code': {
    id: 'authorization-code',
    name: 'Authorization Code',
    shortName: 'Auth Code',
    explanation: 'A short-lived code exchanged by a client for tokens in the OAuth authorization-code flow.',
    difficulty: 2,
    readingUrl: 'https://oauth.net/2/grant-types/authorization-code/',
  },
  scopes: {
    id: 'scopes',
    name: 'Scopes',
    explanation: 'Scopes describe the permissions a client requests, such as reading a profile or writing files.',
    difficulty: 1,
  },
  'tool-calling': {
    id: 'tool-calling',
    name: 'Tool Calling',
    explanation: 'A model can request a structured tool call; application code executes it and returns the result.',
    difficulty: 2,
  },
  'agent-loops': {
    id: 'agent-loops',
    name: 'Agent Loops',
    explanation: 'An agent loop alternates between model decisions, tool execution and checking whether a goal is met.',
    difficulty: 2,
  },
  guardrails: {
    id: 'guardrails',
    name: 'Guardrails',
    explanation: 'Guardrails constrain or inspect model inputs and outputs to reduce unsafe or unwanted behavior.',
    difficulty: 2,
  },
  'event-producers': {
    id: 'event-producers',
    name: 'Event Producers',
    explanation: 'Producers publish facts about something that happened without dictating how each consumer reacts.',
    difficulty: 1,
  },
  'event-consumers': {
    id: 'event-consumers',
    name: 'Event Consumers',
    explanation: 'Consumers subscribe to events and process them independently of the systems that produced them.',
    difficulty: 1,
  },
  'delivery-semantics': {
    id: 'delivery-semantics',
    name: 'Delivery Semantics',
    shortName: 'Delivery',
    explanation: 'At-most-once, at-least-once and exactly-once describe delivery guarantees and their trade-offs.',
    difficulty: 3,
  },
  'angular-components': {
    id: 'angular-components',
    name: 'Angular Components',
    explanation: 'Components package a template, behavior and styles into reusable pieces of an Angular interface.',
    difficulty: 1,
  },
  'change-detection': {
    id: 'change-detection',
    name: 'Change Detection',
    explanation: 'Angular checks whether application state changed and updates the affected parts of the rendered view.',
    difficulty: 2,
  },
  'angular-di': {
    id: 'angular-di',
    name: 'Angular Dependency Injection',
    shortName: 'Angular DI',
    explanation: 'Angular providers make shared services available to components without constructing them directly.',
    difficulty: 2,
  },
  'auto-layout': {
    id: 'auto-layout',
    name: 'Auto Layout',
    explanation: 'Figma Auto Layout arranges interface elements and adapts spacing as content or container size changes.',
    difficulty: 1,
  },
  'figma-components': {
    id: 'figma-components',
    name: 'Components',
    explanation: 'Reusable Figma components keep repeated interface elements consistent across designs.',
    difficulty: 1,
  },
  'design-tokens': {
    id: 'design-tokens',
    name: 'Design Tokens',
    explanation: 'Named values for color, spacing and typography help design systems stay consistent across tools.',
    difficulty: 1,
  },
  'image-layers': {
    id: 'image-layers',
    name: 'Image Layers',
    explanation: 'Separate layers let an editor adjust parts of an image without flattening every change together.',
    difficulty: 1,
  },
  'layer-masks': {
    id: 'layer-masks',
    name: 'Layer Masks',
    explanation: 'A mask hides or reveals parts of a layer without permanently erasing the original pixels.',
    difficulty: 2,
  },
  'smart-objects': {
    id: 'smart-objects',
    name: 'Smart Objects',
    explanation: 'Smart Objects preserve source image data so transformations and filters can remain editable.',
    difficulty: 2,
  },
  'topics-partitions': {
    id: 'topics-partitions',
    name: 'Topics & Partitions',
    shortName: 'Partitions',
    explanation: 'Kafka topics name event streams, while partitions split each stream for parallel storage and processing.',
    difficulty: 2,
  },
  'consumer-groups': {
    id: 'consumer-groups',
    name: 'Consumer Groups',
    explanation: 'Consumers in a group divide topic partitions so a stream can be processed in parallel.',
    difficulty: 2,
  },
  'kafka-offsets': {
    id: 'kafka-offsets',
    name: 'Offsets',
    explanation: 'An offset records a consumer position in a partition, helping it continue after a restart.',
    difficulty: 2,
  },
  'continuous-integration': {
    id: 'continuous-integration',
    name: 'Continuous Integration',
    shortName: 'CI Pipeline',
    explanation: 'Frequent code integration with automated checks helps teams discover integration problems earlier.',
    difficulty: 1,
  },
  'continuous-delivery': {
    id: 'continuous-delivery',
    name: 'Continuous Delivery',
    shortName: 'CD Pipeline',
    explanation: 'Automated build and release steps keep software ready to deploy when the team chooses.',
    difficulty: 2,
  },
  'pipeline-gates': {
    id: 'pipeline-gates',
    name: 'Pipeline Gates',
    explanation: 'Quality checks can stop a delivery pipeline when tests, reviews or policies fail.',
    difficulty: 2,
  },
  'single-responsibility': {
    id: 'single-responsibility',
    name: 'Single Responsibility',
    shortName: 'SRP',
    explanation: 'A module should have one focused reason to change, rather than collecting unrelated jobs.',
    difficulty: 1,
  },
  'open-closed': {
    id: 'open-closed',
    name: 'Open–Closed Principle',
    shortName: 'Open–Closed',
    explanation: 'Software should be extendable for new behavior without repeatedly editing stable existing code.',
    difficulty: 2,
  },
  'liskov-substitution': {
    id: 'liskov-substitution',
    name: 'Liskov Substitution',
    shortName: 'Liskov',
    explanation: 'A subtype should be usable wherever its parent type is expected without breaking promised behavior.',
    difficulty: 3,
  },
  goroutines: {
    id: 'goroutines',
    name: 'Goroutines',
    explanation: 'Goroutines are lightweight concurrent functions scheduled by the Go runtime.',
    difficulty: 1,
  },
  'go-channels': {
    id: 'go-channels',
    name: 'Channels',
    explanation: 'Go channels let goroutines communicate by sending typed values between concurrent tasks.',
    difficulty: 2,
  },
  'go-interfaces': {
    id: 'go-interfaces',
    name: 'Interfaces',
    explanation: 'Go types satisfy an interface by implementing its methods, without an explicit declaration.',
    difficulty: 2,
  },
  'rust-ownership': {
    id: 'rust-ownership',
    name: 'Ownership',
    explanation: 'Rust ownership rules assign each value a clear owner and manage when its memory is released.',
    difficulty: 2,
  },
  'rust-borrowing': {
    id: 'rust-borrowing',
    name: 'Borrowing',
    explanation: 'References let code use a value without taking ownership, while compiler rules prevent unsafe access.',
    difficulty: 2,
  },
  'rust-lifetimes': {
    id: 'rust-lifetimes',
    name: 'Lifetimes',
    explanation: 'Lifetime annotations describe how long references remain valid so Rust can prevent dangling references.',
    difficulty: 3,
  },
  delegation: {
    id: 'delegation',
    name: 'Delegation',
    explanation: 'Delegation assigns responsibility and authority to another person instead of merely passing them a task.',
    difficulty: 1,
  },
  'decision-making': {
    id: 'decision-making',
    name: 'Decision Making',
    explanation: 'Good decisions make trade-offs explicit, use available evidence and identify who owns the outcome.',
    difficulty: 2,
  },
  mentoring: {
    id: 'mentoring',
    name: 'Mentoring',
    explanation: 'Mentoring supports someone else’s growth through guidance, feedback and room to make decisions.',
    difficulty: 1,
  },
  accountability: {
    id: 'accountability',
    name: 'Accountability',
    explanation: 'Accountability means being clear about commitments and communicating honestly when they change.',
    difficulty: 1,
  },
  'follow-through': {
    id: 'follow-through',
    name: 'Follow-Through',
    explanation: 'Follow-through closes the loop between a promise, the work and telling people what happened.',
    difficulty: 1,
  },
  'scope-creep': {
    id: 'scope-creep',
    name: 'Scope Creep',
    explanation: 'Scope creep is work expanding beyond its original agreement, usually one “tiny” request at a time.',
    difficulty: 1,
  },
  sprints: {
    id: 'sprints',
    name: 'Sprints',
    explanation: 'A sprint is a time-boxed period for a team to plan and deliver a focused slice of work.',
    difficulty: 1,
  },
  standups: {
    id: 'standups',
    name: 'Standups',
    explanation: 'A short coordination meeting for surfacing progress, plans and blockers before they become lore.',
    difficulty: 1,
  },
  retrospectives: {
    id: 'retrospectives',
    name: 'Retrospectives',
    explanation: 'A retrospective gives a team space to inspect how work went and agree on a useful improvement.',
    difficulty: 1,
  },
  alignment: {
    id: 'alignment',
    name: 'Alignment',
    explanation: 'Alignment means people share an understanding of goals, decisions and what happens next.',
    difficulty: 1,
  },
  leverage: {
    id: 'leverage',
    name: 'Leverage',
    explanation: 'Leverage is using a resource or action to create a larger effect, or a nicer slide title.',
    difficulty: 1,
  },
  'synergy-math': {
    id: 'synergy-math',
    name: 'Synergy Math',
    explanation: 'A fictional equation where adding meetings somehow multiplies productivity.',
    difficulty: 1,
  },
  disruption: {
    id: 'disruption',
    name: 'Disruption',
    explanation: 'Disruption describes major change to an established market, not merely a new logo on a dashboard.',
    difficulty: 2,
  },
  'innovation-theater': {
    id: 'innovation-theater',
    name: 'Innovation Theater',
    explanation: 'Innovation theater is activity that looks inventive but is disconnected from useful outcomes.',
    difficulty: 1,
  },
  'thought-leadership': {
    id: 'thought-leadership',
    name: 'Thought Leadership',
    shortName: 'Thought Leader.',
    explanation: 'Expert guidance intended to shape how others understand a topic, sometimes posted at 5 a.m.',
    difficulty: 1,
  },
  'product-roadmap': {
    id: 'product-roadmap',
    name: 'Product Roadmap',
    explanation: 'A roadmap communicates intended outcomes and direction without pretending every date is a promise.',
    difficulty: 2,
  },
  prioritization: {
    id: 'prioritization',
    name: 'Prioritization',
    explanation: 'Prioritization chooses what matters now by comparing value, cost, risk and opportunity.',
    difficulty: 2,
  },
  'stakeholder-alignment': {
    id: 'stakeholder-alignment',
    name: 'Stakeholder Alignment',
    shortName: 'Stakeholders',
    explanation: 'Shared expectations among affected people reduce surprise, rework and ceremonial status meetings.',
    difficulty: 2,
  },

  // ── Soft skills the single developer can grow ──────────────────────────
  'feedback-loop': {
    id: 'feedback-loop',
    name: 'Feedback Loop',
    shortName: 'Feedback',
    explanation: 'A short, repeatable cycle of asking, listening and adjusting beats an annual review nobody remembers.',
    difficulty: 2,
  },
  'feedback-specificity': {
    id: 'feedback-specificity',
    name: 'Specific Feedback',
    shortName: 'Specific',
    explanation: 'Naming the exact moment and behaviour turns a vague complaint into something a person can act on.',
    difficulty: 2,
  },
  'two-way-feedback': {
    id: 'two-way-feedback',
    name: 'Two-Way Feedback',
    shortName: 'Two-way',
    explanation: 'Feedback travels in both directions; the junior engineer is usually the first to notice the smoke.',
    difficulty: 2,
  },
  'scope-boundary': {
    id: 'scope-boundary',
    name: 'Scope Boundary',
    shortName: 'Scope',
    explanation: 'A clear edge around what you own keeps someone else’s emergency from becoming your weekend.',
    difficulty: 2,
  },
  'say-no': {
    id: 'say-no',
    name: 'Saying No',
    shortName: 'No',
    explanation: 'A complete sentence that declines a request without offering a three-paragraph defence of your calendar.',
    difficulty: 2,
  },
  'escalation-path': {
    id: 'escalation-path',
    name: 'Escalation Path',
    shortName: 'Escalate',
    explanation: 'Knowing who actually decides turns a stalled request into a short conversation instead of a long spiral.',
    difficulty: 2,
  },
  anchor: {
    id: 'anchor',
    name: 'Anchoring',
    shortName: 'Anchor',
    explanation: 'The first number on the table shapes every number after it, which is why silence can be a strategy.',
    difficulty: 2,
  },
  batna: {
    id: 'batna',
    name: 'Walk-Away Option',
    shortName: 'BATNA',
    explanation: 'Your best alternative to a negotiated agreement is what makes a polite no possible.',
    difficulty: 2,
  },
  'compensation-band': {
    id: 'compensation-band',
    name: 'Compensation Band',
    shortName: 'Band',
    explanation: 'A range with a floor and a ceiling is a useful map; a single mysterious number is a guess.',
    difficulty: 2,
  },

  // ── Foundational system design ─────────────────────────────────────────
  latency: {
    id: 'latency',
    name: 'Latency',
    explanation: 'The time a single request spends waiting before it finishes, experienced by the person on the other end.',
    difficulty: 1,
  },
  availability: {
    id: 'availability',
    name: 'Availability',
    explanation: 'The share of time a service answers when someone asks, usually expressed as a number of nines.',
    difficulty: 1,
  },
  'fault-tolerance': {
    id: 'fault-tolerance',
    name: 'Fault Tolerance',
    explanation: 'Designing a service so it keeps answering when one of its components has already failed.',
    difficulty: 2,
  },
  throughput: {
    id: 'throughput',
    name: 'Throughput',
    explanation: 'How much work a system completes per unit of time, distinct from how fast any one request feels.',
    difficulty: 1,
  },
  'consistency-models': {
    id: 'consistency-models',
    name: 'Consistency Models',
    explanation: 'Rules describing which updates readers can see and in what order after a write has happened.',
    difficulty: 3,
  },
  recoverability: {
    id: 'recoverability',
    name: 'Recoverability',
    shortName: 'Recovery',
    explanation: 'How quickly a service and its data can be brought back after a serious incident, not just kept alive.',
    difficulty: 2,
  },

  // ── Enterprise architecture ────────────────────────────────────────────
  'ports-adapters': {
    id: 'ports-adapters',
    name: 'Ports & Adapters',
    shortName: 'Ports',
    explanation: 'Interfaces at the edge of the domain let frameworks and databases plug in without changing the core.',
    difficulty: 2,
  },
  'domain-isolation': {
    id: 'domain-isolation',
    name: 'Domain Isolation',
    explanation: 'Keeping the rules that define the business separate from delivery details like HTTP, queues or storage.',
    difficulty: 2,
  },
  testability: {
    id: 'testability',
    name: 'Testability',
    explanation: 'How easily a design can be exercised in isolation, which usually determines how much confidence you get.',
    difficulty: 1,
  },
  'command-query-split': {
    id: 'command-query-split',
    name: 'Command/Query Split',
    shortName: 'C/Q Split',
    explanation: 'Separating operations that change state from those that only read it, so each can be optimized independently.',
    difficulty: 3,
  },
  'read-models': {
    id: 'read-models',
    name: 'Read Models',
    explanation: 'Projections shaped for the questions readers ask, rebuilt from the writes rather than derived at request time.',
    difficulty: 2,
  },
  'event-sourcing': {
    id: 'event-sourcing',
    name: 'Event Sourcing',
    explanation: 'Storing the sequence of facts that happened and deriving current state by replaying them in order.',
    difficulty: 3,
  },
  'declarative-config': {
    id: 'declarative-config',
    name: 'Declarative Config',
    explanation: 'Describing the state you want rather than the steps to reach it, and letting the tool reconcile the difference.',
    difficulty: 2,
  },
  'reconcile-loop': {
    id: 'reconcile-loop',
    name: 'Reconcile Loop',
    explanation: 'A controller repeatedly compares desired state with reality and corrects whatever has drifted away.',
    difficulty: 2,
  },
  'config-as-code': {
    id: 'config-as-code',
    name: 'Config as Code',
    explanation: 'Deployment settings live in version control, so changes are reviewable and can be rolled back like any commit.',
    difficulty: 1,
  },
  'central-secrets': {
    id: 'central-secrets',
    name: 'Central Secrets',
    explanation: 'One managed place holds credentials, instead of copies scattered across repositories and laptops.',
    difficulty: 1,
  },
  rotation: {
    id: 'rotation',
    name: 'Rotation',
    explanation: 'Replacing credentials on a schedule so a leaked key stops working before anyone notices it leaked.',
    difficulty: 2,
  },
  'inject-at-runtime': {
    id: 'inject-at-runtime',
    name: 'Inject at Runtime',
    explanation: 'Passing secrets into a running process from its environment or a vault, never from a committed file.',
    difficulty: 2,
  },
  'quota-boundaries': {
    id: 'quota-boundaries',
    name: 'Quota Boundaries',
    explanation: 'Per-tenant limits on usage keep one noisy customer from consuming the capacity paid for by everyone else.',
    difficulty: 2,
  },
  'auth-zones': {
    id: 'auth-zones',
    name: 'Auth Zones',
    explanation: 'Segments of a system where a valid identity still needs the right scope before it can read or write.',
    difficulty: 2,
  },
  'data-partitioning': {
    id: 'data-partitioning',
    name: 'Data Partitioning',
    explanation: 'Splitting stored data so each tenant occupies its own slice and a query cannot wander across the boundary.',
    difficulty: 2,
  },

  // ── AI engineering ─────────────────────────────────────────────────────
  'auth-rate-limits': {
    id: 'auth-rate-limits',
    name: 'Auth & Rate Limits',
    shortName: 'Rate Limits',
    explanation: 'Checking who is calling and how often before an expensive model request is allowed through.',
    difficulty: 1,
  },
  'semantic-cache': {
    id: 'semantic-cache',
    name: 'Semantic Cache',
    explanation: 'Reusing a previous answer when a new prompt means roughly the same thing, saving both time and tokens.',
    difficulty: 2,
  },
  'gateway-routing': {
    id: 'gateway-routing',
    name: 'Gateway Routing',
    explanation: 'Sending each request through one controlled entry point so policy stays in a single place.',
    difficulty: 1,
  },
  'model-routing': {
    id: 'model-routing',
    name: 'Model Routing',
    explanation: 'Choosing a small or large model per request based on cost, latency and what the task actually needs.',
    difficulty: 2,
  },
  fallback: {
    id: 'fallback',
    name: 'Fallback',
    explanation: 'A prepared alternative used when the preferred model fails, times out or returns something unusable.',
    difficulty: 1,
  },
  'cost-tracking': {
    id: 'cost-tracking',
    name: 'Cost Tracking',
    explanation: 'Attributing token spend to a feature, tenant or request so a surprise bill has an owner.',
    difficulty: 2,
  },
  'generated-inputs': {
    id: 'generated-inputs',
    name: 'Generated Inputs',
    explanation: 'Synthetic prompts and documents produced to test behaviour that real examples do not cover yet.',
    difficulty: 2,
  },
  'trace-replay': {
    id: 'trace-replay',
    name: 'Trace Replay',
    explanation: 'Feeding a recorded real execution back through a changed system to see whether the fix actually held.',
    difficulty: 2,
  },
  'coverage-gaps': {
    id: 'coverage-gaps',
    name: 'Coverage Gaps',
    explanation: 'The awkward cases your evaluation set never describes, which is why a green score can still be misleading.',
    difficulty: 2,
  },
  'compliance-rules': {
    id: 'compliance-rules',
    name: 'Compliance Rules',
    explanation: 'Written constraints about what the system may do, enforced by code instead of by a slide presentation.',
    difficulty: 2,
  },
  'eval-gate': {
    id: 'eval-gate',
    name: 'Eval Gate',
    explanation: 'A pipeline check that blocks a release when quality or cost scores fall below the agreed bar.',
    difficulty: 2,
  },
  'versioned-policy': {
    id: 'versioned-policy',
    name: 'Versioned Policy',
    explanation: 'Rules kept under version control so a change has a diff, a review and a path back to the old behaviour.',
    difficulty: 2,
  },
  'canary-5-percent': {
    id: 'canary-5-percent',
    name: 'Canary 5%',
    shortName: 'Canary',
    explanation: 'Releasing first to a small fraction of traffic, then widening only after the numbers look boring.',
    difficulty: 2,
  },
  rollback: {
    id: 'rollback',
    name: 'Rollback',
    explanation: 'Returning quickly to the last known good version when a rollout makes quality or cost worse.',
    difficulty: 1,
  },
  'config-versioning': {
    id: 'config-versioning',
    name: 'Config Versioning',
    explanation: 'Treating prompts and agent settings like source code, with history instead of a mysterious dashboard edit.',
    difficulty: 2,
  },
  'software-factory': {
    id: 'software-factory',
    name: 'Software Factory',
    explanation: 'A repeatable pipeline of templates, checks and agents that turns a specification into reviewed changes.',
    difficulty: 3,
  },
  dogfooding: {
    id: 'dogfooding',
    name: 'Dogfooding',
    explanation: 'Using your own unfinished tool on your own work first, so its rough edges are felt before customers find them.',
    difficulty: 1,
  },
  'template-tasks': {
    id: 'template-tasks',
    name: 'Template Tasks',
    explanation: 'A promotion step where a working task is generalized into a scaffold the next project can start from.',
    difficulty: 3,
  },
  'embedded-engineer': {
    id: 'embedded-engineer',
    name: 'Embedded Engineer',
    explanation: 'An engineer who sits close to the customer’s real workflow instead of interpreting tickets from a distance.',
    difficulty: 2,
  },
  'client-traces': {
    id: 'client-traces',
    name: 'Client Traces',
    explanation: 'Recorded real executions from a customer environment, useful as evidence of what actually broke.',
    difficulty: 2,
  },
  'production-first': {
    id: 'production-first',
    name: 'Production First',
    explanation: 'Designing for the messy production path early rather than bolting deployment onto a happy-path demo.',
    difficulty: 2,
  },
  'error-categories': {
    id: 'error-categories',
    name: 'Error Categories',
    explanation: 'The failure buckets you discover by reading traces, which become the things your evaluations measure.',
    difficulty: 2,
  },
  'synthetic-inputs': {
    id: 'synthetic-inputs',
    name: 'Synthetic Inputs',
    explanation: 'Invented examples pushed through a system to find failure modes before real traffic does.',
    difficulty: 2,
  },
  'llm-as-judge': {
    id: 'llm-as-judge',
    name: 'LLM-as-a-Judge',
    explanation: 'A model scoring another model’s output against a rubric, useful and untrustworthy in equal measure.',
    difficulty: 3,
  },

  // ── Agentic AI ─────────────────────────────────────────────────────────
  'agent-cards': {
    id: 'agent-cards',
    name: 'Agent Cards',
    explanation: 'Machine-readable descriptions that tell another agent what this one can do and how to call it.',
    difficulty: 2,
  },
  'task-delegation': {
    id: 'task-delegation',
    name: 'Task Delegation',
    explanation: 'Handing a well-scoped piece of work to another agent and trusting it to report a result.',
    difficulty: 2,
  },
  'cross-framework': {
    id: 'cross-framework',
    name: 'Cross-Framework',
    explanation: 'Agents built with different libraries cooperating over a shared protocol instead of a shared codebase.',
    difficulty: 3,
  },
  'knowledge-graph': {
    id: 'knowledge-graph',
    name: 'Knowledge Graph',
    explanation: 'Entities and relationships stored as a graph, so retrieval can follow connections between facts.',
    difficulty: 3,
  },
  'entity-extraction': {
    id: 'entity-extraction',
    name: 'Entity Extraction',
    explanation: 'Finding the named things and their relationships in text so they can become graph nodes and edges.',
    difficulty: 2,
  },
  'graph-traversal': {
    id: 'graph-traversal',
    name: 'Graph Traversal',
    explanation: 'Walking related nodes to gather context that a simple similarity search would have missed entirely.',
    difficulty: 3,
  },
  'supervisor-agent': {
    id: 'supervisor-agent',
    name: 'Supervisor Agent',
    explanation: 'An agent that plans, assigns work to specialists and decides when the combined result is good enough.',
    difficulty: 3,
  },
  checkpoints: {
    id: 'checkpoints',
    name: 'Checkpoints',
    explanation: 'Saved points in a long task that let a paused run resume without starting every step again.',
    difficulty: 2,
  },
  handoffs: {
    id: 'handoffs',
    name: 'Handoffs',
    explanation: 'Passing a partially finished task to a specialist, or to a human, with enough context to continue.',
    difficulty: 2,
  },
  'kv-cache': {
    id: 'kv-cache',
    name: 'KV Cache',
    shortName: 'KV Cache',
    explanation: 'Reusing attention keys and values from earlier tokens so generation does not recompute the whole prefix.',
    difficulty: 3,
  },
  'gpu-scheduling': {
    id: 'gpu-scheduling',
    name: 'GPU Scheduling',
    explanation: 'Deciding which requests occupy scarce accelerators and for how long, usually while everyone waits.',
    difficulty: 3,
  },
  concurrency: {
    id: 'concurrency',
    name: 'Concurrency',
    explanation: 'Handling many requests at once by interleaving work instead of finishing them strictly one by one.',
    difficulty: 2,
  },
  traces: {
    id: 'traces',
    name: 'Traces',
    explanation: 'A record of the steps a request took, including tool calls and model hops, kept for later inspection.',
    difficulty: 2,
  },
  metrics: {
    id: 'metrics',
    name: 'Metrics',
    explanation: 'Numbers sampled over time that tell you whether a system is getting slower, costlier or less reliable.',
    difficulty: 1,
  },
  'audit-log': {
    id: 'audit-log',
    name: 'Audit Log',
    explanation: 'An append-only account of what the system did, who approved it and which agent took the action.',
    difficulty: 2,
  },
  'injection-defence': {
    id: 'injection-defence',
    name: 'Injection Defence',
    explanation: 'Treating model input as untrusted text so hidden instructions cannot turn into real tool calls.',
    difficulty: 3,
  },
  'tool-permissions': {
    id: 'tool-permissions',
    name: 'Tool Permissions',
    explanation: 'Granting an agent only the capabilities its current task needs, rather than every tool it could reach.',
    difficulty: 2,
  },
  'human-approval': {
    id: 'human-approval',
    name: 'Human Approval',
    explanation: 'A deliberate pause where a person confirms a risky action before the agent is allowed to perform it.',
    difficulty: 2,
  },
  'instant-stop': {
    id: 'instant-stop',
    name: 'Instant Stop',
    explanation: 'Cutting an agent off mid-run without waiting for a deploy, a review meeting or a polite explanation.',
    difficulty: 2,
  },
  'no-redeploy': {
    id: 'no-redeploy',
    name: 'No Redeploy',
    explanation: 'Changing behaviour or stopping it through configuration, not by shipping another release.',
    difficulty: 2,
  },
  'agent-identity': {
    id: 'agent-identity',
    name: 'Agent Identity',
    explanation: 'Giving each agent its own accountable identity so its actions can be attributed and its access revoked.',
    difficulty: 3,
  },
  'retrieval-decision': {
    id: 'retrieval-decision',
    name: 'Retrieval Decision',
    explanation: 'The agent deciding for itself that a question needs external information before it answers.',
    difficulty: 2,
  },
  'trusted-sources': {
    id: 'trusted-sources',
    name: 'Trusted Sources',
    explanation: 'A short allowlist of places an agent may retrieve from, chosen and reviewed by humans.',
    difficulty: 2,
  },
  'rag-tools': {
    id: 'rag-tools',
    name: 'RAG Tools',
    explanation: 'Exposing retrieval as a callable tool so the agent decides when to search and what to do with the result.',
    difficulty: 2,
  },
  'guardrails-io': {
    id: 'guardrails-io',
    name: 'Guardrails I/O',
    explanation: 'Checking both what goes into a model and what comes out, rather than trusting either direction.',
    difficulty: 2,
  },
  'fallback-model': {
    id: 'fallback-model',
    name: 'Model Fallback',
    explanation: 'Switching to a different model when the first one is unavailable or gives an unusable answer.',
    difficulty: 2,
  },
  'identity-per-agent': {
    id: 'identity-per-agent',
    name: 'Identity per Agent',
    explanation: 'Separate credentials for each agent so one compromised role cannot inherit every other role’s access.',
    difficulty: 3,
  },
  'event-workers': {
    id: 'event-workers',
    name: 'Event Workers',
    explanation: 'Background consumers that pick up long tasks from a queue while the request that started them returns.',
    difficulty: 2,
  },
  'durable-queues': {
    id: 'durable-queues',
    name: 'Durable Queues',
    explanation: 'Persisting work until it is handled, so a worker restart does not silently erase the task.',
    difficulty: 2,
  },
  'timeout-avoidance': {
    id: 'timeout-avoidance',
    name: 'Timeout Avoidance',
    explanation: 'Moving slow work off the synchronous path so a caller is not left waiting for a gateway to give up.',
    difficulty: 2,
  },
  planning: {
    id: 'planning',
    name: 'Planning',
    explanation: 'Breaking a large goal into ordered steps before acting, and revising the plan when reality disagrees.',
    difficulty: 2,
  },
  reflection: {
    id: 'reflection',
    name: 'Reflection',
    explanation: 'Reviewing a draft or result, naming what is wrong with it and improving it before taking the next step.',
    difficulty: 2,
  },
  'multi-agent': {
    id: 'multi-agent',
    name: 'Multi-Agent',
    explanation: 'Delegating independent work to specialized agents when the extra coordination is worth the cost.',
    difficulty: 3,
  },
  'long-term-memory': {
    id: 'long-term-memory',
    name: 'Long-Term Memory',
    shortName: 'Memory',
    explanation: 'Keeping useful context across sessions instead of pretending every conversation is the first one.',
    difficulty: 2,
  },
  'agentic-context': {
    id: 'agentic-context',
    name: 'Agentic Context',
    explanation: 'The combination of memory, retrieved facts and tool results an agent can draw on while deciding.',
    difficulty: 2,
  },
};

const FRAGMENT_MNEMONICS: Record<string, string> = {
  gil: 'Single-thread traffic',
  asyncio: 'One chef, many pans',
  generators: 'Yield on demand',
  'event-loop': 'Queue after stack',
  closures: 'Function remembers scope',
  promises: 'Future value contract',
  generics: 'Reusable type molds',
  'structural-typing': 'Shape beats name',
  'type-inference': 'Compiler guesses types',
  flexbox: 'One-axis layout',
  specificity: 'Selector tie-breaker',
  'custom-properties': 'Reusable CSS variables',
  joins: 'Rows find relatives',
  indexes: 'Table book index',
  acid: 'Reliable transaction rules',
  hooks: 'Stateful function helpers',
  'virtual-dom': 'UI tree preview',
  reconciliation: 'Minimal DOM updates',
  orm: 'Objects meet rows',
  migrations: 'Schema change history',
  admin: 'Instant CRUD console',
  pydantic: 'Typed data validation',
  'dependency-injection': 'Request your dependencies',
  asgi: 'Async server gateway',
  npm: 'JavaScript package shelf',
  streams: 'Chunked data flow',
  'node-event-loop': 'Nonblocking I/O coordinator',
  mvcc: 'Concurrent snapshots',
  'explain-plan': 'Query route map',
  vacuum: 'Clear dead rows',
  'cache-aside': 'Cache miss fallback',
  ttl: 'Automatic key expiry',
  'pub-sub': 'Broadcast to subscribers',
  'containers-vs-vms': 'Shared-kernel isolation',
  'images-layers': 'Reusable image layers',
  dockerfile: 'Container build recipe',
  pods: 'Shared-network roommates',
  deployments: 'Rollout supervisor',
  'control-plane': 'Cluster autopilot',
  iam: 'Permission gatekeeper',
  s3: 'Object storage bucket',
  'regions-azs': 'Geography, failure zones',
  state: 'Infrastructure memory',
  providers: 'Cloud API translators',
  'plan-apply': 'Preview before changes',
  tokens: 'Text-sized pieces',
  'context-window': 'Working memory limit',
  temperature: 'Creativity dial',
  embeddings: 'Meaning as coordinates',
  'vector-search': 'Nearest meaning wins',
  chunking: 'Cut text for recall',
  'tools-resources': 'Actions versus data',
  transports: 'Message delivery routes',
  'servers-clients': 'Tool handshake',
  tensors: 'Multidimensional arrays',
  autograd: 'Automatic gradient engine',
  'training-loop': 'Predict, learn, repeat',
  'load-balancing': 'Share request traffic',
  caching: 'Keep hot answers',
  'cap-theorem': 'Consistency, availability, partitions',
  'active-listening': 'Hear, reflect, clarify',
  'star-method': 'Situation, action, result',
  'written-updates': 'Status without meetings',
  rest: 'Resources over HTTP',
  idempotency: 'Safe repeated requests',
  'rate-limiting': 'Requests per window',
  documents: 'Flexible JSON records',
  'aggregation-pipeline': 'Stages reshape documents',
  'replica-sets': 'Copies elect leader',
  commits: 'Snapshots with messages',
  branches: 'Parallel work lanes',
  'merge-conflicts': 'Overlapping edits collide',
  processes: 'Running program instances',
  permissions: 'Who can touch',
  shell: 'Command interpreter',
  'service-boundaries': 'Services own slices',
  'service-discovery': 'Find service addresses',
  'distributed-failures': 'Networks fail partially',
  'access-tokens': 'Scoped temporary keys',
  'authorization-code': 'One-time token exchange',
  scopes: 'Permission labels',
  'tool-calling': 'Model requests action',
  'agent-loops': 'Think, act, check',
  guardrails: 'Bound model behavior',
  'event-producers': 'Publish what happened',
  'event-consumers': 'React independently',
  'delivery-semantics': 'At-least-once trade-offs',
  'angular-components': 'Composable UI building blocks',
  'change-detection': 'Spot changed views',
  'angular-di': 'Framework assembles dependencies',
  'auto-layout': 'Self-adjusting design rows',
  'figma-components': 'Reusable design pieces',
  'design-tokens': 'Shared visual variables',
  'image-layers': 'Editable image slices',
  'layer-masks': 'Hide without erasing',
  'smart-objects': 'Keep source editable',
  'topics-partitions': 'Streams split for scale',
  'consumer-groups': 'Consumers share partitions',
  'kafka-offsets': 'Resume from offset',
  'continuous-integration': 'Integrate changes early',
  'continuous-delivery': 'Keep releases ready',
  'pipeline-gates': 'Checks before shipping',
  'single-responsibility': 'One focused reason',
  'open-closed': 'Extend, don’t rewrite',
  'liskov-substitution': 'Subtypes keep promises',
  goroutines: 'Lightweight concurrent tasks',
  'go-channels': 'Typed message lanes',
  'go-interfaces': 'Behavior without inheritance',
  'rust-ownership': 'Values have owners',
  'rust-borrowing': 'References without transfer',
  'rust-lifetimes': 'References have boundaries',
  delegation: 'Share authority and work',
  'decision-making': 'Make trade-offs explicit',
  mentoring: 'Help others grow',
  accountability: 'Own the commitment',
  'follow-through': 'Close the loop',
  'scope-creep': 'Tiny requests multiply',
  sprints: 'Time-boxed work slices',
  standups: 'Progress, plans, blockers',
  retrospectives: 'Inspect and improve',
  alignment: 'Shared goals and context',
  leverage: 'Small input, big effect',
  'synergy-math': 'Meeting multiplication',
  disruption: 'Change the market',
  'innovation-theater': 'Ideas without outcomes',
  'thought-leadership': 'Expertise, loudly posted',
  'product-roadmap': 'Direction, not prophecy',
  prioritization: 'Choose what matters',
  'stakeholder-alignment': 'Fewer surprise stakeholders',
  'feedback-loop': 'Notes, not verdicts',
  'feedback-specificity': 'Name the moment',
  'two-way-feedback': 'Both directions',
  'scope-boundary': 'That is not mine',
  'say-no': 'A complete sentence',
  'escalation-path': 'Find the owner',
  anchor: 'First number wins',
  batna: 'Your walk-away',
  'compensation-band': 'Range before number',

  // ── Foundational system design ─────────────────────────────────────────
  latency: 'One request, waiting',
  availability: 'There when asked',
  'fault-tolerance': 'Break one, keep going',
  throughput: 'Work per second',
  'consistency-models': 'What readers can see',
  recoverability: 'Back after the crash',

  // ── Enterprise architecture ────────────────────────────────────────────
  'ports-adapters': 'Edges plug in',
  'domain-isolation': 'Core stays clean',
  testability: 'Easy to exercise',
  'command-query-split': 'Writes here, reads there',
  'read-models': 'Shaped for reading',
  'event-sourcing': 'Replay the facts',
  'declarative-config': 'Describe the end',
  'reconcile-loop': 'Fix what drifted',
  'config-as-code': 'Settings in git',
  'central-secrets': 'One locked drawer',
  rotation: 'Change the keys',
  'inject-at-runtime': 'Secrets arrive late',
  'quota-boundaries': 'Fair share enforced',
  'auth-zones': 'Scoped by identity',
  'data-partitioning': 'Each tenant own slice',

  // ── AI engineering ─────────────────────────────────────────────────────
  'auth-rate-limits': 'Gate before the model',
  'semantic-cache': 'Same meaning, cached',
  'gateway-routing': 'One controlled entrance',
  'model-routing': 'Right model, right cost',
  fallback: 'Plan B model',
  'cost-tracking': 'Who spent the tokens',
  'generated-inputs': 'Made-up test prompts',
  'trace-replay': 'Run it again',
  'coverage-gaps': 'The unknown unknowns',
  'compliance-rules': 'Policy in code',
  'eval-gate': 'Checks before shipping',
  'versioned-policy': 'Rules with a history',
  'canary-5-percent': 'A small first taste',
  rollback: 'Back to working',
  'config-versioning': 'Prompts get commits',
  'software-factory': 'Templates make changes',
  dogfooding: 'Use it yourself first',
  'template-tasks': 'Generalize, then reuse',
  'embedded-engineer': 'Sitting with the client',
  'client-traces': 'Real runs as evidence',
  'production-first': 'Design for reality',
  'error-categories': 'Name the failures',
  'synthetic-inputs': 'Invent the edge case',
  'llm-as-judge': 'Model grades model',

  // ── Agentic AI ─────────────────────────────────────────────────────────
  'agent-cards': 'What this agent does',
  'task-delegation': 'Pass the work on',
  'cross-framework': 'Different stacks, together',
  'knowledge-graph': 'Facts with edges',
  'entity-extraction': 'Find the named things',
  'graph-traversal': 'Follow the links',
  'supervisor-agent': 'One agent in charge',
  checkpoints: 'Save your place',
  handoffs: 'Pass with context',
  'kv-cache': 'Reuse earlier tokens',
  'gpu-scheduling': 'Who gets the chip',
  concurrency: 'Many at once',
  traces: 'Steps on record',
  metrics: 'Numbers over time',
  'audit-log': 'What happened, recorded',
  'injection-defence': 'Distrust the prompt',
  'tool-permissions': 'Only what is needed',
  'human-approval': 'Ask a person first',
  'instant-stop': 'Pull the plug',
  'no-redeploy': 'Stop without shipping',
  'agent-identity': 'Who acted, exactly',
  'retrieval-decision': 'Fetch if necessary',
  'trusted-sources': 'Allowlisted facts',
  'rag-tools': 'Search on demand',
  'guardrails-io': 'Check in and out',
  'fallback-model': 'Try another model',
  'identity-per-agent': 'One identity each',
  'event-workers': 'Work in the background',
  'durable-queues': 'Do not lose work',
  'timeout-avoidance': 'Return before it hangs',
  planning: 'Steps before action',
  reflection: 'Check the draft',
  'multi-agent': 'Specialists divide work',
  'long-term-memory': 'Remember across runs',
  'agentic-context': 'What it knows now',
};

for (const [id, fragment] of Object.entries(FRAGMENTS)) {
  fragment.mnemonic = FRAGMENT_MNEMONICS[id] ?? fragment.name;
  fragment.difficulty ??= 1;
}
