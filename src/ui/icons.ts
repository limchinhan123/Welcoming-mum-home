import { PALETTE } from '../scene/materials';

const NS = 'http://www.w3.org/2000/svg';

function el(name: string, attrs: Record<string, string>): SVGElement {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function ink(node: SVGElement): SVGElement {
  node.setAttribute('stroke', PALETTE.ink);
  node.setAttribute('stroke-width', '2.5');
  node.setAttribute('stroke-linejoin', 'round');
  return node;
}

/** Handmade count icons. Every item has a stroke so cream shapes stay visible. */
export function itemIcon(item: string): SVGElement {
  const svg = el('svg', { viewBox: '0 0 64 64', class: 'item-icon', 'aria-hidden': 'true' });
  const add = (...nodes: SVGElement[]) => nodes.forEach((n) => svg.append(n));
  if (item === 'banana') {
    add(
      ink(
        el('path', {
          d: 'M16 42c8-18 18-24 34-20-8 16-16 26-30 30-3-2-5-5-4-10z',
          fill: PALETTE.butter,
        }),
      ),
    );
  } else if (item === 'carrot') {
    add(
      ink(el('path', { d: 'M32 10l10 40h-20z', fill: PALETTE.wood })),
      el('path', { d: 'M32 8c6 6 4 12 0 14-4-2-6-8 0-14z', fill: PALETTE.sage }),
    );
  } else if (item === 'bread') {
    add(ink(el('path', { d: 'M10 34c0-12 10-18 22-18s22 6 22 18v10H10z', fill: PALETTE.wood })));
  } else if (item === 'egg') {
    add(
      ink(el('ellipse', { cx: '32', cy: '36', rx: '16', ry: '22', fill: PALETTE.cream })),
      el('ellipse', { cx: '32', cy: '38', rx: '8', ry: '9', fill: PALETTE.butter }),
    );
  } else if (item === 'penguin') {
    add(
      ink(el('ellipse', { cx: '32', cy: '36', rx: '16', ry: '20', fill: PALETTE.ink })),
      el('ellipse', { cx: '32', cy: '40', rx: '9', ry: '12', fill: PALETTE.cream }),
      el('ellipse', { cx: '26', cy: '30', rx: '3', ry: '4', fill: PALETTE.cream }),
      el('ellipse', { cx: '38', cy: '30', rx: '3', ry: '4', fill: PALETTE.cream }),
      el('path', { d: 'M29 34h6l-3 5z', fill: PALETTE.wood }),
    );
  } else if (item === 'bunny') {
    add(
      ink(el('ellipse', { cx: '24', cy: '18', rx: '5', ry: '12', fill: PALETTE.cream })),
      ink(el('ellipse', { cx: '40', cy: '18', rx: '5', ry: '12', fill: PALETTE.cream })),
      ink(el('ellipse', { cx: '32', cy: '38', rx: '16', ry: '16', fill: PALETTE.cream })),
      el('ellipse', { cx: '26', cy: '36', rx: '2.5', ry: '3', fill: PALETTE.ink }),
      el('ellipse', { cx: '38', cy: '36', rx: '2.5', ry: '3', fill: PALETTE.ink }),
    );
  } else if (item === 'noodle') {
    add(
      ink(el('path', { d: 'M12 28h40c2 16-6 26-20 26S10 44 12 28z', fill: PALETTE.cream })),
      el('path', {
        d: 'M18 34c6 3 8-4 14-2s8 6 14 2',
        fill: 'none',
        stroke: PALETTE.butter,
        'stroke-width': '3',
        'stroke-linecap': 'round',
      }),
      el('path', {
        d: 'M18 42c6 3 8-4 14-2s8 5 14 2',
        fill: 'none',
        stroke: PALETTE.wood,
        'stroke-width': '3',
        'stroke-linecap': 'round',
      }),
    );
  } else if (item === 'dumpling') {
    add(
      ink(el('path', { d: 'M10 32c6-16 38-16 44 0-8 16-36 16-44 0z', fill: PALETTE.cream })),
      el('path', {
        d: 'M18 32c4 6 24 6 28 0',
        fill: 'none',
        stroke: PALETTE.ink,
        'stroke-width': '2',
      }),
    );
  } else if (item === 'pizza') {
    add(
      ink(el('path', { d: 'M32 8l22 42H10z', fill: PALETTE.wood })),
      el('circle', { cx: '28', cy: '32', r: '4', fill: PALETTE.strawberry }),
      el('circle', { cx: '38', cy: '38', r: '4', fill: PALETTE.sage }),
    );
  } else if (item === 'chawanmushi') {
    add(
      ink(el('path', { d: 'M16 24h32l-4 28H20z', fill: PALETTE.cream2 })),
      el('ellipse', { cx: '32', cy: '24', rx: '16', ry: '6', fill: PALETTE.butter }),
    );
  } else if (item === 'fishcake') {
    add(
      ink(
        el('path', { d: 'M14 22c10 4 26 4 36 0 2 16-6 28-18 28S12 38 14 22z', fill: PALETTE.rose }),
      ),
      el('path', {
        d: 'M32 26c4 4 4 8 0 12-4-4-4-8 0-12z',
        fill: 'none',
        stroke: PALETTE.cream,
        'stroke-width': '3',
      }),
      el('circle', { cx: '32', cy: '32', r: '2.5', fill: PALETTE.cream }),
    );
  } else if (item === 'milk') {
    add(ink(el('path', { d: 'M22 16h20l4 36H18z', fill: PALETTE.cream2 })));
  } else if (item === 'broccoli') {
    add(
      ink(el('circle', { cx: '32', cy: '26', r: '14', fill: PALETTE.sage })),
      el('rect', { x: '28', y: '36', width: '8', height: '16', rx: '3', fill: PALETTE.sageDark }),
    );
  } else if (item === 'apple') {
    add(
      ink(el('circle', { cx: '32', cy: '36', r: '15', fill: '#E15B55' })),
      el('rect', { x: '30.2', y: '14', width: '3.6', height: '10', rx: '1.6', fill: '#6A4632' }),
      el('ellipse', {
        cx: '42',
        cy: '18',
        rx: '8',
        ry: '3.4',
        fill: '#6E9A62',
        transform: 'rotate(-32 42 18)',
      }),
    );
  } else if (item === 'strawberry') {
    add(
      ink(
        el('path', {
          d: 'M32 20c9 7 16 16 15 28-1 8-7 12-15 12s-14-4-15-12C16 36 23 27 32 20z',
          fill: '#E23B45',
        }),
      ),
      el('path', { d: 'M32 22c-1-8-11-12-16-7 5 1 11 5 16 7z', fill: '#3E8F50' }),
      el('path', { d: 'M32 22c1-8 11-12 16-7-5 1-11 5-16 7z', fill: '#3E8F50' }),
      el('path', { d: 'M32 20c1-7 5-11 3-14-5 2-4 10-3 14z', fill: '#2C7540' }),
    );
    for (const [cx, cy] of [
      ['26', '34'],
      ['36', '32'],
      ['31', '42'],
      ['24', '46'],
      ['39', '44'],
      ['32', '52'],
    ] as const) {
      add(el('ellipse', { cx, cy, rx: '1.5', ry: '2.1', fill: '#F6E7A8' }));
    }
  } else {
    const fill = item === 'tomato' ? '#E15B55' : item === 'orange' ? PALETTE.wood : PALETTE.blush;
    add(ink(el('ellipse', { cx: '32', cy: '36', rx: '16', ry: '18', fill })));
    if (item === 'tomato') {
      add(el('path', { d: 'M32 16c-6-6-12-4-14 0 6 1 10 2 14 0z', fill: PALETTE.sage }));
    }
  }
  return svg;
}

/** Felt sticker: a stitched cream disc with a penguin or bunny (or another count icon). */
export function stickerArt(item: string): SVGElement {
  const svg = el('svg', {
    viewBox: '0 0 80 80',
    class: 'item-icon sticker-art',
    'aria-hidden': 'true',
  });
  svg.append(
    el('circle', {
      cx: '40',
      cy: '40',
      r: '36',
      fill: '#FFF6EE',
      stroke: PALETTE.sage,
      'stroke-width': '3',
      'stroke-dasharray': '5 3',
    }),
  );
  const icon = itemIcon(item);
  icon.setAttribute('x', '14');
  icon.setAttribute('y', '14');
  icon.setAttribute('width', '52');
  icon.setAttribute('height', '52');
  svg.append(icon);
  return svg;
}

/** Small felt portraits for Who's playing. */
export function portraitCanvas(who: 'rae' | 'brandon'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 220;
  c.height = 150;
  c.className = 'portrait-art';
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, 220, 150);
  const skin = PALETTE.skin;
  const hair = PALETTE.hair;
  g.fillStyle = skin;
  g.beginPath();
  g.ellipse(110, 86, 46, 50, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = hair;
  if (who === 'rae') {
    g.beginPath();
    g.ellipse(110, 62, 48, 28, 0, Math.PI, 0);
    g.fill();
    g.beginPath();
    g.ellipse(58, 48, 12, 28, -0.3, 0, Math.PI * 2);
    g.ellipse(162, 48, 12, 28, 0.3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = PALETTE.strawberry;
    g.beginPath();
    g.ellipse(150, 36, 14, 8, 0.4, 0, Math.PI * 2);
    g.fill();
  } else {
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(70 + i * 16, 70);
      g.lineTo(78 + i * 16, 28);
      g.lineTo(90 + i * 16, 70);
      g.fill();
    }
    g.strokeStyle = PALETTE.ink;
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(90, 84, 16, 12, 0, 0, Math.PI * 2);
    g.ellipse(130, 84, 16, 12, 0, 0, Math.PI * 2);
    g.stroke();
  }
  const eye = (x: number) => {
    g.fillStyle = PALETTE.ink;
    g.beginPath();
    g.ellipse(x, 86, 8, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = PALETTE.cream;
    g.beginPath();
    g.arc(x - 2, 82, 3, 0, Math.PI * 2);
    g.fill();
  };
  eye(92);
  eye(128);
  g.fillStyle = PALETTE.blush;
  g.beginPath();
  g.ellipse(78, 100, 8, 5, 0, 0, Math.PI * 2);
  g.ellipse(142, 100, 8, 5, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = PALETTE.ink;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(110, 104, 8, 0.2, Math.PI - 0.2);
  g.stroke();
  return c;
}
