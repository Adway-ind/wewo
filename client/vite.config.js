import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import seoPages from './scripts/seoPages.js';

// WEWO_API lets a second copy point at another API (e.g. for testing).
const api = process.env.WEWO_API || 'http://localhost:4100';

export default defineConfig({
  plugins: [react(), tailwindcss(), seoPages()],
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': { target: api, xfwd: true },
      '/uploads': { target: api },
    },
  },
});
