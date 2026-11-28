import { VOICE_SETS, setForSpeaker, type VoiceSetConfig } from '../content/voice-config';
import { keyOf, segmentsOf } from './speechText';
import type { AudioEngine } from './AudioEngine';

interface Manifest {
  voice: string;
  sentences: Record<string, string>;
  fragments: Record<string, string>;
  ms: Record<string, number>;
}

interface VoiceSet {
  cfg: VoiceSetConfig;
  manifest: Manifest | null;
}

export interface Plan {
  set: string;
  ids: string[];
  gapsMs: number[];
}

export interface SpokenLog {
  text: string;
  speaker: string;
  mode: 'clips' | 'device';
  set?: string;
  clips?: number;
}

const GAP_WORD = 70;
const GAP_NUMBER = 35;
const GAP_SENTENCE = 260;
const TENS = new Set([
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
]);
const UNITS = new Set(['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']);

/**
 * Builds the clip sequence for `text` from one manifest, or null if any piece is missing.
 * A segment uses its whole-sentence clip when one exists; otherwise it is matched greedily from
 * word and phrase fragments. Exported for tests and the coverage audit.
 */
export function planFromManifest(
  text: string,
  manifest: Manifest,
  setId = 'narrator',
): Plan | null {
  const ids: string[] = [];
  const gapsMs: number[] = [];
  const push = (id: string, gapBefore: number) => {
    ids.push(id);
    gapsMs.push(ids.length === 1 ? 0 : gapBefore);
  };
  const segments = segmentsOf(text);
  if (segments.length === 0) return null;
  for (const seg of segments) {
    const whole = manifest.sentences[keyOf(seg.tokens) + seg.end];
    if (whole) {
      push(whole, GAP_SENTENCE);
      continue;
    }
    let i = 0;
    let first = true;
    while (i < seg.tokens.length) {
      let matched = 0;
      let id: string | undefined;
      for (let len = Math.min(4, seg.tokens.length - i); len >= 1; len -= 1) {
        id = manifest.fragments[keyOf(seg.tokens.slice(i, i + len))];
        if (id) {
          matched = len;
          break;
        }
      }
      if (!id) return null;
      const prev = seg.tokens[i - 1];
      const tok = seg.tokens[i]!;
      const gap = first
        ? GAP_SENTENCE
        : prev && TENS.has(prev) && UNITS.has(tok)
          ? GAP_NUMBER
          : GAP_WORD;
      push(id, gap);
      first = false;
      i += matched;
    }
  }
  return { set: setId, ids, gapsMs };
}

/**
 * Narrator playback. Pre-rendered clips first, device speechSynthesis only when a piece is missing.
 * A new line waits for the current one to finish (the newest waiting line wins) so a cheer is never cut off.
 */
export class Narrator {
  readonly log: SpokenLog[] = [];
  private readonly sets = new Map<string, VoiceSet>();
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly inflight = new Map<string, Promise<AudioBuffer | null>>();
  private manifestsReady: Promise<void> | null = null;
  private pending: { text: string; speaker: string } | null = null;
  private busy = false;
  private active: AudioBufferSourceNode[] = [];
  private finishNow: (() => void) | null = null;
  private deviceVoice: SpeechSynthesisVoice | null = null;

  constructor(private readonly audio: AudioEngine) {
    for (const cfg of Object.values(VOICE_SETS)) this.sets.set(cfg.id, { cfg, manifest: null });
    (window as unknown as { __voiceLog?: SpokenLog[] }).__voiceLog = this.log;
  }

  private url(set: VoiceSet, path: string): string {
    return `${import.meta.env.BASE_URL}${set.cfg.dir}/${path}`;
  }

  private loadManifests(): Promise<void> {
    this.manifestsReady ??= Promise.all(
      [...this.sets.values()]
        .filter((s) => s.cfg.enabled)
        .map(async (s) => {
          try {
            const res = await fetch(this.url(s, 'manifest.json'));
            if (res.ok) s.manifest = (await res.json()) as Manifest;
          } catch {
            /* device voice covers it */
          }
        }),
    ).then(() => {
      void this.warm();
    });
    return this.manifestsReady;
  }

  /** Fetch the small word clips in the background so the first question sounds instant. */
  private async warm(): Promise<void> {
    const manifest = this.sets.get('narrator')?.manifest;
    if (!manifest) return;
    const ids = Object.values(manifest.fragments);
    for (let i = 0; i < ids.length; i += 8) {
      await Promise.all(ids.slice(i, i + 8).map((id) => this.load('narrator', id)));
    }
  }

  plan(text: string, speaker?: string): Plan | null {
    const order = [setForSpeaker(speaker), 'narrator'];
    for (const id of [...new Set(order)]) {
      const set = this.sets.get(id);
      if (!set?.manifest) continue;
      const plan = planFromManifest(text, set.manifest, id);
      if (plan) return plan;
    }
    return null;
  }

  private load(setId: string, id: string): Promise<AudioBuffer | null> {
    const key = `${setId}/${id}`;
    const cached = this.buffers.get(key);
    if (cached) return Promise.resolve(cached);
    let job = this.inflight.get(key);
    if (!job) {
      const set = this.sets.get(setId)!;
      const ctx = this.audio.ctx;
      job = (async () => {
        try {
          if (!ctx) return null;
          const res = await fetch(this.url(set, `clips/${id}.mp3`));
          if (!res.ok) return null;
          const buf = await ctx.decodeAudioData(await res.arrayBuffer());
          this.buffers.set(key, buf);
          return buf;
        } catch {
          return null;
        } finally {
          this.inflight.delete(key);
        }
      })();
      this.inflight.set(key, job);
    }
    return job;
  }

  speak(text: string, speaker = 'narrator'): void {
    if (this.audio.muted || !this.audio.unlocked || !text.trim()) return;
    this.pending = { text, speaker };
    if (!this.busy) void this.pump();
  }

  /** Silence everything now (mute, pause). */
  stop(): void {
    this.pending = null;
    for (const src of this.active) {
      try {
        src.stop();
      } catch {
        /* already stopped */
      }
    }
    this.active = [];
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    this.finishNow?.();
    this.audio.duck(false);
  }

  private async pump(): Promise<void> {
    this.busy = true;
    try {
      while (this.pending) {
        const job = this.pending;
        this.pending = null;
        await this.play(job.text, job.speaker);
      }
    } finally {
      this.busy = false;
      this.audio.duck(false);
    }
  }

  private async play(text: string, speaker: string): Promise<void> {
    await this.loadManifests();
    if (this.audio.muted) return;
    const plan = this.plan(text, speaker);
    if (plan) {
      const bufs = await Promise.all(plan.ids.map((id) => this.load(plan.set, id)));
      if (bufs.every((b): b is AudioBuffer => b !== null)) {
        if (this.audio.muted) return;
        this.log.push({ text, speaker, mode: 'clips', set: plan.set, clips: plan.ids.length });
        await this.playBuffers(bufs, plan.gapsMs);
        return;
      }
    }
    this.log.push({ text, speaker, mode: 'device' });
    await this.playDevice(text);
  }

  private playBuffers(bufs: AudioBuffer[], gapsMs: number[]): Promise<void> {
    const ctx = this.audio.ctx;
    const out = this.audio.master;
    if (!ctx || !out) return Promise.resolve();
    this.audio.duck(true);
    return new Promise((resolve) => {
      let t = ctx.currentTime + 0.04;
      const sources: AudioBufferSourceNode[] = [];
      bufs.forEach((buf, i) => {
        t += (gapsMs[i] ?? 0) / 1000;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(out);
        src.start(t);
        sources.push(src);
        t += buf.duration;
      });
      this.active = sources;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        this.finishNow = null;
        this.active = [];
        resolve();
      };
      this.finishNow = finish;
      const timer = window.setTimeout(finish, Math.max(0, (t - ctx.currentTime) * 1000) + 120);
    });
  }

  private pickDevice(): SpeechSynthesisVoice | null {
    if (this.deviceVoice || typeof speechSynthesis === 'undefined') return this.deviceVoice;
    const voices = speechSynthesis.getVoices();
    const rank = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      if (n.includes('natural') || n.includes('online')) return 0;
      if (n.includes('google us english') || n.includes('samantha')) return 1;
      return v.lang.toLowerCase().startsWith('en') ? 3 : 9;
    };
    this.deviceVoice = voices.slice().sort((a, b) => rank(a) - rank(b))[0] ?? null;
    return this.deviceVoice;
  }

  private playDevice(text: string): Promise<void> {
    if (typeof speechSynthesis === 'undefined') return Promise.resolve();
    this.audio.duck(true);
    return new Promise((resolve) => {
      const done = () => {
        window.clearTimeout(timer);
        this.finishNow = null;
        resolve();
      };
      const timer = window.setTimeout(done, 2500 + text.length * 90);
      this.finishNow = done;
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.9;
        utter.pitch = 1.1;
        utter.lang = 'en-US';
        const voice = this.pickDevice();
        if (voice) utter.voice = voice;
        utter.onend = done;
        utter.onerror = done;
        speechSynthesis.cancel();
        speechSynthesis.speak(utter);
      } catch {
        done();
      }
    });
  }
}

export function unlockSpeech(): void {
  if (typeof speechSynthesis === 'undefined') return;
  try {
    const utter = new SpeechSynthesisUtterance(' ');
    utter.volume = 0;
    speechSynthesis.speak(utter);
  } catch {
    /* ignore */
  }
}
