import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'node',
    environmentMatchGlobs: [['src/frontend/**', 'happy-dom']],
    setupFiles: ['src/backend/__test__/setup-mocks.ts'],
    include: ['src/backend/**/*.test.ts', 'src/frontend/**/*.spec.ts'],
    exclude: ['**/*.live.test.ts', '**/*.superdoc.test.ts'],
    fileParallelism: false,
    hookTimeout: 30_000,
    testTimeout: 30_000,
  },
})
