import { AudioManager } from './AudioManager';
import { Background } from './Background';
import { GAME_SETTINGS, getDifficultyForScore, getPlayerGameplayX } from './GameSettings';
import {
  collectNewlyReachedMilestones,
  getHighestMedal,
  getMedalForScore,
  isHigherMedal,
  type MedalTier,
} from './Medals';
import { ObstacleManager } from './Obstacles';
import { ParticleSystem } from './Particles';
import { Player } from './Player';
import { loadBestScore, loadHighestMedal, saveBestScore, saveHighestMedal } from './Storage';
import type { CelebrationEvent, GameState, HudSnapshot } from './types';

export interface EngineCallbacks {
  onHudChange: (snapshot: HudSnapshot) => void;
}

/**
 * Pure TypeScript 2D arcade game engine completely decoupled from React.
 * Dynamically adapts logical world width to fill 100% of any browser viewport
 * without distorting character or obstacle proportions.
 */
export class GameEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly callbacks: EngineCallbacks;

  public readonly audio: AudioManager;
  private readonly background: Background;
  private readonly obstacles: ObstacleManager;
  private readonly player: Player;
  private readonly particles: ParticleSystem;

  private worldWidth: number = GAME_SETTINGS.worldWidth;

  private state: GameState = 'MENU';
  private score = 0;
  private bestScore = 0;
  private isNewBest = false;
  private priorBestAtRunStart = 0;
  private playedNewBestSoundThisRun = false;

  // Medal & milestone celebration state
  private highestMedal: MedalTier = 'none';
  private earnedMedal: MedalTier = 'none';
  private isNewMedalUnlocked = false;
  private runCelebratedMilestones = new Set<Exclude<MedalTier, 'none'>>();
  private activeCelebration: CelebrationEvent | null = null;
  private celebrationTimer = 0;
  private celebrationIdSeq = 0;

  // Smooth speed ramp & responsive flap buffering
  private currentWorldSpeed: number = GAME_SETTINGS.initialObstacleSpeed;
  private flapCooldownTimer = 0;
  private flapBufferTimer = 0;

  // Juice & post-impact beat timers
  private hitstopTimer = 0;
  private isDying = false;
  private deathTimer = 0;
  private flashAlpha = 0;
  private flashRgb = '255, 252, 240';
  private shakeTrauma = 0;

  // Animation loop guard & fixed-timestep accumulator
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private accumulator = 0;
  private destroyed = false;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks, autostart = false) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('Unable to acquire 2D canvas context');
    }
    this.ctx = ctx;
    this.callbacks = callbacks;

    this.audio = new AudioManager();
    this.background = new Background();
    this.obstacles = new ObstacleManager();
    this.player = new Player();
    this.particles = new ParticleSystem();
    this.bestScore = loadBestScore();
    this.highestMedal = getHighestMedal(loadHighestMedal(), getMedalForScore(this.bestScore));

    this.syncCanvasResolution();

    if (autostart) {
      this.state = 'READY';
      this.player.resetForReady();
      this.player.x = getPlayerGameplayX(this.worldWidth);
      this.player.prevX = this.player.x;
    } else {
      this.state = 'MENU';
      this.player.resetForMenu();
      this.player.x = this.worldWidth * 0.5;
      this.player.prevX = this.player.x;
    }

    this.emitHud();
  }

  private prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    );
  }

  public getState(): GameState {
    return this.state;
  }

  public getSnapshot(): HudSnapshot {
    return {
      state: this.state,
      score: this.score,
      bestScore: this.bestScore,
      isNewBest: this.isNewBest,
      earnedMedal: this.earnedMedal,
      highestMedal: this.highestMedal,
      isNewMedalUnlocked: this.isNewMedalUnlocked,
      activeCelebration: this.activeCelebration,
      isDying: this.isDying,
    };
  }

  /**
   * Starts the single requestAnimationFrame loop (idempotent; prevents duplicate loops).
   */
  public startLoop(): void {
    if (this.destroyed || this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    this.rafId = window.requestAnimationFrame(this.loop);
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * Scales backing store to full viewport CSS size * DPR while projecting isotropic
   * logical coordinates (fixed 740px vertical world height, proportional worldWidth).
   */
  public syncCanvasResolution(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = rect.width > 0 ? rect.width : window.innerWidth || GAME_SETTINGS.worldWidth;
    const cssH = rect.height > 0 ? rect.height : window.innerHeight || GAME_SETTINGS.worldHeight;

    const aspect = cssW / Math.max(1, cssH);
    this.worldWidth = Math.max(300, GAME_SETTINGS.worldHeight * aspect);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const scale = (cssH * dpr) / GAME_SETTINGS.worldHeight;
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  // ---------------------------------------------------------------------------
  // State Transitions & User Actions
  // ---------------------------------------------------------------------------

  public enterReadyFromMenu(): void {
    this.audio.unlock();
    this.audio.restoreMusicSmoothly();
    this.audio.playButtonClick();
    this.resetRunState();
    this.state = 'READY';
    this.player.vy = 0;
    this.player.rotation = 0;
    this.player.isHurt = false;
    this.player.deathOpacity = 1;
    this.emitHud();
  }

  public startFreshGame(): void {
    this.audio.unlock();
    this.audio.restoreMusicSmoothly();
    this.audio.playButtonClick();
    this.resetRunState();
    this.player.resetForReady();
    this.player.x = getPlayerGameplayX(this.worldWidth);
    this.player.prevX = this.player.x;
    this.state = 'READY';
    this.emitHud();
  }

  public returnToMenu(): void {
    this.audio.unlock();
    this.audio.restoreMusicSmoothly();
    this.audio.playButtonClick();
    this.resetRunState();
    this.player.resetForMenu();
    this.player.x = this.worldWidth * 0.5;
    this.player.prevX = this.player.x;
    this.state = 'MENU';
    this.emitHud();
  }

  public pause(): void {
    if (this.state !== 'PLAYING' || this.isDying) return;
    this.audio.playButtonClick();
    this.state = 'PAUSED';
    this.flapBufferTimer = 0;
    this.accumulator = 0;
    this.emitHud();
  }

  public pauseForVisibility(): void {
    if (this.state !== 'PLAYING' || this.isDying) return;
    this.state = 'PAUSED';
    this.flapBufferTimer = 0;
    this.accumulator = 0;
    this.emitHud();
  }

  public resume(): void {
    if (this.state !== 'PAUSED') return;
    this.audio.unlock();
    this.audio.playButtonClick();
    this.state = 'PLAYING';
    this.lastTimestamp = performance.now();
    this.accumulator = 0;
    this.emitHud();
  }

  public togglePause(): void {
    if (this.state === 'PLAYING' && !this.isDying) {
      this.pause();
    } else if (this.state === 'PAUSED') {
      this.resume();
    }
  }

  /**
   * Primary gameplay flap input (Space, ArrowUp, Mouse click, or Touch tap).
   */
  public handleFlapInput(): void {
    this.audio.unlock();

    if (this.state === 'READY') {
      this.state = 'PLAYING';
      this.currentWorldSpeed = GAME_SETTINGS.initialObstacleSpeed;
      const gameplayX = getPlayerGameplayX(this.worldWidth);
      this.player.x = gameplayX;
      this.player.prevX = gameplayX;
      this.obstacles.spawnInitial(0, this.worldWidth);
      this.executeFlap();
      this.emitHud();
      return;
    }

    if (this.state === 'PLAYING' && !this.isDying) {
      if (this.flapCooldownTimer <= 0) {
        this.executeFlap();
      } else {
        this.flapBufferTimer = GAME_SETTINGS.flapBufferWindow;
      }
    }
  }

  public triggerScorePoints(points: number): void {
    if (this.state !== 'PLAYING' || this.isDying || points <= 0) return;
    this.handleScoreProgress(points);
    this.emitHud();
  }

  private executeFlap(): void {
    this.player.flap();
    this.flapCooldownTimer = GAME_SETTINGS.flapCooldown;
    this.flapBufferTimer = 0;
    this.particles.emitFlapPuffs(this.player.x, this.player.y);
    this.audio.playFlap();
  }

  private resetRunState(): void {
    this.score = 0;
    this.isNewBest = false;
    this.priorBestAtRunStart = this.bestScore;
    this.playedNewBestSoundThisRun = false;
    this.earnedMedal = 'none';
    this.isNewMedalUnlocked = false;
    this.runCelebratedMilestones.clear();
    this.activeCelebration = null;
    this.celebrationTimer = 0;
    this.isDying = false;
    this.deathTimer = 0;
    this.hitstopTimer = 0;
    this.flashAlpha = 0;
    this.flashRgb = '255, 252, 240';
    this.shakeTrauma = 0;
    this.currentWorldSpeed = GAME_SETTINGS.initialObstacleSpeed;
    this.flapCooldownTimer = 0;
    this.flapBufferTimer = 0;
    this.accumulator = 0;
    this.obstacles.reset();
    this.particles.clear();
  }

  private handleScoreProgress(pointsGained: number): void {
    this.score += pointsGained;

    const beatPriorBest =
      this.score > this.bestScore && this.priorBestAtRunStart > 0 && !this.playedNewBestSoundThisRun;

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.isNewBest = true;
      saveBestScore(this.bestScore);
    }

    // Check highest earned medal for this run (0-19: none, 20-49: bronze, 50-99: silver, 100+: diamond)
    const nextMedal = getMedalForScore(this.score);
    this.earnedMedal = nextMedal;
    if (isHigherMedal(nextMedal, this.highestMedal)) {
      this.highestMedal = nextMedal;
      this.isNewMedalUnlocked = true;
      saveHighestMedal(nextMedal);
    }

    // Trigger milestone celebration strictly once per milestone during this run
    const reachedMilestones = collectNewlyReachedMilestones(
      this.score,
      this.runCelebratedMilestones
    );

    if (reachedMilestones.length > 0) {
      for (const m of reachedMilestones) {
        this.runCelebratedMilestones.add(m.tier);
      }
      const featured = reachedMilestones[reachedMilestones.length - 1];
      this.triggerMilestoneCelebration(featured.tier, featured.achievementTitle, featured.achievementSubtitle);
      if (beatPriorBest) {
        this.playedNewBestSoundThisRun = true;
      }
    } else if (beatPriorBest) {
      this.playedNewBestSoundThisRun = true;
      this.audio.playNewBest();
      this.audio.playScore();
    } else {
      this.audio.playScore();
    }

    this.particles.emitScoreBurst(this.player.x + 12, this.player.y - 12);
  }

  private triggerMilestoneCelebration(
    tier: Exclude<MedalTier, 'none'>,
    title: string,
    subtitle: string
  ): void {
    this.celebrationIdSeq += 1;
    this.activeCelebration = {
      id: this.celebrationIdSeq,
      tier,
      title,
      subtitle,
    };
    this.celebrationTimer = tier === 'diamond' ? 2.95 : 2.65;

    this.audio.playMedalCelebration(tier);

    const reduced = this.prefersReducedMotion();
    if (!reduced) {
      this.particles.emitMilestoneCelebration(tier, this.worldWidth, GAME_SETTINGS.worldHeight);
      if (tier === 'bronze') {
        this.flashRgb = '255, 212, 92';
        this.flashAlpha = 0.42;
      } else if (tier === 'silver') {
        this.flashRgb = '235, 246, 255';
        this.flashAlpha = 0.36;
      } else {
        this.flashRgb = '125, 224, 255';
        this.flashAlpha = 0.46;
      }
    }
  }

  private triggerCollision(): void {
    if (this.isDying) return;
    this.isDying = true;
    this.deathTimer = GAME_SETTINGS.deathTumbleDuration;
    this.hitstopTimer = this.prefersReducedMotion() ? 0 : GAME_SETTINGS.hitstopDuration;
    this.flashRgb = '255, 252, 240';
    this.flashAlpha = this.prefersReducedMotion() ? 0.3 : 0.85;
    this.shakeTrauma = this.prefersReducedMotion() ? 0 : 1.0;
    this.flapBufferTimer = 0;

    this.player.triggerImpact();
    this.particles.emitImpactBurst(this.player.x, this.player.y);
    this.audio.playCollision();

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.isNewBest = true;
      saveBestScore(this.bestScore);
    }

    this.earnedMedal = getMedalForScore(this.score);
    if (isHigherMedal(this.earnedMedal, this.highestMedal)) {
      this.highestMedal = this.earnedMedal;
      this.isNewMedalUnlocked = true;
      saveHighestMedal(this.earnedMedal);
    }

    this.emitHud();
  }

  private emitHud(): void {
    this.callbacks.onHudChange(this.getSnapshot());
  }

  // ---------------------------------------------------------------------------
  // Fixed-Timestep Loop & Sub-Frame Interpolated Rendering
  // ---------------------------------------------------------------------------

  private readonly loop = (timestamp: number): void => {
    if (this.destroyed) return;

    const rawDt = Math.max(0, (timestamp - this.lastTimestamp) / 1000);
    this.lastTimestamp = timestamp;
    const clampedDt = Math.min(rawDt, GAME_SETTINGS.maxFrameDt);

    this.tick(clampedDt);

    const alpha =
      this.state === 'PAUSED' || this.hitstopTimer > 0
        ? 1
        : Math.max(0, Math.min(1, this.accumulator / GAME_SETTINGS.fixedDt));
    this.render(alpha);

    this.rafId = window.requestAnimationFrame(this.loop);
  };

  private tick(dt: number): void {
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt / GAME_SETTINGS.flashDuration);
    }
    if (this.shakeTrauma > 0) {
      this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.6);
    }

    if (this.state === 'PAUSED') {
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    this.accumulator += dt;
    const step = GAME_SETTINGS.fixedDt;

    while (this.accumulator >= step) {
      this.fixedUpdate(step);
      this.accumulator -= step;
    }
  }

  private fixedUpdate(dt: number): void {
    this.particles.update(dt);

    if (this.celebrationTimer > 0) {
      this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
      if (this.celebrationTimer === 0 && this.activeCelebration !== null) {
        this.activeCelebration = null;
        this.emitHud();
      }
    }

    if (this.state === 'MENU') {
      const ambientSpeed = 76;
      this.background.update(dt, ambientSpeed, 0, this.worldWidth);
      this.player.updateIdle(
        dt,
        this.worldWidth * 0.5,
        GAME_SETTINGS.playerMenuY,
        ambientSpeed,
        1.24
      );
      return;
    }

    if (this.state === 'READY') {
      const readySpeed = 118;
      this.background.update(dt, readySpeed, 0, this.worldWidth);
      this.player.updateIdle(
        dt,
        getPlayerGameplayX(this.worldWidth),
        GAME_SETTINGS.playerStartY,
        readySpeed,
        1
      );
      return;
    }

    if (this.state === 'PLAYING') {
      if (this.isDying) {
        this.player.updateDying(dt);
        this.deathTimer -= dt;
        if (this.deathTimer <= 0) {
          this.isDying = false;
          this.activeCelebration = null;
          this.celebrationTimer = 0;
          this.state = 'GAME_OVER';
          this.emitHud();
        }
        return;
      }

      // Gently re-anchor X if window resizes mid-flight
      const targetX = getPlayerGameplayX(this.worldWidth);
      this.player.x += (targetX - this.player.x) * (1 - Math.exp(-8 * dt));

      if (this.flapCooldownTimer > 0) {
        this.flapCooldownTimer = Math.max(0, this.flapCooldownTimer - dt);
      }
      if (this.flapBufferTimer > 0) {
        this.flapBufferTimer = Math.max(0, this.flapBufferTimer - dt);
        if (this.flapCooldownTimer <= 0) {
          this.executeFlap();
        }
      }

      const { obstacleSpeed: targetSpeed } = getDifficultyForScore(this.score);
      this.currentWorldSpeed +=
        (targetSpeed - this.currentWorldSpeed) * (1 - Math.exp(-3.2 * dt));

      this.background.update(dt, this.currentWorldSpeed, this.score, this.worldWidth);

      const { hitGround } = this.player.updatePlaying(dt, this.currentWorldSpeed);
      const passed = this.obstacles.update(
        dt,
        this.score,
        this.player.x,
        this.currentWorldSpeed,
        this.worldWidth
      );

      if (passed.length > 0) {
        this.handleScoreProgress(passed.length);
        this.emitHud();
      }

      const hitbox = this.player.getHitbox();
      const hitObstacle = this.obstacles.checkCollision(
        hitbox.x,
        hitbox.y,
        hitbox.radius
      );

      if (hitGround || hitObstacle) {
        this.triggerCollision();
      }
      return;
    }

    if (this.state === 'GAME_OVER') {
      this.background.update(dt, 18, this.score, this.worldWidth);
      this.player.updateDying(dt);
    }
  }

  private render(alpha: number): void {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTrauma > 0.01) {
      const mag = this.shakeTrauma * this.shakeTrauma * 11;
      const sx = (Math.random() * 2 - 1) * mag;
      const sy = (Math.random() * 2 - 1) * mag;
      ctx.translate(sx, sy);
    }

    // 1. Sky, sun, clouds, mountains, hills, dust motes
    this.background.renderSkyAndScenery(ctx, this.worldWidth);

    // 2. Obstacles (only visible during active flight / pause / game over)
    if (this.state === 'PLAYING' || this.state === 'PAUSED' || this.state === 'GAME_OVER') {
      this.obstacles.render(ctx, alpha);
    }

    // 3. Meadow foreground ground
    this.background.renderGround(ctx, this.worldWidth);

    // 4. Particles behind/around character (confetti, sparkles, puffs, diamond explosion)
    this.particles.render(ctx);

    // 5. Pip the Sky Hopper (fades smoothly during death tumble)
    this.player.render(ctx, alpha);

    // 6. Crisp impact or milestone glow flash overlay spanning entire viewport
    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(${this.flashRgb}, ${this.flashAlpha * 0.65})`;
      ctx.fillRect(-30, -30, this.worldWidth + 60, GAME_SETTINGS.worldHeight + 60);
    }

    ctx.restore();
  }
}
