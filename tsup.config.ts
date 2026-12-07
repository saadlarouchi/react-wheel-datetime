import { defineConfig } from 'tsup';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

function prependUseClient(filePath: string) {
  const content = readFileSync(filePath, 'utf8');
  if (!content.startsWith("'use client';") && !content.startsWith('"use client";')) {
    writeFileSync(filePath, `'use client';\n${content}`, 'utf8');
  }
}

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  minify: false,
  external: ['react', 'react-dom'],
  onSuccess: async () => {
    mkdirSync('dist', { recursive: true });
    copyFileSync('src/styles.css', 'dist/styles.css');
    prependUseClient('dist/index.js');
    prependUseClient('dist/index.cjs');
  },
});
