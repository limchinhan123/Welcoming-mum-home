import type { WebGLRenderer } from 'three';

/** Lazy stats.js overlay. Stays out of the main bundle. */
export async function mountPerf(_renderer: WebGLRenderer): Promise<void> {
  const Stats = (await import('stats.js')).default;
  const stats = new Stats();
  stats.dom.style.position = 'fixed';
  stats.dom.style.left = '8px';
  stats.dom.style.bottom = '8px';
  stats.dom.style.top = 'auto';
  stats.dom.style.zIndex = '40';
  document.body.append(stats.dom);
  const loop = () => {
    stats.update();
    requestAnimationFrame(loop);
  };
  loop();
}
