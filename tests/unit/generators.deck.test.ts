import { describe, expect, it } from 'vitest';
import { defaultSave } from '../../src/app/persistence';
import { noteAnswer } from '../../src/game/adaptive';
import { nextQuestion, raeWeights } from '../../src/game/deck';
import { genAdd } from '../../src/game/generators/add';
import { genCount } from '../../src/game/generators/count';
import { genBDare, genBFamily, genBMath, genBOdd } from '../../src/game/generators/brandon';
import { genColour } from '../../src/game/generators/colour';
import { genCompare } from '../../src/game/generators/compare';
import { genJigsaw } from '../../src/game/generators/jigsaw';
import { genLetter } from '../../src/game/generators/letter';
import { genOdd } from '../../src/game/generators/odd';
import { genPattern } from '../../src/game/generators/pattern';
import { genShape } from '../../src/game/generators/shape';
import { genSub } from '../../src/game/generators/sub';
import { genType } from '../../src/game/generators/type';
import { createSession } from '../../src/game/session';
import { applyTypeKey, letterStrip, typeablesOf } from '../../src/game/typing';
import { mulberry32 } from '../../src/game/rng';
import type { ChoiceQuestion } from '../../src/game/types';

const LEVELS = [1, 2, 3, 4, 5] as const;

describe('rae generators', () => {
  it('type targets stay short, lowercase, and forgiving', () => {
    for (const level of LEVELS) {
      const rng = mulberry32(20 + level);
      for (let i = 0; i < 200; i++) {
        const q = genType(level, rng, { recentHashes: [], recentTargets: [] });
        expect(q.target).toMatch(/^[a-z ]+$/);
        expect(typeablesOf(q.target).length).toBeLessThanOrEqual(14);
        expect(q.target.length).toBeLessThanOrEqual(16);
        const letters = typeablesOf(q.target);
        let typed = 0;
        for (const ch of letters) {
          const miss = applyTypeKey(q.target, typed, ch === 'a' ? 'z' : 'a');
          expect(miss.accepted).toBe(false);
          expect(miss.typedLetters).toBe(typed);
          const hit = applyTypeKey(q.target, typed, ch.toUpperCase());
          expect(hit.accepted).toBe(true);
          typed = hit.typedLetters;
        }
        expect(typed).toBe(letters.length);
        const strip = letterStrip(letters[0]!, level, rng);
        expect(strip).toHaveLength(3);
        expect(new Set(strip).size).toBe(3);
        expect(strip).toContain(letters[0]);
      }
    }
  });

  it('shape, colour, pattern, odd, compare, letter, and jigsaw stay inside their ranges', () => {
    for (const level of LEVELS) {
      const rng = mulberry32(80 + level);
      for (let i = 0; i < 400; i++) {
        const shape = genShape(level, rng);
        expect(shape.options).toContain(shape.answer);
        expect(new Set(shape.options).size).toBe(shape.options.length);
        expect(shape.options.length).toBe(level === 1 ? 2 : 3);

        const colour = genColour(level, rng);
        expect(colour.options).toContain(colour.answer);
        expect(new Set(colour.options).size).toBe(colour.options.length);

        const pattern = genPattern(level, rng);
        expect(pattern.options).toContain(pattern.answer);
        expect(new Set(pattern.options).size).toBe(pattern.options.length);
        if (pattern.visual.kind === 'sequence') {
          expect(pattern.visual.items.length).toBeGreaterThanOrEqual(2);
        }

        const odd = genOdd(level, rng);
        expect(odd.options).toContain(odd.answer);
        expect(odd.visual.kind).toBe('sequence');

        const compare = genCompare(level, rng);
        expect(compare.options).toContain(compare.answer);
        if (compare.visual.kind === 'compare') {
          const [a, b] = compare.visual.counts;
          expect(a).toBeGreaterThanOrEqual(1);
          expect(b).toBeLessThanOrEqual(9);
          if (level < 5) expect(a).not.toBe(b);
        }

        const letter = genLetter(level, rng);
        const said = letter.prompt.say.match(/starts with ([a-z])/)?.[1];
        expect(letter.answer.startsWith(said ?? '')).toBe(true);
        expect(letter.options).toHaveLength(3);

        const jig = genJigsaw(level, rng);
        expect(jig.input).toBe('drag');
        const slots = Object.keys(jig.solution);
        expect(slots.length).toBe(level <= 1 ? 2 : level === 2 ? 3 : 4);
        for (const piece of Object.values(jig.solution)) expect(jig.pieces).toContain(piece);
        if (level >= 4) expect(jig.pieces).toContain('decoy');
      }
    }
  });

  it('add and sub stay inside the toddler ranges', () => {
    for (const level of LEVELS) {
      const rng = mulberry32(3 + level);
      for (let i = 0; i < 300; i++) {
        const add = genAdd(level, rng);
        expect(add.answer).toBeGreaterThanOrEqual(2);
        expect(add.answer).toBeLessThan(10);
        const sub = genSub(level, rng);
        expect(sub.answer).toBeGreaterThanOrEqual(level <= 3 ? 1 : 0);
        expect(sub.answer).toBeLessThanOrEqual(8);
      }
    }
  });
});

describe('brandon generators', () => {
  it('keeps maths in 0..99 and deals odd, family, and dare cards', () => {
    for (const level of LEVELS) {
      const rng = mulberry32(11 + level);
      for (let i = 0; i < 200; i++) {
        const math = genBMath(level, rng);
        expect(math.answer).toBeGreaterThanOrEqual(0);
        expect(math.answer).toBeLessThanOrEqual(99);
        expect(Number.isInteger(math.answer)).toBe(true);
      }
      const odd = genBOdd(level, rng);
      expect(odd.options).toHaveLength(4);
      expect(odd.options).toContain(odd.answer);
      expect(new Set(odd.options).size).toBe(4);
      const family = genBFamily(level, rng);
      expect(family.options).toContain(family.answer);
      const dare = genBDare(level, rng);
      expect(dare.input).toBe('confirm');
      expect(dare.confirmBy).toBe('rae');
      expect(dare.autoConfirmMs).toBe(20_000);
    }
  });
});

function raeSave(seed = 1) {
  const save = defaultSave();
  save.tutorials.firstCount = true;
  save.session = createSession('solo', 'normal', seed);
  save.session.locks[0]!.needed = 99;
  return save;
}

describe('deck', () => {
  it('does not repeat a type back to back and covers maths and typing', () => {
    const save = raeSave(4);
    const rng = mulberry32(4);
    const types: string[] = [];
    for (let i = 0; i < 16; i++) {
      const q = nextQuestion(save, 'rae', rng);
      types.push(q.type);
      save.history.recentHashes.push(q.id);
      save.session!.cardsServed += 1;
    }
    for (let i = 1; i < types.length; i++) expect(types[i]).not.toBe(types[i - 1]);
    const maths = types.filter((t) => t === 'count' || t === 'add' || t === 'sub').length;
    expect(maths).toBeGreaterThanOrEqual(3);
    expect(types.filter((t) => t === 'type').length).toBeGreaterThanOrEqual(2);
    expect(types).not.toContain('phonics');
  });

  it('puts a shape card on the shape lock', () => {
    const save = raeSave(9);
    save.session!.lockIndex = 3;
    expect(save.session!.locks[3]!.id).toBe('shape');
    save.session!.flags.lastRaeType = 'count';
    const q = nextQuestion(save, 'rae', mulberry32(9));
    expect(q.type).toBe('shape');
    expect(save.session!.flags.shapeServedThisLock).toBe(true);
  });

  it('serves a comfort card at an easier level after a struggle', () => {
    const save = raeSave(2);
    save.players.rae.skills.count.level = 3;
    save.players.rae.skills.count.firstTryRate = 1;
    save.session!.flags.needsComfortCard = true;
    const q = nextQuestion(save, 'rae', mulberry32(2)) as ChoiceQuestion<number>;
    expect(q.type).toBe('count');
    expect(q.level).toBe(2);
    expect(save.session!.flags.needsComfortCard).toBe(false);
  });

  it('opens letter cards only once typing is at level 3', () => {
    const save = raeSave(1);
    expect(raeWeights(save).phonics).toBe(0);
    save.players.rae.skills.type.level = 3;
    expect(raeWeights(save).phonics).toBeGreaterThan(0);
  });

  it('gives Daddy more than maths', () => {
    const save = raeSave(6);
    save.tutorials.brandonIntro = true;
    const rng = mulberry32(6);
    const types = new Set<string>();
    for (let i = 0; i < 40; i++) types.add(nextQuestion(save, 'brandon', rng).type);
    expect(types.has('b_math')).toBe(true);
    expect(types.has('b_odd') || types.has('b_family') || types.has('b_dare')).toBe(true);
  });
});

describe('adaptive', () => {
  it('promotes after 3 quick first tries and only once per session', () => {
    const save = raeSave(1);
    const session = save.session!;
    const question = genCount(1, mulberry32(1));
    for (let i = 0; i < 3; i++) noteAnswer(save, session, question, true, 0, 1000);
    expect(save.players.rae.skills.count.level).toBe(2);
    noteAnswer(save, session, question, true, 0, 1000);
    noteAnswer(save, session, question, true, 0, 1000);
    noteAnswer(save, session, question, true, 0, 1000);
    expect(save.players.rae.skills.count.level).toBe(2);
  });

  it('demotes after two helped cards and queues a comfort card on the third hint', () => {
    const save = raeSave(1);
    save.players.rae.skills.count.level = 3;
    const session = save.session!;
    const question = genCount(3, mulberry32(1));
    noteAnswer(save, session, question, false, 2, 4000);
    expect(save.players.rae.skills.count.level).toBe(3);
    noteAnswer(save, session, question, false, 3, 4000);
    expect(save.players.rae.skills.count.level).toBe(2);
    expect(session.flags.needsComfortCard).toBe(true);
  });
});
