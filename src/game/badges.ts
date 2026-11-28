import type { SessionStats } from './types';

export interface Award {
  id: string;
  title: string;
}

export const RAE_BADGES = ['door_opener', 'super_counter', 'kind_heart'] as const;
export const BRANDON_BADGES = ['door_holder', 'best_helper', 'maths_wizard'] as const;
export const TEAM_BADGE = 'team_welcome_home';

function count(stats: SessionStats, ...skills: string[]): number {
  return skills.reduce(
    (sum, skill) =>
      sum + (stats.correctBySkill[skill as keyof SessionStats['correctBySkill']] ?? 0),
    0,
  );
}

/**
 * Both players always leave with at least two stickers. Nothing here ranks them.
 */
export function pickBadges(stats: SessionStats | undefined): { rae: Award[]; brandon: Award[] } {
  const safe = stats ?? {
    correctBySkill: {},
    hintsUsedTotal: 0,
    superHighFives: 0,
    daresDone: 0,
    sparklesBy: { rae: 0, brandon: 0, team: 0 },
  };
  const rae: Award[] = [];
  if (count(safe, 'count', 'add', 'sub') >= 3)
    rae.push({ id: 'super_counter', title: 'Super Counter' });
  if ((safe.correctBySkill.type ?? 0) >= 2) rae.push({ id: 'typing_star', title: 'Typing Star' });
  if ((safe.correctBySkill.shape ?? 0) >= 1)
    rae.push({ id: 'shape_finder', title: 'Shape Finder' });
  if ((safe.correctBySkill.pattern ?? 0) >= 1)
    rae.push({ id: 'pattern_pal', title: 'Pattern Pal' });
  if ((safe.correctBySkill.phonics ?? 0) >= 1)
    rae.push({ id: 'letter_love', title: 'Letter Love' });
  if (safe.hintsUsedTotal >= 3) rae.push({ id: 'brave_try', title: 'Brave Tryer' });
  rae.push({ id: 'door_opener', title: 'Door Opener' });
  if (rae.length < 2) rae.push({ id: 'kind_heart', title: 'Kind Heart' });

  const brandon: Award[] = [];
  if ((safe.correctBySkill.b_math ?? 0) >= 4)
    brandon.push({ id: 'maths_wizard', title: 'Maths Wizard' });
  if (safe.daresDone >= 1) brandon.push({ id: 'dare_champ', title: 'Dare Champion' });
  if (safe.superHighFives >= 1) brandon.push({ id: 'high_fiver', title: 'High-Five Hero' });
  brandon.push({ id: 'door_holder', title: 'Door Holder' });
  if (brandon.length < 2) brandon.push({ id: 'best_helper', title: 'Best Helper' });

  return { rae: unique(rae).slice(0, 3), brandon: unique(brandon).slice(0, 3) };
}

function unique(awards: Award[]): Award[] {
  const seen = new Set<string>();
  return awards.filter((award) => {
    if (seen.has(award.id)) return false;
    seen.add(award.id);
    return true;
  });
}
