import { GAME_SETTINGS, getDifficultyForScore } from './GameSettings';
import type { Obstacle, Rect } from './types';

/**
 * Pure circle-vs-AABB intersection check for accurate, fair collision detection.
 */
export function circleIntersectsRect(cx: number, cy: number, radius: number, rect: Rect): boolean {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < radius * radius;
}

/**
 * Circle vs rounded-rectangle intersection check.
 * Matches the visual roundRect pillar caps pixel-for-pixel so grazing empty corner air never triggers a phantom hit.
 */
export function circleIntersectsRoundedRect(
  cx: number,
  cy: number,
  radius: number,
  rect: Rect,
  cornerRadius: number
): boolean {
  const r = Math.min(cornerRadius, rect.width / 2, rect.height / 2);
  const innerX = rect.x + r;
  const innerY = rect.y + r;
  const innerW = Math.max(0, rect.width - r * 2);
  const innerH = Math.max(0, rect.height - r * 2);

  const closestX = Math.max(innerX, Math.min(cx, innerX + innerW));
  const closestY = Math.max(innerY, Math.min(cy, innerY + innerH));
  const dx = cx - closestX;
  const dy = cy - closestY;
  const combinedR = radius + r;
  return dx * dx + dy * dy < combinedR * combinedR;
}

export interface ObstacleHitboxSet {
  shafts: Rect[];
  caps: Rect[];
}

/**
 * Computes exact collision geometry for an obstacle's shafts and beveled caps.
 */
export function getObstacleHitboxes(obs: Obstacle): ObstacleHitboxSet {
  const topHeight = Math.max(0, obs.gapY - obs.gapHeight / 2);
  const bottomY = obs.gapY + obs.gapHeight / 2;
  const bottomHeight = Math.max(0, GAME_SETTINGS.playableHeight - bottomY);
  const overhang = GAME_SETTINGS.obstacleCapOverhang;
  const capH = GAME_SETTINGS.obstacleCapHeight;
  const inset = GAME_SETTINGS.obstacleCapBevelInset;

  const shafts: Rect[] = [];
  const caps: Rect[] = [];

  if (topHeight > 0) {
    if (topHeight > capH) {
      shafts.push({
        x: obs.x + 1,
        y: 0,
        width: obs.width - 2,
        height: topHeight - capH + 1,
      });
    }
    caps.push({
      x: obs.x - overhang + inset,
      y: Math.max(0, topHeight - capH),
      width: obs.width + overhang * 2 - inset * 2,
      height: Math.min(capH, topHeight),
    });
  }

  if (bottomHeight > 0) {
    caps.push({
      x: obs.x - overhang + inset,
      y: bottomY,
      width: obs.width + overhang * 2 - inset * 2,
      height: Math.min(capH, bottomHeight),
    });
    if (bottomHeight > capH) {
      shafts.push({
        x: obs.x + 1,
        y: bottomY + capH - 1,
        width: obs.width - 2,
        height: bottomHeight - capH + 1,
      });
    }
  }

  return { shafts, caps };
}

/**
 * Pure collision check between a circular player hitbox and an array of obstacles.
 * Uses rounded-rect geometry on pillar caps and AABB on straight shafts for zero phantom corner hits.
 */
export function checkObstaclesCollision(
  playerX: number,
  playerY: number,
  playerRadius: number,
  obstacles: readonly Obstacle[]
): boolean {
  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];
    // Quick horizontal broad-phase rejection
    const maxReach = GAME_SETTINGS.obstacleCapOverhang + playerRadius + 2;
    if (playerX + maxReach < obs.x || playerX - maxReach > obs.x + obs.width) {
      continue;
    }

    const { shafts, caps } = getObstacleHitboxes(obs);
    for (let j = 0; j < shafts.length; j++) {
      if (circleIntersectsRect(playerX, playerY, playerRadius, shafts[j])) {
        return true;
      }
    }
    for (let j = 0; j < caps.length; j++) {
      if (circleIntersectsRoundedRect(playerX, playerY, playerRadius, caps[j], 6)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Generates a fair, engaging, physics-reachable gap center Y coordinate:
 * - First obstacle opens in a welcoming central sky band
 * - Subsequent obstacles respect asymmetric upward vs downward reachability limits scaled to travel time
 * - Gentle variety nudge prevents repetitive flat corridors
 */
export function computeSafeGapY(
  gapHeight: number,
  previousGapY: number | null,
  rng: () => number = Math.random,
  speed: number = GAME_SETTINGS.initialObstacleSpeed,
  spacing: number = GAME_SETTINGS.initialObstacleSpacing
): number {
  const minY = GAME_SETTINGS.gapTopMargin + gapHeight / 2;
  const maxY = GAME_SETTINGS.playableHeight - GAME_SETTINGS.gapBottomMargin - gapHeight / 2;

  if (minY >= maxY) {
    return GAME_SETTINGS.playableHeight / 2;
  }

  // Opening obstacle: always welcoming near mid-sky so the player eases into rhythm
  if (previousGapY === null) {
    const center = GAME_SETTINGS.playableHeight * 0.48;
    const low = Math.max(minY, center - GAME_SETTINGS.firstGapCenterVariance);
    const high = Math.min(maxY, center + GAME_SETTINGS.firstGapCenterVariance);
    return low + rng() * (high - low);
  }

  // Physics-aware reachability window derived from horizontal travel time between pillars
  const clearHorizontalDist = Math.max(90, spacing - GAME_SETTINGS.obstacleWidth);
  const travelTime = clearHorizontalDist / Math.max(120, speed);
  // Scale reachability gently so faster late-game pillars never demand impossible climbs
  const timeScale = Math.min(1, Math.max(0.76, travelTime / 0.92));

  const maxUp = GAME_SETTINGS.maxGapUpDeltaY * timeScale;
  const maxDown = GAME_SETTINGS.maxGapDownDeltaY * timeScale;

  const low = Math.max(minY, previousGapY - maxUp);
  const high = Math.min(maxY, previousGapY + maxDown);

  let candidate = low + rng() * (high - low);

  // Subtle rhythm variety: avoid boring back-to-back flat corridors when room permits
  if (Math.abs(candidate - previousGapY) < GAME_SETTINGS.minVarietyShiftY) {
    const roomAbove = previousGapY - low;
    const roomBelow = high - previousGapY;
    const shift = GAME_SETTINGS.minVarietyShiftY + rng() * 34;

    if (roomAbove >= shift && (roomBelow < shift || rng() < 0.5)) {
      candidate = Math.max(low, previousGapY - shift);
    } else if (roomBelow >= shift) {
      candidate = Math.min(high, previousGapY + shift);
    }
  }

  return Math.max(low, Math.min(high, candidate));
}

/**
 * Evaluates obstacle passes so each obstacle increments score strictly once.
 */
export function collectNewlyPassedObstacles(
  playerX: number,
  obstacles: Obstacle[]
): Obstacle[] {
  const passed: Obstacle[] = [];
  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];
    if (!obs.passed && obs.x + obs.width / 2 < playerX) {
      obs.passed = true;
      obs.clearFlash = 1;
      passed.push(obs);
    }
  }
  return passed;
}

/**
 * Manages obstacle generation, smooth interpolated scrolling, progressive difficulty,
 * accurate collision checks, and stylized Sky Sanctuary Column rendering.
 */
export class ObstacleManager {
  public obstacles: Obstacle[] = [];
  private nextId = 1;
  private lastGapY: number | null = null;

  public reset(): void {
    this.obstacles = [];
    this.nextId = 1;
    this.lastGapY = null;
  }

  public spawnInitial(score: number, worldWidth: number = GAME_SETTINGS.worldWidth): void {
    this.reset();
    const firstX = worldWidth + 64;
    this.spawnAt(firstX, score);
  }

  public spawnAt(x: number, score: number, rng: () => number = Math.random): Obstacle {
    const { obstacleGap, obstacleSpeed, obstacleSpacing } = getDifficultyForScore(score);
    const gapY = computeSafeGapY(obstacleGap, this.lastGapY, rng, obstacleSpeed, obstacleSpacing);
    this.lastGapY = gapY;

    const obstacle: Obstacle = {
      id: this.nextId++,
      x,
      prevX: x,
      width: GAME_SETTINGS.obstacleWidth,
      gapY,
      gapHeight: obstacleGap,
      passed: false,
      variant: (this.nextId - 1) % 3,
      clearFlash: 0,
    };

    this.obstacles.push(obstacle);
    return obstacle;
  }

  public update(
    dt: number,
    score: number,
    playerX: number,
    activeSpeed?: number,
    worldWidth: number = GAME_SETTINGS.worldWidth
  ): Obstacle[] {
    const difficulty = getDifficultyForScore(score);
    const speed = activeSpeed ?? difficulty.obstacleSpeed;
    const spacing = difficulty.obstacleSpacing;

    for (let i = 0; i < this.obstacles.length; i++) {
      const obs = this.obstacles[i];
      obs.prevX = obs.x;
      obs.x -= speed * dt;
      if (obs.clearFlash > 0) {
        obs.clearFlash = Math.max(0, obs.clearFlash - dt * 2.8);
      }
    }

    // Remove off-screen obstacles on the left
    while (
      this.obstacles.length > 0 &&
      this.obstacles[0].x + this.obstacles[0].width + GAME_SETTINGS.obstacleCapOverhang < -24
    ) {
      this.obstacles.shift();
    }

    // Ensure continuous generation on the right edge of the full viewport
    if (this.obstacles.length === 0) {
      this.spawnAt(worldWidth + 60, score);
    } else {
      const rightmost = this.obstacles[this.obstacles.length - 1];
      if (rightmost.x <= worldWidth + 40) {
        this.spawnAt(rightmost.x + spacing, score);
      }
    }

    return collectNewlyPassedObstacles(playerX, this.obstacles);
  }

  public checkCollision(playerX: number, playerY: number, playerRadius: number): boolean {
    return checkObstaclesCollision(playerX, playerY, playerRadius, this.obstacles);
  }

  public render(ctx: CanvasRenderingContext2D, alpha = 1): void {
    for (let i = 0; i < this.obstacles.length; i++) {
      const obs = this.obstacles[i];
      const renderX = obs.prevX + (obs.x - obs.prevX) * alpha;
      this.renderObstacle(ctx, obs, renderX);
    }
  }

  private renderObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle, renderX: number): void {
    const topHeight = Math.max(0, obs.gapY - obs.gapHeight / 2);
    const bottomY = obs.gapY + obs.gapHeight / 2;
    const bottomHeight = Math.max(0, GAME_SETTINGS.playableHeight - bottomY);
    const overhang = GAME_SETTINGS.obstacleCapOverhang;
    const capH = GAME_SETTINGS.obstacleCapHeight;

    // Subtle golden breeze shimmer through the cleared gap mouth
    if (obs.clearFlash > 0.04) {
      ctx.save();
      const shimmerGrad = ctx.createLinearGradient(renderX, 0, renderX + obs.width, 0);
      shimmerGrad.addColorStop(0, 'rgba(255, 244, 180, 0)');
      shimmerGrad.addColorStop(0.5, `rgba(255, 244, 180, ${obs.clearFlash * 0.24})`);
      shimmerGrad.addColorStop(1, 'rgba(255, 244, 180, 0)');
      ctx.fillStyle = shimmerGrad;
      ctx.fillRect(renderX, topHeight, obs.width, obs.gapHeight);
      ctx.restore();
    }

    // Upper pillar (hanging from sky top)
    if (topHeight > 0) {
      const shaftH = Math.max(0, topHeight - capH);
      if (shaftH > 0) {
        this.drawPillarShaft(ctx, renderX, -4, obs.width, shaftH + 6, obs.variant, true);
      }
      this.drawPillarCap(
        ctx,
        renderX - overhang,
        topHeight - capH,
        obs.width + overhang * 2,
        capH,
        obs.variant,
        obs.clearFlash,
        true
      );
    }

    // Lower pillar (rising from meadow ground)
    if (bottomHeight > 0) {
      const shaftY = bottomY + capH;
      const shaftH = Math.max(0, bottomHeight - capH);
      if (shaftH > 0) {
        this.drawPillarShaft(ctx, renderX, shaftY - 2, obs.width, shaftH + 4, obs.variant, false);
      }
      this.drawPillarCap(
        ctx,
        renderX - overhang,
        bottomY,
        obs.width + overhang * 2,
        capH,
        obs.variant,
        obs.clearFlash,
        false
      );
    }
  }

  private drawPillarShaft(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    variant: number,
    isTop: boolean
  ): void {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#d8c39b');
    grad.addColorStop(0.16, '#fdf4e1');
    grad.addColorStop(0.38, '#f5e4c2');
    grad.addColorStop(0.76, '#d1b78a');
    grad.addColorStop(1, '#a68b60');

    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Architectural vertical fluting grooves with subtle highlight paired edges
    const flutes = [0.24, 0.5, 0.74];
    for (const frac of flutes) {
      const fx = x + w * frac;
      ctx.fillStyle = 'rgba(130, 102, 62, 0.2)';
      ctx.fillRect(fx, y, 4, h);
      ctx.fillStyle = 'rgba(255, 252, 240, 0.32)';
      ctx.fillRect(fx + 4, y, 1.5, h);
    }

    // Crisp sunlit left rim highlight
    ctx.fillStyle = 'rgba(255, 255, 246, 0.52)';
    ctx.fillRect(x + 7, y, 5, h);

    // Subtle horizontal carved sandstone block seams
    ctx.strokeStyle = 'rgba(132, 104, 66, 0.22)';
    ctx.lineWidth = 1.2;
    const blockStep = 44;
    for (let by = isTop ? h - 22 : 22; isTop ? by > 4 : by < h - 4; by += isTop ? -blockStep : blockStep) {
      ctx.beginPath();
      ctx.moveTo(x + 2, y + by);
      ctx.lineTo(x + w - 2, y + by);
      ctx.stroke();
    }

    // Decorative glazed ceramic mosaic bands spaced rhythmically along the shaft
    const bandColor = variant === 1 ? '#259789' : variant === 2 ? '#347fb3' : '#238794';
    const bandStep = 68;
    const startOffset = isTop ? Math.max(12, h - 46) : 28;
    for (
      let by = startOffset;
      isTop ? by > 8 : by < h - 18;
      by += isTop ? -bandStep : bandStep
    ) {
      const absY = y + by;
      ctx.fillStyle = bandColor;
      ctx.fillRect(x + 2, absY, w - 4, 10);
      // Warm sunlit gloss across ceramic glaze
      ctx.fillStyle = 'rgba(255, 250, 230, 0.36)';
      ctx.fillRect(x + 7, absY + 2, w * 0.3, 3);
      // Tiny gold mosaic squares inside band
      ctx.fillStyle = 'rgba(255, 214, 112, 0.65)';
      ctx.fillRect(x + w * 0.45, absY + 3.5, 3, 3);
      ctx.fillRect(x + w * 0.62, absY + 3.5, 3, 3);

      ctx.strokeStyle = '#182b45';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, absY);
      ctx.lineTo(x + w, absY);
      ctx.moveTo(x, absY + 10);
      ctx.lineTo(x + w, absY + 10);
      ctx.stroke();
    }

    // Contact cast shadow directly next to the overhanging capital for rich 3D depth
    const shadowH = Math.min(12, h);
    const shadowY = isTop ? y + h - shadowH : y;
    const castGrad = ctx.createLinearGradient(0, shadowY, 0, shadowY + shadowH);
    if (isTop) {
      castGrad.addColorStop(0, 'rgba(24, 43, 69, 0)');
      castGrad.addColorStop(1, 'rgba(24, 43, 69, 0.28)');
    } else {
      castGrad.addColorStop(0, 'rgba(24, 43, 69, 0.3)');
      castGrad.addColorStop(1, 'rgba(24, 43, 69, 0)');
    }
    ctx.fillStyle = castGrad;
    ctx.fillRect(x + 1, shadowY, w - 2, shadowH);

    // Crisp outer silhouette border
    ctx.strokeStyle = '#182b45';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(x, y, w, h);
  }

  private drawPillarCap(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    variant: number,
    clearFlash: number,
    isTop: boolean
  ): void {
    const r = 6;
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    if (variant === 1) {
      grad.addColorStop(0, '#1b736f');
      grad.addColorStop(0.2, '#53cbbd');
      grad.addColorStop(0.48, '#2aa396');
      grad.addColorStop(0.84, '#1a6e69');
      grad.addColorStop(1, '#124e4d');
    } else if (variant === 2) {
      grad.addColorStop(0, '#235e87');
      grad.addColorStop(0.2, '#62bceb');
      grad.addColorStop(0.48, '#368cc2');
      grad.addColorStop(0.84, '#215980');
      grad.addColorStop(1, '#153d5c');
    } else {
      grad.addColorStop(0, '#1d6b75');
      grad.addColorStop(0.2, '#52c8d4');
      grad.addColorStop(0.48, '#2993a1');
      grad.addColorStop(0.84, '#18646e');
      grad.addColorStop(1, '#10464e');
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = grad;
    ctx.fill();

    // Sculpted upper crown bevel highlight & recessed lower molding shadow
    ctx.fillStyle = 'rgba(255, 255, 245, 0.38)';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 3, w - 8, 4.5, 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(14, 30, 52, 0.28)';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + h - 6, w - 8, 3.5, 1.5);
    ctx.fill();

    // Warm bronze decorative rivets with bright top glint
    const rivetY = y + h * 0.54;
    for (const rx of [x + 12, x + w - 12]) {
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#182b45';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(rx, rivetY, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff9e0';
      ctx.beginPath();
      ctx.arc(rx - 0.8, rivetY - 0.8, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center faceted sanctuary diamond medallion (gleams warmly on clear!)
    ctx.fillStyle = clearFlash > 0.05 ? '#ffe787' : '#fff5d6';
    ctx.strokeStyle = '#182b45';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, rivetY - 4.8);
    ctx.lineTo(x + w / 2 + 5.2, rivetY);
    ctx.lineTo(x + w / 2, rivetY + 4.8);
    ctx.lineTo(x + w / 2 - 5.2, rivetY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner jewel facet glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, rivetY - 2.6);
    ctx.lineTo(x + w / 2 + 2.2, rivetY);
    ctx.lineTo(x + w / 2, rivetY + 0.4);
    ctx.lineTo(x + w / 2 - 2.2, rivetY);
    ctx.closePath();
    ctx.fill();

    // Subtle golden shimmer overlay when player clears this gap
    if (clearFlash > 0.02) {
      ctx.fillStyle = `rgba(255, 242, 168, ${clearFlash * 0.48})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    }

    // Crisp outer border
    ctx.strokeStyle = '#182b45';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.stroke();

    // Handcrafted dual-leaf meadow vine tucked near cap edge
    const leafX = isTop ? x + 16 : x + w - 16;
    const leafY = isTop ? y + 2 : y + h - 2;
    ctx.strokeStyle = '#182b45';
    ctx.lineWidth = 1.5;

    ctx.fillStyle = '#40a86d';
    ctx.beginPath();
    ctx.ellipse(leafX + (isTop ? 6 : -6), leafY + (isTop ? 2 : -2), 4.6, 2.5, isTop ? 0.35 : -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#62cf84';
    ctx.beginPath();
    ctx.ellipse(leafX, leafY, 6.2, 3.3, isTop ? -0.45 : 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
