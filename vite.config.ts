import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build runs from any folder. Left unminified so the output stays readable.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { minify: false, assetsDir: 'assets', chunkSizeWarningLimit: 3000, assetsInlineLimit: 60000,
    rollupOptions: { output: { entryFileNames: 'assets/app.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } } },
});
