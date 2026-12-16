import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The dev server proxies API calls and uploaded media to the Express backend.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'https://play-stream-0h3m.onrender.com',
      '/uploads': 'https://play-stream-0h3m.onrender.com',
    },
  },
});
