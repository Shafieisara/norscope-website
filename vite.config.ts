import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import compression from 'vite-plugin-compression';
import basicSsl from '@vitejs/plugin-basic-ssl';

// Vercel and the Vite dev/preview servers treat /Wahib and /wahib as different paths.
function wahibCapitalizedPath(): Plugin {
  const rewrite = (req: { url?: string }) => {
    if (!req.url) return;
    const queryIndex = req.url.indexOf('?');
    const pathname = queryIndex === -1 ? req.url : req.url.slice(0, queryIndex);
    const search = queryIndex === -1 ? '' : req.url.slice(queryIndex);
    if (/^\/wahib(\/|$)/i.test(pathname) && !/^\/wahib(\/|$)/.test(pathname)) {
      const rest = pathname.slice('/wahib'.length);
      req.url = '/wahib' + (rest || '/') + search;
    }
  };

  return {
    name: 'wahib-capitalized-path',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req);
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req);
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [
    wahibCapitalizedPath(),
    react(),
    basicSsl(),
    // Brotli-compress all assets > 10 KB for production
    compression({ algorithm: 'brotliCompress', ext: '.br', threshold: 10240 }),
    // Also produce gzip for hosts that don't support Brotli
    compression({ algorithm: 'gzip', ext: '.gz', threshold: 10240 }),
  ],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    // Split the bundle into logical chunks
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-three': ['three', '@react-three/fiber', '@react-three/drei'],
          'vendor-spline': ['@splinetool/react-spline', '@splinetool/runtime'],
          'vendor-lucide': ['lucide-react'],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
    open: true,
  },
});