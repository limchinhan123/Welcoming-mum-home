import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vitest/config';

const root = path.dirname(fileURLToPath(import.meta.url));

/** n8ao depends on three 0.152. Force every import onto this app's three. */
function singleThree(): Plugin {
  const from = path.join(root, 'index.html');
  return {
    name: 'single-three',
    enforce: 'pre',
    async resolveId(source, _importer, options) {
      if (source !== 'three' && !source.startsWith('three/')) return null;
      return this.resolve(source, from, { skipSelf: true, ...options });
    },
  };
}

export default defineConfig({
  plugins: [singleThree()],
  resolve: { dedupe: ['three'] },
  server: { port: 5173, strictPort: false },
  preview: { port: 4173, strictPort: true },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 800,
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
  },
});
