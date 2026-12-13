import type { MedalTier } from './Medals';

export type GameState = 'MENU' | 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export interface CelebrationEvent {
  id: number;
  tier: Exclude<MedalTier, 'none'>;
  title: string;
  subtitle: string;
}

export interface HudSnapshot {
  state: GameState;
  score: number;
  bestScore: number;
  isNewBest: boolean;
  earnedMedal: MedalTier;
  highestMedal: MedalTier;
  isNewMedalUnlocked: boolean;
  activeCelebration: CelebrationEvent | null;
  /** True during the brief post-impact tumble before the Game Over card appears */
  isDying: boolean;
}

export interface DifficultyParams {
  obstacleSpeed: number;
  obstacleGap: number;
  obstacleSpacing: number;
}

export interface Obstacle {
  id: number;
  x: number;
  prevX: number;
  width: number;
  gapY: number;
  gapHeight: number;
  passed: boolean;
  /** Decorative accent style index (0..2) for visual variety */
  variant: number;
  /** Subtle shimmer progress triggered when cleared */
  clearFlash: number;
}

export interface ScarfNode {
  x: number;
  y: number;
}

export type ParticleKind =
  | 'puff'
  | 'gust'
  | 'sparkle'
  | 'diamond'
  | 'confetti'
  | 'feather'
  | 'ring'
  | 'scoreText';

export interface Particle {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  text: string;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
