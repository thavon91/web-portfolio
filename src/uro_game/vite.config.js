import { defineConfig } from 'vite';
import { preservePdf } from '../../build/preserve-pdf.js';
export default defineConfig({
  // The game is served from /uro_game/ locally and /web-portfolio/uro_game/ on Pages.
  base: './',
  build: { outDir: '../../public/uro_game', emptyOutDir: true },
  plugins: [preservePdf(new URL('../assets/pdf/URO GDD.pdf', import.meta.url), 'assets/URO GDD-O2U4JKTq.pdf')],
});
