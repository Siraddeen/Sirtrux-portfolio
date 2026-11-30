-- Additive migration. V1 published content remains in public.projects.
create table public.studio_project_drafts (
  project_id uuid primary key references public.projects(id) on delete cascade,
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  version integer not null default 0 check (version >= 0),
  archived boolean not null default false,
  modified_at timestamptz not null default now()
);
create table public.studio_publication_events (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.projects(id),
  actor uuid references auth.users(id) on delete set null,
  action text not null check (action in ('publish','unpublish','archive','restore')),
  version integer not null,
  snapshot jsonb,
  created_at timestamptz not null default now()
);
alter table public.studio_project_drafts enable row level security;
alter table public.studio_publication_events enable row level security;
revoke all on public.studio_project_drafts, public.studio_publication_events from anon, authenticated;
grant select on public.studio_publication_events to authenticated;
create policy "editor publication history" on public.studio_publication_events for select to authenticated
  using ((select public.is_portfolio_editor()));
revoke insert, update, delete on public.projects from authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-visualizations','portfolio-visualizations',false,41943040,
  array['model/gltf-binary','model/gltf+json','application/pdf','image/webp','image/png','image/jpeg']);

create policy "editor staged visualization select" on storage.objects for select to authenticated
  using (bucket_id = 'portfolio-visualizations' and (select public.is_portfolio_editor()));
create policy "editor staged visualization insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-visualizations' and (select public.is_portfolio_editor()) and
  name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|png|jpe?g|pdf|glb|gltf)$');
create policy "published visualization select" on storage.objects for select to anon, authenticated
  using (bucket_id = 'portfolio-visualizations' and exists (
    select 1 from public.projects p where p.status = 'published' and (
      p.content #>> '{assets,image}' = name or p.content #>> '{assets,model}' = name or p.content #>> '{assets,pdf}' = name
    )
  ));
create index studio_published_images on public.projects ((content #>> '{assets,image}')) where status = 'published';
create index studio_published_models on public.projects ((content #>> '{assets,model}')) where status = 'published';
create index studio_published_drawings on public.projects ((content #>> '{assets,pdf}')) where status = 'published';

create function public.studio_list_projects()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_portfolio_editor() then raise exception 'Editor access required' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'id',p.id,'draft',coalesce(d.content,case when p.status = 'draft' then p.content end),
    'published',case when p.status='published' then p.content end,
    'archived',coalesce(d.archived,false),'version',coalesce(d.version,0)
  ) order by coalesce(d.modified_at,p.updated_at) desc)
  from public.projects p left join public.studio_project_drafts d on d.project_id=p.id),'[]'::jsonb);
end $$;

create function public.studio_project_action(p_action text,p_id uuid default null,p_version integer default null,p_content jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  p public.projects%rowtype;
  d public.studio_project_drafts%rowtype;
  field text;
  object_path text;
  draft_slug text;
  active_slug text;
begin
  if not public.is_portfolio_editor() then raise exception 'Editor access required' using errcode = '42501'; end if;
  if p_action is null or p_action not in ('save','publish','unpublish','archive','restore') then raise exception 'Unsupported project action'; end if;
  if p_id is not null then
    select * into p from public.projects where id=p_id for update;
    if not found then raise exception 'Project not found'; end if;
    select * into d from public.studio_project_drafts where project_id=p.id;
    if p_version is distinct from coalesce(d.version,0) then raise exception 'Project changed. Reload and retry'; end if;
  elsif p_action <> 'save' then
    raise exception 'Save a draft first';
  end if;

  if p_action = 'save' then
    if coalesce(d.archived,false) then raise exception 'Restore this project first'; end if;
    if p_content is null or jsonb_typeof(p_content) <> 'object' or octet_length(p_content::text)>1048576 or
        p_content->>'source' is distinct from 'approved' or p_content ? 'fixture' then raise exception 'Invalid project content'; end if;
    draft_slug := p_content->>'slug';
    if draft_slug is null or draft_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(draft_slug)>120 then raise exception 'Invalid project slug'; end if;
    foreach field in array array['title','category','summary','software'] loop
      if jsonb_typeof(p_content->field) is distinct from 'string' or length(trim(p_content->>field))=0 then raise exception 'Missing required project metadata'; end if;
    end loop;
    if coalesce(p_content->>'date','') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Expected an ISO project date'; end if;
    perform (p_content->>'date')::date;
    if p.id is null then
      insert into public.projects(content,status) values (jsonb_build_object('slug','draft-'||gen_random_uuid()::text),'draft') returning * into p;
    end if;
    d.content := p_content;
  else
    d.content := coalesce(d.content,p.content);
  end if;

  if p_action='publish' then
    if coalesce(d.archived,false) or not (d.content ? 'title') then raise exception 'Restore or save the draft first'; end if;
    if d.content->>'source' is distinct from 'approved' or d.content ? 'fixture' then raise exception 'Expected approved content'; end if;
    if d.content ? 'assets' and jsonb_typeof(d.content->'assets') is distinct from 'object' then raise exception 'Invalid asset associations'; end if;
    foreach field in array array['image','model','pdf','drawing','verification','comparison'] loop
      if d.content ? field and d.content->field is distinct from p.content->field then raise exception 'Use approved storage uploads for new assets'; end if;
    end loop;
    for field,object_path in select key,value from jsonb_each_text(coalesce(d.content->'assets','{}'::jsonb)) loop
      if object_path is null or (case field
        when 'image' then object_path !~ '^[0-9a-f-]{36}\.(png|jpe?g|webp)$'
        when 'model' then object_path !~ '^[0-9a-f-]{36}\.gl(b|tf)$'
        when 'pdf' then object_path !~ '^[0-9a-f-]{36}\.pdf$'
        else true end) then raise exception 'Invalid associated asset'; end if;
      if not exists(select 1 from storage.objects where bucket_id='portfolio-visualizations' and name=object_path) then raise exception 'Referenced asset unavailable'; end if;
    end loop;
    active_slug := d.content->>'slug';
    if active_slug is null or active_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then raise exception 'Invalid project slug'; end if;
    update public.projects set content=d.content,status='published',updated_at=now() where id=p.id returning * into p;
  elsif p_action in ('unpublish','archive') then
    update public.projects set status='draft',updated_at=now() where id=p.id returning * into p;
    if p_action='archive' then d.archived := true; end if;
  elsif p_action='restore' then
    d.archived := false;
  end if;

  insert into public.studio_project_drafts(project_id,content,version,archived)
  values(p.id,d.content,coalesce(d.version,0)+1,coalesce(d.archived,false))
  on conflict(project_id) do update set content=excluded.content,version=excluded.version,archived=excluded.archived,modified_at=now()
  returning * into d;

  if p_action<>'save' then
    insert into public.studio_publication_events(project_id,actor,action,version,snapshot)
      values(p.id,auth.uid(),p_action,d.version,case when p_action='publish' then p.content end);
  end if;
  return jsonb_build_object('id',p.id,'draft',d.content,'published',case when p.status='published' then p.content end,
    'archived',d.archived,'version',d.version);
end $$;
revoke all on function public.studio_list_projects() from public;
revoke all on function public.studio_project_action(text,uuid,integer,jsonb) from public;
grant execute on function public.studio_list_projects(), public.studio_project_action(text,uuid,integer,jsonb) to authenticated;
