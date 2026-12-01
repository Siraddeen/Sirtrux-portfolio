-- No existing records or objects are removed by this migration.
create table public.studio_asset_cleanup (
  path text primary key,
  bytes bigint,
  finished_at timestamptz,
  started_at timestamptz not null default now()
);
create table public.studio_deletion_log (
  id uuid primary key,
  kind text not null,
  version integer not null,
  actor uuid references auth.users(id) on delete set null,
  deleted_at timestamptz not null default now()
);
alter table public.studio_asset_cleanup enable row level security;
alter table public.studio_deletion_log enable row level security;
revoke all on public.studio_asset_cleanup, public.studio_deletion_log from public,anon,authenticated;

create function public.studio_upload_key(p_path text) returns boolean
language sql immutable set search_path='' as $$
  select coalesce(p_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|png|jpe?g|pdf|glb|gltf)$',false)
$$;

-- Typed fields and galleries are primary references. Scan scalar string leaves as
-- a conservative supplement for historical URLs, Markdown and optional metadata.
create function public.studio_content_keys(p_content jsonb) returns setof text
language sql immutable set search_path='' as $$
  select value from jsonb_each_text(case when jsonb_typeof(p_content->'assets')='object' then p_content->'assets' else '{}'::jsonb end)
    where public.studio_upload_key(value)
  union select value from jsonb_array_elements_text(case when jsonb_typeof(p_content->'gallery')='array' then p_content->'gallery' else '[]'::jsonb end)
    where public.studio_upload_key(value)
  union select value from (values (p_content->>'image'),(p_content->>'model'),(p_content->>'pdf'),
    (p_content->>'heroImage'),(p_content->>'sourceReport'),(p_content->>'drawing'),(p_content->>'verification'),
    (p_content#>>'{comparison,before}'),(p_content#>>'{comparison,after}')) as fields(value)
    where public.studio_upload_key(value)
  union select lower(hit[1]) from jsonb_path_query(p_content,'strict $.** ? (@.type() == "string")') leaf
    cross join lateral regexp_matches(leaf#>>'{}','([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|png|jpe?g|pdf|glb|gltf))','gi') hit
$$;

create function public.studio_asset_usage(p_path text) returns jsonb
language sql stable set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'kind',kind,'state',state,'title',title)),'[]'::jsonb)
  from (
    select p.id,'project'::text kind,p.status state,p.content->>'title' title from public.projects p
      where p_path in (select public.studio_content_keys(p.content))
    union select d.project_id,'project',case when d.archived then 'archived draft' else 'draft' end,d.content->>'title'
      from public.studio_project_drafts d where p_path in (select public.studio_content_keys(d.content))
    union select c.id,c.kind,case when c.archived then 'archived draft' else 'draft' end,coalesce(c.draft->>'title',c.draft->>'heroTitle')
      from public.studio_cms_records c where p_path in (select public.studio_content_keys(c.draft))
    union select c.id,c.kind,'published',coalesce(c.content->>'title',c.content->>'heroTitle')
      from public.cms_published c where p_path=any(c.asset_keys) or p_path in (select public.studio_content_keys(c.content))
  ) refs
$$;

create function public.studio_guard_asset_refs() returns trigger
language plpgsql security definer set search_path='' as $$
declare keys text[];
begin
  perform pg_advisory_xact_lock(7422,1);
  case tg_table_name
    when 'studio_asset_approvals' then keys := array[new.path];
    when 'studio_cms_records' then keys := array(select public.studio_content_keys(new.draft));
    when 'cms_published' then keys := new.asset_keys || array(select public.studio_content_keys(new.content));
    else keys := array(select public.studio_content_keys(new.content));
  end case;
  if exists(select 1 from public.studio_asset_cleanup c where c.path=any(keys)) then
    raise exception 'An attached asset is reserved for cleanup or has been deleted';
  end if;
  return new;
end $$;
create trigger studio_asset_guard_project before insert or update on public.projects for each row execute function public.studio_guard_asset_refs();
create trigger studio_asset_guard_draft before insert or update on public.studio_project_drafts for each row execute function public.studio_guard_asset_refs();
create trigger studio_asset_guard_cms_draft before insert or update on public.studio_cms_records for each row execute function public.studio_guard_asset_refs();
create trigger studio_asset_guard_cms_public before insert or update on public.cms_published for each row execute function public.studio_guard_asset_refs();
create trigger studio_asset_guard_approval before insert or update on public.studio_asset_approvals for each row execute function public.studio_guard_asset_refs();

create function public.studio_storage_cleanup_allowed(p_path text,p_pending_only boolean) returns boolean
language sql stable security definer set search_path='' as $$
  select public.is_portfolio_editor() and exists (
    select 1 from public.studio_asset_cleanup c where c.path=p_path and (not p_pending_only or (c.finished_at is null and public.studio_asset_usage(p_path)='[]'::jsonb))
  )
$$;
create policy "owner reserved visualization cleanup" on storage.objects for delete to authenticated
using (bucket_id='portfolio-visualizations' and public.studio_storage_cleanup_allowed(name,true));
create policy "prevent reuse of retired visualization keys" on storage.objects as restrictive for insert to authenticated
with check (bucket_id <> 'portfolio-visualizations' or not public.studio_storage_cleanup_allowed(name,false));

create function public.studio_reserve_asset(p_path text) returns boolean
language plpgsql set search_path='' as $$
declare object_data jsonb;
begin
  if not public.studio_upload_key(p_path) then raise exception 'Invalid managed asset key'; end if;
  perform pg_advisory_xact_lock(7422,1);
  if public.studio_asset_usage(p_path) <> '[]'::jsonb then raise exception 'Asset is still referenced'; end if;
  if exists(select 1 from public.studio_asset_cleanup where path=p_path) then return true; end if;
  select to_jsonb(o) into object_data from storage.objects o where o.bucket_id='portfolio-visualizations' and o.name=p_path;
  if not found then return false; end if;
  insert into public.studio_asset_cleanup(path,bytes) values(p_path,
    case when object_data#>>'{metadata,size}' ~ '^[0-9]{1,15}$' then (object_data#>>'{metadata,size}')::bigint end);
  return true;
end $$;

create or replace function public.studio_assets() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not public.is_portfolio_editor() then raise exception 'Owner access required' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'path',a.path,'approved',ap.path is not null,'references',public.studio_asset_usage(a.path),
    'pending',c.path is not null,'bytes',coalesce(c.bytes,case when a.meta#>>'{metadata,size}' ~ '^[0-9]{1,15}$'
      then (a.meta#>>'{metadata,size}')::bigint end),
    'filename',a.meta#>>'{user_metadata,filename}','mime',a.meta#>>'{metadata,mimetype}','uploadedAt',a.meta->>'created_at'
  ) order by a.path) from (
    select o.name path,to_jsonb(o) meta from storage.objects o where o.bucket_id='portfolio-visualizations'
      and public.studio_upload_key(o.name)
    union all select c.path,null from public.studio_asset_cleanup c where c.finished_at is null
      and not exists(select 1 from storage.objects o where o.bucket_id='portfolio-visualizations' and o.name=c.path)
  ) a left join public.studio_asset_approvals ap on ap.path=a.path
  left join public.studio_asset_cleanup c on c.path=a.path),'[]'::jsonb);
end $$;

create function public.studio_asset_cleanup_action(p_action text,p_path text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare cleanup public.studio_asset_cleanup%rowtype;
begin
  if not public.is_portfolio_editor() then raise exception 'Owner access required' using errcode='42501'; end if;
  if not public.studio_upload_key(p_path) then raise exception 'Invalid managed asset key'; end if;
  perform pg_advisory_xact_lock(7422,1);
  if p_action='prepare' then
    if not public.studio_reserve_asset(p_path) then raise exception 'Managed asset not found'; end if;
  elsif p_action='finish' then
    if not exists(select 1 from public.studio_asset_cleanup where path=p_path) then raise exception 'No cleanup operation'; end if;
    if exists(select 1 from storage.objects where bucket_id='portfolio-visualizations' and name=p_path)
      then raise exception 'Storage object still exists. Retry cleanup.'; end if;
    delete from public.studio_asset_approvals where path=p_path;
    update public.studio_asset_cleanup set finished_at=now() where path=p_path and finished_at is null;
  else raise exception 'Unsupported cleanup action';
  end if;
  select * into strict cleanup from public.studio_asset_cleanup where path=p_path;
  return jsonb_build_object('path',p_path,'complete',cleanup.finished_at is not null,'bytes',cleanup.bytes);
end $$;

create function public.studio_delete_record(p_kind text,p_id uuid,p_version integer,p_cleanup boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  revision integer;
  keys text[];
  key text;
  pending text[] := '{}';
  retained text[] := '{}';
begin
  if not public.is_portfolio_editor() then raise exception 'Owner access required' using errcode='42501'; end if;
  if p_kind is null or p_kind not in ('project','lab','video','benchmark','document','website') then raise exception 'Record type is protected'; end if;
  perform pg_advisory_xact_lock(7422,1);
  if exists(select 1 from public.studio_deletion_log where id=p_id and kind=p_kind and version=p_version) then
    return jsonb_build_object('pending',pending,'retained',retained,'alreadyDeleted',true);
  end if;
  if p_kind='project' then
    select coalesce(d.version,0),array(select public.studio_content_keys(p.content) union select public.studio_content_keys(d.content))
      into revision,keys from public.projects p left join public.studio_project_drafts d on d.project_id=p.id
      where p.id=p_id and p.status='draft' for update of p;
    if not found then raise exception 'Withdraw the published project first, or reload if already removed'; end if;
    if revision is distinct from p_version then raise exception 'Revision changed. Reload before deleting'; end if;
    delete from public.studio_publication_events where project_id=p_id;
    delete from public.projects where id=p_id;
  else
    select r.version,array(select public.studio_content_keys(r.draft)) into revision,keys
      from public.studio_cms_records r where r.id=p_id and r.kind=p_kind for update;
    if not found then raise exception 'Record not found'; end if;
    if revision is distinct from p_version then raise exception 'Revision changed. Reload before deleting'; end if;
    if exists(select 1 from public.cms_published where id=p_id) then raise exception 'Withdraw the published record first'; end if;
    delete from public.studio_cms_events where record_id=p_id;
    delete from public.studio_cms_records where id=p_id;
  end if;
  insert into public.studio_deletion_log(id,kind,version,actor) values(p_id,p_kind,revision,auth.uid());
  foreach key in array keys loop
    if p_cleanup and public.studio_asset_usage(key)='[]'::jsonb and public.studio_reserve_asset(key) then pending:=array_append(pending,key);
    else retained:=array_append(retained,key); end if;
  end loop;
  return jsonb_build_object('pending',pending,'retained',retained,'alreadyDeleted',false);
end $$;

revoke all on function public.studio_upload_key(text),public.studio_content_keys(jsonb),public.studio_asset_usage(text),
  public.studio_guard_asset_refs(),public.studio_storage_cleanup_allowed(text,boolean),public.studio_reserve_asset(text),
  public.studio_asset_cleanup_action(text,text),public.studio_delete_record(text,uuid,integer,boolean) from public,anon,authenticated;
grant execute on function public.studio_storage_cleanup_allowed(text,boolean),public.studio_asset_cleanup_action(text,text),
  public.studio_delete_record(text,uuid,integer,boolean) to authenticated;

create or replace function public.studio_cms_action(p_kind text,p_action text,p_id uuid default null,p_version integer default null,p_content jsonb default null)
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
  perform pg_advisory_xact_lock(7422,1);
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
