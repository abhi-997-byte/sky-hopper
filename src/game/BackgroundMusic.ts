export interface MusicStepNote {
  freq: number;
  durSteps: number;
  velocity: number;
}

export interface ChordMeasure {
  padFreqs: number[];
  bassFreq: number;
}

/**
 * Original 8-bar (128 sixteenth-note steps @ 100 BPM = 19.2s seamless loop)
 * instrumental arrangement in C Major / F Lydian for SKY HOPPER.
 * Combines warm atmospheric pads, soft felt piano melody, playful celesta sparkles,
 * and gentle lo-fi electronic rhythm.
 */
export const MUSIC_BPM = 100;
export const STEPS_PER_BAR = 16;
export const TOTAL_BARS = 8;
export const TOTAL_STEPS = STEPS_PER_BAR * TOTAL_BARS; // 128
export const STEP_DURATION = 60 / MUSIC_BPM / 4; // 0.15s per 16th note
export const MUSIC_TARGET_GAIN = 0.24;
export const MUSIC_FADE_IN_SECONDS = 1.85;

// Note frequency helpers (A4 = 440Hz)
const N = {
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
} as const;

export const CHORD_PROGRESSION: ChordMeasure[] = [
  // Bar 1-2: Cmaj9 (open sunlit sky)
  { bassFreq: N.C3, padFreqs: [N.C4, N.E4, N.G4, N.B4, N.D5] },
  { bassFreq: N.C3, padFreqs: [N.C4, N.E4, N.G4, N.B4, N.D5] },
  // Bar 3-4: G6/B (gentle horizon lift)
  { bassFreq: N.B2, padFreqs: [N.B3, N.D4, N.G4, N.B4, N.E5] },
  { bassFreq: N.B2, padFreqs: [N.B3, N.D4, N.G4, N.B4, N.E5] },
  // Bar 5-6: Am9 (dreamy adventure)
  { bassFreq: N.A2, padFreqs: [N.A3, N.C4, N.E4, N.G4, N.B4] },
  { bassFreq: N.A2, padFreqs: [N.A3, N.C4, N.E4, N.G4, N.B4] },
  // Bar 7: Fmaj9 (warm cloud glow)
  { bassFreq: N.F2, padFreqs: [N.F3, N.A3, N.C4, N.E4, N.G4] },
  // Bar 8: G9sus4 (airy turnaround back to Cmaj9)
  { bassFreq: N.G2, padFreqs: [N.G3, N.C4, N.D4, N.F4, N.A4] },
];

// Soft piano melody events mapped by 16th-note step index (0..127)
export const PIANO_MELODY: Record<number, MusicStepNote> = {
  // Bar 1 (0..15)
  0: { freq: N.E5, durSteps: 4, velocity: 0.78 },
  4: { freq: N.G5, durSteps: 4, velocity: 0.84 },
  8: { freq: N.D5, durSteps: 4, velocity: 0.72 },
  12: { freq: N.C5, durSteps: 4, velocity: 0.75 },

  // Bar 2 (16..31)
  16: { freq: N.D5, durSteps: 3, velocity: 0.74 },
  19: { freq: N.E5, durSteps: 5, velocity: 0.82 },
  24: { freq: N.G5, durSteps: 6, velocity: 0.86 },

  // Bar 3 (32..47)
  32: { freq: N.D5, durSteps: 4, velocity: 0.76 },
  36: { freq: N.G5, durSteps: 4, velocity: 0.84 },
  40: { freq: N.E5, durSteps: 4, velocity: 0.78 },
  44: { freq: N.D5, durSteps: 4, velocity: 0.72 },

  // Bar 4 (48..63)
  48: { freq: N.B4, durSteps: 4, velocity: 0.7 },
  52: { freq: N.D5, durSteps: 4, velocity: 0.75 },
  56: { freq: N.E5, durSteps: 6, velocity: 0.8 },

  // Bar 5 (64..79)
  64: { freq: N.C5, durSteps: 4, velocity: 0.76 },
  68: { freq: N.E5, durSteps: 4, velocity: 0.82 },
  72: { freq: N.G5, durSteps: 4, velocity: 0.86 },
  76: { freq: N.A5, durSteps: 4, velocity: 0.88 },

  // Bar 6 (80..95)
  80: { freq: N.G5, durSteps: 4, velocity: 0.82 },
  84: { freq: N.E5, durSteps: 4, velocity: 0.76 },
  88: { freq: N.D5, durSteps: 6, velocity: 0.72 },

  // Bar 7 (96..111)
  96: { freq: N.A4, durSteps: 4, velocity: 0.72 },
  100: { freq: N.C5, durSteps: 4, velocity: 0.78 },
  104: { freq: N.E5, durSteps: 4, velocity: 0.84 },
  108: { freq: N.G5, durSteps: 4, velocity: 0.86 },

  // Bar 8 (112..127)
  112: { freq: N.F5, durSteps: 4, velocity: 0.78 },
  116: { freq: N.E5, durSteps: 4, velocity: 0.76 },
  120: { freq: N.D5, durSteps: 8, velocity: 0.74 },
};

// Gentle piano inner chord arpeggio sprinkles (warm accompaniment)
export const PIANO_ARP: Record<number, MusicStepNote> = {
  2: { freq: N.G4, durSteps: 3, velocity: 0.36 },
  6: { freq: N.B4, durSteps: 3, velocity: 0.38 },
  10: { freq: N.E4, durSteps: 3, velocity: 0.34 },
  14: { freq: N.G4, durSteps: 3, velocity: 0.36 },

  18: { freq: N.G4, durSteps: 3, velocity: 0.36 },
  22: { freq: N.B4, durSteps: 3, velocity: 0.38 },
  26: { freq: N.D5, durSteps: 4, velocity: 0.36 },
  30: { freq: N.B4, durSteps: 2, velocity: 0.32 },

  34: { freq: N.G4, durSteps: 3, velocity: 0.36 },
  38: { freq: N.B4, durSteps: 3, velocity: 0.38 },
  42: { freq: N.G4, durSteps: 3, velocity: 0.34 },
  46: { freq: N.D4, durSteps: 2, velocity: 0.32 },

  50: { freq: N.G4, durSteps: 3, velocity: 0.35 },
  54: { freq: N.B4, durSteps: 3, velocity: 0.37 },
  58: { freq: N.G4, durSteps: 4, velocity: 0.34 },
  62: { freq: N.D5, durSteps: 2, velocity: 0.32 },

  66: { freq: N.E4, durSteps: 3, velocity: 0.35 },
  70: { freq: N.G4, durSteps: 3, velocity: 0.37 },
  74: { freq: N.B4, durSteps: 3, velocity: 0.38 },
  78: { freq: N.E4, durSteps: 2, velocity: 0.33 },

  82: { freq: N.E4, durSteps: 3, velocity: 0.35 },
  86: { freq: N.G4, durSteps: 3, velocity: 0.37 },
  90: { freq: N.B4, durSteps: 4, velocity: 0.35 },
  94: { freq: N.G4, durSteps: 2, velocity: 0.32 },

  98: { freq: N.C4, durSteps: 3, velocity: 0.35 },
  102: { freq: N.E4, durSteps: 3, velocity: 0.37 },
  106: { freq: N.G4, durSteps: 3, velocity: 0.38 },
  110: { freq: N.E4, durSteps: 2, velocity: 0.34 },

  114: { freq: N.C4, durSteps: 3, velocity: 0.35 },
  118: { freq: N.D4, durSteps: 3, velocity: 0.36 },
  122: { freq: N.A4, durSteps: 4, velocity: 0.36 },
  126: { freq: N.G4, durSteps: 2, velocity: 0.34 },
};

// Subtle playful celesta/bell twinkle notes on airy turnarounds
export const SPARKLE_NOTES: Record<number, MusicStepNote> = {
  26: { freq: N.C6, durSteps: 3, velocity: 0.48 },
  28: { freq: N.D6, durSteps: 3, velocity: 0.44 },
  30: { freq: N.E6, durSteps: 4, velocity: 0.5 },

  60: { freq: N.G5, durSteps: 2, velocity: 0.42 },
  62: { freq: N.B5, durSteps: 3, velocity: 0.46 },

  90: { freq: N.A5, durSteps: 2, velocity: 0.44 },
  92: { freq: N.G5, durSteps: 3, velocity: 0.42 },

  122: { freq: N.G5, durSteps: 2, velocity: 0.42 },
  124: { freq: N.A5, durSteps: 2, velocity: 0.44 },
  126: { freq: N.D6, durSteps: 3, velocity: 0.48 },
};

/**
 * Lookahead Web Audio instrumental background music engine for SKY HOPPER.
 * Schedules sample-accurate audio events seamlessly across an infinite 8-bar loop,
 * completely immune to React re-renders and game state changes.
 */
export class BackgroundMusic {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private filterBus: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private started = false;
  private fadedIn = false;

  public isStarted(): boolean {
    return this.started;
  }

  public start(ctx: AudioContext): void {
    if (this.started && this.ctx === ctx) {
      if (ctx.state === 'running' && !this.fadedIn) {
        this.triggerFadeIn();
      }
      return;
    }

    this.stop();
    this.ctx = ctx;

    // Warm glue bus: gentle lowpass keeps the soundtrack silky & non-fatiguing under SFX
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(5200, ctx.currentTime);
    filter.Q.setValueAtTime(0.5, ctx.currentTime);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);

    const duck = ctx.createGain();
    duck.gain.setValueAtTime(1.0, ctx.currentTime);

    filter.connect(master);
    master.connect(duck);
    duck.connect(ctx.destination);

    this.filterBus = filter;
    this.masterGain = master;
    this.duckGain = duck;
    this.currentStep = 0;
    this.nextStepTime = ctx.currentTime + 0.05;
    this.started = true;
    this.fadedIn = false;

    if (ctx.state === 'running') {
      this.triggerFadeIn();
    }

    this.schedulerTimer = window.setInterval(() => {
      this.scheduleAhead();
    }, 75);

    this.scheduleAhead();
  }

  /**
   * Temporarily lowers music volume smoothly while an emotional defeat motif plays,
   * then swells smoothly back to full level without stopping or restarting the loop.
   */
  public duckFor(durationSec = 3.7, duckLevel = 0.2): void {
    if (!this.ctx || !this.duckGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const holdUntil = now + Math.max(0.4, durationSec - 0.85);
    const restoreAt = now + Math.max(1.2, durationSec + 0.25);

    try {
      const g = this.duckGain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.05, g.value), now);
      g.linearRampToValueAtTime(duckLevel, now + 0.18);
      g.setValueAtTime(duckLevel, holdUntil);
      g.linearRampToValueAtTime(1.0, restoreAt);
    } catch {
      // Ignore Web Audio automation errors
    }
  }

  public restoreSmoothly(fadeSec = 0.75): void {
    if (!this.ctx || !this.duckGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    try {
      const g = this.duckGain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.05, g.value), now);
      g.linearRampToValueAtTime(1.0, now + fadeSec);
    } catch {
      // Ignore Web Audio automation errors
    }
  }

  public onContextRunning(): void {
    if (!this.started || !this.ctx) return;
    if (!this.fadedIn && this.ctx.state === 'running') {
      this.nextStepTime = Math.max(this.nextStepTime, this.ctx.currentTime + 0.04);
      this.triggerFadeIn();
      this.scheduleAhead();
    }
  }

  private triggerFadeIn(): void {
    if (!this.ctx || !this.masterGain || this.fadedIn) return;
    this.fadedIn = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(
      MUSIC_TARGET_GAIN,
      now + MUSIC_FADE_IN_SECONDS
    );
  }

  private scheduleAhead(): void {
    if (!this.started || !this.ctx || !this.filterBus) return;
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    // Prevent burst scheduling if browser throttled timers while tab was hidden
    if (this.nextStepTime < now - 0.35) {
      this.nextStepTime = now + 0.04;
    }

    const lookaheadHorizon = now + 0.24;
    while (this.nextStepTime < lookaheadHorizon) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      this.nextStepTime += STEP_DURATION;
      this.currentStep = (this.currentStep + 1) % TOTAL_STEPS;
    }
  }

  private scheduleStep(step: number, time: number): void {
    const stepInBar = step % STEPS_PER_BAR;
    const barIndex = Math.floor(step / STEPS_PER_BAR);

    // 1. Airy pad & warm bass swell at the start of every bar
    if (stepInBar === 0) {
      const chord = CHORD_PROGRESSION[barIndex];
      const barDuration = STEPS_PER_BAR * STEP_DURATION;
      this.playPadChord(chord.padFreqs, chord.bassFreq, time, barDuration);
    }

    // 2. Soft felt piano melody
    const melodyNote = PIANO_MELODY[step];
    if (melodyNote) {
      this.playSoftPiano(
        melodyNote.freq,
        time,
        melodyNote.durSteps * STEP_DURATION * 1.12,
        melodyNote.velocity * 0.24
      );
    }

    // 3. Soft piano inner accompaniment arpeggio
    const arpNote = PIANO_ARP[step];
    if (arpNote) {
      this.playSoftPiano(
        arpNote.freq,
        time,
        arpNote.durSteps * STEP_DURATION * 1.05,
        arpNote.velocity * 0.16
      );
    }

    // 4. Playful celesta sparkle notes
    const sparkle = SPARKLE_NOTES[step];
    if (sparkle) {
      this.playSparkleBell(
        sparkle.freq,
        time,
        sparkle.durSteps * STEP_DURATION * 1.2,
        sparkle.velocity * 0.1
      );
    }

    // 5. Gentle electronic chill pulse rhythm
    if (stepInBar === 0 || stepInBar === 10) {
      this.playSoftKick(time, stepInBar === 0 ? 0.24 : 0.16);
    }
    if (stepInBar === 4 || stepInBar === 12) {
      this.playSoftWoodTap(time, 0.055);
    }
    if (stepInBar % 2 === 1) {
      const accent = stepInBar % 4 === 3 ? 0.048 : 0.028;
      this.playAiryShaker(time, accent);
    }
  }

  private playPadChord(
    padFreqs: number[],
    bassFreq: number,
    time: number,
    duration: number
  ): void {
    if (!this.ctx || !this.filterBus) return;
    const ctx = this.ctx;

    try {
      // Warm sustained pad voices
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(920, time);
      padFilter.frequency.linearRampToValueAtTime(1320, time + duration * 0.45);
      padFilter.frequency.linearRampToValueAtTime(840, time + duration);

      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(0.0001, time);
      padGain.gain.linearRampToValueAtTime(0.075, time + duration * 0.22);
      padGain.gain.setValueAtTime(0.072, time + duration * 0.72);
      padGain.gain.linearRampToValueAtTime(0.0001, time + duration + 0.18);

      padFilter.connect(padGain);
      padGain.connect(this.filterBus);

      padFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime((idx - 2) * 3.5, time);
        osc.connect(padFilter);
        osc.start(time);
        osc.stop(time + duration + 0.22);
      });

      // Gentle warm sub-bass root
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(bassFreq, time);

      bassGain.gain.setValueAtTime(0.0001, time);
      bassGain.gain.linearRampToValueAtTime(0.16, time + 0.14);
      bassGain.gain.exponentialRampToValueAtTime(0.06, time + duration * 0.92);
      bassGain.gain.linearRampToValueAtTime(0.0001, time + duration + 0.08);

      bassOsc.connect(bassGain);
      bassGain.connect(this.filterBus);
      bassOsc.start(time);
      bassOsc.stop(time + duration + 0.12);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  private playSoftPiano(
    freq: number,
    time: number,
    duration: number,
    volume: number
  ): void {
    if (!this.ctx || !this.filterBus) return;
    const ctx = this.ctx;

    try {
      const voiceFilter = ctx.createBiquadFilter();
      voiceFilter.type = 'lowpass';
      voiceFilter.frequency.setValueAtTime(2400, time);
      voiceFilter.frequency.exponentialRampToValueAtTime(980, time + duration);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(volume, time + 0.016);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0008, volume * 0.28), time + duration * 0.55);
      env.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.08);

      // Warm fundamental + gentle hammer overtone
      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, time);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, time);
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.18, time);

      osc1.connect(voiceFilter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(voiceFilter);
      voiceFilter.connect(env);
      env.connect(this.filterBus);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + duration + 0.12);
      osc2.stop(time + duration + 0.12);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  private playSparkleBell(
    freq: number,
    time: number,
    duration: number,
    volume: number
  ): void {
    if (!this.ctx || !this.filterBus) return;
    const ctx = this.ctx;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gain);
      gain.connect(this.filterBus);
      osc.start(time);
      osc.stop(time + duration + 0.04);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  private playSoftKick(time: number, volume: number): void {
    if (!this.ctx || !this.filterBus) return;
    const ctx = this.ctx;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(108, time);
      osc.frequency.exponentialRampToValueAtTime(44, time + 0.12);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);

      osc.connect(gain);
      gain.connect(this.filterBus);
      osc.start(time);
      osc.stop(time + 0.18);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  private playSoftWoodTap(time: number, volume: number): void {
    if (!this.ctx || !this.filterBus) return;
    const ctx = this.ctx;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, time);
      osc.frequency.exponentialRampToValueAtTime(420, time + 0.032);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

      osc.connect(gain);
      gain.connect(this.filterBus);
      osc.start(time);
      osc.stop(time + 0.06);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  private playAiryShaker(time: number, volume: number): void {
    if (!this.ctx || !this.filterBus) return;
    const ctx = this.ctx;

    try {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(7200, time);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.038);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.filterBus);
      src.start(time);
      src.stop(time + 0.05);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.08);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public stop(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    }
    if (this.duckGain && this.ctx) {
      try {
        this.duckGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.duckGain.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    }
    if (this.filterBus) {
      try {
        this.filterBus.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.masterGain = null;
    this.duckGain = null;
    this.filterBus = null;
    this.started = false;
    this.fadedIn = false;
  }
}
