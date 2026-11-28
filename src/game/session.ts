import type { Length, LockId, LockProgress, Mode, PlayerId, SessionState } from './types';
import { LOCKS_FULL, LOCKS_SHORT } from './types';

export function sparklesPerLock(mode: Mode, length: Length): number {
  // DECISION: only Solo + Normal drops to 2. Short and Long keep 3 and 4.
  if (mode === 'solo' && length === 'normal') return 2;
  if (length === 'long') return 4;
  return 3;
}

export function lockPlan(length: Length): LockId[] {
  return length === 'short' ? [...LOCKS_SHORT] : [...LOCKS_FULL];
}

export function teamSegments(mode: Mode): number {
  return mode === 'solo' ? 8 : 10;
}

function emptyStats(): SessionState['stats'] {
  return {
    correctBySkill: {},
    hintsUsedTotal: 0,
    superHighFives: 0,
    daresDone: 0,
    sparklesBy: { rae: 0, brandon: 0, team: 0 },
  };
}

function emptyLane(): SessionState['lanes']['rae'] {
  return { hintStep: 0, attempts: 0, shownAt: 0 };
}

export function createSession(
  mode: Mode,
  length: Length,
  seed: number,
  now = Date.now(),
): SessionState {
  const needed = sparklesPerLock(mode, length);
  const locks: LockProgress[] = lockPlan(length).map((id) => ({
    id,
    sparkles: [],
    needed,
    open: false,
  }));
  return {
    id: `s-${now.toString(36)}-${seed}`,
    startedAt: now,
    seed,
    mode,
    length,
    locks,
    lockIndex: 0,
    helperJar: 0,
    round: 0,
    cardsServed: 0,
    serve: 'rae',
    lanes: { rae: emptyLane(), brandon: emptyLane() },
    keyboardOwner: 'brandon',
    streak: { rae: 0, brandon: 0 },
    stats: emptyStats(),
    flags: {
      museMagicUsedThisLock: false,
      doorbellSongDone: false,
      teamCardsDone: 0,
      shapeServedThisLock: false,
      needsComfortCard: false,
      levelMoved: {},
    },
    typeCounts: {},
    teamCharge: 0,
  };
}

export interface GrantResult {
  session: SessionState;
  accepted: boolean;
  toJar: boolean;
  jarReleased: boolean;
  openedLockId: LockId | null;
  teamTurn: boolean;
  slot: number;
}

/**
 * One correct answer → one sparkle on the current lock.
 * A Brandon sparkle that would finish a lock which still has zero Rae sparkles
 * goes to the helper jar instead. The jar releases one sparkle onto the lock
 * immediately after Rae's next sparkle, once her sparkle is in the lock.
 */
export function grantSparkle(
  session: SessionState,
  by: PlayerId | 'team',
  now: number,
): GrantResult {
  const next: SessionState = structuredClone(session);
  const lock = next.locks[next.lockIndex];
  const empty: GrantResult = {
    session: next,
    accepted: false,
    toJar: false,
    jarReleased: false,
    openedLockId: null,
    teamTurn: false,
    slot: -1,
  };
  if (!lock || lock.open) return empty;

  const raeCount = lock.sparkles.filter((s) => s.by === 'rae').length;
  const wouldFill = lock.sparkles.length + 1 >= lock.needed;
  if (by === 'brandon' && raeCount === 0 && wouldFill) {
    next.helperJar += 1;
    return { ...empty, session: next, accepted: true, toJar: true };
  }

  lock.sparkles.push({ by, at: now });
  if (by === 'rae' || by === 'brandon' || by === 'team') {
    next.stats.sparklesBy[by] += 1;
  }
  let jarReleased = false;
  if (by === 'rae' && next.helperJar > 0 && releaseJarSparkle(next, now)) {
    next.helperJar -= 1;
    jarReleased = true;
  }

  const slot = lock.sparkles.length - 1;
  if (lock.sparkles.length < lock.needed) {
    return { ...empty, session: next, accepted: true, jarReleased, slot };
  }
  if (lock.id === 'knob') {
    return { ...empty, session: next, accepted: true, jarReleased, teamTurn: true, slot };
  }
  lock.open = true;
  return {
    ...empty,
    session: next,
    accepted: true,
    jarReleased,
    openedLockId: lock.id,
    slot,
  };
}

export function advanceLock(session: SessionState): SessionState {
  const next = structuredClone(session);
  const lock = next.locks[next.lockIndex];
  if (lock?.open) {
    next.lockIndex += 1;
    next.flags.museMagicUsedThisLock = false;
    next.flags.shapeServedThisLock = false;
  }
  return next;
}

export function currentLock(session: SessionState): LockProgress | undefined {
  return session.locks[session.lockIndex];
}

/** The jar empties onto the current lock when there is room, otherwise onto the next one. */
function releaseJarSparkle(session: SessionState, now: number): boolean {
  const place = (lock: LockProgress | undefined): boolean => {
    if (!lock || lock.open) return false;
    const raeCount = lock.sparkles.filter((s) => s.by === 'rae').length;
    const wouldFill = lock.sparkles.length + 1 >= lock.needed;
    if (raeCount === 0 && wouldFill) return false;
    lock.sparkles.push({ by: 'brandon', at: now });
    session.stats.sparklesBy.brandon += 1;
    return true;
  };
  const current = session.locks[session.lockIndex];
  if (current && current.sparkles.length < current.needed && place(current)) return true;
  return place(session.locks[session.lockIndex + 1]);
}
