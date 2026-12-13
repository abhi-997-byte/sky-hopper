import type { Particle, ParticleKind } from './types';

const POOL_CAPACITY = 360;

/**
 * Zero-GC fixed-capacity ring-buffer particle pool.
 * Handles flap cloud-puffs, air-gust arcs, golden score sparkles, impact feathers, rings, and +1 popups.
 */
export class ParticleSystem {
  private readonly pool: Particle[];
  private cursor = 0;

  constructor() {
    this.pool = Array.from({ length: POOL_CAPACITY }, () => ({
      active: false,
      kind: 'puff',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      rotation: 0,
      vRot: 0,
      alpha: 1,
      life: 0,
      maxLife: 0.4,
      color: '#ffffff',
      text: '',
    }));
  }

  public clear(): void {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].active = false;
    }
    this.cursor = 0;
  }

  private alloc(
    kind: ParticleKind,
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    maxLife: number,
    color: string,
    rotation = 0,
    vRot = 0,
    text = ''
  ): void {
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % POOL_CAPACITY;

    p.active = true;
    p.kind = kind;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.rotation = rotation;
    p.vRot = vRot;
    p.alpha = 1;
    p.life = 0;
    p.maxLife = maxLife;
    p.color = color;
    p.text = text;
  }

  public emitFlapPuffs(x: number, y: number): void {
    // Crisp curved down-draft gust arc beneath Pip's wing
    this.alloc(
      'gust',
      x - 4,
      y + 11,
      -52,
      36,
      11,
      0.22,
      '#fffdf7',
      0.15,
      0
    );

    // Layered soft cloud-wisp puffs
    const count = 5;
    for (let i = 0; i < count; i++) {
      const spread = (i - 2) * 0.25;
      this.alloc(
        'puff',
        x - 10 + (Math.random() - 0.5) * 9,
        y + 8 + (Math.random() - 0.5) * 6,
        -78 - Math.random() * 58 + spread * 32,
        42 + Math.random() * 64,
        3.2 + Math.random() * 4.2,
        0.3 + Math.random() * 0.16,
        i % 2 === 0 ? '#ffffff' : '#e4f5ff'
      );
    }

    // 1-2 tiny fluttering golden-cream down-feathers for handcrafted charm
    this.alloc(
      'feather',
      x - 12,
      y + 5,
      -65 - Math.random() * 45,
      18 + Math.random() * 35,
      4.2,
      0.52,
      '#ffe59e',
      Math.random() * Math.PI,
      (Math.random() - 0.5) * 9
    );
  }

  public emitScoreBurst(x: number, y: number): void {
    // Subtle celebratory glow ring
    this.alloc('ring', x, y, 0, -10, 8, 0.34, '#ffe680');

    const colors = ['#ffe169', '#ffb703', '#ffffff', '#72efdd', '#ffd166'];
    const count = 14;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.32;
      const speed = 74 + Math.random() * 124;
      this.alloc(
        i % 3 === 0 ? 'diamond' : 'sparkle',
        x + Math.cos(angle) * 8,
        y + Math.sin(angle) * 8,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 36,
        4.8 + Math.random() * 4.5,
        0.48 + Math.random() * 0.24,
        colors[i % colors.length],
        Math.random() * Math.PI,
        (Math.random() - 0.5) * 9
      );
    }

    // Floating +1 score indicator
    this.alloc(
      'scoreText',
      x + 8,
      y - 24,
      14,
      -72,
      22,
      0.78,
      '#fff5b8',
      0,
      0,
      '+1'
    );
  }

  public emitImpactBurst(x: number, y: number): void {
    // Dual expanding impact rings
    this.alloc('ring', x, y, 0, 0, 14, 0.34, '#fff7d6');
    this.alloc('ring', x, y, 0, 0, 6, 0.24, '#ffae42');

    const featherColors = ['#ff8a3d', '#ffbe42', '#fff8eb', '#e63946', '#ffd166'];
    const count = 22;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 88 + Math.random() * 185;
      this.alloc(
        i % 3 === 0 ? 'sparkle' : 'feather',
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 68,
        4.8 + Math.random() * 5.2,
        0.58 + Math.random() * 0.34,
        featherColors[i % featherColors.length],
        Math.random() * Math.PI * 2,
        (Math.random() - 0.5) * 14
      );
    }
  }

  /**
   * Launches milestone celebration particles (diagonal corner confetti, upper-sky fireworks,
   * silver starlight sparkles, or blue diamond crystal explosion) while keeping center flight lane clear.
   */
  public emitMilestoneCelebration(
    tier: 'bronze' | 'silver' | 'diamond',
    worldWidth: number,
    worldHeight: number
  ): void {
    const palette =
      tier === 'bronze'
        ? ['#ffd166', '#f4a261', '#cd7f32', '#fff3c4', '#ff9f2e']
        : tier === 'silver'
          ? ['#ffffff', '#e2e8f0', '#94a3b8', '#bae6fd', '#7dd3fc']
          : ['#ffffff', '#e0f7ff', '#7dd3fc', '#38bdf8', '#0ea5e9', '#a5f3fc'];

    const confettiPerCorner = tier === 'diamond' ? 38 : tier === 'silver' ? 30 : 24;
    const centerTargetX = worldWidth * 0.5;
    const targetY = worldHeight * 0.24;

    // 1. Diagonal confetti & sparkles launched from BOTH upper-left and upper-right corners toward center
    for (const side of [-1, 1] as const) {
      const originX = side === -1 ? 10 : worldWidth - 10;
      const originY = 14;
      const dx = centerTargetX - originX;
      const dy = targetY - originY;
      const baseAngle = Math.atan2(dy, dx);

      for (let i = 0; i < confettiPerCorner; i++) {
        const angle = baseAngle + (Math.random() - 0.5) * 0.58;
        const speed = (tier === 'diamond' ? 240 : 195) + Math.random() * 210;
        const kind =
          tier === 'diamond' && i % 4 === 0
            ? 'diamond'
            : i % 5 === 0
              ? 'sparkle'
              : 'confetti';

        this.alloc(
          kind,
          originX + (Math.random() - 0.5) * 16,
          originY + Math.random() * 18,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          kind === 'confetti' ? 6.5 + Math.random() * 4.5 : 6 + Math.random() * 5,
          1.45 + Math.random() * 0.85,
          palette[i % palette.length],
          Math.random() * Math.PI * 2,
          (Math.random() - 0.5) * 11
        );
      }
    }

    // 2. Upper-sky celebratory firework bursts (left & right upper sky)
    const burstAnchors = [
      { x: Math.max(85, worldWidth * 0.22), y: worldHeight * 0.19 },
      { x: Math.min(worldWidth - 85, worldWidth * 0.78), y: worldHeight * 0.19 },
    ];
    for (const anchor of burstAnchors) {
      this.alloc('ring', anchor.x, anchor.y, 0, 0, 10, 0.55, palette[0]);
      const rays = tier === 'diamond' ? 20 : 14;
      for (let i = 0; i < rays; i++) {
        const a = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.2;
        const spd = 75 + Math.random() * 125;
        this.alloc(
          tier === 'silver' || i % 2 === 0 ? 'sparkle' : 'diamond',
          anchor.x,
          anchor.y,
          Math.cos(a) * spd,
          Math.sin(a) * spd - 16,
          5.2 + Math.random() * 4.2,
          0.75 + Math.random() * 0.45,
          palette[(i + 1) % palette.length],
          Math.random() * Math.PI,
          (Math.random() - 0.5) * 9
        );
      }
    }

    // 3. Tier-specific signature upper-center effect
    if (tier === 'silver') {
      // Shimmering silver sparkle cascade across the upper sky
      for (let i = 0; i < 24; i++) {
        const sx = worldWidth * (0.15 + Math.random() * 0.7);
        const sy = worldHeight * (0.07 + Math.random() * 0.18);
        this.alloc(
          'sparkle',
          sx,
          sy,
          (Math.random() - 0.5) * 32,
          18 + Math.random() * 38,
          6 + Math.random() * 5,
          1.1 + Math.random() * 0.65,
          i % 2 === 0 ? '#ffffff' : '#e2e8f0',
          Math.random() * Math.PI,
          (Math.random() - 0.5) * 7
        );
      }
    } else if (tier === 'diamond') {
      // Premium blue diamond radial crystal explosion in the upper sky
      const cx = worldWidth * 0.5;
      const cy = worldHeight * 0.2;
      this.alloc('ring', cx, cy, 0, 0, 14, 0.68, '#7dd3fc');
      this.alloc('ring', cx, cy, 0, 0, 8, 0.52, '#ffffff');
      const shards = 34;
      for (let i = 0; i < shards; i++) {
        const a = (Math.PI * 2 * i) / shards + (Math.random() - 0.5) * 0.16;
        const spd = 120 + Math.random() * 210;
        this.alloc(
          i % 3 === 0 ? 'sparkle' : 'diamond',
          cx,
          cy,
          Math.cos(a) * spd,
          Math.sin(a) * spd,
          7 + Math.random() * 6,
          0.95 + Math.random() * 0.55,
          palette[i % palette.length],
          a,
          (Math.random() - 0.5) * 10
        );
      }
    }
  }

  public update(dt: number): void {
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }

      const progress = p.life / p.maxLife;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRot * dt;

      if (p.kind === 'puff') {
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.size += dt * 7.5;
        p.alpha = (1 - progress) * 0.78;
      } else if (p.kind === 'gust') {
        p.size += dt * 52;
        p.alpha = (1 - progress) * 0.72;
      } else if (p.kind === 'sparkle' || p.kind === 'diamond') {
        p.vy += 175 * dt;
        p.vx *= 0.96;
        p.alpha = 1 - progress * progress;
      } else if (p.kind === 'confetti') {
        p.vy += 210 * dt;
        p.vx *= 0.975;
        p.x += Math.sin(p.life * 9 + p.rotation) * 26 * dt;
        p.alpha = progress < 0.72 ? 0.96 : (1 - (progress - 0.72) / 0.28) * 0.96;
      } else if (p.kind === 'feather') {
        p.vy += 290 * dt;
        // Soft fluttering air resistance
        p.vx *= 0.95;
        p.x += Math.sin(p.life * 14 + p.rotation) * 18 * dt;
        p.alpha = 1 - Math.pow(progress, 1.8);
      } else if (p.kind === 'ring') {
        p.size += dt * 165;
        p.alpha = (1 - progress) * 0.82;
      } else if (p.kind === 'scoreText') {
        p.vy *= 0.92;
        p.alpha = progress < 0.62 ? 1 : 1 - (progress - 0.62) / 0.38;
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (!p.active || p.alpha <= 0.01) continue;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

      if (p.kind === 'puff') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'gust') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1.2, 3.2 * (1 - p.life / p.maxLife));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, -p.size * 0.4, p.size, Math.PI * 0.25, Math.PI * 0.78);
        ctx.stroke();
      } else if (p.kind === 'sparkle') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        const r = p.size;
        const inner = r * 0.34;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? r : inner;
          const a = (k * Math.PI) / 4;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'diamond') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const r = p.size * 0.78;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.65, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.65, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'confetti') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const flutterY = Math.max(0.28, Math.abs(Math.cos(p.life * 11 + p.rotation)));
        ctx.scale(1, flutterY);
        ctx.fillStyle = p.color;
        const w = p.size * 1.15;
        const h = p.size * 0.56;
        ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      } else if (p.kind === 'feather') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#182b45';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1.4, 4.2 * (1 - p.life / p.maxLife));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'scoreText') {
        const popScale = p.life < 0.12 ? 0.7 + (p.life / 0.12) * 0.42 : 1.04;
        ctx.translate(p.x, p.y);
        ctx.scale(popScale, popScale);
        ctx.font = '700 22px Fredoka, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4.6;
        ctx.strokeStyle = '#182b45';
        ctx.strokeText(p.text, 0, 0);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, 0, 0);
      }

      ctx.restore();
    }
  }
}
