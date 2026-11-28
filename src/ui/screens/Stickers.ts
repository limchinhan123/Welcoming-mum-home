import { STRINGS } from '../../content/strings.en';
import { h } from '../h';
import { stickerArt } from '../icons';

export function createStickers(actions: { onAgain: () => void; onDone: () => void }): {
  el: HTMLElement;
  setTotal: (n: number) => void;
  setAwards: (rae: { title: string }[], brandon: { title: string }[], total: number) => void;
} {
  const el = h('section', { class: 'screen center hidden', id: 'screen-stickers' });
  const panel = h('div', { class: 'felt-panel' });
  panel.append(h('h2', { text: STRINGS.hooray }));
  const grid = h('div', { class: 'stickers' });
  const sticker = (className: string, label: string, item: string) => {
    const card = h('div', { class: `sticker ${className}` });
    card.append(stickerArt(item), h('span', { text: label }));
    return card;
  };
  grid.append(
    sticker('sticker-rae', 'Door opener', 'penguin'),
    sticker('sticker-rae', 'Super counter', 'bunny'),
    sticker('sticker-dad', 'Door holder', 'penguin'),
    sticker('sticker-dad', 'Maths wizard', 'bunny'),
  );
  const total = h('p', { class: 'prompt' });
  const actionsRow = h('div', { class: 'actions' });
  const again = h('button', { class: 'go', type: 'button', text: STRINGS.playAgain });
  const done = h('button', { class: 'pill', type: 'button', text: STRINGS.allDone });
  again.addEventListener('click', actions.onAgain);
  done.addEventListener('click', actions.onDone);
  actionsRow.append(again, done);
  panel.append(grid, total, actionsRow);
  el.append(panel);
  const paint = (who: string, title: string, item: string) => {
    grid.append(sticker(who, title, item));
  };
  return {
    el,
    setTotal(n) {
      total.textContent = `${STRINGS.togetherSparkles} ${n} ${STRINGS.sparklesWord}`;
    },
    setAwards(rae, brandon, sparkles) {
      const art = ['penguin', 'bunny', 'apple', 'strawberry', 'dumpling', 'pizza'];
      grid.replaceChildren();
      rae.forEach((badge, index) => paint('sticker-rae', badge.title, art[index % art.length]!));
      brandon.forEach((badge, index) =>
        paint('sticker-dad', badge.title, art[(index + 2) % art.length]!),
      );
      total.textContent = `${STRINGS.togetherSparkles} ${sparkles} ${STRINGS.sparklesWord}`;
    },
  };
}
