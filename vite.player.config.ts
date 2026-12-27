// Builds the stand-alone player (public/player.js) that "Export as web page" inlines into a single HTML file.
import { defineConfig } from 'vite';
export default defineConfig({
  publicDir: false,
  build: { target: 'es2022', outDir: 'public', emptyOutDir: false, minify: true, lib: { entry: 'src/player.ts', name: 'MeeSlidePlayer', formats: ['iife'], fileName: () => 'player.js' } },
});
