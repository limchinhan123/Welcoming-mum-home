import type { Question } from '../../game/types';
import { STRINGS } from '../../content/strings.en';
import { h } from '../h';

export function mathCard(q: Question, entry: string, onSubmit: () => void): HTMLElement {
  const card = h('article', { class: 'card card-dad pop-in' });
  if (q.input === 'confirm') {
    card.append(h('p', { class: 'prompt dad-read', text: q.prompt.say }));
    const go = h('button', {
      class: 'pillow enter-pillow',
      type: 'button',
      text: STRINGS.enter,
      'aria-label': 'Enter',
    });
    go.addEventListener('click', onSubmit);
    card.append(go);
    return card;
  }
  const math = q.visual.kind === 'math' ? q.visual : null;
  const sum = math ? `${math.a} ${math.op} ${math.b}` : q.prompt.say;
  card.append(h('p', { class: 'sum', text: sum }));
  const slots = h('div', { class: 'digits', 'aria-label': 'Answer' });
  const shown = entry.padEnd(2, ' ').slice(0, 2);
  for (const ch of shown) slots.append(h('span', { class: 'digit', text: ch.trim() ? ch : '' }));
  const go = h('button', {
    class: 'pillow enter-pillow',
    type: 'button',
    text: STRINGS.enter,
    'aria-label': 'Enter',
  });
  go.addEventListener('click', onSubmit);
  card.append(slots, go);
  if (q.input === 'number') {
    const pad = h('div', { class: 'numpad' });
    pad.hidden = true;
    card.append(pad);
  }
  return card;
}

export function turnsPad(onDigit: (d: string) => void, onSubmit: () => void): HTMLElement {
  const pad = h('div', { class: 'numpad' });
  for (const d of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']) {
    const b = h('button', { class: 'pillow mini', type: 'button', text: d, 'aria-label': d });
    b.addEventListener('click', () => onDigit(d));
    pad.append(b);
  }
  const go = h('button', { class: 'pillow mini', type: 'button', text: STRINGS.enter });
  go.addEventListener('click', onSubmit);
  pad.append(go);
  return pad;
}
