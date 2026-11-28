import type { Mode } from '../../game/types';
import { STRINGS } from '../../content/strings.en';
import { h } from '../h';
import { portraitCanvas } from '../icons';

export function createWho(actions: { onGo: (mode: Mode) => void }, initial: Mode): HTMLElement {
  const el = h('section', { class: 'screen center', id: 'screen-who' });
  const panel = h('div', { class: 'felt-panel' });
  panel.style.setProperty('--lane', 'var(--sage)');
  let raeOn = true;
  let dadOn = initial !== 'solo';
  let mode: Mode = initial === 'solo' ? 'together' : initial;

  const title = h('h2', { text: STRINGS.who });
  const rae = h('button', { class: 'portrait rae', type: 'button', 'aria-label': 'Rae' });
  rae.append(portraitCanvas('rae'), h('span', { text: 'Rae' }));
  const dad = h('button', { class: 'portrait dad', type: 'button', 'aria-label': 'Daddy' });
  dad.append(portraitCanvas('brandon'), h('span', { text: 'Daddy' }));
  const together = h('button', { class: 'pill', type: 'button', text: STRINGS.together });
  const turns = h('button', { class: 'pill', type: 'button', text: STRINGS.turns });
  const solo = h('button', { class: 'pill', type: 'button', text: STRINGS.solo });
  const go = h('button', {
    class: 'go',
    type: 'button',
    text: STRINGS.go,
    'aria-label': STRINGS.go,
  });

  const paint = () => {
    rae.dataset.on = raeOn ? '1' : '0';
    dad.dataset.on = dadOn ? '1' : '0';
    const effective: Mode = !dadOn || mode === 'solo' ? 'solo' : mode;
    together.dataset.on = effective === 'together' ? '1' : '0';
    turns.dataset.on = effective === 'turns' ? '1' : '0';
    solo.dataset.on = effective === 'solo' ? '1' : '0';
  };
  rae.addEventListener('click', () => {
    raeOn = true;
    paint();
  });
  dad.addEventListener('click', () => {
    dadOn = !dadOn;
    paint();
  });
  together.addEventListener('click', () => {
    mode = 'together';
    dadOn = true;
    paint();
  });
  turns.addEventListener('click', () => {
    mode = 'turns';
    dadOn = true;
    paint();
  });
  solo.addEventListener('click', () => {
    mode = 'solo';
    dadOn = false;
    paint();
  });
  go.addEventListener('click', () => {
    const effective: Mode = !dadOn ? 'solo' : mode === 'solo' ? 'solo' : mode;
    actions.onGo(effective);
  });
  paint();
  const row = h('div', { class: 'who-row' });
  row.append(rae, dad);
  const pills = h('div', { class: 'pills' });
  pills.append(together, turns, solo);
  panel.append(title, row, pills, go);
  el.append(panel);
  return el;
}
