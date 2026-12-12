import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'pwa-headers',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const rawOrigin = (req.headers.origin as string) || (req.headers.referer ? new URL(req.headers.referer).origin : '');
            if (rawOrigin && rawOrigin !== 'null') {
              res.setHeader('Access-Control-Allow-Origin', rawOrigin);
              res.setHeader('Access-Control-Allow-Credentials', 'true');
            } else {
              res.setHeader('Access-Control-Allow-Origin', '*');
            }

            if (req.url?.startsWith('/manifest.json')) {
              res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            } else if (req.url?.startsWith('/sw.js')) {
              res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
              res.setHeader('Service-Worker-Allowed', '/');
            }
            next();
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      dedupe: ['react', 'react-dom'],
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client'],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
