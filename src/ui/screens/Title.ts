import { STRINGS } from '../../content/strings.en';
import { h } from '../h';

export function createTitle(actions: {
  onPlay: () => void;
  onFresh: () => void;
  onBook: () => void;
}): {
  el: HTMLElement;
  setResume: (on: boolean) => void;
} {
  const el = h('section', { class: 'screen', id: 'screen-title' });
  const banner = h('h1', { class: 'banner', text: STRINGS.title });
  const play = h('button', {
    class: 'play-heart',
    type: 'button',
    text: STRINGS.play,
    'aria-label': STRINGS.play,
  });
  const fresh = h('button', { class: 'linkish', type: 'button', text: STRINGS.startFresh });
  fresh.classList.add('hidden');
  const book = h('button', { class: 'pill', type: 'button', text: STRINGS.stickerBook });
  play.addEventListener('click', actions.onPlay);
  fresh.addEventListener('click', actions.onFresh);
  book.addEventListener('click', actions.onBook);
  el.append(banner, play, fresh, book);
  return {
    el,
    setResume(on) {
      play.textContent = on ? STRINGS.keepGoing : STRINGS.play;
      play.setAttribute('aria-label', on ? STRINGS.keepGoing : STRINGS.play);
      fresh.classList.toggle('hidden', !on);
    },
  };
}
