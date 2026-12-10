import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'node',
    include: ['src/backend/**/*.test.ts', 'src/frontend/**/*.spec.ts'],
    fileParallelism: false,
  },
})
