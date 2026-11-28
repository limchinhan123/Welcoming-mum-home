const NOTES = [261.63, 293.66, 329.63, 392, 440];

export class AudioEngine {
  ctx: AudioContext | null = null;
  unlocked = false;
  muted = false;
  private master: GainNode | null = null;

  unlock(): void {
    const Ctor = window.AudioContext;
    if (!Ctor) return;
    if (!this.ctx) {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      this.master.connect(this.ctx.destination);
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
    if (this.master) this.master.gain.value = muted ? 0 : 0.8;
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
