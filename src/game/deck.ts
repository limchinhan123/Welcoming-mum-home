import type { Level, PlayerId, Question, QuestionType, SaveFile, Skill } from './types';
import type { Rng } from './rng';
import { asLevel } from './generators/helpers';
import {
  brandonIntroCard,
  genAdd,
  genBDare,
  genBFamily,
  genBMath,
  genBOdd,
  genColour,
  genCompare,
  genCount,
  genJigsaw,
  genLetter,
  genOdd,
  genPattern,
  genShape,
  genSub,
  genType,
} from './generators';

const RAE_TYPES = [
  'count',
  'add',
  'sub',
  'type',
  'shape',
  'colour',
  'pattern',
  'odd',
  'compare',
  'jigsaw',
  'phonics',
] as const;

type RaeType = (typeof RAE_TYPES)[number];

const BASE: Record<RaeType, number> = {
  count: 15,
  add: 15,
  sub: 10,
  type: 15,
  shape: 8,
  colour: 7,
  pattern: 10,
  odd: 7,
  compare: 5,
  jigsaw: 5,
  phonics: 3,
};

const MATHS = new Set<RaeType>(['count', 'add', 'sub']);

function isRae(type: string | undefined): type is RaeType {
  return !!type && (RAE_TYPES as readonly string[]).includes(type);
}

export function skillLevel(save: SaveFile, player: PlayerId, skill: Skill): Level {
  const pinned = save.settings.difficulty.pinned[skill];
  if (pinned) return pinned;
  return (save.players[player].skills[skill]?.level ?? 1) as Level;
}

function make(type: RaeType, level: Level, save: SaveFile, rng: Rng): Question {
  const history = save.history;
  switch (type) {
    case 'count':
      return genCount(level, rng, history);
    case 'add':
      return genAdd(level, rng, history);
    case 'sub':
      return genSub(level, rng, history);
    case 'type':
      return genType(level, rng, history);
    case 'shape':
      return genShape(level, rng, history);
    case 'colour':
      return genColour(level, rng, history);
    case 'pattern':
      return genPattern(level, rng, history);
    case 'odd':
      return genOdd(level, rng, history);
    case 'compare':
      return genCompare(level, rng, history);
    case 'jigsaw':
      return genJigsaw(level, rng, history);
    case 'phonics':
      return genLetter(level, rng, history);
  }
}

function deal(type: RaeType, save: SaveFile, rng: Rng, level?: Level): Question {
  const lv = level ?? skillLevel(save, 'rae', type);
  const recent = save.history.recentHashes.slice(-10);
  let question = make(type, lv, save, rng);
  for (let i = 0; i < 8 && recent.includes(question.id); i++) {
    question = make(type, lv, save, rng);
  }
  return question;
}

function remember(save: SaveFile, question: Question): void {
  const session = save.session;
  if (!session) return;
  session.typeCounts ??= {};
  session.typeCounts[question.type] = (session.typeCounts[question.type] ?? 0) + 1;
  if (question.player === 'rae') session.flags.lastRaeType = question.type;
  const lock = session.locks[session.lockIndex];
  if (question.type === 'shape' && lock?.id === 'shape') session.flags.shapeServedThisLock = true;
}

function served(save: SaveFile, type: QuestionType): number {
  return save.session?.typeCounts?.[type] ?? 0;
}

function raeServed(save: SaveFile): number {
  return RAE_TYPES.reduce((sum, type) => sum + served(save, type), 0);
}

function mathsServed(save: SaveFile): number {
  return served(save, 'count') + served(save, 'add') + served(save, 'sub');
}

/** Weights after the no-repeat and quota rules. Exported for tests. */
export function raeWeights(save: SaveFile): Record<RaeType, number> {
  const weights = { ...BASE };
  const last = save.session?.flags.lastRaeType;
  if (isRae(last)) weights[last] = 0;
  if (skillLevel(save, 'rae', 'type') < 3) weights.phonics = 0;
  for (const type of RAE_TYPES) {
    if (save.settings.enabledTypes[type] === false) weights[type] = 0;
  }
  if (served(save, 'type') < 2 && weights.type > 0) weights.type += 22;
  if (mathsServed(save) < 3) {
    weights.count += 12;
    weights.add += 12;
    weights.sub += 8;
  }
  return weights;
}

function weightedPick(rng: Rng, weights: Record<RaeType, number>): RaeType {
  let total = 0;
  for (const type of RAE_TYPES) total += Math.max(0, weights[type]);
  if (total <= 0) return 'count';
  let roll = rng() * total;
  for (const type of RAE_TYPES) {
    roll -= Math.max(0, weights[type]);
    if (roll < 0) return type;
  }
  return 'count';
}

function comfort(save: SaveFile, rng: Rng): Question {
  let best: RaeType = 'count';
  let rate = -1;
  for (const type of RAE_TYPES) {
    if (type === 'phonics' && skillLevel(save, 'rae', 'type') < 3) continue;
    const score = save.players.rae.skills[type]?.firstTryRate ?? 0;
    if (score > rate) {
      rate = score;
      best = type;
    }
  }
  const level = asLevel(skillLevel(save, 'rae', best) - 1);
  return deal(best, save, rng, level);
}

function take(type: RaeType, save: SaveFile, rng: Rng): Question {
  const question = deal(type, save, rng);
  remember(save, question);
  return question;
}

function nextBrandon(save: SaveFile, rng: Rng): Question {
  if (!save.tutorials.brandonIntro) return brandonIntroCard();
  const session = save.session;
  const dares = session?.stats.daresDone ?? 0;
  if (dares < 3 && rng() < 0.2) {
    return genBDare(skillLevel(save, 'brandon', 'b_dare'), rng, save.history);
  }
  const roll = rng();
  if (roll < 0.58) return genBMath(skillLevel(save, 'brandon', 'b_math'), rng, save.history);
  if (roll < 0.82) return genBOdd(skillLevel(save, 'brandon', 'b_odd'), rng, save.history);
  const custom = save.settings.familyTrivia;
  return genBFamily(
    skillLevel(save, 'brandon', 'b_family'),
    rng,
    save.history,
    custom.length > 0 ? custom : undefined,
  );
}

/**
 * Rae: tutorial count, then a comfort card after a struggle, then the shape
 * lock's shape card, then a weighted mix with no back-to-back type.
 * Daddy: maths, odd-one-out, family trivia, and the occasional dare.
 */
export function nextQuestion(save: SaveFile, player: PlayerId, rng: Rng): Question {
  const session = save.session;
  if (!session) throw new Error('No session');
  if (player === 'brandon') {
    const question = nextBrandon(save, rng);
    remember(save, question);
    return question;
  }

  if (!save.tutorials.firstCount && session.cardsServed === 0) {
    const question = deal('count', save, rng, 1);
    remember(save, question);
    return question;
  }
  if (session.flags.needsComfortCard) {
    session.flags.needsComfortCard = false;
    const question = comfort(save, rng);
    remember(save, question);
    return question;
  }

  const lock = session.locks[session.lockIndex];
  const last = session.flags.lastRaeType;
  if (lock?.id === 'shape' && !session.flags.shapeServedThisLock && last !== 'shape') {
    return take('shape', save, rng);
  }

  const seen = raeServed(save);
  if (seen >= 4 && served(save, 'type') < 1 && last !== 'type') return take('type', save, rng);
  if (seen >= 4 && mathsServed(save) < 2 && !MATHS.has(last as RaeType)) {
    return take('count', save, rng);
  }
  if (seen >= 8 && served(save, 'type') < 2 && last !== 'type') return take('type', save, rng);
  if (seen >= 8 && mathsServed(save) < 3 && !MATHS.has(last as RaeType)) {
    return take('add', save, rng);
  }
  if (lock?.id === 'shape' && !session.flags.shapeServedThisLock) return take('shape', save, rng);

  const question = deal(weightedPick(rng, raeWeights(save)), save, rng);
  remember(save, question);
  return question;
}
