/**
 * Purpose-made marks for abstract collectibles that have no official brand
 * logo. Kept in the same 24×24 stroke vocabulary as the career stamp, with an
 * explicit ink stroke so the glyph also survives being used as an <img>.
 */
const icon = (body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#17211d" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${body}</svg>`;

export const CONCEPT_ICONS: Record<string, string> = {
  reliability: icon(`
    <path d="M12 2.5 4.5 5.5v6c0 5 3.2 8.4 7.5 10 4.3-1.6 7.5-5 7.5-10v-6L12 2.5Z"/>
    <path d="m8.5 12 2.5 2.5 4.5-5"/>`),
  scaling: icon(`
    <path d="M4 20h16"/>
    <path d="M6 20v-5M11 20v-9M16 20v-13"/>
    <path d="m16 3 4 3-4 3"/>`),
  hexagonal: icon(`
    <path d="m12 2.5 8 4.5v10l-8 4.5-8-4.5V7l8-4.5Z"/>
    <rect x="9" y="9" width="6" height="6"/>`),
  cqrs: icon(`
    <rect x="9" y="9" width="6" height="6"/>
    <path d="M9 12H3m0 0 3-3m-3 3 3 3"/>
    <path d="M15 12h6m0 0-3-3m3 3-3 3"/>`),
  gitops: icon(`
    <circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="12" r="2"/>
    <path d="M7 8v8M9 6h4a5 5 0 0 1 5 4M9 18h4a5 5 0 0 0 5-4"/>`),
  'secret-management': icon(`
    <rect x="4" y="10" width="16" height="11" rx="1"/>
    <path d="M8 10V7a4 4 0 0 1 8 0v3"/>
    <circle cx="12" cy="15" r="1.4"/><path d="M12 16.4V18"/>`),
  'tenant-isolation': icon(`
    <rect x="2.5" y="4" width="6" height="16"/>
    <rect x="9" y="4" width="6" height="16"/>
    <rect x="15.5" y="4" width="6" height="16"/>
    <path d="M5 9h1M11.5 9h1M18 9h1"/>`),
  'ai-gateway': icon(`
    <path d="M4 20V9l8-6 8 6v11"/>
    <path d="M9 20v-7h6v7"/>
    <path d="M2 13h4M18 13h4"/>`),
  'model-gateway': icon(`
    <rect x="2.5" y="4" width="7" height="6"/><rect x="2.5" y="14" width="7" height="6"/>
    <rect x="15" y="9" width="6.5" height="6"/>
    <path d="M9.5 7h3a3 3 0 0 1 3 3M9.5 17h3a3 3 0 0 0 3-3"/>`),
  'synthetic-data': icon(`
    <path d="M5 3h9l5 5v13H5V3Z"/><path d="M14 3v5h5"/>
    <path d="M8 12h8M8 16h5"/>`),
  'policy-as-code': icon(`
    <path d="M9 4c-2 0-2 3-3 8s-1 8-3 8M15 4c2 0 2 3 3 8s1 8 3 8"/>
    <path d="m8 12 2 2 3-3"/>`),
  canary: icon(`
    <circle cx="12" cy="12" r="9"/>
    <circle cx="12" cy="12" r="2.5"/>
    <path d="M12 3v3M21 12h-3M12 21v-3M3 12h3"/>`),
  'ai-sdlc': icon(`
    <rect x="3" y="8" width="5" height="8"/>
    <rect x="10" y="8" width="5" height="8"/>
    <rect x="17" y="8" width="4" height="8"/>
    <path d="M8 12h2M15 12h2"/>`),
  'forward-deployed': icon(`
    <circle cx="8" cy="6" r="2.5"/>
    <path d="M8 9v7M4 12h8M5.5 20h5"/>
    <path d="m14 15 5-3m0 0-2.5-.5M19 12l-.5 2.5"/>`),
  evals: icon(`
    <rect x="4" y="3" width="16" height="18"/>
    <path d="m8 9 1.5 1.5L12 8M8 16h8M13 9h3"/>`),
  a2a: icon(`
    <rect x="2" y="8" width="6" height="8"/><rect x="16" y="8" width="6" height="8"/>
    <path d="M8 11h8m0 0-2-2m2 2-2 2"/>
    <path d="M16 14H8m0 0 2-2m-2 2 2 2"/>`),
  graphrag: icon(`
    <circle cx="6" cy="6" r="2"/><circle cx="6" cy="17" r="2"/><circle cx="16" cy="8" r="2"/>
    <path d="m7.5 7 7 1M7.5 16l7-6"/>
    <circle cx="16.5" cy="16.5" r="4"/><path d="m19.5 19.5 2.5 2.5"/>`),
  'agent-orchestration': icon(`
    <rect x="9" y="9" width="6" height="6"/>
    <path d="M12 9V4m0 16v-5M9 12H4m16 0h-5M10 10 6 6m12 12-4-4M14 10l4-4M6 18l4-4"/>`),
  inference: icon(`
    <rect x="6" y="6" width="12" height="12"/>
    <path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>
    <path d="m13 8-3 5h3l-2 3"/>`),
  observability: icon(`
    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/>
    <circle cx="12" cy="12" r="2.5"/>
    <path d="M6 17 4 20M18 17l2 3"/>`),
  'prompt-security': icon(`
    <path d="M12 2.5 4.5 5.5v6c0 5 3.2 8.4 7.5 10 4.3-1.6 7.5-5 7.5-10v-6L12 2.5Z"/>
    <path d="m9 9 6 6m0-6-6 6"/>`),
  'kill-switch': icon(`
    <circle cx="12" cy="13" r="8"/>
    <path d="M12 3v7M7 7a8 8 0 0 0 10 0"/>`),
  'agentic-rag': icon(`
    <circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/>
    <path d="M7 10h6m0 0-2-2m2 2-2 2"/>`),
  'trust-layer': icon(`
    <path d="m12 2 8 4v5c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V6l8-4Z"/>
    <path d="M7 11h10M7 15h7"/>`),
  'async-backbone': icon(`
    <circle cx="4" cy="12" r="2"/><circle cx="11" cy="12" r="2"/><circle cx="18" cy="12" r="2"/>
    <path d="M6 12h3M13 12h3"/>
    <path d="M4 6h16M4 18h16"/>`),
};

export const CONCEPT_ICON_IDS: string[] = Object.keys(CONCEPT_ICONS);
