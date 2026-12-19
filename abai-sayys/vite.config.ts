import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` — кәдімгі көп файлды нұсқа (dist/)
// `npm run build:single` — барлығы бір HTML файлға жиналған нұсқа (dist-single/index.html)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  build: mode === 'single'
    ? { outDir: 'dist-single', assetsInlineLimit: 100_000_000 }
    : { outDir: 'dist' },
}));
