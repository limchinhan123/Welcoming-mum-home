import { STRINGS } from '../../content/strings.en';
import { h } from '../h';

export function createLoading(): HTMLElement {
  const el = h('section', { class: 'screen center', id: 'screen-loading' });
  const muse = h('div', { class: 'muse-load', 'aria-hidden': 'true' });
  const ribbon = h('div', { class: 'load-ribbon' });
  ribbon.append(h('span'));
  el.append(muse, ribbon, h('p', { text: STRINGS.loading }));
  return el;
}
