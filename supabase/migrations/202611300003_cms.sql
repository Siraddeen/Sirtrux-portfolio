-- Additive independent CMS revisions and asset approvals.
create table public.studio_cms_records (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('lab','benchmark','website','video','document')),
  unique_key text,
  draft jsonb not null,
  version integer not null default 1 check (version > 0),
  archived boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(kind,unique_key)
);
create table public.cms_published (
  id uuid primary key references public.studio_cms_records(id),
  kind text not null,
  content jsonb not null,
  asset_keys text[] not null default '{}',
  version integer not null,
  published_at timestamptz not null default now()
);
create index cms_published_kind on public.cms_published(kind);
create index cms_published_asset_keys on public.cms_published using gin(asset_keys);
create table public.studio_cms_events (
  id bigint generated always as identity primary key,
  record_id uuid not null references public.studio_cms_records(id),
  kind text not null,
  actor uuid references auth.users(id) on delete set null,
  action text not null,
  version integer not null,
  at timestamptz not null default now()
);
create table public.studio_asset_approvals (
  path text primary key,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz not null default now()
);
alter table public.studio_cms_records enable row level security;
alter table public.cms_published enable row level security;
alter table public.studio_cms_events enable row level security;
alter table public.studio_asset_approvals enable row level security;
revoke all on public.studio_cms_records, public.cms_published, public.studio_cms_events, public.studio_asset_approvals from anon, authenticated;
grant select on public.cms_published to anon, authenticated;
create policy "published CMS read" on public.cms_published for select to anon, authenticated using (true);
create policy "published CMS visualization read" on storage.objects for select to anon, authenticated using (
  bucket_id='portfolio-visualizations' and exists (
    select 1 from public.cms_published c where c.asset_keys @> array[name]
  )
);

create function public.studio_assets()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not public.is_portfolio_editor() then raise exception 'Editor access required' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'path',o.name,'approved',a.path is not null
  ) order by o.name) from storage.objects o left join public.studio_asset_approvals a on a.path=o.name
  where o.bucket_id='portfolio-visualizations'),'[]'::jsonb);
end $$;
create function public.studio_approve_asset(p_path text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_portfolio_editor() then raise exception 'Editor access required' using errcode='42501'; end if;
  if p_path !~ '^[0-9a-f-]{36}\.(webp|png|jpe?g|pdf|glb|gltf)$' or not exists(
    select 1 from storage.objects where bucket_id='portfolio-visualizations' and name=p_path
  ) then raise exception 'Asset unavailable'; end if;
  insert into public.studio_asset_approvals(path,approved_by) values(p_path,auth.uid()) on conflict do nothing;
end $$;

create function public.studio_cms_state()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not public.is_portfolio_editor() then raise exception 'Editor access required' using errcode='42501'; end if;
  return jsonb_build_object('records',coalesce((
    select jsonb_agg(jsonb_build_object('id',r.id,'kind',r.kind,'draft',r.draft,'published',p.content,'version',r.version,'archived',r.archived) order by r.updated_at desc)
    from public.studio_cms_records r left join public.cms_published p on p.id=r.id
  ),'[]'::jsonb),'events',coalesce((select jsonb_agg(jsonb_build_object(
    'id',e.id::text,'recordId',e.record_id,'kind',e.kind,'action',e.action,'version',e.version,'at',e.at
  ) order by e.id desc) from (select * from public.studio_cms_events order by id desc limit 200) e),'[]'::jsonb));
end $$;

create function public.studio_cms_action(p_kind text,p_action text,p_id uuid default null,p_version integer default null,p_content jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  r public.studio_cms_records%rowtype;
  projection jsonb;
  key text;
  field text;
  asset text;
  counted numeric := 0;
  known int := 0;
  assets text[] := '{}';
begin
  if not public.is_portfolio_editor() then raise exception 'Editor access required' using errcode='42501'; end if;
  if p_kind is null or p_kind not in ('lab','benchmark','website','video','document') or p_action is null or
     p_action not in ('save','publish','unpublish','archive','restore') then raise exception 'Invalid CMS operation'; end if;
  if p_id is not null then
    select * into r from public.studio_cms_records where id=p_id and kind=p_kind for update;
    if not found then raise exception 'Record unavailable'; end if;
    if p_version is distinct from r.version then raise exception 'This revision changed'; end if;
    if r.archived and p_action<>'restore' then raise exception 'Restore the record first'; end if;
  elsif p_action<>'save' then raise exception 'Save a draft first';
  end if;

  if p_action='save' then
    if jsonb_typeof(p_content) is distinct from 'object' or octet_length(p_content::text)>262144 then raise exception 'Invalid CMS content'; end if;
    if p_kind<>'website' and (jsonb_typeof(p_content->'title') is distinct from 'string' or length(trim(p_content->>'title')) not between 1 and 180)
      then raise exception 'A valid title is required'; end if;
    if p_kind='lab' then
      key:=p_content->>'slug';
      if key is null or key !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(key)>120 or
         jsonb_typeof(p_content->'description') is distinct from 'string' or trim(p_content->>'description')='' or
         jsonb_typeof(p_content->'order') is distinct from 'number' or (p_content->>'order') !~ '^\d{1,6}$' or (p_content->>'order')::integer>100000
         then raise exception 'Invalid Lab record'; end if;
    elsif p_kind='benchmark' then
      key:=p_content->>'runId';
      if jsonb_typeof(p_content->'runId') is distinct from 'string' or length(trim(key)) not between 1 and 180 or
         p_content->'schemaVersion' is distinct from '1'::jsonb or
         coalesce(p_content->>'provenance','') not in ('recorded','fixture') or
         jsonb_typeof(p_content->'methodology') is distinct from 'string' or trim(p_content->>'methodology')=''
         then raise exception 'Invalid benchmark identity, provenance or methodology'; end if;
      foreach field in array array['total','successful','failed','blocked','skipped','other'] loop
        if p_content ? field then
          if jsonb_typeof(p_content->field) is distinct from 'number' or (p_content->>field) !~ '^\d{1,10}$' or (p_content->>field)::numeric>1000000000 then
            raise exception 'Invalid benchmark operation count';
          end if;
          if field<>'total' then counted:=counted+(p_content->>field)::numeric; known:=known+1; end if;
        end if;
      end loop;
      if p_content ? 'total' and (counted>(p_content->>'total')::numeric or (known=5 and counted<>(p_content->>'total')::numeric)) then raise exception 'Inconsistent operation outcomes'; end if;
      foreach field in array array['seconds','manualSeconds'] loop
        if p_content ? field and (jsonb_typeof(p_content->field) is distinct from 'number' or (p_content->>field)::numeric not between 0.000001 and 1000000000) then raise exception 'Invalid benchmark duration'; end if;
      end loop;
      if p_content ? 'comparable' and jsonb_typeof(p_content->'comparable') is distinct from 'boolean' then raise exception 'Invalid comparison flag'; end if;
    elsif p_kind='website' then
      key:='default';
      foreach field in array array['heroTitle','heroSubtitle','heroDescription','technologyDescription','about','contactDescription','contactEmail','footer','seoTitle','seoDescription'] loop
        if p_content ? field and (jsonb_typeof(p_content->field) is distinct from 'string' or length(trim(p_content->>field)) not between 1 and 40000) then raise exception 'Invalid website copy'; end if;
      end loop;
      if p_content ? 'contactEmail' and (p_content->>'contactEmail') !~ '^[A-Za-z0-9.!+_-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' then raise exception 'Invalid contact email'; end if;
      if p_content ? 'featuredProjects' and (jsonb_typeof(p_content->'featuredProjects') is distinct from 'array' or jsonb_array_length(p_content->'featuredProjects')>12) then raise exception 'Invalid featured projects'; end if;
    elsif p_kind='video' and coalesce(p_content->>'youtube','') !~ '^[A-Za-z0-9_-]{11}$' then
      raise exception 'Invalid YouTube ID';
    elsif p_kind='document' and (jsonb_typeof(p_content->'markdown') is distinct from 'string' or trim(p_content->>'markdown')='') then
      raise exception 'Documentation is required';
    end if;
    if p_kind in ('video','document') or p_content ? 'project' then
      if jsonb_typeof(p_content->'project') is distinct from 'string' or (p_content->>'project') !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then raise exception 'Invalid project reference'; end if;
    end if;
    if r.id is null then
      insert into public.studio_cms_records(kind,unique_key,draft) values(p_kind,key,p_content) returning * into r;
    else
      update public.studio_cms_records set draft=p_content,unique_key=key,version=version+1,updated_at=now() where id=r.id returning * into r;
    end if;
  else
    if p_action='publish' then
      if p_kind='benchmark' and r.draft->>'provenance'<>'recorded' then raise exception 'Only recorded runs may be published to the hosted catalogue'; end if;
      if r.draft ? 'project' and not exists (select 1 from public.projects where slug=r.draft->>'project' and status='published') then raise exception 'Linked project is unavailable'; end if;
      if p_kind='website' then
        for key in select jsonb_array_elements_text(coalesce(r.draft->'featuredProjects','[]')) loop
          if not exists(select 1 from public.projects where slug=key and status='published') then raise exception 'Featured project is unavailable'; end if;
        end loop;
      end if;
      field:=case p_kind when 'lab' then 'image' when 'website' then 'heroImage' when 'document' then 'pdf' when 'benchmark' then 'sourceReport' end;
      if field is not null and r.draft ? field then
        asset:=r.draft->>field;
        if asset is null or (case when p_kind in ('lab','website')
          then asset !~ '^[0-9a-f-]{36}\.(webp|png|jpe?g)$' else asset !~ '^[0-9a-f-]{36}\.pdf$' end) or
          not exists(select 1 from storage.objects o join public.studio_asset_approvals a on a.path=o.name where o.bucket_id='portfolio-visualizations' and o.name=asset)
          then raise exception 'Referenced asset is unavailable or unapproved'; end if;
        assets:=array[asset];
      end if;
      insert into public.cms_published(id,kind,content,version,asset_keys) values(r.id,r.kind,r.draft,r.version+1,assets)
        on conflict(id) do update set content=excluded.content,version=excluded.version,asset_keys=excluded.asset_keys,published_at=now();
    elsif p_action in ('unpublish','archive') then
      delete from public.cms_published where id=r.id;
    end if;
    update public.studio_cms_records set version=version+1,updated_at=now(),
      archived=case p_action when 'archive' then true when 'restore' then false else archived end
      where id=r.id returning * into r;
  end if;
  insert into public.studio_cms_events(record_id,kind,actor,action,version) values(r.id,r.kind,auth.uid(),p_action,r.version);
  select content into projection from public.cms_published where id=r.id;
  return jsonb_build_object('id',r.id,'kind',r.kind,'draft',r.draft,'published',projection,'version',r.version,'archived',r.archived);
end $$;
revoke all on function public.studio_assets(), public.studio_approve_asset(text), public.studio_cms_state(), public.studio_cms_action(text,text,uuid,integer,jsonb) from public;
grant execute on function public.studio_assets(), public.studio_approve_asset(text), public.studio_cms_state(), public.studio_cms_action(text,text,uuid,integer,jsonb) to authenticated;


create function public.validate_project_gallery()
returns trigger language plpgsql security definer set search_path='' as $$
declare asset text;
begin
  if new.status<>'published' or not (new.content ? 'gallery') then return new; end if;
  if jsonb_typeof(new.content->'gallery') is distinct from 'array' then raise exception 'Invalid gallery'; end if;
  if jsonb_array_length(new.content->'gallery')>20 then raise exception 'Gallery contains too many images'; end if;
  for asset in select jsonb_array_elements_text(new.content->'gallery') loop
    if asset is null or asset !~ '^[0-9a-f-]{36}\.(webp|png|jpe?g)$' or
      not exists(select 1 from storage.objects o join public.studio_asset_approvals a on a.path=o.name where o.bucket_id='portfolio-visualizations' and o.name=asset) then
      raise exception 'Gallery image is unavailable or unapproved';
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.validate_project_gallery() from public;
create trigger enforce_project_gallery before insert or update on public.projects
  for each row execute function public.validate_project_gallery();
create policy "published project gallery read" on storage.objects for select to anon, authenticated using (
  bucket_id='portfolio-visualizations' and exists(
    select 1 from public.projects p where p.status='published' and (p.content->'gallery') ? name
  )
);

-- A renamed draft must not free its live identifier until republished.
create unique index cms_live_lab_slug on public.cms_published ((content->>'slug')) where kind='lab';
create unique index cms_live_benchmark_run on public.cms_published ((content->>'runId')) where kind='benchmark';
