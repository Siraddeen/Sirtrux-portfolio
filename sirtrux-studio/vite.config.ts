import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
const studioPort = Number(process.env.SIRTRUX_STUDIO_PORT ?? 5174)
const portfolioPort = Number(process.env.SIRTRUX_PORTFOLIO_PORT ?? 5173)
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['three', 'three/addons/loaders/GLTFLoader.js', 'three/addons/controls/OrbitControls.js'],
  },
  server: {
    port: studioPort,
    strictPort: true,
    proxy: { '/__sirtrux': { target: 'http://127.0.0.1:' + portfolioPort, changeOrigin: false } },
  },
})
