import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

import { localPublishing } from './tools/local-publishing.ts'

export default defineConfig({
  cacheDir: process.env.SIRTRUX_STATE_SCOPE ? 'node_modules/.vite-e2e' : undefined,
  server: { watch: { ignored: ['**/release/**', '**/.local-db/**', '**/.sirtrux-local/**'] } },
  plugins: [react(), tailwind(), localPublishing()],
})
