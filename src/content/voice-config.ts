/**
 * Where each speaker's pre-rendered clips live. Each folder holds `manifest.json` plus `clips/*.mp3`
 * (same format as the narrator's, built by scripts/voice/build_clips.py).
 *
 * To drop in Daddy's cloned voice: render his clip bank into public/voice/daddy/ and set
 * `enabled: true`. Lines for a speaker missing from its own set fall back to the narrator clips,
 * then to the device voice.
 */
export interface VoiceSetConfig {
  id: string;
  dir: string;
  enabled: boolean;
}

export const VOICE_SETS: Record<string, VoiceSetConfig> = {
  narrator: { id: 'narrator', dir: 'voice', enabled: true },
  daddy: { id: 'daddy', dir: 'voice/daddy', enabled: false },
  mummy: { id: 'mummy', dir: 'voice/mummy', enabled: false },
};

/** Which set a speaker tag (as passed to speak()) prefers. */
export function setForSpeaker(speaker?: string): string {
  const s = (speaker ?? 'narrator').toLowerCase();
  if (s === 'brandon' || s === 'daddy') return 'daddy';
  if (s === 'steffi' || s === 'mummy') return 'mummy';
  return 'narrator';
}
