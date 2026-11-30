/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The browser always calls the relative base URL (VITE_API_BASE_URL, default "/api").
// In development Vite proxies it to the Spring Boot backend (VITE_BACKEND_URL).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backend = env.VITE_BACKEND_URL || 'http://localhost:8080';
  // The proxied call is same-origin for the browser: drop its Origin header, so the CORS check of the
  // backend (CORS_ALLOWED_ORIGINS) does not reject dev hosts such as http://127.0.0.1:5173.
  const proxy = {
    '/api': {
      target: backend,
      changeOrigin: true,
      configure: (server: { on(event: 'proxyReq', listener: (request: { removeHeader(name: string): void }) => void): void }) =>
        server.on('proxyReq', (request) => request.removeHeader('origin')),
    },
  };
  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { port: 5173, proxy },
    test: {
      environment: 'jsdom',
      globals: false,
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      css: false,
      testTimeout: 15000,
    },
  };
});
