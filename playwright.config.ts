import { defineConfig } from '@playwright/test'
const portfolioPort = process.env.SIRTRUX_TEST_PORTFOLIO_PORT ?? '58173'
const studioPort = process.env.SIRTRUX_TEST_STUDIO_PORT ?? '58174'
export const portfolioTestOrigin = 'http://127.0.0.1:' + portfolioPort
export const studioTestOrigin = 'http://127.0.0.1:' + studioPort
const env = {
  SIRTRUX_PORTFOLIO_PORT: portfolioPort,
  SIRTRUX_STUDIO_PORT: studioPort,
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
  webServer: process.env.SIRTRUX_TEST_EXTERNAL_SERVERS
    ? undefined
    : [
        {
          command: 'npm run dev -- --port ' + portfolioPort + ' --strictPort --bypass-lock',
          url: portfolioTestOrigin,
          env,
        },
        {
          command: 'npm --prefix sirtrux-studio run dev -- --port ' + studioPort + ' --bypass-lock',
          url: studioTestOrigin,
          env,
        },
      ],
})
