import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    // Bind mount no Docker (especialmente Windows): inotify não propaga; polling reaplica HMR.
    watch: {
      usePolling: true,
      interval: 1000,
    },
    // Página e API na 8080; HMR via proxy do Express (ws).
    hmr: {
      clientPort: 8080,
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('superdoc')) {
            return 'superdoc'
          }
          if (id.includes('node_modules')) {
            return 'vendor'
          }
        },
      },
    },
  },
})
