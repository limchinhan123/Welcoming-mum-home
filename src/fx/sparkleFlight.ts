import { quad, easing } from './motion';

interface Job {
  update(now: number): boolean;
}
const jobs: Job[] = [];

export function tickFlights(now: number): void {
  for (let i = jobs.length - 1; i >= 0; i--) {
    if (jobs[i]!.update(now)) jobs.splice(i, 1);
  }
}

export function flySparkle(
  el: HTMLElement,
  from: { x: number; y: number },
  to: { x: number; y: number },
  dur = 700,
): void {
  const mid = { x: (from.x + to.x) / 2 + 30, y: Math.min(from.y, to.y) - 90 };
  const start = performance.now();
  el.style.left = '0px';
  el.style.top = '0px';
  jobs.push({
    update(now) {
      const k = Math.min(1, (now - start) / dur);
      const e = easing('inOutCubic', k);
      const x = quad(from.x, mid.x, to.x, e);
      const y = quad(from.y, mid.y, to.y, e);
      const s = 0.8 + Math.sin(e * Math.PI) * 0.45;
      el.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      if (k >= 1) {
        el.remove();
        return true;
      }
      return false;
    },
  });
}
