import { STRINGS } from '../../content/strings.en';
import { h } from '../h';

export function createNight(): HTMLElement {
  const el = h('section', { class: 'screen center hidden', id: 'screen-night' });
  el.append(h('h2', { class: 'banner', text: STRINGS.night }));
  return el;
}
