let preferred: SpeechSynthesisVoice | null = null;

function rank(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  if (name.includes('natural') || name.includes('online')) return 0;
  if (name.includes('google uk english female')) return 1;
  if (name.includes('samantha') || name.includes('karen') || name.includes('moira')) return 2;
  if (voice.lang.toLowerCase().startsWith('en')) return 3;
  return 9;
}

function pick(): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null;
  const voices = speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  return voices.slice().sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

/** Web Speech fallback. Missing clips never block play. */
export function say(text: string, muted: boolean): void {
  if (muted || !text.trim() || typeof speechSynthesis === 'undefined') return;
  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.9;
    utter.pitch = 1.1;
    utter.lang = 'en-GB';
    preferred = preferred ?? pick();
    if (preferred) utter.voice = preferred;
    speechSynthesis.cancel();
    speechSynthesis.speak(utter);
  } catch {
    /* subtitles still show the line */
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
