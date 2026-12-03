import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api/auth': 'http://localhost:8081',
      '/api/patients': 'http://localhost:8082',
      '/api/practitioners': 'http://localhost:8082',
      '/api/locations': 'http://localhost:8082',
      '/api/messages': 'http://localhost:8083',
      '/api/search': 'http://localhost:8084',
      '/api/images': 'http://localhost:3001',
    },
  },
});
