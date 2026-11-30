# SIRTRUX Engineering Portfolio

R. Siraddeen’s mechanical engineering and CAD automation portfolio. The V1.0.0 release candidate includes an interactive engineering workspace, project gallery, drawing viewers, a motion lab, a benchmark dashboard, and optional Supabase-backed editing.

## Start locally

Use Node.js 24 and npm. Local mode runs with the included procedural fixtures.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Use **Inspect a local model** in the gallery to open a self-contained GLB or glTF. A current browser with WebGL 2 is required for 3D. Model files in local sessions are held in browser memory.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
node scripts/validate-package.mjs public/models/triangle.manifest.json
```

Set `SIRTRUX_BROWSER_CHANNEL=chrome` to use an existing Chrome installation. The SQL tests in `tests/integration` check PostgreSQL roles and policies. Full Supabase and Netlify smoke tests require their corresponding environments.

- [Architecture](docs/ARCHITECTURE.md)
- [CAD and asset preparation](docs/CAD_ASSETS.md)
- [Supabase and Netlify setup](docs/DEPLOYMENT.md)
- [Implementation and acceptance status](docs/IMPLEMENTATION_STATUS.md)
- [Master specification](docs/MASTER_SPECIFICATION.md)

To build and verify the release ZIP on Windows, run `npm run release -- -VerifyBuild`. Asset preview regeneration is optional and requires a running Vite dev server, Chromium or Chrome, and FFmpeg with WebP support.

