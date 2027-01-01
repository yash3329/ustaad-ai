import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
  preview: {
    host: '0.0.0.0',
  },
  build: {
    // One small bundle is faster on cheap phones than many requests; the whole
    // app is ~145 kB gzipped with all three languages inlined.
    chunkSizeWarningLimit: 700,
  },
});
