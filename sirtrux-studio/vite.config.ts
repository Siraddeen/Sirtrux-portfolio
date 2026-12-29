import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
const studioPort = Number(process.env.SIRTRUX_STUDIO_PORT ?? 5174)
const portfolioPort = Number(process.env.SIRTRUX_PORTFOLIO_PORT ?? 5173)
export default defineConfig({
  cacheDir: process.env.SIRTRUX_STATE_SCOPE === 'browser-tests' ? 'node_modules/.vite-e2e' : undefined,
  plugins: [react()],
  resolve: { dedupe: ['three', 'zod', '@sirtrux/contracts'] },
  optimizeDeps: {
    include: ['three', 'three/addons/loaders/GLTFLoader.js', 'three/addons/controls/OrbitControls.js'],
  },
  server: {
    fs: {
      allow: [
        fileURLToPath(new URL('.', import.meta.url)),
        fileURLToPath(new URL('../shared/catalogue.json', import.meta.url)),
        ...['geometry.ts', 'engineering.ts'].map((path) =>
          fileURLToPath(new URL('../src/' + path, import.meta.url)),
        ),
      ],
    },
    port: studioPort,
    strictPort: true,
    proxy: { '/__sirtrux': { target: 'http://127.0.0.1:' + portfolioPort, changeOrigin: false } },
  },
})
