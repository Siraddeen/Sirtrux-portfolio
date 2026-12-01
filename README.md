# SIRTRUX Engineering Platform

R. Siraddeen’s mechanical engineering and CAD automation portfolio. The V2.1.0 local release candidate includes an interactive engineering workspace, project gallery, drawing viewers, a motion lab, a benchmark dashboard, and optional Supabase-backed editing.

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



## Studio and shared contracts

The repository root is the public deployment. Studio builds and deploys from its own self-contained directory. Run "npm --prefix sirtrux-studio ci" once before the dual-app browser tests. Start the public app with "npm run dev" and Studio with "npm --prefix sirtrux-studio run dev".

The shared TypeScript contracts compile into identical versioned npm archives in each application's vendor folder. Run "node scripts/pack-contracts.mjs" after contract changes and update both lockfiles by installing the versioned archive in each app.

- [Open Studio setup](sirtrux-studio/README.md)
- [V2 baseline audit](docs/V1_BASELINE_AUDIT.md)
- [V2 implementation report](docs/V2_IMPLEMENTATION_REPORT.md)
- [V2 master specification](docs/V2_MASTER_SPECIFICATION.md)


## V2.1 publishing

Studio publishes screenshot galleries, independent Lab entries, technical documentation, YouTube videos, benchmark reports, and website content. Upload and review gallery and CMS artwork in Asset Library before approval. Publish a project before linking it to a documentation, video or featured-content revision.

Windows systems that reserve the default development ports can use alternate matching ports. Set SIRTRUX_PORTFOLIO_PORT and SIRTRUX_STUDIO_PORT consistently in both shell sessions and pass --port to the Portfolio Vite command. Browser test ports are separately configurable using SIRTRUX_TEST_PORTFOLIO_PORT and SIRTRUX_TEST_STUDIO_PORT.

[Baseline audit](docs/V2.1_BASELINE_AUDIT.md) · [V2.1 implementation report](docs/V2.1_IMPLEMENTATION_REPORT.md)

## V2.2 development build

Run npm run doctor and npm run dev:all to check and start both apps. See [V2.2 converter setup and acceptance report](docs/V2.2_IMPLEMENTATION_REPORT.md).

## V2.3.0 workflow

Run `npm ci` and `npm --prefix sirtrux-studio ci` from the repository root, then run `npm run dev:all`. The launcher prints both local URLs. Use Studio to stage and privately inspect manually converted GLB files before publishing. See the [implementation report](docs/V2.3_IMPLEMENTATION_REPORT.md).

## V2.4.0 owner setup

See the [owner workflow](docs/V2.4_OWNER_GUIDE.md), [Google OAuth setup](docs/V2.4_AUTHENTICATION_SETUP.md), and [deployment guide](docs/V2.4_DEPLOYMENT_GUIDE.md).
