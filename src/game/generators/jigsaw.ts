import type { DragQuestion, GenHistory, Level } from '../types';
import type { Rng } from '../rng';
import { hashString, pick, shuffle } from './helpers';

const PICTURES = ['jig_muse', 'jig_house', 'jig_steffi', 'jig_rae', 'jig_bags'] as const;

const NAMES: Record<(typeof PICTURES)[number], string> = {
  jig_muse: 'Muse',
  jig_house: 'the house',
  jig_steffi: 'Mummy',
  jig_rae: 'Rae',
  jig_bags: 'the bags',
};

export function genJigsaw(level: Level, rng: Rng, _history?: GenHistory): DragQuestion {
  const pictureId = pick(rng, PICTURES);
  const pieces = (level <= 1 ? 2 : level === 2 ? 3 : 4) as 2 | 3 | 4;
  const decoy = level >= 4;
  const ids = Array.from({ length: pieces }, (_, i) => `p${i}`);
  const targets = ids.map((_, i) => `s${i}`);
  const solution: Record<string, string> = {};
  targets.forEach((slot, i) => {
    solution[slot] = ids[i]!;
  });
  const pieceIds = decoy ? [...ids, 'decoy'] : [...ids];
  return {
    id: hashString(`jigsaw|${level}|${pictureId}|${pieces}|${decoy ? 1 : 0}`),
    type: 'jigsaw',
    skill: 'jigsaw',
    level,
    player: 'rae',
    input: 'drag',
    prompt: {
      say: `Put ${NAMES[pictureId]} back together!`,
      clips: ['jigsaw'],
    },
    visual: { kind: 'jigsaw', pictureId, pieces, decoy },
    targets,
    pieces: shuffle(rng, pieceIds),
    solution,
    hintScaffold: 'highlight',
  };
}
