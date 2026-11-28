import type { AudioEngine } from './AudioEngine';

const URL = `${import.meta.env.BASE_URL}audio/music/cozy-loop.mp3`;

/**
 * Background loop ("cozy-loop.mp3", original, see public/audio/CREDITS.md). Starts after the first tap,
 * fades in, loops forever on the music bus. The bus handles the toggle, ducking and the celebration swell.
 */
export class Music {
  private started = false;
  private source: AudioBufferSourceNode | null = null;
  /** Number of loop buffers fetched and playing. Exposed for tests. */
  playing = false;

  constructor(private readonly audio: AudioEngine) {}

  async start(): Promise<void> {
    const { ctx, musicBus } = this.audio;
    if (this.started || !ctx || !musicBus) return;
    this.started = true;
    try {
      const res = await fetch(URL);
      if (!res.ok) throw new Error(String(res.status));
      const buffer = await ctx.decodeAudioData(await res.arrayBuffer());
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(musicBus);
      source.start();
      this.source = source;
      this.playing = true;
      const t = ctx.currentTime;
      musicBus.gain.cancelScheduledValues(t);
      musicBus.gain.setValueAtTime(0, t);
      musicBus.gain.linearRampToValueAtTime(this.audio.musicTarget(), t + 3);
    } catch {
      this.started = false; // try again on the next tap; the game works without music
    }
  }

  stop(): void {
    this.source?.stop();
    this.source = null;
    this.playing = false;
    this.started = false;
  }
}
