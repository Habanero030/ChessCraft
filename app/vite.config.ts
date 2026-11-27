import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        root: resolve(import.meta.dirname, 'index.html'),
        home: resolve(import.meta.dirname, 'home/index.html'),
        study: resolve(import.meta.dirname, 'study/index.html'),
        analysis: resolve(import.meta.dirname, 'analysis/index.html'),
        play: resolve(import.meta.dirname, 'play/index.html'),
        verify: resolve(import.meta.dirname, 'verify/index.html'),
      },
    },
  },
});
