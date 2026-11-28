const NOTES = [261.63, 293.66, 329.63, 392, 440];
const MASTER = 0.8;
const MUSIC_KEY = 'raeDoor.music';

export const MUSIC_LEVEL = 0.18;
export const MUSIC_DUCKED = 0.06;
export const MUSIC_SWELL = 0.3;

export class AudioEngine {
  ctx: AudioContext | null = null;
  unlocked = false;
  muted = false;
  musicOn = true;
  /** Narration and sfx go through `master`; music has its own bus so it can duck and be toggled. */
  master: GainNode | null = null;
  musicBus: GainNode | null = null;
  private ducked = false;
  private swelling = false;
  private swellTimer = 0;

  constructor() {
    try {
      this.musicOn = localStorage.getItem(MUSIC_KEY) !== 'off';
    } catch {
      /* private mode: default on */
    }
  }

  unlock(): void {
    const Ctor = window.AudioContext;
    if (!Ctor) return;
    if (!this.ctx) {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : MASTER;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0;
      this.musicBus.connect(this.master);
    }
    void this.ctx.resume();
    const buf = this.ctx.createBuffer(1, 1, 22050);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.master ?? this.ctx.destination);
    try {
      src.start();
    } catch {
      /* already started */
    }
    this.unlocked = true;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : MASTER;
  }

  setMusicOn(on: boolean): void {
    this.musicOn = on;
    try {
      localStorage.setItem(MUSIC_KEY, on ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    this.applyMusicLevel(0.4);
  }

  /** Lower the music while the narrator speaks. */
  duck(on: boolean): void {
    if (this.ducked === on) return;
    this.ducked = on;
    this.applyMusicLevel(on ? 0.15 : 0.6);
  }

  /** A short lift for the celebration. */
  swell(ms = 7000): void {
    this.swelling = true;
    this.applyMusicLevel(1.2);
    window.clearTimeout(this.swellTimer);
    this.swellTimer = window.setTimeout(() => {
      this.swelling = false;
      this.applyMusicLevel(2.5);
    }, ms);
  }

  musicTarget(): number {
    if (!this.musicOn) return 0;
    if (this.ducked) return MUSIC_DUCKED;
    return this.swelling ? MUSIC_SWELL : MUSIC_LEVEL;
  }

  private applyMusicLevel(seconds: number): void {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    const g = this.musicBus.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(this.musicTarget(), t + seconds);
  }

  /** C-major pentatonic xylophone. Step 0–4 is the low set, 5–9 the octave. */
  playNote(step: number): void {
    if (!this.ctx || !this.unlocked || this.muted || !this.master) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = NOTES[step % 5]! * (step >= 5 ? 2 : 1);
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  chime(step = 4): void {
    this.playNote(step);
  }
}
