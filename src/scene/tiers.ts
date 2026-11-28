export type Tier = 'high' | 'mid' | 'low';

/** M6 governor. The URL flag and the saved tier pick the cap until then. */
export function dprFor(tier: Tier): number {
  if (tier === 'high') return 2;
  if (tier === 'low') return 1.25;
  return 1.5;
}
