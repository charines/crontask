import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.js',
    // Os E2E do Playwright ficam em tests/ (npm run test:e2e).
    include: ['src/**/*.test.{js,jsx}'],
  },
})
