export type EaseName = 'outBack' | 'outElastic' | 'inOutCubic' | 'outQuart' | 'linear';

interface Job {
  update(now: number): boolean;
}

const jobs: Job[] = [];

export function easing(name: EaseName, t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (name === 'linear') return t;
  if (name === 'outQuart') return 1 - (1 - t) ** 4;
  if (name === 'inOutCubic') return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  if (name === 'outBack') {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
  }
  const p = (2 * Math.PI) / 3;
  return 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * p) + 1;
}

export function tickTweens(now: number): void {
  for (let i = jobs.length - 1; i >= 0; i--) {
    if (jobs[i]!.update(now)) jobs.splice(i, 1);
  }
}

export function tweenNumber(
  from: number,
  to: number,
  dur: number,
  ease: EaseName,
  apply: (v: number) => void,
  now = performance.now(),
): void {
  jobs.push({
    update(t) {
      const k = dur <= 0 ? 1 : Math.min(1, (t - now) / dur);
      apply(from + (to - from) * easing(ease, k));
      return k >= 1;
    },
  });
}

export function quad(a: number, b: number, c: number, t: number): number {
  const u = 1 - t;
  return u * u * a + 2 * u * t * b + t * t * c;
}
