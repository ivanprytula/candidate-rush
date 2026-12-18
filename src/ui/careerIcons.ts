/** One runner mark: the software developer's applicant-file stamp. */
const icon = (body: string): string =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true">${body}</svg>`;

export const CAREER_CODES: Record<string, string> = {
  'software-developer': 'DEV',
};

export const CAREER_ICONS: Record<string, string> = {
  'software-developer': icon(`
    <rect x="4" y="3" width="16" height="18"/>
    <path d="M8 8h8M8 12h8M8 16h5"/>
    <path d="M17 16l2 2 3-4"/>`),
};
