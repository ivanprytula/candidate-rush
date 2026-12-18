/** Compact line marks for the ten career archetypes. */
const icon = (body: string): string =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true">${body}</svg>`;

export const CAREER_CODES: Record<string, string> = {
  backend: 'BE',
  frontend: 'FE',
  fullstack: 'FS',
  ai: 'AI',
  'ai-product': 'PX',
  platform: 'OPS',
  qa: 'QA',
  ux: 'UX',
  data: 'DE',
  product: 'PM',
};

export const CAREER_ICONS: Record<string, string> = {
  backend: icon(`
    <rect x="4" y="4" width="16" height="6"/>
    <rect x="4" y="14" width="16" height="6"/>
    <path d="M7 7h.01M7 17h.01M10 7h7M10 17h7"/>`),
  frontend: icon(`
    <rect x="3" y="4" width="18" height="16"/>
    <path d="M3 8h18M6 6h.01M8.5 6h.01"/>
    <path d="M7 12h6M7 15h10"/>`),
  fullstack: icon(`
    <path d="M12 3 3 8l9 5 9-5-9-5Z"/>
    <path d="m3 12 9 5 9-5"/>
    <path d="m3 16 9 5 9-5"/>`),
  ai: icon(`
    <rect x="6" y="6" width="12" height="12"/>
    <rect x="9.5" y="9.5" width="5" height="5"/>
    <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>`),
  'ai-product': icon(`
    <path d="M12 3c3 2 4 5 4 8l-2 3h-4l-2-3c0-3 1-6 4-8Z"/>
    <circle cx="12" cy="9" r="1.5"/>
    <path d="M8 14c-2 1-3 3-3 6 3 0 5-1 6-3M16 14c2 1 3 3 3 6-3 0-5-1-6-3"/>`),
  platform: icon(`
    <circle cx="12" cy="12" r="3"/>
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>`),
  qa: icon(`
    <circle cx="10" cy="10" r="6"/>
    <path d="m15 15 5 5"/>
    <path d="m7.5 10 2 2 3.5-4"/>`),
  ux: icon(`
    <path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h4a5 5 0 0 0 5-5c0-3-4-5-9-5Z"/>
    <circle cx="7.5" cy="9" r=".8" fill="currentColor"/>
    <circle cx="10" cy="6.5" r=".8" fill="currentColor"/>
    <circle cx="14" cy="6.5" r=".8" fill="currentColor"/>`),
  data: icon(`
    <ellipse cx="12" cy="6" rx="7" ry="3"/>
    <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>
    <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>`),
  product: icon(`
    <path d="M4 6h7v5H4zM13 13h7v5h-7z"/>
    <path d="M11 8.5h3.5V13M8 11v5h3"/>`),
};
