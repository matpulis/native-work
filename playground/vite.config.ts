import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // GitHub Pages serves from /<repo>/; set PAGES_BASE in that workflow.
  // Root-domain hosts need nothing.
  base: process.env.PAGES_BASE ?? '/',
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      // Resolve the package to its source so the playground hot-reloads with the
      // library. It still imports through the public entry point, so a missing
      // export breaks here exactly as it would for a consumer.
      '@nativework/core': fileURLToPath(new URL('../packages/core/src/index.ts', import.meta.url)),
    },
  },
});
