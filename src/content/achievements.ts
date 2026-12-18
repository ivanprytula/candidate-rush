export type AchievementRule =
  | 'overqualified-50'
  | 'ai-survivor'
  | 'professional-collector'
  | 'unicorn'
  | 'rejected-again'
  | 'perfect-candidate';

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
    description: 'Survive the automated hiring market through 2030 with your human status intact.',
    rule: 'ai-survivor',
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
