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
  const caret = entry.length >= 2 ? 1 : entry.length;
  [...shown].forEach((ch, index) => {
    const slot = h('button', {
      class: index === caret ? 'digit is-active' : 'digit',
      type: 'button',
      text: ch.trim() ? ch : '',
      'aria-label': `Digit ${index + 1}`,
    });
    slot.dataset.slot = String(index);
    slot.addEventListener('click', () => {
      slots.querySelectorAll('.digit').forEach((node) => {
        node.classList.toggle('is-active', node === slot);
      });
    });
    slots.append(slot);
  });
  card.append(slots);
  return card;
}

/** On-screen pad for Daddy's number cards. Always shown; a physical keyboard still works. */
export function numberPad(
  onDigit: (d: string) => void,
  onBackspace: () => void,
  onSubmit: () => void,
): HTMLElement {
  const pad = h('div', { class: 'numpad', role: 'group', 'aria-label': 'Number pad' });
  const keys: Array<{ label: string; aria: string; key: string; run: () => void; extra?: string }> =
    [
      ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => ({
        label: d,
        aria: d,
        key: d,
        run: () => onDigit(d),
      })),
      {
        label: '⌫',
        aria: STRINGS.backspace,
        key: 'backspace',
        run: onBackspace,
        extra: 'pad-back',
      },
      { label: '0', aria: '0', key: '0', run: () => onDigit('0') },
      {
        label: STRINGS.enter,
        aria: STRINGS.enter,
        key: 'enter',
        run: onSubmit,
        extra: 'pad-enter',
      },
    ];
  for (const item of keys) {
    const button = h('button', {
      class: item.extra ? `pillow mini ${item.extra}` : 'pillow mini',
      type: 'button',
      text: item.label,
      'aria-label': item.aria,
    });
    button.dataset.key = item.key;
    button.addEventListener('click', item.run);
    pad.append(button);
  }
  return pad;
}

/** @deprecated use numberPad */
export const turnsPad = numberPad;
