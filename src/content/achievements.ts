export type AchievementRule =
  | 'overqualified-50'
  | 'ai-survivor'
  | 'professional-collector'
  | 'unicorn'
  | 'rejected-again'
  | 'perfect-candidate'
  | 'completed-2030';

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  rule: AchievementRule;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'overqualified',
    name: 'Overqualified',
    description: 'Discover 30 technologies across all runs. The recruiter remains unconvinced.',
    rule: 'overqualified-50',
  },
  {
    id: 'ai-survivor',
    name: 'AI Survivor',
    description: 'Reach the final verdict of a run with your human status intact.',
    rule: 'ai-survivor',
  },
  {
    id: 'verified-human',
    name: 'Verified Human',
    description: 'Choose the optional 2030 gauntlet and survive the verification booths.',
    rule: 'completed-2030',
  },
  {
    id: 'professional-collector',
    name: 'Professional Collector',
    description: 'Discover 100 knowledge fragments. You may now close the 87 open tabs.',
    rule: 'professional-collector',
  },
  {
    id: 'unicorn',
    name: 'Unicorn',
    description: 'Collect items from eight different categories in one run.',
    rule: 'unicorn',
  },
  {
    id: 'rejected-again',
    name: 'Rejected Again',
    description: 'Receive five rejections in a row. At least the process is consistent.',
    rule: 'rejected-again',
  },
  {
    id: 'perfect-candidate',
    name: 'Perfect Candidate',
    description: 'Reach 100 technical points and still get rejected.',
    rule: 'perfect-candidate',
  },
];
