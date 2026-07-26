import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The SPA is built to app/dist and served statically by the Express server in
// app/server/index.ts, so the whole app is a single origin (no CORS, no proxy).
// In `npm run dev` Vite proxies /api to the API server for a fast inner loop.
export default defineConfig({
  root: __dirname,
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
