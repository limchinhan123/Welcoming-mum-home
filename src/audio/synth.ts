import type { AudioEngine } from './AudioEngine';
import { MUSIC_NOTE } from '../input/keymap';

export function playMusicKey(audio: AudioEngine, code: string): void {
  const step = MUSIC_NOTE[code];
  if (step == null) return;
  audio.playNote(step);
}
