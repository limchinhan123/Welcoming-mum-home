import { describe, expect, it } from 'vitest';
import { defaultSave } from '../../src/app/persistence';
import { Store } from '../../src/app/store';
import { createSession, grantSparkle, sparklesPerLock, teamSegments } from '../../src/game/session';
import type { LockId } from '../../src/game/types';

describe('session locks', () => {
  it('uses the sparkle totals from the brief', () => {
    expect(sparklesPerLock('together', 'short')).toBe(3);
    expect(sparklesPerLock('together', 'normal')).toBe(3);
    expect(sparklesPerLock('together', 'long')).toBe(4);
    expect(sparklesPerLock('solo', 'normal')).toBe(2);
    expect(createSession('together', 'short', 1).locks.map((l) => l.id)).toEqual([
      'chain',
      'topBolt',
      'knob',
    ]);
    expect(createSession('together', 'normal', 1).locks).toHaveLength(5);
    expect(teamSegments('solo')).toBe(8);
    expect(teamSegments('together')).toBe(10);
  });

  it('sends a finishing Brandon sparkle to the helper jar', () => {
    let session = createSession('together', 'normal', 1);
    session = grantSparkle(session, 'brandon', 1).session;
    session = grantSparkle(session, 'brandon', 2).session;
    const third = grantSparkle(session, 'brandon', 3);
    expect(third.toJar).toBe(true);
    expect(third.openedLockId).toBeNull();
    expect(third.session.locks[0]!.open).toBe(false);
    expect(third.session.helperJar).toBe(1);
    expect(third.session.locks[0]!.sparkles).toHaveLength(2);
    const rae = grantSparkle(third.session, 'rae', 4);
    expect(rae.openedLockId).toBe('chain');
    expect(rae.session.locks[0]!.sparkles.some((s) => s.by === 'rae')).toBe(true);
  });

  it('releases the jar onto the lock after Rae sparkles', () => {
    let session = createSession('together', 'normal', 1);
    session.locks[0]!.needed = 3;
    session = grantSparkle(session, 'brandon', 1).session;
    const jarred = grantSparkle(session, 'brandon', 2);
    expect(jarred.toJar).toBe(false);
    session = jarred.session;
    session = grantSparkle(session, 'brandon', 3).session;
    expect(session.helperJar).toBe(1);
    expect(session.locks[0]!.sparkles).toHaveLength(2);
    const released = grantSparkle(session, 'rae', 4);
    expect(released.jarReleased).toBe(true);
    expect(released.openedLockId).toBe('chain');
    expect(released.session.helperJar).toBe(0);
    expect(released.session.locks[1]!.sparkles[0]).toMatchObject({ by: 'brandon' });
  });
});

function pump(store: Store): void {
  let guard = 0;
  while (store.fsm.state !== 'STICKERS' && guard++ < 300) {
    const state = store.fsm.state;
    const session = store.session;
    if (state === 'PLAYING' && session) {
      if (session.lanes.rae.current) store.answerCorrect('rae');
      else if (session.lanes.brandon.current) store.answerCorrect('brandon');
      else break;
    } else if (state === 'LOCK_OPENING') store.finishLockAnim();
    else if (state === 'STEFFI_BEAT') store.finishBeat();
    else if (state === 'TEAM_TURN') store.chargeTeam(1);
    else if (state === 'CELEBRATION') store.finishCelebration();
    else break;
  }
}

describe('store flow', () => {
  it('plays a full together session to the sticker page', () => {
    const store = new Store(defaultSave(), 1);
    store.boot();
    store.finishLoading();
    store.send('play');
    store.confirmPlayers('together', 'normal', true, 1);
    pump(store);
    expect(store.fsm.state).toBe('STICKERS');
    const opened = store.save.session?.locks.filter((l) => l.open).map((l) => l.id);
    expect(opened).toEqual(['chain', 'topBolt', 'bottomBolt', 'shape', 'knob'] satisfies LockId[]);
  });

  it('resumes at the same lock with the same sparkles', () => {
    const store = new Store(defaultSave(), 1);
    store.boot();
    store.finishLoading();
    store.send('play');
    store.confirmPlayers('together', 'normal', true, 1);
    store.answerCorrect('rae');
    store.answerCorrect('brandon');
    const snap = structuredClone(store.session);
    expect(snap?.lockIndex).toBe(0);
    expect(snap?.locks[0]!.sparkles.length).toBeGreaterThan(0);
    const next = new Store(structuredClone(store.save), 1);
    next.boot();
    next.finishLoading();
    next.resume(1);
    expect(next.fsm.state).toBe('PLAYING');
    expect(next.session?.lockIndex).toBe(snap?.lockIndex);
    expect(next.session?.locks[0]!.sparkles).toEqual(snap?.locks[0]!.sparkles);
  });

  it('still grants a sparkle after three misses', () => {
    const store = new Store(defaultSave(), 3);
    store.boot();
    store.finishLoading();
    store.send('play');
    store.confirmPlayers('solo', 'normal', true, 3);
    store.answerWrong('rae');
    store.answerWrong('rae');
    store.answerWrong('rae');
    expect(store.session?.locks[0]?.sparkles.some((spark) => spark.by === 'rae')).toBe(true);
    expect(store.session?.lanes.rae.current?.type).toBe('count');
    expect(store.session?.lanes.rae.current?.level).toBe(1);
  });

  it('every opened lock contains a Rae sparkle', () => {
    const store = new Store(defaultSave(), 1);
    store.boot();
    store.finishLoading();
    store.send('play');
    store.confirmPlayers('together', 'normal', true, 1);
    pump(store);
    const locks = store.save.session?.locks ?? [];
    expect(locks.length).toBeGreaterThan(0);
    for (const lock of locks) {
      expect(lock.open).toBe(true);
      expect(lock.sparkles.some((s) => s.by === 'rae')).toBe(true);
    }
  });
});
