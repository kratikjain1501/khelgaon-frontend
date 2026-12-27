export const ACHIEVEMENT_LEVELS = [
  'district',
  'state',
  'national',
  'international',
] as const;

export type AchievementLevel = (typeof ACHIEVEMENT_LEVELS)[number];

export const ACHIEVEMENT_LEVEL_LABELS: Record<AchievementLevel, string> = {
  district: 'District',
  state: 'State',
  national: 'National',
  international: 'International',
};

export function formatAchievementLevel(level: string | null | undefined) {
  const trimmed = level?.trim();
  if (!trimmed) {
    return null;
  }

  const known = ACHIEVEMENT_LEVEL_LABELS[trimmed.toLowerCase() as AchievementLevel];
  if (known) {
    return known;
  }

  return trimmed;
}