export function paintHint(card: HTMLElement, step: 0 | 1 | 2 | 3, shimmer: boolean): void {
  card.classList.toggle('shimmer', shimmer);
  card.classList.toggle('hint-scaffold', step >= 1);
  card.classList.toggle('hint-help', step >= 2);
  const options = [...card.querySelectorAll<HTMLElement>('[data-choice]')];
  for (const option of options) option.classList.remove('balloon', 'hint-glow');
  card.querySelector('.paw')?.remove();
  if (step >= 2) {
    const decoy = options.find((option) => option.dataset.answer !== '1');
    decoy?.classList.add('balloon');
  }
  if (step >= 3) {
    const answer = card.querySelector<HTMLElement>('[data-answer="1"]');
    if (answer) {
      answer.classList.add('hint-glow');
      const paw = document.createElement('span');
      paw.className = 'paw';
      paw.textContent = '🐾';
      paw.setAttribute('aria-hidden', 'true');
      answer.append(paw);
    }
  }
}

export function markChoice(card: HTMLElement, index: number): void {
  const buttons = card.querySelectorAll<HTMLElement>('[data-choice]');
  buttons[index]?.classList.add('tried');
}
