import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:5000',
      '/resume': 'http://localhost:5000',
      '/job': 'http://localhost:5000',
      '/cover-letter': 'http://localhost:5000',
      '/career': 'http://localhost:5000',
      '/interview': 'http://localhost:5000',
      '/builder': 'http://localhost:5000',
      '/applications': 'http://localhost:5000',
      '/api': 'http://localhost:5000',
    }
  }
});
