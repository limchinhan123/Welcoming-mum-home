export function puff(layer: HTMLElement, x: number, y: number): void {
  for (let i = 0; i < 12; i++) {
    const bit = document.createElement('i');
    bit.className = 'puff';
    bit.style.left = `${x}px`;
    bit.style.top = `${y}px`;
    const a = (i / 12) * Math.PI * 2;
    bit.style.setProperty('--dx', `${Math.cos(a) * 36}px`);
    bit.style.setProperty('--dy', `${Math.sin(a) * 28}px`);
    layer.append(bit);
    window.setTimeout(() => bit.remove(), 500);
  }
}
