create table public.portfolio_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.portfolio_editors enable row level security;
revoke all on public.portfolio_editors from anon, authenticated;

create function public.is_portfolio_editor()
returns boolean
language sql stable security definer
set search_path = ''
as $$ select exists (select 1 from public.portfolio_editors e where e.user_id = (select auth.uid())) $$;
revoke all on function public.is_portfolio_editor() from public;
grant execute on function public.is_portfolio_editor() to authenticated;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  slug text generated always as (content->>'slug') stored unique not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or coalesce(content->>'source' = 'approved' and not (content ? 'fixture'), false))
);
create table public.benchmarks (
  id uuid primary key default gen_random_uuid(),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or coalesce(content->>'provenance' = 'recorded', false))
);
alter table public.projects enable row level security;
alter table public.benchmarks enable row level security;
revoke all on public.projects, public.benchmarks from anon, authenticated;
grant select on public.projects, public.benchmarks to anon, authenticated;
grant insert, update, delete on public.projects, public.benchmarks to authenticated;
create policy "published projects" on public.projects for select to anon, authenticated using (status = 'published');
create policy "editor projects" on public.projects for all to authenticated using ((select public.is_portfolio_editor())) with check ((select public.is_portfolio_editor()));
create policy "published benchmarks" on public.benchmarks for select to anon, authenticated using (status = 'published');
create policy "editor benchmarks" on public.benchmarks for all to authenticated using ((select public.is_portfolio_editor())) with check ((select public.is_portfolio_editor()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portfolio-staging','portfolio-staging',false,41943040,array['model/gltf-binary','model/gltf+json']),
  ('portfolio-approved','portfolio-approved',true,41943040,array['model/gltf-binary','model/gltf+json','application/pdf','image/svg+xml','image/webp','image/png','image/jpeg']);

create policy "editor private staging" on storage.objects for all to authenticated
using (bucket_id = 'portfolio-staging' and (select public.is_portfolio_editor()))
with check (bucket_id = 'portfolio-staging' and (select public.is_portfolio_editor()));

