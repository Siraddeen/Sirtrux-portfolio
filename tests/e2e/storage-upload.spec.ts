import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'

const studio = process.env.SIRTRUX_AUTH_TEST_STUDIO_URL
const backend = 'https://sirtrux-auth-test.invalid'

test('Studio normalizes the actual Supabase upload request and stages only successful files', async ({
  page,
}) => {
  test.skip(!studio, 'Requires the dedicated Vite Studio with mock Supabase configuration.')
  await page.addInitScript(() =>
    localStorage.setItem(
      'sb-sirtrux-auth-test-auth-token',
      JSON.stringify({
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: '00000000-0000-0000-0000-000000000004' },
      }),
    ),
  )
  const headers = { 'access-control-allow-origin': '*' }
  await page.route(backend + '/rest/v1/rpc/is_portfolio_editor', (route) =>
    route.fulfill({ json: true, headers }),
  )
  const requests: { path: string; type?: string; upsert?: string; bytes: Buffer | null }[] = []
  let status = 403
  await page.route(backend + '/storage/v1/object/portfolio-visualizations/*', async (route) => {
    const req = route.request()
    requests.push({
      path: new URL(req.url()).pathname.split('/').at(-1)!,
      type: req.headers()['content-type'],
      upsert: req.headers()['x-upsert'],
      bytes: req.postDataBuffer(),
    })
    await route.fulfill({
      status,
      headers,
      json:
        status === 200
          ? { Key: requests.at(-1)?.path, Id: 'fixture' }
          : {
              statusCode: String(status),
              message: status === 403 ? 'Forbidden' : 'Fixture storage unavailable',
            },
    })
  })
  await page.goto(studio + '/projects/new')
  const model = page.getByLabel('GLB or glTF model')
  const bytes = readFileSync('public/models/triangle.glb')
  await model.setInputFiles({
    name: 'renamed.glb',
    mimeType: 'model/gltf-binary',
    buffer: Buffer.from('invalid'),
  })
  await expect(page.getByText(/Invalid GLB file/)).toBeVisible()
  expect(requests).toHaveLength(0)
  for (const [code, error] of [
    [403, /Upload authorization failed/],
    [500, /Storage upload failed/],
  ] as const) {
    status = code
    await model.setInputFiles({ name: 'valid.glb', mimeType: '', buffer: bytes })
    await expect(page.getByText(error)).toBeVisible()
    await expect(page.getByText('Staged for this revision')).toHaveCount(0)
  }
  status = 200
  for (const mimeType of ['model/gltf-binary', 'application/octet-stream', '']) {
    const count = requests.length
    await model.setInputFiles({ name: 'valid.GLB', mimeType, buffer: bytes })
    await expect.poll(() => requests.length).toBe(count + 1)
    await expect(page.getByText('GLB or glTF model staged.')).toBeVisible()
    const sent = requests.at(-1)!
    expect(sent.path).toMatch(/^[0-9a-f-]{36}\.glb$/)
    expect(sent.type).toBe('model/gltf-binary')
    expect(sent.upsert).toBe('false')
    expect(sent.bytes).toEqual(bytes)
  }
  for (const [label, name, bytes, mime] of [
    [
      'GLB or glTF model',
      'model.gltf',
      Buffer.from('{"asset":{"version":"2.0"},"scenes":[{}],"scene":0}'),
      'model/gltf+json',
    ],
    ['Cover image', 'cover.webp', readFileSync('public/renders/flange.webp'), 'image/webp'],
    ['Technical PDF', 'drawing.pdf', readFileSync('public/drawings/flange.pdf'), 'application/pdf'],
  ] as const) {
    await page
      .getByLabel(label)
      .setInputFiles({ name, mimeType: 'application/octet-stream', buffer: bytes })
    await expect(page.getByText(label + ' staged.', { exact: true })).toBeVisible()
    expect(requests.at(-1)?.type).toBe(mime)
    expect(requests.at(-1)?.bytes).toEqual(bytes)
  }
})
