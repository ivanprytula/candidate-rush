/**
 * Job-hunting milestones per era. Milestones are events triggered when the
 * player's world x reaches the milestone position — they are not unique
 * gameplay mechanics.
 */
export interface MilestoneDef {
  /** World x at which the milestone triggers. */
  x: number;
  label: string;
}

export const MILESTONES_1998: MilestoneDef[] = [
  { x: 700, label: 'Call the company' },
  { x: 2200, label: 'Attend an interview' },
  { x: 4000, label: 'Receive a job offer' },
];

export const MILESTONES_2010: MilestoneDef[] = [
  { x: 650, label: 'Send CV with photograph' },
  { x: 1850, label: 'Attend first interview' },
  { x: 3200, label: 'Attend second interview' },
  { x: 5200, label: 'Receive a job offer' },
];

/**
 * 2026: the original infographic's milestones (with three extra modern
 * indignities slipped in) — 20 in total, spread across the longest level.
 */
export const MILESTONES_2026: MilestoneDef[] = [
  { x: 520, label: 'Create an account' },
  { x: 1060, label: 'Verify email' },
  { x: 1600, label: 'Upload CV' },
  { x: 2140, label: 'Fill in CV manually' },
  { x: 2680, label: 'Answer 50 questions' },
  { x: 3220, label: 'Confirm you are not a robot' },
  { x: 3760, label: 'Personality test' },
  { x: 4300, label: 'ATS screening' },
  { x: 4840, label: 'Wait for feedback' },
  { x: 5380, label: 'Answer clarification questions' },
  { x: 5920, label: 'Record a one-way video interview' },
  { x: 6460, label: 'Recruiter interview' },
  { x: 7000, label: 'Wait three weeks' },
  { x: 7540, label: 'Technical interview' },
  { x: 8080, label: 'Unpaid test assignment' },
  { x: 8620, label: 'Interview with manager' },
  { x: 9160, label: 'Interview with top management' },
  { x: 9700, label: 'Interview with founder' },
  { x: 10240, label: 'Wait for feedback' },
  { x: 10780, label: 'Receive final decision' },
];

/** 2030: the hiring machine is fully automated and extremely polite about it. */
export const MILESTONES_2030: MilestoneDef[] = [
  { x: 470, label: 'Create a human profile' },
  { x: 1200, label: 'Pass a CAPTCHA for a job' },
  { x: 1930, label: 'Confirm you are not an agent' },
  { x: 2660, label: 'Upload CV to five portals' },
  { x: 3390, label: 'Re-upload CV after portal reset' },
  { x: 4120, label: 'Complete AI personality scan' },
  { x: 4850, label: 'Wait for a bot to review you' },
  { x: 5580, label: 'Record a one-way video for an AI' },
  { x: 6310, label: 'Interview with an AI panel' },
  { x: 7040, label: 'Explain being human to an AI' },
  { x: 7770, label: 'Appeal an automated rejection' },
  { x: 8500, label: 'Accept an AI-use waiver' },
  { x: 9230, label: 'Human escalations unavailable' },
  { x: 9960, label: 'Meet the team (avatars only)' },
  { x: 10690, label: 'Train your replacement' },
  { x: 11420, label: 'Second AI panel' },
  { x: 12150, label: "Interview with the founder's assistant" },
  { x: 12880, label: 'Await human review (queue position: you)' },
  { x: 13610, label: 'Receive final automated decision' },
];
