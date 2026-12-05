import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ isSsrBuild }) => ({
  server: { port: 3000, host: '0.0.0.0' },
  plugins: [react(), tailwindcss()],
  build: {
    copyPublicDir: !isSsrBuild,
    minify: isSsrBuild ? false : undefined,
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, '.') },
  },
}));
