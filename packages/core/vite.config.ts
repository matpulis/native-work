import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// Library build. The playground has its own config.
export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      name: 'NativeworkCore',
      fileName: (format) => `nativework-core.${format === 'es' ? 'js' : 'cjs'}`,
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      // Anything the host app owns stays external.
      external: ['vue', 'vue-router', 'zod', 'lucide-vue-next'],
      output: {
        globals: { vue: 'Vue', 'vue-router': 'VueRouter', zod: 'Zod' },
        exports: 'named',
      },
    },
    sourcemap: true,
    emptyOutDir: true,
  },
});
