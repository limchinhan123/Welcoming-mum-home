import { STRINGS } from '../../content/strings.en';
import { h } from '../h';

export function createPause(onKeep: () => void): HTMLElement {
  const el = h('div', { class: 'overlay hidden', id: 'screen-pause' });
  const panel = h('div', { class: 'felt-panel' });
  panel.append(h('h2', { text: STRINGS.paused }));
  const keep = h('button', { class: 'go', type: 'button', text: STRINGS.keepPlaying });
  keep.addEventListener('click', onKeep);
  panel.append(keep);
  el.append(panel);
  return el;
}
