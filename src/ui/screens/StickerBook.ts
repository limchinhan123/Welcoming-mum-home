import { STRINGS } from '../../content/strings.en';
import { h } from '../h';

export function createBook(onClose: () => void): HTMLElement {
  const el = h('section', { class: 'screen center hidden', id: 'screen-book' });
  const panel = h('div', { class: 'felt-panel' });
  panel.append(h('h2', { text: STRINGS.stickerBook }));
  panel.append(h('p', { text: 'Door opener · Super counter · Door holder' }));
  const back = h('button', { class: 'pill', type: 'button', text: STRINGS.close });
  back.addEventListener('click', onClose);
  panel.append(back);
  el.append(panel);
  return el;
}
