/**
 * Job-hunting milestones per era. Milestones are events triggered when the
 * player's world x reaches the milestone position — they are not unique
 * gameplay mechanics.
 */
export interface MilestoneDef {
  /** World x at which the milestone triggers. */
  x: number;
  label: string;
  /**
   * A result-bearing beat (offer / decision / final verdict). These belong
   * only in the last two milestones of an era, never in the middle of a run.
   */
  outcome?: boolean;
}

export const MILESTONES_1998: MilestoneDef[] = [
  { x: 700, label: 'Call the company' },
  { x: 2200, label: 'Attend an interview' },
  { x: 4000, label: 'Receive a job offer', outcome: true },
];

export const MILESTONES_2010: MilestoneDef[] = [
  { x: 650, label: 'Send CV with photograph' },
  { x: 1850, label: 'Attend first interview' },
  { x: 3200, label: 'Attend second interview' },
  { x: 5200, label: 'Receive a job offer', outcome: true },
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
  { x: 10780, label: 'Receive final decision', outcome: true },
];

/**
 * 2030: the hiring machine is fully automated and extremely polite about it.
 * The optional gauntlet is much longer than the base run, so the queue of
 * absurdities keeps pace with the extra distance.
 */
export const MILESTONES_2030: MilestoneDef[] = [
  { x: 470, label: 'Create a human profile' },
  { x: 1310, label: 'Pass a CAPTCHA for a job' },
  { x: 2150, label: 'Confirm you are not an agent' },
  { x: 2990, label: 'Upload CV to five portals' },
  { x: 3830, label: 'Re-upload CV after portal reset' },
  { x: 4670, label: 'Complete AI personality scan' },
  { x: 5510, label: 'Wait for a bot to review you' },
  { x: 6350, label: 'Record a one-way video for an AI' },
  { x: 7190, label: 'Interview with an AI panel' },
  { x: 8030, label: 'Explain being human to an AI' },
  { x: 8870, label: 'Appeal an automated rejection' },
  { x: 9710, label: 'Accept an AI-use waiver' },
  { x: 10550, label: 'Human escalations unavailable' },
  { x: 11390, label: 'Meet the team (avatars only)' },
  { x: 12230, label: 'Train your replacement' },
  { x: 13070, label: 'Second AI panel' },
  { x: 13910, label: "Interview with the founder's assistant" },
  { x: 14750, label: 'Await human review (queue position: you)' },
  { x: 15590, label: 'A provisional review is scheduled' },
  { x: 16430, label: "Schrödinger's deploy goes live" },
  { x: 17270, label: 'Attend the Architecture Review Board' },
  { x: 18110, label: 'Resume-driven microservices approved' },
  { x: 18950, label: 'Prompt v47 quietly replaces v46' },
  { x: 19790, label: 'Agent identity check fails' },
  { x: 20630, label: 'Ask a human to escalate to a bot' },
  { x: 21470, label: 'Accept a canary interview at 5%' },
  { x: 22310, label: 'Benchmark yourself against the model' },
  { x: 23150, label: 'Forward-deployed to your own desk' },
  { x: 23990, label: 'Sign an AI-use retroactive waiver' },
  { x: 24830, label: 'Pass a trace review by another agent' },
  { x: 25670, label: 'Appeal to the appeal bot' },
  { x: 26510, label: 'Verify your verified status' },
  { x: 27350, label: 'Receive final automated decision', outcome: true },
  { x: 28190, label: 'Verified human · still not hired', outcome: true },
];
