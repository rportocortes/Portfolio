import { defineConfig } from 'vitest/config'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'

// Os mesmos cabeçalhos da Vercel, para os testes rodarem com a CSP de produção.
type Regra = { source: string; headers: { key: string; value: string }[] }
const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: Regra[] }
const deTodas = headers.find(({ source }) => source === '/(.*)')!.headers

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  preview: { headers: Object.fromEntries(deTodas.map(({ key, value }) => [key, value])) },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
  },
  build: {
    target: 'es2020',
    cssMinify: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        // separa react/react-dom em chunk próprio para cache mais estável
        manualChunks(id) {
          if (id.includes('node_modules/react')) return 'react'
        },
      },
    },
  },
})
