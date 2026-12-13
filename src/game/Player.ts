import { GAME_SETTINGS } from './GameSettings';
import type { ScarfNode } from './types';

export interface PlayerHitbox {
  x: number;
  y: number;
  radius: number;
}

/**
 * Original SKY HOPPER character ("Pip") with tuned arcade physics:
 * buoyant apex hang-time, smooth nose-hold rotation curve, flap-synced wing stroke,
 * render interpolation for 60-240Hz silkiness, and a dynamic trailing aviator scarf.
 */
export class Player {
  public x: number;
  public y: number;
  public prevX: number;
  public prevY: number;
  public vy = 0;
  public rotation = 0;
  public prevRotation = 0;
  public readonly radius = GAME_SETTINGS.playerRadius;

  // Animation state
  public wingPhase = 0;
  public flapStroke = 0;
  public scaleX = 1;
  public scaleY = 1;
  public displayScale = 1.24;
  public isHurt = false;
  public hurtFlash = 0;
  public deathOpacity = 1;

  private hoverTime = 0;
  private blinkTimer = 2.4;
  private blinkDuration = 0;
  private readonly scarf: ScarfNode[];

  constructor() {
    this.x = GAME_SETTINGS.playerMenuX;
    this.y = GAME_SETTINGS.playerMenuY;
    this.prevX = this.x;
    this.prevY = this.y;
    this.scarf = Array.from({ length: 6 }, (_, i) => ({
      x: this.x - 10 - i * 6,
      y: this.y + 4,
    }));
  }

  public snapshotPrevious(): void {
    this.prevX = this.x;
    this.prevY = this.y;
    this.prevRotation = this.rotation;
  }

  public resetForMenu(): void {
    this.x = GAME_SETTINGS.playerMenuX;
    this.y = GAME_SETTINGS.playerMenuY;
    this.prevX = this.x;
    this.prevY = this.y;
    this.vy = 0;
    this.rotation = 0;
    this.prevRotation = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.displayScale = 1.24;
    this.flapStroke = 0;
    this.isHurt = false;
    this.hurtFlash = 0;
    this.deathOpacity = 1;
    this.resetScarf();
  }

  public resetForReady(): void {
    this.x = GAME_SETTINGS.playerX;
    this.y = GAME_SETTINGS.playerStartY;
    this.prevX = this.x;
    this.prevY = this.y;
    this.vy = 0;
    this.rotation = 0;
    this.prevRotation = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.displayScale = 1;
    this.flapStroke = 0;
    this.isHurt = false;
    this.hurtFlash = 0;
    this.deathOpacity = 1;
    this.resetScarf();
  }

  private resetScarf(): void {
    for (let i = 0; i < this.scarf.length; i++) {
      this.scarf[i].x = this.x - 10 - i * 6.5;
      this.scarf[i].y = this.y + 5;
    }
  }

  public flap(): void {
    // Crisp, consistent upward impulse with a touch of buoyant recovery from steep dives
    this.vy = GAME_SETTINGS.flapVelocity;
    this.flapStroke = 1;
    this.scaleX = 0.88;
    this.scaleY = 1.15;
    this.displayScale = 1;
  }

  public triggerImpact(): void {
    this.isHurt = true;
    this.hurtFlash = 1;
    this.deathOpacity = 1;
    this.vy = -245; // Brief upward knockback arc before tumbling
    this.scaleX = 1.24;
    this.scaleY = 0.78;
    this.displayScale = 1;
  }

  public getCollisionRadius(): number {
    return GAME_SETTINGS.playerHitboxRadius;
  }

  /**
   * Returns Pip's calibrated core torso circular hitbox in world coordinates.
   */
  public getHitbox(): PlayerHitbox {
    const cos = Math.cos(this.rotation);
    const sin = Math.sin(this.rotation);
    const ox = GAME_SETTINGS.playerHitboxOffsetX;
    const oy = GAME_SETTINGS.playerHitboxOffsetY;
    return {
      x: this.x + ox * cos - oy * sin,
      y: this.y + ox * sin + oy * cos,
      radius: GAME_SETTINGS.playerHitboxRadius,
    };
  }

  /**
   * Computes effective gravity for the current vertical velocity:
   * - Buoyant apex softening near vy ~= 0 for smooth, readable arc peaks
   * - Slightly firmer fall gravity on steep descents for snappy arcade responsiveness
   */
  public getEffectiveGravity(): number {
    if (Math.abs(this.vy) < GAME_SETTINGS.apexVelocityBand) {
      return GAME_SETTINGS.gravity * GAME_SETTINGS.apexGravityMultiplier;
    }
    if (this.vy > 180) {
      return GAME_SETTINGS.gravity * GAME_SETTINGS.fallGravityMultiplier;
    }
    return GAME_SETTINGS.gravity;
  }

  /**
   * Gentle hovering flight used on the Start Screen and Ready state.
   */
  public updateIdle(
    dt: number,
    targetX: number,
    baseY: number,
    windSpeed: number,
    targetDisplayScale = 1
  ): void {
    this.snapshotPrevious();
    this.hoverTime += dt;
    const lerpRate = 1 - Math.exp(-8.5 * dt);
    this.x += (targetX - this.x) * lerpRate;
    this.displayScale += (targetDisplayScale - this.displayScale) * lerpRate;
    this.y = baseY + Math.sin(this.hoverTime * 3.3) * 9.5;
    this.rotation = Math.sin(this.hoverTime * 3.3 - 0.55) * 0.085;
    this.wingPhase += dt * 11.2;

    this.updateBlink(dt);
    this.updateSquash(dt);
    this.updateScarf(dt, windSpeed);
  }

  /**
   * Active gameplay physics step (called inside fixed-timestep loop).
   */
  public updatePlaying(dt: number, windSpeed: number): { hitGround: boolean } {
    this.snapshotPrevious();

    const effectiveGravity = this.getEffectiveGravity();
    this.vy = Math.min(GAME_SETTINGS.maxFallVelocity, this.vy + effectiveGravity * dt);
    this.y += this.vy * dt;

    // Soft sky ceiling cushion so grazing the top never feels jarring or sticky
    const cushionEdge = GAME_SETTINGS.ceilingY + GAME_SETTINGS.ceilingCushionBand;
    if (this.y < cushionEdge && this.vy < 0) {
      const penetration = (cushionEdge - this.y) / GAME_SETTINGS.ceilingCushionBand;
      this.vy *= Math.max(0.55, 1 - penetration * 0.45 * (dt * 60));
    }
    if (this.y < GAME_SETTINGS.ceilingY) {
      this.y = GAME_SETTINGS.ceilingY;
      if (this.vy < 0) {
        this.vy = 0;
      }
    }

    // Smooth arcade rotation curve:
    // Holds a confident nose-up attitude through the climb and apex before gracefully banking into a dive.
    let targetRot: number;
    if (this.vy < 90) {
      // Climbing or floating over the apex
      const climbNorm = Math.max(-1, Math.min(1, this.vy / Math.abs(GAME_SETTINGS.flapVelocity)));
      targetRot = -0.36 + Math.max(0, climbNorm) * 0.16;
    } else {
      // Smoothly transition from level glide into nose-down dive
      const diveNorm = Math.min(
        1,
        (this.vy - 90) / (GAME_SETTINGS.maxFallVelocity - 90)
      );
      targetRot = -0.2 + Math.pow(diveNorm, 1.35) * 1.32;
    }

    const rotDamp = this.vy < 90 ? 15 : 8.2;
    this.rotation += (targetRot - this.rotation) * (1 - Math.exp(-rotDamp * dt));

    // Articulated wing stroke driven by flap impulse + gentle glide flutter
    this.flapStroke = Math.max(0, this.flapStroke - dt * 4.4);
    const wingSpeed = this.vy < 180 ? 10.5 : 5.5;
    this.wingPhase += dt * wingSpeed;

    this.updateBlink(dt);
    this.updateSquash(dt);
    this.updateScarf(dt, windSpeed);

    const hitbox = this.getHitbox();
    const groundContactY = GAME_SETTINGS.playableHeight - hitbox.radius;
    if (hitbox.y >= groundContactY) {
      this.y = GAME_SETTINGS.playableHeight - hitbox.radius - GAME_SETTINGS.playerHitboxOffsetY;
      return { hitGround: true };
    }
    return { hitGround: false };
  }

  /**
   * Smooth tumble animation after collision: Pip spins downward, falls cleanly,
   * and fades away naturally as he settles into the lower meadow.
   */
  public updateDying(dt: number): void {
    this.snapshotPrevious();
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 4.5);
    this.vy = Math.min(
      GAME_SETTINGS.maxFallVelocity * 1.15,
      this.vy + GAME_SETTINGS.gravity * 1.04 * dt
    );
    this.y += this.vy * dt;
    this.rotation = Math.min(Math.PI * 0.92, this.rotation + dt * 6.4);

    const fadeStartY = GAME_SETTINGS.playableHeight - 48;
    const vanishY = GAME_SETTINGS.playableHeight + 28;
    if (this.y > fadeStartY) {
      const progress = Math.min(1, (this.y - fadeStartY) / (vanishY - fadeStartY));
      this.deathOpacity = Math.max(0, 1 - Math.pow(progress, 1.3));
    }

    if (this.y >= vanishY) {
      this.y = vanishY;
      this.vy = 0;
      this.deathOpacity = 0;
    }

    this.updateSquash(dt);
    this.updateScarf(dt, 45);
  }

  private updateSquash(dt: number): void {
    const damp = 1 - Math.exp(-15 * dt);
    this.scaleX += (1 - this.scaleX) * damp;
    this.scaleY += (1 - this.scaleY) * damp;
  }

  private updateBlink(dt: number): void {
    if (this.isHurt) return;
    if (this.blinkDuration > 0) {
      this.blinkDuration = Math.max(0, this.blinkDuration - dt);
      return;
    }
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkDuration = 0.11;
      this.blinkTimer = 2.2 + Math.random() * 2.4;
    }
  }

  private updateScarf(dt: number, windSpeed: number): void {
    const cos = Math.cos(this.rotation);
    const sin = Math.sin(this.rotation);
    const anchorOffsetX = -9;
    const anchorOffsetY = 5;
    this.scarf[0].x = this.x + anchorOffsetX * cos - anchorOffsetY * sin;
    this.scarf[0].y = this.y + anchorOffsetX * sin + anchorOffsetY * cos;

    const segLen = 6.2;
    const flutterTime = this.hoverTime * 11 + this.wingPhase * 0.4;

    for (let i = 1; i < this.scarf.length; i++) {
      const prev = this.scarf[i - 1];
      const curr = this.scarf[i];

      curr.x -= windSpeed * dt * 0.72;
      curr.y += Math.sin(flutterTime - i * 0.9) * 32 * dt;

      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      curr.x = prev.x + (dx / dist) * segLen;
      curr.y = prev.y + (dy / dist) * segLen;
    }
  }

  public render(ctx: CanvasRenderingContext2D, alpha = 1): void {
    if (this.deathOpacity <= 0.01) return;

    const renderX = this.prevX + (this.x - this.prevX) * alpha;
    const renderY = this.prevY + (this.y - this.prevY) * alpha;
    const renderRot = this.prevRotation + (this.rotation - this.prevRotation) * alpha;

    // Asymmetric brisk power-downstroke on flap + graceful feather recovery glide
    const idleWave = Math.sin(this.wingPhase);
    const strokeEase =
      this.flapStroke > 0
        ? Math.sin(Math.pow(this.flapStroke, 0.72) * Math.PI)
        : 0;
    const wingAngle = idleWave * 0.42 * (1 - this.flapStroke * 0.72) - strokeEase * 1.05;
    const featherSpread = Math.max(0, strokeEase * 0.9 + Math.max(0, -idleWave) * 0.25);
    const vyFlex = Math.max(-1, Math.min(1, this.vy / 480));

    ctx.save();
    if (this.deathOpacity < 0.999) {
      ctx.globalAlpha = Math.max(0, Math.min(1, this.deathOpacity));
    }

    // 1. Flowing tapered crimson & gold aviator scarf behind the character
    this.renderScarf(ctx);

    ctx.save();
    ctx.translate(renderX, renderY);
    ctx.rotate(renderRot);
    ctx.scale(this.scaleX * this.displayScale, this.scaleY * this.displayScale);

    const outline = '#182b45';

    // 2. Subtle far-side back wing peeking behind shoulder on high upstroke (3D depth!)
    if (wingAngle < -0.15) {
      ctx.save();
      ctx.translate(1, -9);
      ctx.rotate(wingAngle * 0.65 - 0.15);
      ctx.fillStyle = '#e6782a';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.1;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-8, -11, -14, -4);
      ctx.quadraticCurveTo(-10, 3, 2, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3. Velocity-reactive fanned tail feathers
    ctx.save();
    ctx.translate(-14, 3);
    ctx.rotate(vyFlex * 0.22);
    ctx.fillStyle = '#e05d1e';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(-11, -9);
    ctx.quadraticCurveTo(-8, -2, -13, 1);
    ctx.quadraticCurveTo(-8, 4, -10, 8);
    ctx.lineTo(1, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 4. Rounded plump body with warm sunlit amber-coral shading
    const bodyGrad = ctx.createRadialGradient(-4, -8, 3, 0, 2, 22);
    bodyGrad.addColorStop(0, '#ffdc75');
    bodyGrad.addColorStop(0.46, '#ff9d3b');
    bodyGrad.addColorStop(0.84, '#ea6c26');
    bodyGrad.addColorStop(1, '#cf5117');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19.5, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clipped inner lighting: warm cream belly, rim light, and soft underside occlusion
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#fff6de';
    ctx.beginPath();
    ctx.ellipse(3, 10.5, 15.5, 11.2, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Subtle soft shadow under belly curve
    ctx.fillStyle = 'rgba(182, 86, 26, 0.16)';
    ctx.beginPath();
    ctx.ellipse(-2, 16, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Top sunlit specular crescent
    ctx.fillStyle = 'rgba(255, 255, 245, 0.4)';
    ctx.beginPath();
    ctx.ellipse(-3, -10.5, 10.5, 4.4, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp outer body contour
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19.5, 16.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 5. Dynamic head crest tuft (responds softly to vertical speed)
    ctx.save();
    ctx.translate(1, -15);
    ctx.rotate(-vyFlex * 0.2);
    ctx.fillStyle = '#ffa63d';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.quadraticCurveTo(-9, -10, 0, -6.5);
    ctx.quadraticCurveTo(3, -11, 6.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 6. Scarf collar wrap around neck with subtle shadow & gold stitch
    ctx.fillStyle = '#d93240';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-1, 9.5, 14.8, 4.5, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7.5, 9.2);
    ctx.lineTo(5.5, 10.4);
    ctx.stroke();

    // 7. Friendly sculpted golden beak with upper highlight
    ctx.fillStyle = '#ffcb3b';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(15, -3.2);
    ctx.quadraticCurveTo(26.2, -1, 24.6, 3.6);
    ctx.quadraticCurveTo(20.8, 7.2, 14.5, 5.5);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit ridge on upper beak
    ctx.fillStyle = 'rgba(255, 252, 220, 0.55)';
    ctx.beginPath();
    ctx.ellipse(19.2, -0.4, 3.6, 1.3, 0.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.stroke();

    // Beak smile line
    ctx.beginPath();
    ctx.moveTo(15.5, 2.2);
    ctx.quadraticCurveTo(20, 3.3, 23.4, 2.2);
    ctx.stroke();

    // 8. Expressive eye + soft warm rosy cheek
    ctx.fillStyle = 'rgba(255, 105, 105, 0.44)';
    ctx.beginPath();
    ctx.ellipse(9.5, 4.5, 4.1, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.isHurt) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(6, -7);
      ctx.lineTo(12, -1);
      ctx.moveTo(12, -7);
      ctx.lineTo(6, -1);
      ctx.stroke();
    } else if (this.blinkDuration > 0) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(9, -3.5, 4.2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(9, -4, 5.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Iris / pupil subtly tracks velocity direction
      const lookY = vyFlex * 1.1;
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.arc(10.6, -4 + lookY, 2.95, 0, Math.PI * 2);
      ctx.fill();

      // Twin crisp specular catchlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(11.6, -5.4 + lookY * 0.6, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(9.4, -2.5 + lookY * 0.6, 0.72, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9. Articulated multi-feather front wing with flexing flight tips
    ctx.save();
    ctx.translate(-3.5, 1.2);
    ctx.rotate(wingAngle);

    // Subtle soft wing shadow cast onto Pip's torso
    ctx.fillStyle = 'rgba(138, 62, 16, 0.18)';
    ctx.beginPath();
    ctx.ellipse(-5, 4.5, 10, 5.5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Fanned primary flight feather tips (splay outward during active flap stroke)
    const tipSpread = featherSpread * 3.2;
    const wingGrad = ctx.createLinearGradient(-12, -8, 6, 9);
    wingGrad.addColorStop(0, '#fff7df');
    wingGrad.addColorStop(0.5, '#ffbe55');
    wingGrad.addColorStop(1, '#eb7425');

    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(4.5, -3.5);
    // Leading edge
    ctx.quadraticCurveTo(-5, -10.5 - tipSpread * 0.4, -15.5, -3 - tipSpread * 0.6);
    // Outer primary feather lobe 1
    ctx.quadraticCurveTo(-18.5, 0.5, -13.5, 2.2);
    // Primary feather lobe 2
    ctx.quadraticCurveTo(-15.5, 6.2 + tipSpread * 0.3, -9.2, 6.2);
    // Inner feather lobe 3
    ctx.quadraticCurveTo(-7, 9.5 + tipSpread * 0.2, -1.5, 7.6);
    ctx.quadraticCurveTo(5.2, 5.8, 4.5, -3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted inner feather contour lines
    ctx.strokeStyle = 'rgba(24, 43, 69, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, 0.5);
    ctx.quadraticCurveTo(-7.5, 1.5, -12.5, -0.5);
    ctx.moveTo(-1, 3.2);
    ctx.quadraticCurveTo(-5.5, 4.5, -9, 4.5);
    ctx.stroke();

    // Top sunlit shoulder gleam on wing
    ctx.fillStyle = 'rgba(255, 255, 245, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-4.5, -4, 5.2, 1.8, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 10. Brief crisp white hit-flash silhouette on collision
    if (this.hurtFlash > 0.05) {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.hurtFlash * 0.65})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  }

  private renderScarf(ctx: CanvasRenderingContext2D): void {
    if (this.scarf.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Secondary lower trailing ribbon tail (gives lively forked aviator scarf silhouette)
    const tip = this.scarf[this.scarf.length - 1];
    const preTip = this.scarf[this.scarf.length - 2];
    const tailDx = tip.x - preTip.x;
    const tailDy = tip.y - preTip.y;

    ctx.strokeStyle = '#182b45';
    ctx.lineWidth = 7.2;
    ctx.beginPath();
    ctx.moveTo(preTip.x, preTip.y + 1.5);
    ctx.lineTo(tip.x + tailDx * 0.45, tip.y + tailDy * 0.45 + 4.5);
    ctx.stroke();

    ctx.strokeStyle = '#c92a37';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(preTip.x, preTip.y + 1.5);
    ctx.lineTo(tip.x + tailDx * 0.45, tip.y + tailDy * 0.45 + 4.5);
    ctx.stroke();

    // Main aviator scarf outline ribbon
    ctx.strokeStyle = '#182b45';
    ctx.lineWidth = 10.4;
    ctx.beginPath();
    ctx.moveTo(this.scarf[0].x, this.scarf[0].y);
    for (let i = 1; i < this.scarf.length; i++) {
      ctx.lineTo(this.scarf[i].x, this.scarf[i].y);
    }
    ctx.stroke();

    // Main vibrant crimson ribbon fill
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.moveTo(this.scarf[0].x, this.scarf[0].y);
    for (let i = 1; i < this.scarf.length; i++) {
      ctx.lineTo(this.scarf[i].x, this.scarf[i].y);
    }
    ctx.stroke();

    // Twin warm gold embroidered tail stripes near tip
    if (this.scarf.length >= 5) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(this.scarf[3].x, this.scarf[3].y);
      ctx.lineTo(this.scarf[4].x, this.scarf[4].y);
      ctx.stroke();
    }

    ctx.restore();
  }
}
