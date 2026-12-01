-- Reviewed catalogue definitions are provisioned by migration, independent of browser input.
create table public.studio_catalogue (slug text primary key, content jsonb not null);
alter table public.studio_catalogue enable row level security;
revoke all on public.studio_catalogue from anon, authenticated;
insert into public.studio_catalogue
select item->>'slug', item
from jsonb_array_elements($catalogue$[
  {
    "slug": "slider-crank",
    "title": "Slider-crank mechanism",
    "category": "Mechanical Mechanisms",
    "software": "Procedural fixture",
    "summary": "Explore how a rotating crank drives a reciprocating piston through a fixed-length connecting rod.",
    "date": "2026-11-30",
    "featured": true,
    "source": "fixture",
    "fixture": "slider-crank",
    "specifications": {
      "Crank radius": "34 mm",
      "Rod length": "94 mm",
      "Piston stroke": "68 mm"
    },
    "assembly": true,
    "motion": true
  },
  {
    "slug": "mechanical-flange",
    "title": "Mechanical flange",
    "category": "Mechanical Components",
    "software": "Procedural fixture",
    "summary": "Inspect a flanged coupling with a central bore and a six-hole bolt pattern.",
    "date": "2026-11-30",
    "featured": true,
    "source": "fixture",
    "fixture": "flange",
    "drawing": "/drawings/flange.svg",
    "pdf": "/drawings/flange.pdf",
    "caseStudy": "### Modeling approach\n\nThe fixture uses an extruded annulus and equally spaced bolt holes. Compare the front-view drawing with the mesh workspace to inspect the overall diameter, bore, and pitch circle.\n\n### Limitations\n\nDimensions describe the procedural fixture. Tolerances and material are unspecified.",
    "specifications": {
      "Outside diameter": "144 mm",
      "Bore diameter": "48 mm",
      "Bolt circle": "110 mm"
    },
    "assembly": false,
    "motion": false
  },
  {
    "slug": "fastener-assembly",
    "title": "Nut, bolt & washer",
    "category": "Mechanical Assemblies",
    "software": "Procedural fixture",
    "summary": "Separate the individual parts of a bolted connection and inspect their placement on the fastener axis.",
    "date": "2026-11-30",
    "featured": true,
    "source": "fixture",
    "fixture": "fastener",
    "comparison": {
      "before": "/renders/fastener.webp",
      "after": "/renders/fastener-exploded.webp",
      "beforeLabel": "Assembled fixture",
      "afterLabel": "Exploded fixture"
    },
    "assembly": true,
    "motion": false
  },
  {
    "slug": "knuckle-joint",
    "title": "Knuckle joint",
    "category": "Mechanical Assemblies",
    "software": "Procedural fixture",
    "summary": "Articulate a pin-constrained link between its configured angular limits.",
    "date": "2026-11-30",
    "featured": false,
    "source": "fixture",
    "fixture": "knuckle",
    "assembly": true,
    "motion": true
  },
  {
    "slug": "stepped-shaft",
    "title": "Stepped shaft",
    "category": "3D Modeling",
    "software": "Procedural fixture",
    "summary": "Inspect concentric shaft shoulders and diameter transitions.",
    "date": "2026-11-30",
    "featured": false,
    "source": "fixture",
    "fixture": "shaft",
    "assembly": false,
    "motion": false
  },
  {
    "slug": "bearing-housing",
    "title": "Bearing housing",
    "category": "3D Modeling",
    "software": "Procedural fixture",
    "summary": "Inspect a mounting base and the bore of a bearing support.",
    "date": "2026-11-30",
    "featured": false,
    "source": "fixture",
    "fixture": "housing",
    "assembly": false,
    "motion": false
  },
  {
    "slug": "mounting-bracket",
    "title": "Mounting bracket",
    "category": "Image-to-CAD",
    "software": "Procedural fixture",
    "summary": "Explore a simplified bracket placeholder for the image-to-CAD case study.",
    "date": "2026-11-30",
    "featured": false,
    "source": "fixture",
    "fixture": "bracket",
    "assembly": false,
    "motion": false
  },
  {
    "slug": "mechanism-platform",
    "title": "Mechanisms platform",
    "category": "Engineering Experiments",
    "software": "Procedural fixture",
    "summary": "Inspect separate linkage modules and repeated components in a nested assembly.",
    "date": "2026-11-30",
    "featured": false,
    "source": "fixture",
    "fixture": "hierarchy",
    "assembly": true,
    "motion": true
  },
  {
    "slug": "flange-drawing",
    "title": "Flange engineering drawing",
    "category": "2D Drafting",
    "software": "Procedural fixture",
    "summary": "Read the front view of the procedural flange with dimension callouts and a bolt circle.",
    "date": "2026-11-30",
    "featured": false,
    "source": "fixture",
    "drawing": "/drawings/flange.svg",
    "pdf": "/drawings/flange.pdf",
    "assembly": false,
    "motion": false
  }
]
$catalogue$::jsonb) as item;

alter table public.projects drop constraint projects_check;
alter table public.projects add constraint projects_public_geometry check (
  status='draft' or coalesce(
    (content->>'source'='approved' and not (content ? 'fixture')) or
    (content->>'source'='fixture' and
      ((content->>'slug', content->>'fixture') in (
        ('slider-crank','slider-crank'),('mechanical-flange','flange'),('fastener-assembly','fastener'),
        ('knuckle-joint','knuckle'),('stepped-shaft','shaft'),('bearing-housing','housing'),
        ('mounting-bracket','bracket'),('mechanism-platform','hierarchy')
      ) or (content->>'slug'='flange-drawing' and not (content ? 'fixture')))),false)
);

create function public.studio_import_catalogue(p_slug text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  bundled jsonb;
  project_id uuid;
begin
  if not public.is_portfolio_editor() then raise exception 'Owner access required' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(7422, 1);
  select content into bundled from public.studio_catalogue where slug=p_slug;
  if not found then raise exception 'Unknown catalogue project'; end if;
  if exists(select 1 from public.projects p left join public.studio_project_drafts d on d.project_id=p.id
    where p.slug=p_slug or d.content->>'slug'=p_slug)
    then raise exception 'Catalogue slug is already used by a project or draft' using errcode='23505'; end if;

  insert into public.projects(content,status) values(jsonb_build_object('slug',p_slug),'draft') returning id into project_id;
  insert into public.studio_project_drafts(project_id,content,version) values(project_id,bundled,1);
  return jsonb_build_object('id',project_id,'draft',bundled,'published',null,'archived',false,'version',1);
end;
$$;
revoke all on function public.studio_import_catalogue(text) from public;
grant execute on function public.studio_import_catalogue(text) to authenticated;

create or replace function public.studio_project_action(p_action text,p_id uuid default null,p_version integer default null,p_content jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  p public.projects%rowtype;
  d public.studio_project_drafts%rowtype;
  field text;
  object_path text;
  draft_slug text;
  active_slug text;
  bundled jsonb;
begin
  if not public.is_portfolio_editor() then raise exception 'Editor access required' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(7422, 1);
  if p_action is null or p_action not in ('save','publish','unpublish','archive','restore') then raise exception 'Unsupported project action'; end if;
  if p_id is not null then
    select * into p from public.projects where id=p_id for update;
    if not found then raise exception 'Project not found'; end if;
    select * into d from public.studio_project_drafts where project_id=p.id;
    if p_version is distinct from coalesce(d.version,0) then raise exception 'Project changed. Reload and retry'; end if;
  elsif p_action <> 'save' then
    raise exception 'Save a draft first';
  end if;

  select content into bundled from public.studio_catalogue where slug=d.content->>'slug';
  if p_action = 'save' then
    if coalesce(d.archived,false) then raise exception 'Restore this project first'; end if;
    if p_content is null or jsonb_typeof(p_content) <> 'object' or octet_length(p_content::text)>1048576 or
        not coalesce(
          (bundled is not null and d.content->>'source'='fixture' and
           p_content->>'slug'=bundled->>'slug' and p_content->>'source'='fixture' and
           p_content->'fixture' is not distinct from bundled->'fixture') or
          (d.content->>'source' is distinct from 'fixture' and
           p_content->>'source'='approved' and not (p_content ? 'fixture')),false) then raise exception 'Invalid project content'; end if;
    draft_slug := p_content->>'slug';
    if draft_slug is null or draft_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(draft_slug)>120 then raise exception 'Invalid project slug'; end if;
    foreach field in array array['title','category','summary','software'] loop
      if jsonb_typeof(p_content->field) is distinct from 'string' or length(trim(p_content->>field))=0 then raise exception 'Missing required project metadata'; end if;
    end loop;
    if coalesce(p_content->>'date','') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Expected an ISO project date'; end if;
    perform (p_content->>'date')::date;
    if exists(select 1 from public.projects q left join public.studio_project_drafts e on e.project_id=q.id
      where q.id is distinct from p.id and (q.slug=draft_slug or e.content->>'slug'=draft_slug))
      then raise exception 'This slug is already used by another project or draft' using errcode='23505'; end if;
    if p.id is null then
      insert into public.projects(content,status) values (jsonb_build_object('slug','draft-'||gen_random_uuid()::text),'draft') returning * into p;
    end if;
    d.content := p_content;
  else
    d.content := coalesce(d.content,p.content);
  end if;

  if p_action='publish' then
    if coalesce(d.archived,false) or not (d.content ? 'title') then raise exception 'Restore or save the draft first'; end if;
    if not coalesce(
      (d.content->>'source'='approved' and not (d.content ? 'fixture')) or
      (d.content->>'source'='fixture' and bundled is not null and
       d.content->'fixture' is not distinct from bundled->'fixture'), false)
    then raise exception 'Expected approved content or a reviewed catalogue fixture'; end if;
    if d.content ? 'assets' and jsonb_typeof(d.content->'assets') is distinct from 'object' then raise exception 'Invalid asset associations'; end if;
    foreach field in array array['image','model','pdf','drawing','verification','comparison'] loop
      if d.content ? field and d.content->field is distinct from p.content->field and
         (d.content->>'source' is distinct from 'fixture' or d.content->field is distinct from bundled->field) then raise exception 'Use approved storage uploads for new assets'; end if;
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
