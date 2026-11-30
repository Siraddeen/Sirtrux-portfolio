# V1 baseline audit

Recovery checkpoint: branch `codex/v1-recovery`, commit `4844ed7`. Phase 0 reran V1 lint, strict type checking, 10 Vitest tests, the production build, and 10 Chromium browser tests. All passed. The V1 report records an isolated PostgreSQL RLS smoke test.

The V1 React Router SPA bundles administration on a lazy-loaded public route. TanStack Query reads fixtures or Supabase published records. The Zustand workspace controls a Three.js viewer with mesh picking, clipping, views, selection and local GLB import. PDF.js and YouTube are loaded on demand. Most V1 capabilities can stay in place.

Important gaps include imported-model joint metadata, editable draft revisions, storage lifecycle, live Supabase verification, CAD calibration and representative performance. Vite warned about the workspace chunk size. The procedural piston model needs a geometry review. Existing SQL, RLS and bucket definitions must be migrated in place. Existing approved public links need to keep working.

Keep the public build root and isolate Studio in a self-contained deployment directory. Distribute shared contracts through versioned npm tarballs. Preserve V1 records as the current published projection and keep V2 drafts in a separate table. Additive migrations and separately versioned source archives make rollback possible. Real CAD, Supabase and domain access are owner inputs.
