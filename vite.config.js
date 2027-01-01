import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Os mesmos cabeçalhos que a Vercel envia, para os E2E do site gerado valerem com eles.
const [{ headers }] = JSON.parse(readFileSync('vercel.json', 'utf8')).headers

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  preview: {
    headers: Object.fromEntries(headers.map(({ key, value }) => [key, value])),
  },
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.js',
    // Os E2E do Playwright ficam em tests/ (npm run test:e2e).
    include: ['src/**/*.test.{js,jsx}'],
  },
})
