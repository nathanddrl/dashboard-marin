import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { themePlugin } from './vite/theme-plugin.ts'

export default defineConfig({
  plugins: [themePlugin()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // three/webgpu pèse ~800 kB minifié : attendu, pas un signe de dérive.
    chunkSizeWarningLimit: 1000,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    passWithNoTests: true,
  },
})
