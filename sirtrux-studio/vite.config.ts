import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
const studioPort = Number(process.env.SIRTRUX_STUDIO_PORT ?? 5174)
const portfolioPort = Number(process.env.SIRTRUX_PORTFOLIO_PORT ?? 5173)
export default defineConfig({
  plugins: [react()],
  server: {
    port: studioPort,
    strictPort: true,
    proxy: { '/__sirtrux': { target: 'http://127.0.0.1:' + portfolioPort, changeOrigin: false } },
  },
})
