import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://192.168.43.115:5000',
      '/uploads': 'http://192.168.43.115:5000',
    },
  },
});