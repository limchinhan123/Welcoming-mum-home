const COLOURS = ['#F28C9B', '#F7D98B', '#9FB394', '#7FA7D9', '#B7A6E0', '#F2B8B5', '#C08A62'];

export function burstConfetti(layer: HTMLElement, count = 70): void {
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.className = 'confetti';
    bit.style.left = `${40 + Math.random() * 20}%`;
    bit.style.background = COLOURS[i % COLOURS.length]!;
    bit.style.transform = `rotate(${Math.random() * 80}deg)`;
    bit.style.animationDelay = `${Math.random() * 0.3}s`;
    bit.style.animationDuration = `${1.4 + Math.random() * 1.2}s`;
    if (i % 2 === 0) bit.style.left = `${Math.random() * 30}%`;
    else bit.style.left = `${70 + Math.random() * 25}%`;
    layer.append(bit);
    window.setTimeout(() => bit.remove(), 2800);
  }
}
