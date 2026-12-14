import type { BadgeTone } from '@/components/ui/Badge';

/** Invented examples. None of this comes from the MOH. */
export type Risk = 'High' | 'Moderate' | 'Low';
export const riskTone: Record<Risk, BadgeTone> = {
  High: 'error',
  Moderate: 'exposure',
  Low: 'success',
};

export const communityRisk: Risk = 'Low';

export const districts: { name: string; risk: Risk; detail: string }[] = [
  {
    name: 'Colombo',
    risk: 'High',
    detail: 'Influenza A and dengue · 342 cases in 7 days',
  },
  {
    name: 'Gampaha',
    risk: 'Moderate',
    detail: 'Seasonal viral pharyngitis · up 18% this week',
  },
  { name: 'Kandy', risk: 'Low', detail: 'Normal level' },
];
