import { STRINGS } from '../../content/strings.en';
import { h } from '../h';

export function createCelebration(onSkip: () => void): HTMLElement {
  const el = h('section', { class: 'screen hidden', id: 'screen-celebration' });
  const banner = h('h2', { class: 'banner', text: STRINGS.celebrate });
  const skip = h('button', { class: 'pill', type: 'button', text: STRINGS.skip });
  skip.addEventListener('click', onSkip);
  el.append(banner, h('p', { text: STRINGS.hooray }), skip);
  return el;
}
