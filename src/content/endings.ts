export interface FinalEndingDef {
  id: string;
  label: string;
  kind: 'offer' | 'rejection';
  reasons: string[];
}

/** Deliberately irrational outcomes for the end of each run. */
export const FINAL_ENDINGS: FinalEndingDef[] = [
  {
    id: 'job-offer',
    label: 'JOB OFFER',
    kind: 'offer',
    reasons: ['They made an offer before checking the headcount spreadsheet.'],
  },
  {
    id: 'human-hired',
    label: 'HUMAN HIRED (TEMPORARILY)',
    kind: 'offer',
    reasons: ['The system classified you as a promising edge case and approved a trial quarter.'],
  },
  {
    id: 'rejected',
    label: 'REJECTED',
    kind: 'rejection',
    reasons: [
      'The hiring manager felt intimidated by your PostgreSQL knowledge.',
      'The team wanted someone with more “startup energy.”',
      'Your answer was correct, but not the answer they had in mind.',
    ],
  },
  {
    id: 'position-cancelled',
    label: 'POSITION CANCELLED',
    kind: 'rejection',
    reasons: ['The position was cancelled after the final interview. The interviews remain.'],
  },
  {
    id: 'hiring-freeze',
    label: 'HIRING FREEZE',
    kind: 'rejection',
    reasons: ['A hiring freeze began during the time it took to schedule the debrief.'],
  },
  {
    id: 'internal-candidate',
    label: 'INTERNAL CANDIDATE SELECTED',
    kind: 'rejection',
    reasons: ['They selected an internal candidate who applied after the offer was drafted.'],
  },
  {
    id: 'ai-replacement',
    label: 'DEPARTMENT REPLACED BY AI',
    kind: 'rejection',
    reasons: ['The company replaced the department with AI, then opened a role to maintain it.'],
  },
  {
    id: 'overqualified',
    label: 'OVERQUALIFIED',
    kind: 'rejection',
    reasons: ['Your PostgreSQL knowledge made the hiring manager feel seen.'],
  },
  {
    id: 'underqualified',
    label: 'UNDERQUALIFIED',
    kind: 'rejection',
    reasons: ['You lacked seven years of experience with a framework released last Tuesday.'],
  },
  {
    id: 'recruiter-disappeared',
    label: 'RECRUITER DISAPPEARED',
    kind: 'rejection',
    reasons: ['The recruiter has viewed your message. It is now a historical document.'],
  },
  {
    id: 'unpaid-internship',
    label: 'UNPAID INTERNSHIP OFFER',
    kind: 'rejection',
    reasons: ['They offer an unpaid internship with “unlimited growth opportunities.”'],
  },
  {
    id: 'model-you-trained',
    label: 'REJECTED BY A MODEL YOU TRAINED',
    kind: 'rejection',
    reasons: ['The panel reviewed your CV, thanked you for your contributions, and declined.'],
  },
  {
    id: 'position-agent',
    label: 'POSITION RECLASSIFIED AS AGENT',
    kind: 'rejection',
    reasons: ['The role was reclassified as an agent workflow after your final interview.'],
  },
  {
    id: 'verified-human',
    label: 'VERIFIED HUMAN · STILL NOT HIRED',
    kind: 'rejection',
    reasons: ['Your humanity was verified in under a second. The shortlist was not updated.'],
  },
  {
    id: 'agentic-edge-case',
    label: 'AGENTIC EDGE CASE HIRED',
    kind: 'offer',
    reasons: ['The system could not classify you, so it classified you as a promising pilot.'],
  },
  {
    id: 'kill-switched',
    label: 'KILL SWITCHED',
    kind: 'rejection',
    reasons: ['A human reviewer stopped the process for a five-second check. It is still running.'],
  },
];
