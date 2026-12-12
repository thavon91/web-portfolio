import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  base: './',
  publicDir: 'src/public',
  build: { outDir: '../../public/vfx-lab', emptyOutDir: true },
});
