/** Satirical titles derived from collection state — no score history required. */
export interface DossierRank {
  title: string;
  nextTitle: string | null;
  /** Stable ids so the UI can look up the translated title. */
  id: string;
  nextId: string | null;
  /** 0–1 progress toward the next title. */
  progress: number;
}

const RANKS = [
  { id: 'applicant', min: 0, title: 'Applicant' },
  { id: 'paper-candidate', min: 50, title: 'Paper Candidate' },
  { id: 'shortlisted', min: 120, title: 'Shortlisted (Allegedly)' },
  { id: 'unreasonably-qualified', min: 210, title: 'Unreasonably Qualified' },
  { id: 'verified-human', min: 290, title: 'Verified Human (Temporarily)' },
] as const;

/** Technologies weigh more than fragments; achievements add a small bump. */
export function dossierPoints(
  technologies: number,
  fragments: number,
  achievements: number,
): number {
  return technologies * 3 + fragments + achievements * 8;
}

export function dossierRank(
  technologies: number,
  fragments: number,
  achievements: number,
): DossierRank {
  const points = dossierPoints(technologies, fragments, achievements);
  let index = 0;
  for (let i = 1; i < RANKS.length; i++) {
    if (points >= RANKS[i].min) index = i;
  }
  const current = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  const progress = next
    ? Math.min(1, Math.max(0, (points - current.min) / (next.min - current.min)))
    : 1;
  return {
    title: current.title,
    nextTitle: next?.title ?? null,
    id: current.id,
    nextId: next?.id ?? null,
    progress,
  };
}
