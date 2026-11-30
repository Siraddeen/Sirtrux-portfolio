# SIRTRUX Studio

Install and build from this directory using Node.js 24.

```sh
npm ci
npm run build
```

Deploy this directory as its own Netlify site. The lockfile and versioned package in `vendor/` allow independent builds. Use a Supabase project with the authoritative migrations applied. Set `VITE_DATA_MODE=supabase`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Disable public registrations and provision the owner in `public.portfolio_editors`. Allow-list the Studio URL for password recovery.

For the local fixture demo, start the public Vite app on port 5173 and run `npm run dev` here. Open port 5174 and select **Open local Studio**. Stage web exports, save a draft, preview, confirm and publish, then browse the public app on port 5173. The demo runs only on local development servers.
