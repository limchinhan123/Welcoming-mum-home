import type { Level, Question, SaveFile, SessionState } from './types';

/**
 * Promote after 3 first-try answers under 20s. Demote after 2 cards that
 * needed help. A skill moves at most once per session. Three hints queue
 * a comfort card for Rae.
 */
export function noteAnswer(
  save: SaveFile,
  session: SessionState,
  question: Question,
  firstTry: boolean,
  hintsUsed: 0 | 1 | 2 | 3,
  ms: number,
): void {
  if (question.input === 'confirm' && question.type !== 'b_dare') return;
  const skill = save.players[question.player].skills[question.skill];
  if (!skill) return;
  skill.seen += 1;
  const hit = firstTry ? 1 : 0;
  skill.firstTryRate =
    skill.seen === 1 ? hit : (skill.firstTryRate * (skill.seen - 1) + hit) / skill.seen;

  const fast = firstTry && ms < 20_000;
  const struggled = hintsUsed >= 2;
  if (fast) {
    skill.streakUp += 1;
    skill.streakDown = 0;
  } else if (struggled) {
    skill.streakDown += 1;
    skill.streakUp = 0;
  } else {
    skill.streakUp = 0;
    skill.streakDown = 0;
  }

  if (hintsUsed >= 3 && question.player === 'rae') session.flags.needsComfortCard = true;

  session.flags.levelMoved ??= {};
  if (session.flags.levelMoved[question.skill]) return;
  const pinned = save.settings.difficulty.pinned[question.skill];
  if (pinned) {
    skill.level = pinned;
    return;
  }
  if (!save.settings.difficulty.auto) return;

  if (skill.streakUp >= 3 && skill.level < 5) {
    skill.level = Math.min(5, skill.level + 1) as Level;
    skill.streakUp = 0;
    session.flags.levelMoved[question.skill] = true;
  } else if (skill.streakDown >= 2 && skill.level > 1) {
    skill.level = Math.max(1, skill.level - 1) as Level;
    skill.streakDown = 0;
    session.flags.levelMoved[question.skill] = true;
  }
}
