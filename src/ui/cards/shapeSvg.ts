const NS = 'http://www.w3.org/2000/svg';

function node(name: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
}

/** Felt shape, stroked so it stays readable on cream. */
export function shapeSvg(name: string, fill = '#F7D98B'): SVGElement {
  const svg = node('svg', { viewBox: '0 0 64 64', class: 'shape-icon', 'aria-hidden': 'true' });
  const ink = '#3E2C33';
  const common = { fill, stroke: ink, 'stroke-width': '3', 'stroke-linejoin': 'round' };
  if (name === 'circle') svg.append(node('circle', { ...common, cx: '32', cy: '32', r: '20' }));
  else if (name === 'square') {
    svg.append(node('rect', { ...common, x: '12', y: '12', width: '40', height: '40', rx: '8' }));
  } else if (name === 'triangle') {
    svg.append(node('path', { ...common, d: 'M32 8 L58 54 H6 Z' }));
  } else if (name === 'star') {
    svg.append(
      node('path', {
        ...common,
        d: 'M32 6 L39 24 H58 L43 35 L48 54 L32 43 L16 54 L21 35 L6 24 H25 Z',
      }),
    );
  } else if (name === 'heart') {
    svg.append(
      node('path', {
        ...common,
        d: 'M32 54 C8 36 8 18 20 16 C26 15 30 20 32 24 C34 20 38 15 44 16 C56 18 56 36 32 54 Z',
      }),
    );
  } else {
    svg.append(
      node('path', {
        ...common,
        d: 'M40 8 A24 24 0 1 0 40 56 A16 16 0 1 1 40 8 Z',
      }),
    );
  }
  return svg;
}
