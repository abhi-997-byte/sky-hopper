export type MedalTier = 'none' | 'bronze' | 'silver' | 'diamond';

export interface MedalInfo {
  tier: Exclude<MedalTier, 'none'>;
  name: string;
  threshold: number;
  achievementTitle: string;
  achievementSubtitle: string;
}

export const MEDAL_MILESTONES: readonly MedalInfo[] = [
  {
    tier: 'bronze',
    name: 'Bronze Medal',
    threshold: 20,
    achievementTitle: 'BRONZE ACHIEVED!',
    achievementSubtitle: "You're getting better!",
  },
  {
    tier: 'silver',
    name: 'Silver Medal',
    threshold: 50,
    achievementTitle: 'SILVER ACHIEVED!',
    achievementSubtitle: 'Fantastic flying!',
  },
  {
    tier: 'diamond',
    name: 'Diamond Medal',
    threshold: 100,
    achievementTitle: 'DIAMOND ACHIEVED!',
    achievementSubtitle: 'LEGENDARY FLIGHT!',
  },
] as const;

const MEDAL_RANK: Record<MedalTier, number> = {
  none: 0,
  bronze: 1,
  silver: 2,
  diamond: 3,
};

export function getMedalRank(tier: MedalTier): number {
  return MEDAL_RANK[tier];
}

export function getMedalForScore(score: number): MedalTier {
  if (score >= 100) return 'diamond';
  if (score >= 50) return 'silver';
  if (score >= 20) return 'bronze';
  return 'none';
}

export function getMedalInfo(tier: MedalTier): MedalInfo | null {
  if (tier === 'none') return null;
  return MEDAL_MILESTONES.find((m) => m.tier === tier) ?? null;
}

/**
 * Returns any newly crossed milestone(s) in ascending order (20 -> 50 -> 100)
 * that have not yet been celebrated in the current run.
 */
export function collectNewlyReachedMilestones(
  score: number,
  alreadyTriggered: ReadonlySet<Exclude<MedalTier, 'none'>>
): MedalInfo[] {
  const reached: MedalInfo[] = [];
  for (const milestone of MEDAL_MILESTONES) {
    if (score >= milestone.threshold && !alreadyTriggered.has(milestone.tier)) {
      reached.push(milestone);
    }
  }
  return reached;
}

export function getHighestMedal(a: MedalTier, b: MedalTier): MedalTier {
  return MEDAL_RANK[a] >= MEDAL_RANK[b] ? a : b;
}

export function isHigherMedal(candidate: MedalTier, baseline: MedalTier): boolean {
  return MEDAL_RANK[candidate] > MEDAL_RANK[baseline];
}
