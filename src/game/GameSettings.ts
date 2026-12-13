import type { DifficultyParams } from './types';

export const GAME_SETTINGS = {
  // Portrait logical world coordinates (9:16-like arcade ratio)
  worldWidth: 420,
  worldHeight: 740,
  groundHeight: 88,
  playableHeight: 740 - 88, // 652

  // Fixed-timestep simulation settings
  fixedDt: 1 / 120,
  maxFrameDt: 0.05,

  // Player physics & feel tuning
  playerX: 118,
  playerMenuX: 210,
  playerStartY: 310,
  playerMenuY: 395,
  playerRadius: 17,
  /** Calibrated torso hitbox radius & offset so scarf/feathers/beak never cause phantom hits */
  playerHitboxRadius: 13.6,
  playerHitboxOffsetX: 1.0,
  playerHitboxOffsetY: 0.5,

  gravity: 1380,
  /** Subtle hang-time multiplier near the flap apex for buoyant, readable control */
  apexGravityMultiplier: 0.86,
  apexVelocityBand: 95,
  /** Slightly firmer downward acceleration during deep dives for crisp arcade timing */
  fallGravityMultiplier: 1.06,
  flapVelocity: -425,
  maxFallVelocity: 590,
  ceilingY: 24,
  ceilingCushionBand: 18,

  // Responsive input feel
  flapCooldown: 0.065,
  flapBufferWindow: 0.09,

  // Obstacle & progressive difficulty curve
  obstacleWidth: 68,
  obstacleCapOverhang: 6,
  obstacleCapHeight: 24,
  /** Corner bevel tolerance matching visual roundRect(6) so grazing empty corner air never hits */
  obstacleCapBevelInset: 2.2,

  initialObstacleSpeed: 186,
  maxObstacleSpeed: 304,
  pointsPerTier: 5,

  initialObstacleGap: 172,
  minObstacleGap: 126,

  initialObstacleSpacing: 242,
  maxObstacleSpacing: 288,

  gapTopMargin: 78,
  gapBottomMargin: 78,
  /** Opening obstacle spawns in a welcoming center band */
  firstGapCenterVariance: 68,
  /** Asymmetric reachability caps (climbing takes more flaps than diving) */
  maxGapUpDeltaY: 148,
  maxGapDownDeltaY: 172,
  /** Prevents overly repetitive flat corridors */
  minVarietyShiftY: 38,
  firstObstacleLeadX: 185,

  // Impact & polish timing
  hitstopDuration: 0.055,
  deathTumbleDuration: 0.78,
  flashDuration: 0.24,

  // Persistence keys
  storageBestScoreKey: 'sky_hopper_best_score_v1',
  storageHighestMedalKey: 'sky_hopper_highest_medal_v1',
} as const;

/**
 * Balanced progressive difficulty curve keyed to 5-point tiers with smooth
 * diminishing-returns easing so early tiers feel rewarding and late tiers stay fair.
 */
export function getDifficultyForScore(score: number): DifficultyParams {
  const safeScore = Math.max(0, Math.floor(score));
  const tier = Math.floor(safeScore / GAME_SETTINGS.pointsPerTier);

  // Smooth diminishing-returns curve: reaches ~55% of range by tier 5 (25 pts), ~85% by tier 12 (60 pts)
  const speedProgress = 1 - Math.exp(-tier * 0.16);
  const gapProgress = 1 - Math.exp(-tier * 0.145);

  const obstacleSpeed = Math.min(
    GAME_SETTINGS.maxObstacleSpeed,
    Math.round(
      GAME_SETTINGS.initialObstacleSpeed +
        (GAME_SETTINGS.maxObstacleSpeed - GAME_SETTINGS.initialObstacleSpeed) * speedProgress
    )
  );

  const obstacleGap = Math.max(
    GAME_SETTINGS.minObstacleGap,
    Math.round(
      GAME_SETTINGS.initialObstacleGap -
        (GAME_SETTINGS.initialObstacleGap - GAME_SETTINGS.minObstacleGap) * gapProgress
    )
  );

  // Scale spacing harmoniously with speed so player reaction rhythm stays consistent and fair
  const speedRatio =
    (obstacleSpeed - GAME_SETTINGS.initialObstacleSpeed) /
    (GAME_SETTINGS.maxObstacleSpeed - GAME_SETTINGS.initialObstacleSpeed);

  const obstacleSpacing = Math.round(
    GAME_SETTINGS.initialObstacleSpacing +
      (GAME_SETTINGS.maxObstacleSpacing - GAME_SETTINGS.initialObstacleSpacing) *
        Math.pow(speedRatio, 0.85)
  );

  return {
    obstacleSpeed,
    obstacleGap,
    obstacleSpacing,
  };
}

/**
 * Computes Pip's horizontal gameplay anchor for any logical world width so
 * portrait mobile and widescreen desktop both get balanced sightlines without distortion.
 */
export function getPlayerGameplayX(worldWidth: number): number {
  if (worldWidth <= 500) {
    return Math.max(82, worldWidth * 0.27);
  }
  return Math.min(420, worldWidth * 0.34);
}

