import { STRINGS } from '../../content/strings.en';
import { h } from '../h';

export function createIntro(onSkip: () => void): HTMLElement {
  const el = h('section', { class: 'screen', id: 'screen-intro' });
  el.append(h('h2', { class: 'banner', text: STRINGS.intro }));
  el.append(h('p', { class: 'banner', text: STRINGS.introSub }));
  const skip = h('button', {
    class: 'pill',
    type: 'button',
    text: STRINGS.skip,
    'aria-label': STRINGS.skip,
  });
  skip.addEventListener('click', onSkip);
  el.append(skip);
  return el;
}
