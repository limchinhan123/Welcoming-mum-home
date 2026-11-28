import type { Level, PlayerId, Question, SaveFile } from './types';
import type { Rng } from './rng';
import { genAdd } from './generators/add';
import { genBMath, brandonIntroCard } from './generators/brandon';
import { genCount } from './generators/count';
import { genSub } from './generators/sub';

const CYCLE = ['count', 'add', 'sub'] as const;

/**
 * M1 deck: count, add and sub for Rae, b_math for Daddy.
 * The very first card of a new profile is always count level 1.
 * DECISION: levels stay where the profile left them (default 1). Adaptive
 * promotion arrives with the full deck in M3.
 */
export function nextQuestion(save: SaveFile, player: PlayerId, rng: Rng): Question {
  const session = save.session;
  if (!session) throw new Error('No session');
  if (player === 'brandon') {
    if (!save.tutorials.brandonIntro) return brandonIntroCard();
    const level = (save.players.brandon.skills.b_math.level ?? 1) as Level;
    return genBMath(level, rng, save.history);
  }
  if (!save.tutorials.firstCount && session.cardsServed === 0) {
    return genCount(1, rng, save.history);
  }
  const type = CYCLE[session.round % CYCLE.length]!;
  const level = (save.players.rae.skills[type].level ?? 1) as Level;
  if (type === 'count') return genCount(level, rng, save.history);
  if (type === 'add') return genAdd(level, rng, save.history);
  return genSub(level, rng, save.history);
}
