import { expect, test } from '@playwright/test'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

test('Studio verifies and stages a development conversion package', async ({ page }) => {
  const model = readFileSync('public/models/triangle.glb')
  const hash = createHash('sha256').update(model).digest('hex')
  const manifest = {
    schemaVersion: 1,
    converterVersion: '2.2.0',
    sourceFormat: 'STEP',
    model: 'model.glb',
    modelSha256: hash,
    sourceHash: 'a'.repeat(64),
    workingUnits: 'mm',
    exportUnits: 'm',
    scale: 0.001,
    up: 'Y',
    sourceUnits: 'mm',
    profile: 'balanced',
    components: [{ id: 'fixture', nodeIndex: 0, triangles: 1 }],
  }
  await page.goto(
    'http://127.0.0.1:' + (process.env.SIRTRUX_TEST_STUDIO_PORT ?? 58174) + '/projects/new',
  )
  await page.getByRole('button', { name: 'Open local Studio' }).click()
  await page.getByText('Legacy conversion tools and appearance').click()
  const files = page.getByLabel('Conversion files')
  const setPackage = (modelSha256: string) =>
    files.setInputFiles([
      { name: 'model.glb', mimeType: 'model/gltf-binary', buffer: model },
      {
        name: 'manifest.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify({ ...manifest, modelSha256 })),
      },
    ])
  await setPackage('b'.repeat(64))
  await expect(page.getByRole('alert')).toContainText('checksum does not match')
  await setPackage(hash)
  await expect(page.getByText('Model checksum verified.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Stage reviewed model' }).click()
  await expect(page.getByText('Conversion model staged. Save the draft to retain it.')).toBeVisible()
  await page.getByRole('combobox', { name: 'Workspace material' }).selectOption('Graphite')
})
