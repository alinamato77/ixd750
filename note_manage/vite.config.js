import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run dev`            → local dev server
// `npm run build:preview`  → one self-contained HTML file in dist-preview/ (for sharing)
export default defineConfig(({ mode }) => ({
  plugins: mode === 'preview' ? [react(), viteSingleFile()] : [react()],
  build: mode === 'preview'
    ? { outDir: 'dist-preview', assetsInlineLimit: 100_000_000, cssCodeSplit: false }
    : { outDir: 'dist' },
}));
