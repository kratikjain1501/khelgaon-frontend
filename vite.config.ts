/// <reference types="vitest/config" />
import path from 'node:path';
import type { Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * HDFC posts back to the return URL. Vite only serves the SPA for GET, so a
 * frontend return URL 404s. Forward POST /payment/return to the Nest handler.
 */
function hdfcReturnPostProxy(): Plugin {
  const backendOrigin =
    process.env.VITE_DEV_API_ORIGIN ?? 'http://127.0.0.1:3000';

  return {
    name: 'hdfc-return-post-proxy',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split('?')[0];
        if (pathname !== '/payment/return' || req.method !== 'POST') {
          next();
          return;
        }

        const chunks: Buffer[] = [];
        req.on('data', (chunk) => chunks.push(chunk));
        req.on('end', () => {
          void (async () => {
            try {
              const query = req.url?.includes('?')
                ? req.url.slice(req.url.indexOf('?'))
                : '';
              const response = await fetch(
                `${backendOrigin}/api/payments/hdfc/return${query}`,
                {
                  method: 'POST',
                  headers: {
                    'content-type':
                      (req.headers['content-type'] as string) ??
                      'application/x-www-form-urlencoded',
                  },
                  body: Buffer.concat(chunks),
                  redirect: 'manual',
                },
              );

              const location = response.headers.get('location');
              if (
                location &&
                response.status >= 300 &&
                response.status < 400
              ) {
                res.writeHead(response.status, { Location: location });
                res.end();
                return;
              }

              res.statusCode = 502;
              res.end(
                'Payment return failed. Set HDFC_SMARTGATEWAY_RETURN_URL to http://localhost:3000/api/payments/hdfc/return and ensure the API is running.',
              );
            } catch {
              res.statusCode = 502;
              res.end(
                'Payment return proxy error. Start khelgaon-backend on port 3000.',
              );
            }
          })();
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), hdfcReturnPostProxy()],
  build: {
    sourcemap: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', 'e2e/**'],
  },
});
