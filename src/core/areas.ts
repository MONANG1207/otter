import type { Area } from '../data/models';

export const AREAS: readonly Area[] = [
  'Vatva GIDC',
  'Odhav GIDC',
  'Naroda',
  'Sanand',
  'Kalol',
] as const;

export const SIGNUP_AREAS: readonly Area[] = ['Vatva GIDC', 'Naroda', 'Sanand'] as const;

const DISTANCES: Record<string, number> = {
  'Vatva GIDC|Odhav GIDC': 9,
  'Vatva GIDC|Naroda': 12,
  'Vatva GIDC|Sanand': 28,
  'Vatva GIDC|Kalol': 34,
  'Odhav GIDC|Naroda': 8,
  'Odhav GIDC|Sanand': 32,
  'Odhav GIDC|Kalol': 30,
  'Naroda|Sanand': 34,
  'Naroda|Kalol': 22,
  'Sanand|Kalol': 30,
};

export function distanceKm(a: Area, b: Area): number {
  if (a === b) return 3;
  return DISTANCES[`${a}|${b}`] ?? DISTANCES[`${b}|${a}`] ?? 12;
}
