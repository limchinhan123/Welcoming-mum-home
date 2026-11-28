import { existsSync } from 'node:fs';

const needed = [
  'public/fonts/fredoka-latin-600-normal.woff2',
  'public/fonts/fredoka-latin-700-normal.woff2',
  'public/fonts/andika-latin-400-normal.woff2',
  'public/fonts/andika-latin-700-normal.woff2',
  'public/fonts/OFL-Fredoka.txt',
  'public/fonts/OFL-Andika.txt',
  'public/favicon.svg',
  'public/robots.txt',
];

const missing = needed.filter((file) => !existsSync(file));
if (missing.length) {
  console.error(missing.join('\n'));
  process.exit(1);
}
console.log('assets ok');
