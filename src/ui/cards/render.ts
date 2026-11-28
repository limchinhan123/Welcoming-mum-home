import type { ChoiceQuestion, PlayerId, Question } from '../../game/types';
import { hashString } from '../../game/generators/helpers';
import { letterStrip, nextTypeLetter, typeablesOf } from '../../game/typing';
import { mulberry32 } from '../../game/rng';
import { itemIcon } from '../icons';
import { h } from '../h';
import { choiceCard } from './ChoiceCard';
import { mathCard, numberPad } from './MathCard';
import { shapeSvg } from './shapeSvg';

const SWATCH: Record<string, string> = {
  red: '#E07A7A',
  yellow: '#F7D98B',
  green: '#9FB394',
  blue: '#7FA7D9',
  orange: '#F0A36B',
  pink: '#F2B8B5',
  purple: '#C3B1D8',
};

const SHAPE_FILL = ['#F7D98B', '#F2B8B5', '#9FB394', '#7FA7D9', '#F0A36B', '#E7D4F2'];

const JIGSAW_HUE: Record<string, [string, string]> = {
  jig_muse: ['#F2B8B5', '#FFF8EE'],
  jig_house: ['#9FB394', '#F7D98B'],
  jig_steffi: ['#F3C7B0', '#3E2C33'],
  jig_rae: ['#F7D98B', '#F2B8B5'],
  jig_bags: ['#F0A36B', '#9FB394'],
};

export interface MountHandlers {
  onChoice: (player: PlayerId, index: number, value: number | string) => void;
  onLetter: (letter: string) => void;
  onPiece: (pieceId: string) => void;
  onSubmit: () => void;
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onReplay: () => void;
}

function press(button: HTMLElement, run: () => void): void {
  let sx = 0;
  let sy = 0;
  let moved = false;
  button.addEventListener('pointerdown', (ev) => {
    sx = ev.clientX;
    sy = ev.clientY;
    moved = false;
  });
  button.addEventListener('pointermove', (ev) => {
    if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 12) moved = true;
  });
  button.addEventListener('pointerup', () => {
    if (moved) return;
    button.classList.add('pressed');
    run();
  });
}

function shell(player: PlayerId, say: string, onReplay: () => void): HTMLElement {
  const card = h('article', {
    class: `card ${player === 'rae' ? 'card-rae' : 'card-dad'} pop-in`,
  });
  const head = h('div', { class: 'card-head' });
  head.append(h('p', { class: player === 'rae' ? 'prompt' : 'prompt dad-read', text: say }));
  if (player === 'rae') {
    const replay = h('button', {
      class: 'pill',
      type: 'button',
      text: '🔊',
      'aria-label': 'Hear it again',
    });
    replay.addEventListener('click', onReplay);
    head.append(replay);
  }
  card.append(head);
  return card;
}

function optionButton(
  label: string,
  index: number,
  selected: boolean,
  onPick: () => void,
  picture?: Node,
): HTMLButtonElement {
  const button = h('button', {
    class: 'pillow',
    type: 'button',
    'aria-label': label,
  });
  button.dataset.choice = '1';
  if (selected) button.dataset.answer = '1';
  if (picture) button.append(picture);
  if (label) button.append(h('span', { class: 'opt-label', text: label }));
  press(button, onPick);
  button.dataset.index = String(index);
  return button;
}

function stringChoice(
  player: PlayerId,
  q: Question & { input: 'choice'; options: (string | number)[]; answer: string | number },
  handlers: MountHandlers,
  pictures: (index: number) => Node | undefined,
  labelOf: (value: string | number, index: number) => string,
): HTMLElement {
  const card = shell(player, q.prompt.say, handlers.onReplay);
  const row = h('div', { class: 'pillows' });
  q.options.forEach((value, index) => {
    const picture = pictures(index);
    const label = labelOf(value, index);
    row.append(
      optionButton(
        label,
        index,
        value === q.answer,
        () => handlers.onChoice(player, index, value),
        picture,
      ),
    );
  });
  card.append(row);
  return card;
}

function typeCard(
  q: Question & { input: 'type' },
  entry: string,
  handlers: MountHandlers,
): HTMLElement {
  const card = shell('rae', q.prompt.say, handlers.onReplay);
  const ghosts = h('p', { class: 'ghosts', 'aria-label': q.target });
  const filled = entry.length;
  [...q.target].forEach((ch, index) => {
    const span = h('span', {
      class: index < filled ? 'ghost ink' : 'ghost',
      text: ch === ' ' ? ' ' : ch,
    });
    if (index === filled && /[a-z]/i.test(ch)) span.classList.add('active');
    ghosts.append(span);
  });
  card.append(ghosts);
  const next = nextTypeLetter(q.target, typeablesOf(entry).length);
  if (next) {
    const seed = Number.parseInt(hashString(`${q.id}|${next}`).slice(0, 8), 16) || 1;
    const letters = letterStrip(next, q.level, mulberry32(seed));
    const strip = h('div', { class: 'letter-strip' });
    letters.forEach((letter, index) => {
      const tile = h('button', {
        class: 'pillow letter-tile',
        type: 'button',
        text: letter,
        'aria-label': letter,
      });
      tile.dataset.choice = '1';
      tile.dataset.letter = letter;
      if (letter === next) tile.dataset.answer = '1';
      press(tile, () => handlers.onLetter(letter));
      tile.dataset.index = String(index);
      strip.append(tile);
    });
    card.append(strip);
    const board = h('div', { class: 'qwerty', 'aria-hidden': 'true' });
    for (const row of ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']) {
      const line = h('div', { class: 'qwerty-row' });
      for (const ch of row) {
        const key = h('i', { class: ch === next ? 'key hot' : 'key', text: ch });
        line.append(key);
      }
      board.append(line);
    }
    card.append(board);
  }
  return card;
}

function jigsawCard(
  q: Question & { input: 'drag' },
  entry: string,
  handlers: MountHandlers,
): HTMLElement {
  const card = shell('rae', q.prompt.say, handlers.onReplay);
  const placed = new Set(entry.split(',').filter(Boolean));
  const picture = q.visual.kind === 'jigsaw' ? q.visual.pictureId : 'jig_house';
  const hue = JIGSAW_HUE[picture] ?? ['#F2B8B5', '#9FB394'];
  const frame = h('div', { class: 'jigsaw-frame' });
  q.targets.forEach((slot, index) => {
    const piece = q.solution[slot];
    const cell = h('div', { class: placed.has(piece ?? '') ? 'slot filled' : 'slot' });
    cell.style.background = index % 2 === 0 ? hue[0]! : hue[1]!;
    if (piece && placed.has(piece)) cell.append(h('span', { text: String(index + 1) }));
    frame.append(cell);
  });
  const tray = h('div', { class: 'pillows' });
  q.pieces.forEach((piece, index) => {
    if (placed.has(piece)) return;
    const correct = Object.values(q.solution).includes(piece);
    const swatch = h('span', {
      class: 'piece-swatch',
      text: piece === 'decoy' ? '?' : piece.slice(1),
    });
    swatch.style.background = piece === 'decoy' ? '#E7D4F2' : hue[index % 2]!;
    const button = optionButton(
      piece === 'decoy' ? 'extra' : `piece ${Number(piece.slice(1)) + 1}`,
      index,
      correct,
      () => handlers.onPiece(piece),
      swatch,
    );
    tray.append(button);
  });
  card.append(frame, tray);
  return card;
}

function pictureRow(items: readonly string[]): HTMLElement {
  const row = h('div', { class: 'objects' });
  for (const item of items) row.append(itemIcon(item));
  return row;
}

export function mountQuestion(
  player: PlayerId,
  q: Question,
  entry: string,
  handlers: MountHandlers,
): HTMLElement {
  if (q.input === 'type' && player === 'rae') return typeCard(q, entry, handlers);
  if (q.input === 'drag') return jigsawCard(q, entry, handlers);
  if (q.input === 'number' || (q.input === 'confirm' && q.type !== 'b_dare')) {
    const card = mathCard(q, entry, handlers.onSubmit);
    if (q.input === 'number')
      card.append(numberPad(handlers.onDigit, handlers.onBackspace, handlers.onSubmit));
    return card;
  }
  if (q.input === 'confirm' && q.type === 'b_dare') {
    const card = shell(player, q.prompt.say, handlers.onReplay);
    const go = h('button', {
      class: 'pillow dare',
      type: 'button',
      text: '🐔',
      'aria-label': 'Daddy did it',
    });
    go.dataset.choice = '1';
    go.dataset.answer = '1';
    press(go, handlers.onSubmit);
    card.append(go);
    return card;
  }
  if (q.input !== 'choice') return shell(player, q.prompt.say, handlers.onReplay);

  if (q.type === 'count' || q.type === 'add' || q.type === 'sub') {
    const card = choiceCard(q as ChoiceQuestion<number>, (index, value) =>
      handlers.onChoice(player, index, value),
    );
    const replay = h('button', {
      class: 'pill',
      type: 'button',
      text: '🔊',
      'aria-label': 'Hear it again',
    });
    replay.addEventListener('click', handlers.onReplay);
    card.querySelector('.card-head')?.append(replay);
    return card;
  }

  if (q.type === 'shape') {
    const card = shell(player, q.prompt.say, handlers.onReplay);
    const row = h('div', { class: 'pillows' });
    q.options.forEach((value, index) => {
      const name = String(value);
      row.append(
        optionButton(
          name,
          index,
          value === q.answer,
          () => handlers.onChoice(player, index, value),
          shapeSvg(name, SHAPE_FILL[index % SHAPE_FILL.length]),
        ),
      );
    });
    card.append(row);
    return card;
  }

  if (q.type === 'colour') {
    const card = shell(player, q.prompt.say, handlers.onReplay);
    const row = h('div', { class: 'pillows' });
    q.options.forEach((value, index) => {
      const id = String(value);
      const swatch = h('span', { class: 'swatch' });
      swatch.style.background = SWATCH[id] ?? '#F7D98B';
      const iconName = q.optionIcons?.[index] ?? 'apple';
      swatch.append(itemIcon(iconName));
      row.append(
        optionButton(
          id,
          index,
          value === q.answer,
          () => handlers.onChoice(player, index, value),
          swatch,
        ),
      );
    });
    card.append(row);
    return card;
  }

  if (q.type === 'pattern' && q.visual.kind === 'sequence') {
    const card = shell(player, q.prompt.say, handlers.onReplay);
    const seq = pictureRow(q.visual.items);
    seq.append(h('span', { class: 'op', text: '?' }));
    const row = h('div', { class: 'pillows' });
    q.options.forEach((value, index) => {
      row.append(
        optionButton(
          String(value),
          index,
          value === q.answer,
          () => handlers.onChoice(player, index, value),
          itemIcon(String(value)),
        ),
      );
    });
    card.append(seq, row);
    return card;
  }

  if (q.type === 'odd' && q.visual.kind === 'sequence') {
    const card = shell(player, q.prompt.say, handlers.onReplay);
    const row = h('div', { class: 'pillows' });
    q.options.forEach((value, index) => {
      const item = q.visual.kind === 'sequence' ? q.visual.items[index] : undefined;
      row.append(
        optionButton(
          item ?? String(value),
          index,
          value === q.answer,
          () => handlers.onChoice(player, index, value),
          item ? itemIcon(item) : undefined,
        ),
      );
    });
    card.append(row);
    return card;
  }

  if (q.type === 'compare' && q.visual.kind === 'compare') {
    const card = shell(player, q.prompt.say, handlers.onReplay);
    const row = h('div', { class: 'pillows' });
    const [left, right] = q.visual.counts;
    const draw = (count: number) => {
      const bag = h('span', { class: 'bag' });
      for (let i = 0; i < count; i++)
        bag.append(itemIcon(q.visual.kind === 'compare' ? q.visual.item : 'apple'));
      return bag;
    };
    q.options.forEach((value, index) => {
      const name = String(value);
      const picture =
        name === 'left'
          ? draw(left)
          : name === 'right'
            ? draw(right)
            : h('span', { class: 'opt-label', text: 'Same' });
      const label = name === 'same' ? 'Same' : name === 'left' ? 'This bag' : 'That bag';
      row.append(
        optionButton(
          name === 'same' ? '' : label,
          index,
          value === q.answer,
          () => handlers.onChoice(player, index, value),
          picture,
        ),
      );
    });
    card.append(row);
    return card;
  }

  if (q.type === 'phonics') {
    const card = shell(player, q.prompt.say, handlers.onReplay);
    const row = h('div', { class: 'pillows' });
    q.options.forEach((value, index) => {
      row.append(
        optionButton(
          String(value),
          index,
          value === q.answer,
          () => handlers.onChoice(player, index, value),
          itemIcon(String(value)),
        ),
      );
    });
    card.append(row);
    return card;
  }

  return stringChoice(
    player,
    q,
    handlers,
    () => undefined,
    (value) => String(value),
  );
}
