import { BackgroundMusic } from './BackgroundMusic';

type AudioContextCtor = typeof AudioContext;

/**
 * Shared singleton audio state so background music starts once on page load,
 * unlocks seamlessly on the first gesture if blocked by browser autoplay policy,
 * and plays continuously without restarting or duplicating across React re-renders
 * or game state transitions.
 */
let sharedCtx: AudioContext | null = null;
const sharedMusic = new BackgroundMusic();
let unlockAttached = false;
let stateListenerAttached = false;
let unloadAttached = false;

function getOrCreateSharedContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  try {
    if (!sharedCtx) {
      const AudioCtx: AudioContextCtor | undefined =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
      if (!AudioCtx) return null;
      sharedCtx = new AudioCtx();
    }

    if (!stateListenerAttached && sharedCtx) {
      stateListenerAttached = true;
      sharedCtx.addEventListener('statechange', () => {
        if (sharedCtx && sharedCtx.state === 'running') {
          sharedMusic.onContextRunning();
          detachUnlockListeners();
        }
      });
    }

    if (!unloadAttached) {
      unloadAttached = true;
      window.addEventListener('pagehide', disposeSharedAudio);
    }

    return sharedCtx;
  } catch {
    return null;
  }
}

function handleFirstGestureUnlock(): void {
  const ctx = getOrCreateSharedContext();
  if (!ctx) return;

  if (!sharedMusic.isStarted()) {
    sharedMusic.start(ctx);
  }

  if (ctx.state === 'suspended') {
    void ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running') {
          sharedMusic.onContextRunning();
          detachUnlockListeners();
        }
      })
      .catch(() => {});
  } else if (ctx.state === 'running') {
    sharedMusic.onContextRunning();
    detachUnlockListeners();
  }
}

function attachUnlockListeners(): void {
  if (typeof window === 'undefined' || unlockAttached) return;
  unlockAttached = true;
  const opts: AddEventListenerOptions = { capture: true, passive: true };
  window.addEventListener('pointerdown', handleFirstGestureUnlock, opts);
  window.addEventListener('touchstart', handleFirstGestureUnlock, opts);
  window.addEventListener('mousedown', handleFirstGestureUnlock, opts);
  window.addEventListener('keydown', handleFirstGestureUnlock, opts);
}

function detachUnlockListeners(): void {
  if (typeof window === 'undefined' || !unlockAttached) return;
  unlockAttached = false;
  const opts: EventListenerOptions = { capture: true };
  window.removeEventListener('pointerdown', handleFirstGestureUnlock, opts);
  window.removeEventListener('touchstart', handleFirstGestureUnlock, opts);
  window.removeEventListener('mousedown', handleFirstGestureUnlock, opts);
  window.removeEventListener('keydown', handleFirstGestureUnlock, opts);
}

export function disposeSharedAudio(): void {
  detachUnlockListeners();
  sharedMusic.stop();
  if (sharedCtx) {
    const ctxToClose = sharedCtx;
    sharedCtx = null;
    stateListenerAttached = false;
    void ctxToClose.close().catch(() => {});
  }
}

/**
 * Starts SKY HOPPER's continuous background soundtrack automatically when permitted,
 * or arms invisible first-gesture autoplay unlock if suspended by browser policy.
 * Idempotent across React StrictMode re-renders and screen transitions.
 */
export function startContinuousBackgroundMusic(): void {
  const ctx = getOrCreateSharedContext();
  if (!ctx) return;

  if (!sharedMusic.isStarted()) {
    sharedMusic.start(ctx);
  }

  if (ctx.state === 'running') {
    sharedMusic.onContextRunning();
    detachUnlockListeners();
  } else if (ctx.state === 'suspended') {
    attachUnlockListeners();
  }
}

export function getAudioStatus(): {
  hasContext: boolean;
  contextState: AudioContextState | 'unavailable';
  musicStarted: boolean;
} {
  return {
    hasContext: sharedCtx !== null,
    contextState: sharedCtx ? sharedCtx.state : 'unavailable',
    musicStarted: sharedMusic.isStarted(),
  };
}

/**
 * Procedural Web Audio API synthesizer for SKY HOPPER gameplay SFX + shared continuous music.
 * Runs automatically without requiring user mute/toggle controls.
 */
export class AudioManager {
  private noiseBuffer: AudioBuffer | null = null;
  private lastCollisionAtMs = 0;
  private lastNewBestAtMs = 0;

  public unlock(): void {
    startContinuousBackgroundMusic();
  }

  private ensureContext(): AudioContext | null {
    const ctx = getOrCreateSharedContext();
    if (!ctx) return null;

    if (!sharedMusic.isStarted()) {
      sharedMusic.start(ctx);
    }

    if (ctx.state === 'suspended') {
      attachUnlockListeners();
      void ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running') {
            sharedMusic.onContextRunning();
            detachUnlockListeners();
          }
        })
        .catch(() => {});
    }

    return ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Soft feathered whoosh + buoyant upward pitch chirp with subtle organic variation.
   */
  public playFlap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const jitter = 0.94 + Math.random() * 0.12;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(290 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(520 * jitter, now + 0.085);
      osc.frequency.exponentialRampToValueAtTime(410 * jitter, now + 0.13);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.135);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);

      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100 * jitter, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + 0.09);
      filter.Q.value = 1.4;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(0.055, now + 0.015);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.1);
    } catch {
      // Ignore Web Audio runtime failures
    }
  }

  /**
   * Bright two-note sunlit bell chime when clearing an obstacle.
   */
  public playScore(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [
        { freq: 784.0, start: 0, dur: 0.14, vol: 0.13 },
        { freq: 1046.5, start: 0.065, dur: 0.24, vol: 0.15 },
      ];

      for (const n of notes) {
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, now + n.start);

        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(n.freq * 2, now + n.start);

        const overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.22, now + n.start);

        gain.gain.setValueAtTime(0.001, now + n.start);
        gain.gain.linearRampToValueAtTime(n.vol, now + n.start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + n.start);
        overtone.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.02);
        overtone.stop(now + n.start + n.dur + 0.02);
      }
    } catch {
      // Ignore Web Audio runtime failures
    }
  }

  /**
   * Tactile impact thud + emotional 3.7-second descending defeat melody with automatic
   * background music ducking and strict single-trigger protection per collision.
   */
  public playCollision(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const nowMs = performance.now();
    if (nowMs - this.lastCollisionAtMs < 1400) {
      return;
    }
    this.lastCollisionAtMs = nowMs;

    // Smoothly lower background music for ~3.75 seconds while defeat theme plays
    sharedMusic.duckFor(3.75, 0.18);

    try {
      const now = ctx.currentTime;

      // 1. Immediate tactile collision thud + soft noise puff
      const thump = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(195, now);
      thump.frequency.exponentialRampToValueAtTime(52, now + 0.17);

      thumpGain.gain.setValueAtTime(0.24, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

      thump.connect(thumpGain);
      thumpGain.connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.21);

      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, now);
      filter.frequency.exponentialRampToValueAtTime(150, now + 0.15);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.15, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.18);

      // 2. Brief gentle cartoon tumble slide (0.04s -> 0.44s)
      const slide = ctx.createOscillator();
      const slideGain = ctx.createGain();
      slide.type = 'sine';
      slide.frequency.setValueAtTime(440, now + 0.04);
      slide.frequency.exponentialRampToValueAtTime(185, now + 0.42);

      slideGain.gain.setValueAtTime(0.001, now + 0.04);
      slideGain.gain.linearRampToValueAtTime(0.075, now + 0.08);
      slideGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

      slide.connect(slideGain);
      slideGain.connect(ctx.destination);
      slide.start(now + 0.04);
      slide.stop(now + 0.46);

      // 3. Emotional, bittersweet ~3.6s felt-piano & warm pad resolution
      const defeatMotif = [
        { freq: 392.0, start: 0.22, dur: 0.65, vol: 0.14 }, // G4
        { freq: 349.23, start: 0.72, dur: 0.65, vol: 0.13 }, // F4
        { freq: 311.13, start: 1.24, dur: 0.78, vol: 0.135 }, // Eb4
        { freq: 293.66, start: 1.88, dur: 0.75, vol: 0.125 }, // D4
        { freq: 261.63, start: 2.48, dur: 1.35, vol: 0.14 }, // C4 peaceful resolve
      ];

      for (const n of defeatMotif) {
        const toneFilter = ctx.createBiquadFilter();
        toneFilter.type = 'lowpass';
        toneFilter.frequency.setValueAtTime(1600, now + n.start);
        toneFilter.frequency.exponentialRampToValueAtTime(640, now + n.start + n.dur);

        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.freq, now + n.start);

        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(n.freq * 2, now + n.start);
        const overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.14, now + n.start);

        gain.gain.setValueAtTime(0.0001, now + n.start);
        gain.gain.linearRampToValueAtTime(n.vol, now + n.start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + n.start + n.dur);

        osc.connect(toneFilter);
        overtone.connect(overtoneGain);
        overtoneGain.connect(toneFilter);
        toneFilter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + n.start);
        overtone.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.04);
        overtone.stop(now + n.start + n.dur + 0.04);
      }

      // Soft sustained warm pad bed resolving gently from Fm7 -> Cmaj7 (0.25s -> 3.85s)
      const padNotes = [
        { freq: 130.81, start: 0.25, dur: 3.55, vol: 0.055 },
        { freq: 174.61, start: 0.25, dur: 1.95, vol: 0.04 },
        { freq: 196.0, start: 2.15, dur: 1.7, vol: 0.045 },
      ];
      for (const p of padNotes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, now + p.start);
        gain.gain.setValueAtTime(0.0001, now + p.start);
        gain.gain.linearRampToValueAtTime(p.vol, now + p.start + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + p.start + p.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + p.start);
        osc.stop(now + p.start + p.dur + 0.05);
      }
    } catch {
      // Ignore Web Audio runtime failures
    }
  }

  public restoreMusicSmoothly(): void {
    sharedMusic.restoreSmoothly(0.75);
  }

  /**
   * Crisp wooden arcade click for UI buttons.
   */
  public playButtonClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    } catch {
      // Ignore Web Audio runtime failures
    }
  }

  /**
   * Unique celebratory sound effect for Bronze (20), Silver (50), and Diamond (100) milestones.
   */
  public playMedalCelebration(tier: 'bronze' | 'silver' | 'diamond'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      const sequence =
        tier === 'bronze'
          ? [
              { freq: 523.25, start: 0, dur: 0.22, vol: 0.14, wave: 'triangle' as OscillatorType },
              { freq: 659.25, start: 0.08, dur: 0.24, vol: 0.14, wave: 'triangle' as OscillatorType },
              { freq: 783.99, start: 0.16, dur: 0.36, vol: 0.15, wave: 'triangle' as OscillatorType },
              { freq: 1046.5, start: 0.26, dur: 0.52, vol: 0.16, wave: 'sine' as OscillatorType },
            ]
          : tier === 'silver'
            ? [
                { freq: 587.33, start: 0, dur: 0.22, vol: 0.13, wave: 'triangle' as OscillatorType },
                { freq: 739.99, start: 0.075, dur: 0.24, vol: 0.14, wave: 'triangle' as OscillatorType },
                { freq: 880.0, start: 0.15, dur: 0.26, vol: 0.15, wave: 'sine' as OscillatorType },
                { freq: 1174.66, start: 0.23, dur: 0.42, vol: 0.16, wave: 'sine' as OscillatorType },
                { freq: 1479.98, start: 0.32, dur: 0.6, vol: 0.13, wave: 'sine' as OscillatorType },
              ]
            : [
                { freq: 523.25, start: 0, dur: 0.24, vol: 0.13, wave: 'triangle' as OscillatorType },
                { freq: 783.99, start: 0.07, dur: 0.26, vol: 0.14, wave: 'triangle' as OscillatorType },
                { freq: 987.77, start: 0.14, dur: 0.28, vol: 0.14, wave: 'sine' as OscillatorType },
                { freq: 1174.66, start: 0.21, dur: 0.34, vol: 0.15, wave: 'sine' as OscillatorType },
                { freq: 1318.51, start: 0.28, dur: 0.44, vol: 0.16, wave: 'sine' as OscillatorType },
                { freq: 1567.98, start: 0.36, dur: 0.58, vol: 0.15, wave: 'sine' as OscillatorType },
                { freq: 2093.0, start: 0.45, dur: 0.78, vol: 0.12, wave: 'sine' as OscillatorType },
              ];

      for (const n of sequence) {
        const osc = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const gain = ctx.createGain();
        const shimmerGain = ctx.createGain();

        osc.type = n.wave;
        osc.frequency.setValueAtTime(n.freq, now + n.start);

        shimmer.type = 'sine';
        shimmer.frequency.setValueAtTime(n.freq * 2, now + n.start);
        shimmerGain.gain.setValueAtTime(tier === 'diamond' ? 0.28 : 0.18, now + n.start);

        gain.gain.setValueAtTime(0.0001, now + n.start);
        gain.gain.linearRampToValueAtTime(n.vol, now + n.start + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + n.start + n.dur);

        osc.connect(gain);
        shimmer.connect(shimmerGain);
        shimmerGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + n.start);
        shimmer.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.04);
        shimmer.stop(now + n.start + n.dur + 0.04);
      }
    } catch {
      // Ignore Web Audio runtime failures
    }
  }

  /**
   * Short, crisp ascending chime when setting a new personal best score.
   */
  public playNewBest(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const nowMs = performance.now();
    if (nowMs - this.lastNewBestAtMs < 600) {
      return;
    }
    this.lastNewBestAtMs = nowMs;

    try {
      const now = ctx.currentTime;
      const chord = [659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        const start = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.12, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.28);
      });
    } catch {
      // Ignore Web Audio runtime failures
    }
  }
}
