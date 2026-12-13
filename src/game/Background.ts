import { GAME_SETTINGS } from './GameSettings';

interface Cloud {
  x: number;
  baseY: number;
  scale: number;
  speedFactor: number;
  bobPhase: number;
  bobAmp: number;
  bobSpeed: number;
  layer: 0 | 1 | 2;
  variant: 0 | 1 | 2;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface DistantBird {
  x: number;
  y: number;
  scale: number;
  speed: number;
  wingPhase: number;
  wingSpeed: number;
}

interface SkyPalette {
  top: [number, number, number];
  mid: [number, number, number];
  low: [number, number, number];
  horizon: [number, number, number];
}

const SKY_PALETTES: SkyPalette[] = [
  // Crisp Morning Azure
  {
    top: [33, 121, 212],
    mid: [88, 179, 238],
    low: [176, 229, 250],
    horizon: [255, 241, 204],
  },
  // Warm Golden Afternoon
  {
    top: [41, 114, 198],
    mid: [108, 174, 222],
    low: [232, 220, 194],
    horizon: [255, 212, 142],
  },
  // Rosy Coral Sunset
  {
    top: [58, 86, 168],
    mid: [162, 126, 190],
    low: [246, 175, 148],
    horizon: [255, 220, 158],
  },
];

const LANDSCAPE_TILE_W = 480;
const SKY_SPAN_WIDTH = 1480;

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function rgbStr(a: [number, number, number], b: [number, number, number], t: number): string {
  return `rgb(${lerpChannel(a[0], b[0], t)}, ${lerpChannel(a[1], b[1], t)}, ${lerpChannel(a[2], b[2], t)})`;
}

/**
 * 7-layer sunlit parallax sky environment engineered to scale seamlessly across any viewport width:
 * dynamic sky gradient + horizon mist, volumetric sunbeams, distant bird flocks,
 * 3-layer breathing sculpted clouds, faceted snow-capped alpine peaks,
 * rolling verdant hills with animated windmills, floating sunlit motes,
 * and a detailed cobblestone & wildflower meadow foreground.
 */
export class Background {
  private time = 0;
  private farMountainOffset = 0;
  private nearMountainOffset = 0;
  private hillOffset = 0;
  private groundOffset = 0;
  private skyCycle = 0;

  private readonly clouds: Cloud[];
  private readonly motes: DustMote[];
  private readonly birds: DistantBird[];

  private cachedCtx: CanvasRenderingContext2D | null = null;
  private cachedSunX = -1;
  private cachedDirtGrad: CanvasGradient | null = null;
  private cachedGrassGrad: CanvasGradient | null = null;
  private cachedSunHalo: CanvasGradient | null = null;
  private cachedHorizonMist: CanvasGradient | null = null;
  private cachedFarMtnGrad: CanvasGradient | null = null;
  private cachedNearMtnGrad: CanvasGradient | null = null;
  private cachedValleyMist: CanvasGradient | null = null;
  private cachedBackHillGrad: CanvasGradient | null = null;
  private cachedFrontHillGrad: CanvasGradient | null = null;

  constructor() {
    // Distributed across a wide 1480px sky wrap span so both portrait mobile & widescreen desktop stay richly filled
    this.clouds = [
      // Layer 0: Far high wispy clouds
      { x: 46, baseY: 96, scale: 0.66, speedFactor: 0.08, bobPhase: 0.2, bobAmp: 2.5, bobSpeed: 0.7, layer: 0, variant: 0 },
      { x: 245, baseY: 74, scale: 0.78, speedFactor: 0.1, bobPhase: 1.9, bobAmp: 3.0, bobSpeed: 0.65, layer: 0, variant: 1 },
      { x: 480, baseY: 138, scale: 0.62, speedFactor: 0.075, bobPhase: 3.4, bobAmp: 2.2, bobSpeed: 0.8, layer: 0, variant: 2 },
      { x: 740, baseY: 88, scale: 0.74, speedFactor: 0.09, bobPhase: 1.1, bobAmp: 2.8, bobSpeed: 0.72, layer: 0, variant: 0 },
      { x: 1020, baseY: 128, scale: 0.68, speedFactor: 0.085, bobPhase: 2.7, bobAmp: 2.4, bobSpeed: 0.76, layer: 0, variant: 1 },
      { x: 1290, baseY: 82, scale: 0.75, speedFactor: 0.095, bobPhase: 4.5, bobAmp: 2.6, bobSpeed: 0.68, layer: 0, variant: 2 },
      // Layer 1: Mid sunlit cumulus clouds
      { x: 96, baseY: 204, scale: 1.0, speedFactor: 0.18, bobPhase: 0.8, bobAmp: 4.2, bobSpeed: 0.9, layer: 1, variant: 1 },
      { x: 340, baseY: 256, scale: 0.88, speedFactor: 0.16, bobPhase: 2.5, bobAmp: 3.8, bobSpeed: 0.85, layer: 1, variant: 2 },
      { x: 590, baseY: 184, scale: 1.06, speedFactor: 0.2, bobPhase: 4.1, bobAmp: 4.5, bobSpeed: 0.95, layer: 1, variant: 0 },
      { x: 860, baseY: 232, scale: 0.94, speedFactor: 0.17, bobPhase: 1.5, bobAmp: 4.0, bobSpeed: 0.88, layer: 1, variant: 1 },
      { x: 1150, baseY: 192, scale: 1.02, speedFactor: 0.19, bobPhase: 3.1, bobAmp: 4.3, bobSpeed: 0.92, layer: 1, variant: 2 },
      // Layer 2: Soft low drifting valley clouds
      { x: 180, baseY: 365, scale: 0.82, speedFactor: 0.26, bobPhase: 1.3, bobAmp: 3.5, bobSpeed: 1.05, layer: 2, variant: 2 },
      { x: 540, baseY: 342, scale: 0.74, speedFactor: 0.24, bobPhase: 3.8, bobAmp: 3.0, bobSpeed: 1.0, layer: 2, variant: 0 },
      { x: 940, baseY: 368, scale: 0.8, speedFactor: 0.25, bobPhase: 2.2, bobAmp: 3.4, bobSpeed: 1.02, layer: 2, variant: 1 },
      { x: 1280, baseY: 346, scale: 0.72, speedFactor: 0.23, bobPhase: 0.4, bobAmp: 2.9, bobSpeed: 0.98, layer: 2, variant: 2 },
    ];

    this.motes = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 47) % SKY_SPAN_WIDTH,
      y: 65 + ((i * 53) % (GAME_SETTINGS.playableHeight - 130)),
      r: 1.2 + (i % 3) * 0.85,
      phase: i * 1.15,
      speed: 14 + (i % 4) * 6,
    }));

    this.birds = [
      { x: 85, y: 158, scale: 0.85, speed: 18, wingPhase: 0.0, wingSpeed: 6.2 },
      { x: 102, y: 165, scale: 0.68, speed: 18, wingPhase: 1.2, wingSpeed: 6.5 },
      { x: 116, y: 155, scale: 0.6, speed: 18, wingPhase: 2.4, wingSpeed: 6.1 },
      { x: 350, y: 116, scale: 0.56, speed: 14, wingPhase: 0.7, wingSpeed: 5.8 },
      { x: 364, y: 122, scale: 0.48, speed: 14, wingPhase: 2.0, wingSpeed: 5.9 },
      { x: 760, y: 144, scale: 0.74, speed: 16, wingPhase: 0.4, wingSpeed: 6.0 },
      { x: 778, y: 151, scale: 0.58, speed: 16, wingPhase: 1.7, wingSpeed: 6.3 },
      { x: 1120, y: 128, scale: 0.62, speed: 15, wingPhase: 2.8, wingSpeed: 5.7 },
    ];
  }

  public update(
    dt: number,
    worldSpeed: number,
    score: number,
    worldWidth: number = GAME_SETTINGS.worldWidth
  ): void {
    this.time += dt;

    // Gently shift sky atmosphere as player progresses through milestones
    const targetCycle = (score / 18) % SKY_PALETTES.length;
    const diff = targetCycle - this.skyCycle;
    if (Math.abs(diff) > 1.5) {
      this.skyCycle = targetCycle;
    } else {
      this.skyCycle += diff * Math.min(1, dt * 1.5);
    }

    this.farMountainOffset = (this.farMountainOffset + worldSpeed * 0.08 * dt) % LANDSCAPE_TILE_W;
    this.nearMountainOffset = (this.nearMountainOffset + worldSpeed * 0.16 * dt) % LANDSCAPE_TILE_W;
    this.hillOffset = (this.hillOffset + worldSpeed * 0.34 * dt) % LANDSCAPE_TILE_W;
    this.groundOffset = (this.groundOffset + worldSpeed * dt) % 48;

    const wrapW = Math.max(SKY_SPAN_WIDTH, worldWidth + 240);
    const cloudBaseSpeed = Math.max(26, worldSpeed);
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x -= cloudBaseSpeed * c.speedFactor * dt;
      if (c.x < -120) {
        c.x += wrapW;
      }
    }

    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      b.x -= (b.speed + worldSpeed * 0.05) * dt;
      b.wingPhase += dt * b.wingSpeed;
      if (b.x < -30) {
        b.x += wrapW;
      }
    }

    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      m.x -= (m.speed + worldSpeed * 0.14) * dt;
      m.y += Math.sin(this.time * 1.8 + m.phase) * 9 * dt;
      if (m.x < -12) {
        m.x += wrapW;
      }
    }
  }

  private ensureCachedGradients(ctx: CanvasRenderingContext2D, sunX: number): void {
    if (this.cachedCtx !== ctx) {
      this.cachedCtx = ctx;
      this.cachedSunX = -1;

      const baseY = GAME_SETTINGS.playableHeight;
      const gh = GAME_SETTINGS.groundHeight;

      const dirtGrad = ctx.createLinearGradient(0, baseY + 20, 0, baseY + gh);
      dirtGrad.addColorStop(0, '#c79156');
      dirtGrad.addColorStop(0.45, '#a26e3c');
      dirtGrad.addColorStop(1, '#714a26');
      this.cachedDirtGrad = dirtGrad;

      const grassGrad = ctx.createLinearGradient(0, baseY, 0, baseY + 26);
      grassGrad.addColorStop(0, '#84e870');
      grassGrad.addColorStop(0.5, '#52bc58');
      grassGrad.addColorStop(1, '#318a42');
      this.cachedGrassGrad = grassGrad;

      const horizonMist = ctx.createLinearGradient(0, baseY - 240, 0, baseY);
      horizonMist.addColorStop(0, 'rgba(255, 246, 222, 0)');
      horizonMist.addColorStop(1, 'rgba(255, 245, 216, 0.34)');
      this.cachedHorizonMist = horizonMist;

      const farMtnGrad = ctx.createLinearGradient(0, baseY - 235, 0, baseY);
      farMtnGrad.addColorStop(0, 'rgba(130, 170, 214, 0.62)');
      farMtnGrad.addColorStop(1, 'rgba(179, 214, 238, 0.78)');
      this.cachedFarMtnGrad = farMtnGrad;

      const nearMtnGrad = ctx.createLinearGradient(0, baseY - 195, 0, baseY);
      nearMtnGrad.addColorStop(0, 'rgba(95, 143, 194, 0.85)');
      nearMtnGrad.addColorStop(1, 'rgba(136, 184, 216, 0.94)');
      this.cachedNearMtnGrad = nearMtnGrad;

      const valleyMist = ctx.createLinearGradient(0, baseY - 125, 0, baseY - 20);
      valleyMist.addColorStop(0, 'rgba(235, 248, 255, 0)');
      valleyMist.addColorStop(0.65, 'rgba(244, 250, 246, 0.34)');
      valleyMist.addColorStop(1, 'rgba(244, 250, 246, 0)');
      this.cachedValleyMist = valleyMist;

      const backGrad = ctx.createLinearGradient(0, baseY - 110, 0, baseY);
      backGrad.addColorStop(0, '#6dc09c');
      backGrad.addColorStop(1, '#479175');
      this.cachedBackHillGrad = backGrad;

      const frontGrad = ctx.createLinearGradient(0, baseY - 78, 0, baseY);
      frontGrad.addColorStop(0, '#5dc077');
      frontGrad.addColorStop(1, '#398b58');
      this.cachedFrontHillGrad = frontGrad;
    }

    if (Math.abs(this.cachedSunX - sunX) > 2) {
      this.cachedSunX = sunX;
      const sunY = 122;
      const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 185);
      halo.addColorStop(0, 'rgba(255, 252, 224, 0.96)');
      halo.addColorStop(0.22, 'rgba(255, 236, 166, 0.52)');
      halo.addColorStop(0.58, 'rgba(255, 218, 138, 0.16)');
      halo.addColorStop(1, 'rgba(255, 218, 138, 0)');
      this.cachedSunHalo = halo;
    }
  }

  public renderSkyAndScenery(
    ctx: CanvasRenderingContext2D,
    worldWidth: number = GAME_SETTINGS.worldWidth
  ): void {
    const sunX = worldWidth * 0.78;
    this.ensureCachedGradients(ctx, sunX);
    const w = worldWidth;
    const h = GAME_SETTINGS.playableHeight;

    // 1. Dynamic sky gradient spanning full viewport width
    const idxA = Math.floor(this.skyCycle) % SKY_PALETTES.length;
    const idxB = (idxA + 1) % SKY_PALETTES.length;
    const blend = this.skyCycle - Math.floor(this.skyCycle);
    const pA = SKY_PALETTES[idxA];
    const pB = SKY_PALETTES[idxB];

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, rgbStr(pA.top, pB.top, blend));
    skyGrad.addColorStop(0.44, rgbStr(pA.mid, pB.mid, blend));
    skyGrad.addColorStop(0.78, rgbStr(pA.low, pB.low, blend));
    skyGrad.addColorStop(1, rgbStr(pA.horizon, pB.horizon, blend));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-30, -30, w + 60, h + 45);

    // Subtle lower horizon haze
    ctx.fillStyle = this.cachedHorizonMist!;
    ctx.fillRect(-30, h - 240, w + 60, 240);

    // 2. Warm sunlit glow & dual volumetric sunbeams
    this.renderSun(ctx, sunX);

    // 3. Far wispy clouds + distant gliding bird silhouettes
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      if (c.layer === 0 && c.x > -140 && c.x < w + 140) {
        this.drawCloud(ctx, c);
      }
    }
    this.renderDistantBirds(ctx, w);

    // 4. Dual-depth sculpted alpine mountain silhouettes
    this.renderFarMountains(ctx, w);
    this.renderNearMountains(ctx, w);

    // 5. Mid-ground breathing cumulus clouds
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      if (c.layer === 1 && c.x > -140 && c.x < w + 140) {
        this.drawCloud(ctx, c);
      }
    }

    // Soft atmospheric valley mist separating mountains from verdant hills
    ctx.fillStyle = this.cachedValleyMist!;
    ctx.fillRect(-30, h - 125, w + 60, 105);

    // 6. Low drifting valley clouds
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      if (c.layer === 2 && c.x > -140 && c.x < w + 140) {
        this.drawCloud(ctx, c);
      }
    }

    // 7. Rolling verdant hills with distant pines & animated sky-meadow windmills
    this.renderHills(ctx, w);

    // 8. Floating sunlit pollen/dust motes
    this.renderMotes(ctx, w);
  }

  public renderGround(
    ctx: CanvasRenderingContext2D,
    worldWidth: number = GAME_SETTINGS.worldWidth
  ): void {
    this.ensureCachedGradients(ctx, worldWidth * 0.78);
    const w = worldWidth;
    const y = GAME_SETTINGS.playableHeight;
    const gh = GAME_SETTINGS.groundHeight;

    // Rich terracotta-earth base spanning edge-to-edge (+ overscan for screen shake)
    ctx.fillStyle = this.cachedDirtGrad!;
    ctx.fillRect(-30, y + 18, w + 60, gh + 20);

    // Subtle stone-brick & pebble strata scrolling beneath the turf
    for (let gx = -this.groundOffset - 48; gx < w + 64; gx += 48) {
      ctx.fillStyle = 'rgba(255, 224, 178, 0.14)';
      ctx.beginPath();
      ctx.roundRect(gx + 5, y + 34, 18, 9, 4);
      ctx.roundRect(gx + 28, y + 54, 15, 8, 4);
      ctx.fill();

      ctx.fillStyle = 'rgba(66, 39, 18, 0.28)';
      ctx.beginPath();
      ctx.ellipse(gx + 14, y + 43, 10, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(gx + 36, y + 63, 8.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cast shadow directly beneath turf overhang
    ctx.fillStyle = 'rgba(42, 24, 10, 0.22)';
    ctx.fillRect(-30, y + 24, w + 60, 5);

    // Lush meadow grass top strip
    ctx.fillStyle = this.cachedGrassGrad!;
    ctx.fillRect(-30, y, w + 60, 24);

    // Diagonal sunlit grass chevrons, wildflowers, and scalloped turf edge
    for (let gx = -this.groundOffset - 48; gx < w + 64; gx += 48) {
      ctx.fillStyle = 'rgba(225, 255, 174, 0.36)';
      ctx.beginPath();
      ctx.moveTo(gx, y + 2);
      ctx.lineTo(gx + 17, y + 2);
      ctx.lineTo(gx + 9, y + 22);
      ctx.lineTo(gx - 8, y + 22);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(gx + 27, y + 10, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(gx + 27, y + 10, 1.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe58f';
      ctx.beginPath();
      ctx.arc(gx + 40, y + 15, 1.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#318a42';
      ctx.beginPath();
      ctx.arc(gx + 12, y + 23, 6.2, 0, Math.PI);
      ctx.arc(gx + 36, y + 23, 5.2, 0, Math.PI);
      ctx.fill();
    }

    // Sunlit top rim highlight
    ctx.fillStyle = 'rgba(255, 255, 224, 0.6)';
    ctx.fillRect(-30, y + 2, w + 60, 3);

    // Crisp horizon line border
    ctx.strokeStyle = '#182b45';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-30, y);
    ctx.lineTo(w + 30, y);
    ctx.stroke();

    // Trim line separating grass from soil
    ctx.strokeStyle = 'rgba(24, 43, 69, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, y + 24);
    ctx.lineTo(w + 30, y + 24);
    ctx.stroke();
  }

  private renderSun(ctx: CanvasRenderingContext2D, sunX: number): void {
    const sunY = 122;

    ctx.save();
    ctx.fillStyle = this.cachedSunHalo!;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 185, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(sunX, sunY);
    ctx.save();
    ctx.rotate(this.time * 0.05);
    ctx.fillStyle = 'rgba(255, 249, 218, 0.11)';
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-15, -145);
      ctx.lineTo(15, -145);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-this.time * 0.03 + 0.2);
    ctx.fillStyle = 'rgba(255, 244, 196, 0.075)';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-7, -162);
      ctx.lineTo(7, -162);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const coronaScale = 1 + Math.sin(this.time * 1.6) * 0.035;
    ctx.fillStyle = 'rgba(255, 250, 214, 0.4)';
    ctx.beginPath();
    ctx.arc(0, 0, 39 * coronaScale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffbe0';
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private renderDistantBirds(ctx: CanvasRenderingContext2D, worldWidth: number): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(38, 76, 122, 0.42)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      if (b.x < -30 || b.x > worldWidth + 30) continue;
      const flap = Math.sin(b.wingPhase) * 3.8 * b.scale;
      const span = 8.5 * b.scale;
      ctx.lineWidth = Math.max(1.2, 1.8 * b.scale);

      ctx.beginPath();
      ctx.moveTo(b.x - span, b.y - flap);
      ctx.quadraticCurveTo(b.x - span * 0.45, b.y - 2.6 * b.scale - flap * 0.4, b.x, b.y);
      ctx.quadraticCurveTo(b.x + span * 0.45, b.y - 2.6 * b.scale - flap * 0.4, b.x + span, b.y - flap);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCloud(ctx: CanvasRenderingContext2D, cloud: Cloud): void {
    const bobY = Math.sin(this.time * cloud.bobSpeed + cloud.bobPhase) * cloud.bobAmp;
    const breath = 1 + Math.sin(this.time * 0.65 + cloud.bobPhase) * 0.018;

    ctx.save();
    ctx.translate(cloud.x, cloud.baseY + bobY);
    ctx.scale(cloud.scale * breath, cloud.scale * (2 - breath));

    const alpha = cloud.layer === 0 ? 0.56 : cloud.layer === 2 ? 0.44 : 0.94;
    ctx.globalAlpha = alpha;

    const shadowColor = cloud.layer === 0 ? '#cee6f7' : '#b8d7ef';
    const bodyColor = '#f7fcff';
    const highlightColor = '#fffef7';

    if (cloud.variant === 0) {
      ctx.fillStyle = shadowColor;
      ctx.beginPath();
      ctx.roundRect(-48, 0, 96, 22, 11);
      ctx.fill();

      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.arc(-26, 2, 16, 0, Math.PI * 2);
      ctx.arc(-4, -9, 23, 0, Math.PI * 2);
      ctx.arc(20, -2, 18, 0, Math.PI * 2);
      ctx.arc(34, 5, 11, 0, Math.PI * 2);
      ctx.roundRect(-42, -1, 84, 18, 9);
      ctx.fill();

      ctx.fillStyle = highlightColor;
      ctx.beginPath();
      ctx.arc(-2, -11, 18, 0, Math.PI * 2);
      ctx.arc(20, -4, 13, 0, Math.PI * 2);
      ctx.fill();
    } else if (cloud.variant === 1) {
      ctx.fillStyle = shadowColor;
      ctx.beginPath();
      ctx.roundRect(-44, 2, 88, 20, 10);
      ctx.fill();

      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.arc(-22, 3, 15, 0, Math.PI * 2);
      ctx.arc(-6, -7, 19, 0, Math.PI * 2);
      ctx.arc(14, -10, 21, 0, Math.PI * 2);
      ctx.arc(30, 3, 13, 0, Math.PI * 2);
      ctx.roundRect(-38, 0, 76, 17, 8.5);
      ctx.fill();

      ctx.fillStyle = highlightColor;
      ctx.beginPath();
      ctx.arc(15, -12, 16, 0, Math.PI * 2);
      ctx.arc(-6, -9, 13, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = shadowColor;
      ctx.beginPath();
      ctx.roundRect(-40, 3, 80, 15, 7.5);
      ctx.fill();

      ctx.fillStyle = highlightColor;
      ctx.beginPath();
      ctx.arc(-16, 2, 12, 0, Math.PI * 2);
      ctx.arc(3, -4, 16, 0, Math.PI * 2);
      ctx.arc(21, 2, 12, 0, Math.PI * 2);
      ctx.roundRect(-34, 1, 68, 13, 6.5);
      ctx.fill();
    }

    ctx.restore();
  }

  private renderFarMountains(ctx: CanvasRenderingContext2D, worldWidth: number): void {
    const tw = LANDSCAPE_TILE_W;
    const baseY = GAME_SETTINGS.playableHeight;
    const edgeY = baseY - 102;
    const tiles = Math.ceil((worldWidth + tw) / tw) + 1;

    ctx.save();
    ctx.fillStyle = this.cachedFarMtnGrad!;
    ctx.beginPath();
    ctx.moveTo(-this.farMountainOffset - tw, baseY);
    for (let copy = -1; copy < tiles; copy++) {
      const ox = copy * tw - this.farMountainOffset;
      ctx.lineTo(ox, edgeY);
      ctx.lineTo(ox + 108, baseY - 210);
      ctx.lineTo(ox + 212, baseY - 132);
      ctx.lineTo(ox + 338, baseY - 228);
      ctx.lineTo(ox + 425, baseY - 146);
      ctx.lineTo(ox + tw, edgeY);
    }
    ctx.lineTo(tiles * tw - this.farMountainOffset, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private renderNearMountains(ctx: CanvasRenderingContext2D, worldWidth: number): void {
    const tw = LANDSCAPE_TILE_W;
    const baseY = GAME_SETTINGS.playableHeight;
    const edgeY = baseY - 78;
    const tiles = Math.ceil((worldWidth + tw) / tw) + 1;

    ctx.save();
    ctx.fillStyle = this.cachedNearMtnGrad!;
    ctx.beginPath();
    ctx.moveTo(-this.nearMountainOffset - tw, baseY);
    for (let copy = -1; copy < tiles; copy++) {
      const ox = copy * tw - this.nearMountainOffset;
      ctx.lineTo(ox, edgeY);
      ctx.lineTo(ox + 78, baseY - 156);
      ctx.lineTo(ox + 172, baseY - 94);
      ctx.lineTo(ox + 268, baseY - 190);
      ctx.lineTo(ox + 378, baseY - 108);
      ctx.lineTo(ox + 436, baseY - 146);
      ctx.lineTo(ox + tw, edgeY);
    }
    ctx.lineTo(tiles * tw - this.nearMountainOffset, baseY);
    ctx.closePath();
    ctx.fill();

    for (let copy = -1; copy < tiles; copy++) {
      const ox = copy * tw - this.nearMountainOffset;

      ctx.fillStyle = 'rgba(54, 92, 138, 0.22)';
      ctx.beginPath();
      ctx.moveTo(ox + 268, baseY - 190);
      ctx.lineTo(ox + 172, baseY - 94);
      ctx.lineTo(ox + 252, baseY - 94);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(ox + 78, baseY - 156);
      ctx.lineTo(ox, edgeY);
      ctx.lineTo(ox + 70, edgeY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 251, 238, 0.56)';
      ctx.beginPath();
      ctx.moveTo(ox + 268, baseY - 190);
      ctx.lineTo(ox + 248, baseY - 160);
      ctx.lineTo(ox + 265, baseY - 166);
      ctx.lineTo(ox + 286, baseY - 158);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(ox + 78, baseY - 156);
      ctx.lineTo(ox + 62, baseY - 130);
      ctx.lineTo(ox + 79, baseY - 135);
      ctx.lineTo(ox + 93, baseY - 129);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private renderHills(ctx: CanvasRenderingContext2D, worldWidth: number): void {
    const tw = LANDSCAPE_TILE_W;
    const baseY = GAME_SETTINGS.playableHeight;
    const backEdgeY = baseY - 52;
    const frontEdgeY = baseY - 30;
    const tiles = Math.ceil((worldWidth + tw) / tw) + 1;

    ctx.save();

    // Seamless back rolling emerald ridge across any viewport width
    ctx.fillStyle = this.cachedBackHillGrad!;
    ctx.beginPath();
    ctx.moveTo(-this.hillOffset - tw, baseY);
    ctx.lineTo(-this.hillOffset - tw, backEdgeY);
    for (let copy = -1; copy < tiles; copy++) {
      const ox = copy * tw - this.hillOffset;
      ctx.bezierCurveTo(ox + 80, baseY - 96, ox + 160, baseY - 96, ox + 240, backEdgeY);
      ctx.bezierCurveTo(ox + 320, baseY - 16, ox + 400, baseY - 92, ox + tw, backEdgeY);
    }
    ctx.lineTo(tiles * tw - this.hillOffset, baseY);
    ctx.closePath();
    ctx.fill();

    // Charming hilltop windmills
    for (let copy = -1; copy < tiles; copy++) {
      const ox = copy * tw - this.hillOffset;
      this.drawHillWindmill(ctx, ox + 122, baseY - 82);
    }

    // Seamless front sunlit meadow hills
    ctx.fillStyle = this.cachedFrontHillGrad!;
    ctx.beginPath();
    ctx.moveTo(-this.hillOffset - tw, baseY);
    ctx.lineTo(-this.hillOffset - tw, frontEdgeY);
    for (let copy = -1; copy < tiles; copy++) {
      const ox = copy * tw - this.hillOffset;
      ctx.bezierCurveTo(ox + 62, baseY - 62, ox + 132, baseY - 62, ox + 200, frontEdgeY);
      ctx.bezierCurveTo(ox + 280, baseY - 4, ox + 382, baseY - 72, ox + tw, frontEdgeY);
    }
    ctx.lineTo(tiles * tw - this.hillOffset, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(202, 248, 174, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-this.hillOffset - tw, frontEdgeY);
    for (let copy = -1; copy < tiles; copy++) {
      const ox = copy * tw - this.hillOffset;
      ctx.bezierCurveTo(ox + 62, baseY - 62, ox + 132, baseY - 62, ox + 200, frontEdgeY);
      ctx.bezierCurveTo(ox + 280, baseY - 4, ox + 382, baseY - 72, ox + tw, frontEdgeY);
    }
    ctx.stroke();

    const trees = [
      { x: 70, y: baseY - 48, s: 0.98 },
      { x: 88, y: baseY - 51, s: 0.78 },
      { x: 362, y: baseY - 46, s: 1.04 },
      { x: 382, y: baseY - 50, s: 0.86 },
      { x: 400, y: baseY - 43, s: 0.7 },
    ];
    for (let copy = -1; copy < tiles; copy++) {
      const ox = copy * tw - this.hillOffset;
      for (const t of trees) {
        const tx = ox + t.x;
        const ty = t.y;
        ctx.fillStyle = '#2e7552';
        ctx.beginPath();
        ctx.moveTo(tx, ty - 21 * t.s);
        ctx.lineTo(tx - 8 * t.s, ty);
        ctx.lineTo(tx + 8 * t.s, ty);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#429968';
        ctx.beginPath();
        ctx.moveTo(tx, ty - 21 * t.s);
        ctx.lineTo(tx, ty);
        ctx.lineTo(tx + 8 * t.s, ty);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawHillWindmill(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = '#f5ead6';
    ctx.beginPath();
    ctx.moveTo(-4, -15);
    ctx.lineTo(4, -15);
    ctx.lineTo(6.5, 4);
    ctx.lineTo(-6.5, 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d96b43';
    ctx.beginPath();
    ctx.arc(0, -15, 4.8, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.translate(0, -14);
    ctx.rotate(this.time * 0.9);
    ctx.strokeStyle = 'rgba(74, 96, 118, 0.75)';
    ctx.lineWidth = 1.4;
    ctx.fillStyle = 'rgba(255, 250, 238, 0.85)';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -13);
      ctx.stroke();
      ctx.fillRect(1, -12, 3.2, 8);
    }

    ctx.restore();
  }

  private renderMotes(ctx: CanvasRenderingContext2D, worldWidth: number): void {
    ctx.save();
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      if (m.x < -10 || m.x > worldWidth + 10) continue;
      const twinkle = 0.22 + 0.38 * (0.5 + 0.5 * Math.sin(this.time * 2.5 + m.phase));
      ctx.fillStyle = `rgba(255, 250, 220, ${twinkle})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
