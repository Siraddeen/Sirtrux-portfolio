# Supabase and Netlify setup

## Configure Supabase

1. Provision a dedicated test project before using production. Run the migration in `supabase/migrations` against a fresh Supabase database using the Supabase CLI or the SQL editor.
2. Create the editor in Supabase Authentication. Insert their user ID into `public.portfolio_editors` from the SQL editor. Membership is read by the client through a limited RPC. The data and storage policies enforce the actual access.
3. Copy `.env.example` to `.env.local`. Set `VITE_DATA_MODE=supabase`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY`. Vite exposes these settings to the browser. Keep privileged credentials in the owner’s secure environment.
4. Run the app. Sign in at `/admin/login` with the editor account. Create a project draft. Use private staging for preliminary model validation. Review publication assets independently before placing a web export in `portfolio-approved`.
5. Use the approved asset URLs in the project record. Review the project and publish it. Verify published visibility in a private browser window and verify that a non-editor account cannot manage records or view staged assets. Test object downloads and media content types through the actual Storage API.

Published project records and approved files have separate lifecycles. Unpublishing a record changes the project’s visibility. Remove or rotate its public files independently when access needs to be revoked. Only put assets approved for direct public download in the approved bucket. Review storage limits and transfer usage as models are uploaded. [Supabase database policies](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Supabase storage policies](https://supabase.com/docs/guides/storage/security/access-control)

## Prepare Netlify

With owner approval, connect the private project repository and configure Netlify to run the included build command and serve `dist`. Set the three environment variables for the target environment. The SPA rewrite handles nested route requests. Attach the owner’s intended domain, follow Netlify’s DNS verification, and confirm HTTPS. Re-run browser smoke tests against the deployed site. Verify direct URLs, model and PDF requests, YouTube embedding, protected administration, and security response headers. [Netlify SPA routing](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/#history-pushstate-and-single-page-apps)

## SQL smoke test

Run `tests/integration/bootstrap.sql`, the migration, then `tests/integration/policies.sql` in that order on a fresh disposable PostgreSQL instance. The bootstrap creates stand-ins for the Supabase auth and storage schemas. Against an isolated Supabase project, use only the migration and policy assertions with appropriate test users and storage setup.

