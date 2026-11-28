import { h } from './h';

const WORDS = ['one', 'two', 'three'] as const;

/** M3 gate. Three labelled dots, tapped in numeric order. Not wired into the slice yet. */
export function parentalGate(onPass: () => void): HTMLElement {
  const root = h('div', { class: 'felt-panel' });
  let next = 0;
  WORDS.forEach((word, index) => {
    const btn = h('button', { type: 'button', text: word });
    btn.addEventListener('click', () => {
      if (index === next) next += 1;
      else next = 0;
      if (next === WORDS.length) onPass();
    });
    root.append(btn);
  });
  return root;
}
