# SIRTRUX Studio

Install and build from this directory using Node.js 24.

```sh
npm ci
npm run build
```

Deploy this directory as its own Netlify site. The lockfile and versioned package in `vendor/` allow independent builds. Use a Supabase project with the authoritative migrations applied. Set `VITE_DATA_MODE=supabase`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Disable public registrations and provision the owner in `public.portfolio_editors`. Allow-list the Studio URL for password recovery.

For the local fixture demo, start the public Vite app on port 5173 and run `npm run dev` here. Open port 5174 and select **Open local Studio**. Stage web exports, save a draft, preview, confirm and publish, then browse the public app on port 5173. The demo runs only on local development servers.

## V2.1 content operations

Use Asset Library to stage an image, model or PDF, inspect it, and approve it for inclusion in a published revision. Approval alone keeps the asset private. A published reference permits signed asset access. Load the model inspection from 3D Models to view node indices, mesh count and approximate bounds.

Project galleries support up to 20 approved screenshots. Independent Lab entries can publish a screenshot and display order without a GLB. Benchmarks support structured entry and version 1 JSON import. A development fixture is available at tests/fixtures/benchmark-example.json in the platform workspace. Hosted publication accepts recorded reports only. Use Website Content to draft and publish public copy. Use Publication Queue and Audit History to review activity. Setup, signed link behavior and open release gates are documented in the platform report.
