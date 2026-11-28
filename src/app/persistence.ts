import type {
  Level,
  Player,
  PlayerId,
  SaveFile,
  SessionState,
  Settings,
  Skill,
} from '../game/types';
import { ALL_SKILLS } from '../game/types';

export const SAVE_KEY = 'raeDoor.save.v1';
export const CORRUPT_KEY = 'raeDoor.save.corrupt';

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function skillState(level: Level = 1) {
  return { level, streakUp: 0, streakDown: 0, seen: 0, firstTryRate: 0 };
}

function makePlayer(id: PlayerId, displayName: string): Player {
  const skills = {} as Player['skills'];
  const start: Level = id === 'brandon' ? 2 : 1;
  for (const skill of ALL_SKILLS) skills[skill] = skillState(start);
  return { id, displayName, active: true, skills, badges: [] };
}

export function defaultSettings(): Settings {
  return {
    names: { child: 'Rae', dad: 'Daddy', mum: 'Mummy' },
    volume: { voice: 1, music: 0.7, sfx: 0.85, muted: false },
    mode: 'auto',
    length: 'normal',
    difficulty: { auto: true, pinned: {} },
    enabledTypes: {},
    reducedMotion: 'system',
    subtitles: true,
    quality: 'auto',
    voiceSource: 'device',
    familyTrivia: [],
  };
}

export function defaultSave(): SaveFile {
  return {
    version: 1,
    settings: defaultSettings(),
    players: {
      rae: makePlayer('rae', 'Rae'),
      brandon: makePlayer('brandon', 'Daddy'),
    },
    history: { recentHashes: [], recentTargets: [], answers: [] },
    tutorials: { firstCount: false, firstType: false, brandonIntro: false },
    cosmetics: { lastGroceries: [] },
    device: {},
  };
}

function isLevel(n: unknown): n is Level {
  return n === 1 || n === 2 || n === 3 || n === 4 || n === 5;
}

function normalize(raw: SaveFile): SaveFile {
  const base = defaultSave();
  const settings = { ...base.settings, ...raw.settings };
  settings.names = { ...base.settings.names, ...raw.settings?.names };
  settings.volume = { ...base.settings.volume, ...raw.settings?.volume };
  settings.difficulty = {
    auto: raw.settings?.difficulty?.auto ?? true,
    pinned: { ...raw.settings?.difficulty?.pinned },
  };
  const players = { ...base.players };
  for (const id of ['rae', 'brandon'] as const) {
    const incoming = raw.players?.[id];
    const player = makePlayer(id, incoming?.displayName || base.players[id].displayName);
    player.active = incoming?.active ?? true;
    player.badges = Array.isArray(incoming?.badges) ? incoming.badges.slice(0, 24) : [];
    for (const skill of ALL_SKILLS) {
      const s = incoming?.skills?.[skill as Skill];
      if (s && isLevel(s.level)) {
        player.skills[skill] = {
          level: s.level,
          streakUp: s.streakUp ?? 0,
          streakDown: s.streakDown ?? 0,
          seen: s.seen ?? 0,
          firstTryRate: s.firstTryRate ?? 0,
        };
      }
    }
    players[id] = player;
  }
  const history = raw.history ?? base.history;
  const session = raw.session ? normalizeSession(raw.session) : undefined;
  return {
    version: 1,
    settings,
    players,
    session,
    history: {
      recentHashes: (history.recentHashes ?? []).slice(-200),
      recentTargets: (history.recentTargets ?? []).slice(-200),
      answers: (history.answers ?? []).slice(-300),
    },
    tutorials: { ...base.tutorials, ...raw.tutorials },
    cosmetics: {
      lastGroceries: raw.cosmetics?.lastGroceries?.slice(0, 24) ?? [],
      museCostume: raw.cosmetics?.museCostume,
    },
    device: { ...raw.device },
  };
}

function normalizeSession(session: SessionState): SessionState | undefined {
  if (!session.locks || !Array.isArray(session.locks) || session.locks.length === 0)
    return undefined;
  if (session.lockIndex < 0 || session.lockIndex > session.locks.length) return undefined;
  session.typeCounts ??= {};
  session.flags.levelMoved ??= {};
  session.flags.needsComfortCard ??= false;
  session.flags.shapeServedThisLock ??= false;
  return session;
}

export function migrate(raw: unknown, store?: KeyValueStore): SaveFile {
  const backup = (value: unknown) => {
    if (!store) return;
    try {
      store.setItem(CORRUPT_KEY, typeof value === 'string' ? value : JSON.stringify(value));
    } catch {
      /* ignore quota */
    }
  };
  if (!raw || typeof raw !== 'object') {
    backup(raw);
    return defaultSave();
  }
  const version = (raw as { version?: unknown }).version;
  if (version !== 1) {
    backup(raw);
    return defaultSave();
  }
  try {
    return normalize(raw as SaveFile);
  } catch {
    backup(raw);
    return defaultSave();
  }
}

function memoryFallback(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
}

export function resolveStore(store?: KeyValueStore): KeyValueStore {
  if (store) return store;
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    /* private mode */
  }
  return memoryFallback();
}

export function loadSave(store?: KeyValueStore): SaveFile {
  const s = resolveStore(store);
  const text = s.getItem(SAVE_KEY);
  if (!text) return defaultSave();
  try {
    return migrate(JSON.parse(text) as unknown, s);
  } catch {
    try {
      s.setItem(CORRUPT_KEY, text);
    } catch {
      /* ignore */
    }
    return defaultSave();
  }
}

export function writeSave(save: SaveFile, store?: KeyValueStore): void {
  const s = resolveStore(store);
  const copy: SaveFile = {
    ...save,
    history: {
      recentHashes: save.history.recentHashes.slice(-200),
      recentTargets: save.history.recentTargets.slice(-200),
      answers: save.history.answers.slice(-300),
    },
  };
  s.setItem(SAVE_KEY, JSON.stringify(copy));
}
