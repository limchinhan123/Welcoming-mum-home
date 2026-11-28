import type { Mode } from '../game/types';

export interface Flags {
  seed: number | null;
  skipIntro: boolean;
  tier: 'high' | 'mid' | 'low' | null;
  reducedMotion: boolean;
  debug: string | null;
  lab: string | null;
  mode: Mode | null;
  test: boolean;
  /** Short lock and porthole beats. test=1 alone keeps the full beat. */
  fast: boolean;
}

export function readFlags(search = window.location.search): Flags {
  const q = new URLSearchParams(search);
  const seedRaw = q.get('seed');
  const seed = seedRaw != null && seedRaw !== '' ? Number(seedRaw) : null;
  const tier = q.get('tier');
  const mode = q.get('mode');
  return {
    seed: seed != null && Number.isFinite(seed) ? seed : null,
    skipIntro: q.get('skipIntro') === '1',
    tier: tier === 'high' || tier === 'mid' || tier === 'low' ? tier : null,
    reducedMotion: q.get('reducedMotion') === '1',
    debug: q.get('debug'),
    lab: q.get('lab'),
    mode: mode === 'together' || mode === 'turns' || mode === 'solo' ? mode : null,
    test: q.get('test') === '1',
    fast: q.get('fast') === '1',
  };
}

export function detectMode(): Mode {
  const fine = window.matchMedia('(pointer: fine)').matches;
  const wide = window.innerWidth >= 1024;
  if (fine && wide) return 'together';
  return 'turns';
}

export function reducedMotion(flag: boolean, setting: 'system' | 'on' | 'off'): boolean {
  if (flag || setting === 'on') return true;
  if (setting === 'off') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
