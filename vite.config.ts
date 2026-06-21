import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standalone campaign page. Env vars are read via import.meta.env (VITE_ prefix),
// so no `define` block is needed. The only var this app uses is VITE_TASTE_FN_URL.
export default defineConfig({
  server: {
    port: 3001,
    host: '0.0.0.0',
  },
  plugins: [react()],
});
