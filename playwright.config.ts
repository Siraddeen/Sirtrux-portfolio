import { defineConfig } from '@playwright/test'
export const portfolioTestOrigin = 'http://127.0.0.1:5193'
export const studioTestOrigin = 'http://127.0.0.1:5194'
const env = {
  SIRTRUX_PORTFOLIO_PORT: '5193',
  SIRTRUX_STUDIO_PORT: '5194',
  SIRTRUX_STATE_SCOPE: 'browser-tests',
}
export default defineConfig({
  testDir: 'tests/e2e',
  expect: { timeout: 12000 },
  use: {
    baseURL: portfolioTestOrigin,
    colorScheme: 'dark',
    channel: process.env.SIRTRUX_BROWSER_CHANNEL ?? 'chromium',
    launchOptions: {
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    },
  },
  webServer: [
    { command: 'npm run dev -- --port 5193 --strictPort --bypass-lock', url: portfolioTestOrigin, env },
    {
      command: 'npm --prefix sirtrux-studio run dev -- --port 5194 --bypass-lock',
      url: studioTestOrigin,
      env,
    },
  ],
})
