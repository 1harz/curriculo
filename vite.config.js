import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { buildMarkdown } from './src/data/markdown.js';

// Páginas /md e /md/en: escrevem o currículo direto no HTML (IAs leem sem rodar JavaScript) e geram os arquivos .md
const MD_FILES = { '/md/curriculo.md': 'pt', '/md/en/resume.md': 'en' };
function markdownPage() {
  const escape = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return {
    name: 'curriculo-md',
    transformIndexHtml: (html, ctx) => {
      const lang = ctx.path.startsWith('/md/en/') ? 'en' : 'pt';
      return html.replace('<!--CURRICULO_MD-->', () => escape(buildMarkdown(lang)));
    },
    generateBundle() {
      for (const [path, lang] of Object.entries(MD_FILES)) {
        this.emitFile({ type: 'asset', fileName: path.slice(1), source: buildMarkdown(lang) });
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url.split('?')[0];
        if (url === '/md' || url === '/md/en') {
          res.writeHead(302, { Location: `${url}/` });
          return res.end();
        }
        if (MD_FILES[url]) {
          res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
          return res.end(buildMarkdown(MD_FILES[url]));
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), markdownPage()],
  base: './',
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://127.0.0.1:3001',
        ws: true,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: { index: 'index.html', md: 'md/index.html', mdEn: 'md/en/index.html' },
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['lenis'],
          realtime: ['socket.io-client'],
        },
      },
    },
  },
});
