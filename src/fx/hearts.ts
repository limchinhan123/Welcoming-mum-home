/** Hearts float up during the celebration hug. Full choreography lands in M4. */
export function floatHearts(layer: HTMLElement): void {
  for (let i = 0; i < 8; i++) {
    const h = document.createElement('span');
    h.className = 'heart-float';
    h.textContent = '♥';
    h.style.left = `${30 + Math.random() * 40}%`;
    h.style.animationDelay = `${i * 0.15}s`;
    layer.append(h);
    window.setTimeout(() => h.remove(), 2400);
  }
}
