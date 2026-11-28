import { describe, expect, it } from 'vitest';
import {
  CORRUPT_KEY,
  defaultSave,
  loadSave,
  migrate,
  writeSave,
  type KeyValueStore,
} from '../../src/app/persistence';

function mem(): KeyValueStore & { dump: Map<string, string> } {
  const dump = new Map<string, string>();
  return {
    dump,
    getItem: (k) => dump.get(k) ?? null,
    setItem: (k, v) => dump.set(k, v),
    removeItem: (k) => dump.delete(k),
  };
}

describe('persistence', () => {
  it('backs up corrupt data and returns defaults', () => {
    const store = mem();
    store.setItem('raeDoor.save.v1', '{not json');
    const save = loadSave(store);
    expect(save.version).toBe(1);
    expect(save.settings.names.child).toBe('Rae');
    expect(store.getItem(CORRUPT_KEY)).toBe('{not json');
  });

  it('round-trips a session and caps history', () => {
    const store = mem();
    const save = defaultSave();
    save.history.recentHashes = Array.from({ length: 250 }, (_, i) => `h${i}`);
    save.history.answers = Array.from({ length: 320 }, (_, i) => ({
      questionId: `q${i}`,
      skill: 'count' as const,
      level: 1 as const,
      player: 'rae' as const,
      attempts: 0,
      hintsUsed: 0 as const,
      firstTry: true,
      ms: 10,
      at: i,
    }));
    writeSave(save, store);
    const loaded = loadSave(store);
    expect(loaded.history.recentHashes).toHaveLength(200);
    expect(loaded.history.answers).toHaveLength(300);
    expect(loaded.history.recentHashes[0]).toBe('h50');
  });

  it('rejects an unknown version', () => {
    const store = mem();
    const save = migrate({ version: 9, settings: {} }, store);
    expect(save.version).toBe(1);
    expect(store.getItem(CORRUPT_KEY)).toContain('9');
  });
});
