/**
 * Knowledge fragments: small collectibles spawned by a technology.
 * Pure content — no logic lives here.
 */
export interface FragmentDef {
  id: string;
  /** Display title, e.g. "GIL — Global Interpreter Lock". */
  name: string;
  /** One or two sentence explanation shown in the pickup tooltip. */
  explanation: string;
}

export const FRAGMENTS: Record<string, FragmentDef> = {
  // ── Python ────────────────────────────────────────────────────────────
  gil: {
    id: 'gil',
    name: 'GIL — Global Interpreter Lock',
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
};
