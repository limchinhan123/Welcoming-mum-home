import type { ChoiceQuestion } from '../../game/types';
import { h } from '../h';
import { PALETTE } from '../../scene/materials';
import { itemIcon } from '../icons';

function pips(n: number): HTMLElement {
  const wrap = h('span', { class: 'dots', 'aria-hidden': 'true' });
  wrap.dataset.n = String(n);
  const spots: Record<number, [number, number][]> = {
    0: [],
    1: [[1, 1]],
    2: [
      [0, 0],
      [2, 2],
    ],
    3: [
      [0, 0],
      [1, 1],
      [2, 2],
    ],
    4: [
      [0, 0],
      [2, 0],
      [0, 2],
      [2, 2],
    ],
    5: [
      [0, 0],
      [2, 0],
      [1, 1],
      [0, 2],
      [2, 2],
    ],
    6: [
      [0, 0],
      [2, 0],
      [0, 1],
      [2, 1],
      [0, 2],
      [2, 2],
    ],
    7: [
      [0, 0],
      [1, 0],
      [2, 0],
      [1, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ],
    8: [
      [0, 0],
      [1, 0],
      [2, 0],
      [0, 1],
      [2, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ],
    9: [
      [0, 0],
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ],
  };
  for (const [c, r] of spots[n] ?? []) {
    const pip = h('i');
    pip.style.gridColumn = String(c + 1);
    pip.style.gridRow = String(r + 1);
    wrap.append(pip);
  }
  return wrap;
}

function objects(q: ChoiceQuestion<number>): HTMLElement {
  const visual = q.visual.kind === 'objects' ? q.visual : null;
  const row = h('div', { class: 'objects' });
  if (!visual) return row;
  const draw = (count: number, fadedFrom?: number) => {
    const group = h('div', { class: 'object-row' });
    for (let i = 0; i < count; i++) {
      const icon = itemIcon(visual.item);
      if (fadedFrom != null && i >= count - fadedFrom) {
        icon.classList.add('faded');
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', '12');
        line.setAttribute('y1', '52');
        line.setAttribute('x2', '52');
        line.setAttribute('y2', '12');
        line.setAttribute('stroke', PALETTE.ink);
        line.setAttribute('stroke-width', '4');
        line.setAttribute('stroke-linecap', 'round');
        icon.append(line);
      }
      group.append(icon);
    }
    return group;
  };
  if (visual.op === '+' && visual.groups.length === 2) {
    row.append(draw(visual.groups[0] ?? 0));
    row.append(h('span', { class: 'op', text: '+' }));
    row.append(draw(visual.groups[1] ?? 0));
  } else {
    row.append(draw(visual.groups[0] ?? 0, visual.removeCount));
  }
  if (visual.showNumerals && visual.op === '+') {
    row.append(h('p', { class: 'numerals', text: `${visual.groups[0]} + ${visual.groups[1]}` }));
  }
  return row;
}

export function choiceCard(
  q: ChoiceQuestion<number>,
  onPick: (index: number, value: number) => void,
): HTMLElement {
  const card = h('article', { class: 'card card-rae pop-in' });
  const head = h('div', { class: 'card-head' });
  head.append(h('p', { class: 'prompt', text: q.prompt.say }));
  card.append(head, objects(q));
  const options = h('div', { class: 'pillows' });
  q.options.forEach((value, index) => {
    const btn = h('button', {
      class: 'pillow',
      type: 'button',
      'aria-label': value === 0 ? 'None left' : String(value),
    });
    btn.append(h('span', { class: 'num', text: String(value) }));
    if (value === 0) btn.append(h('span', { class: 'none', text: 'None left!' }));
    else btn.append(pips(value));
    let sx = 0;
    let sy = 0;
    let moved = false;
    btn.addEventListener('pointerdown', (ev) => {
      sx = ev.clientX;
      sy = ev.clientY;
      moved = false;
    });
    btn.addEventListener('pointermove', (ev) => {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 12) moved = true;
    });
    btn.addEventListener('pointerup', () => {
      if (moved) return;
      btn.classList.add('pressed');
      onPick(index, value);
    });
    btn.dataset.choice = '1';
    if (value === q.answer) btn.dataset.answer = '1';
    options.append(btn);
  });
  card.append(options);
  return card;
}

export function markHint(card: HTMLElement, step: 0 | 1 | 2 | 3): void {
  card.querySelectorAll('.pillow').forEach((el) => el.classList.remove('hint-glow'));
  if (step < 3) return;
  card.querySelector('.pillow[data-answer="1"]')?.classList.add('hint-glow');
}

export function markTried(card: HTMLElement, index: number): void {
  const btn = card.querySelectorAll('.pillow')[index];
  btn?.classList.add('tried');
}
