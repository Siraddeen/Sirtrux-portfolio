begin;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
insert into public.portfolio_editors values ('00000000-0000-0000-0000-000000000001');
set local role anon;
do $$ begin
  begin
    perform public.studio_import_catalogue('slider-crank');
    raise exception 'Anonymous import accepted';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$ begin
  begin
    perform public.studio_import_catalogue('slider-crank');
    raise exception 'Unauthorized import accepted';
  exception when insufficient_privilege then null;
  end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$
declare
  result jsonb;
  owner_record jsonb;
  slide uuid;
  drawing uuid;
  entry_slug text;
begin
  owner_record := public.studio_project_action('save',null,null,
    '{"slug":"knuckle-joint","title":"Owner CAD","category":"Assemblies","software":"CATIA","date":"2026-11-30","summary":"Owner fixture","source":"approved"}');
  begin
    perform public.studio_import_catalogue('knuckle-joint');
    raise exception 'Existing owner draft was overwritten';
  exception when unique_violation then null;
  end;
  perform public.studio_project_action('publish',(owner_record->>'id')::uuid,1);
  begin
    perform public.studio_import_catalogue('knuckle-joint');
    raise exception 'Existing owner publication was overwritten';
  exception when unique_violation then null;
  end;
  if not exists (select from public.projects where slug='knuckle-joint' and content->>'title'='Owner CAD')
    then raise exception 'Owner publication altered'; end if;
  foreach entry_slug in array array['slider-crank','mechanical-flange','fastener-assembly','stepped-shaft','bearing-housing','mounting-bracket','mechanism-platform','flange-drawing'] loop
    result := public.studio_import_catalogue(entry_slug);
    if result->'published' <> 'null'::jsonb or result#>>'{draft,source}' <> 'fixture'
      then raise exception 'Imported record is not a fixture draft'; end if;
    if entry_slug='slider-crank' then slide := (result->>'id')::uuid; end if;
    if entry_slug='flange-drawing' then drawing := (result->>'id')::uuid; end if;
  end loop;
  begin
    perform public.studio_import_catalogue('slider-crank');
    raise exception 'Duplicate import accepted';
  exception when unique_violation then null;
  end;
  perform set_config('catalogue.slide',slide::text,true);
  perform set_config('catalogue.drawing',drawing::text,true);
end $$;
reset role;
set local role anon;
do $$ begin
  if exists (select from public.projects where slug='slider-crank') then raise exception 'Draft visible'; end if;
end $$;
reset role;
set local role authenticated;
do $$
declare
  slide uuid := current_setting('catalogue.slide')::uuid;
  drawing uuid := current_setting('catalogue.drawing')::uuid;
  draft jsonb;
begin
  select element->'draft' into draft from jsonb_array_elements(public.studio_list_projects()) as element
    where element->>'id'=slide::text;
  begin
    perform public.studio_project_action('save',slide,1,jsonb_set(draft,'{fixture}','"unknown"'));
    raise exception 'Unknown fixture accepted';
  exception when raise_exception then
    if sqlerrm <> 'Invalid project content' then raise; end if;
  end;
  perform public.studio_project_action('save',slide,1,jsonb_set(draft,'{title}','"Reviewed slider"'));
  perform public.studio_project_action('publish',slide,2);
  perform public.studio_project_action('publish',drawing,1);
end $$;
reset role;
set local role anon;
do $$ begin
  if not exists (select from public.projects where slug='slider-crank' and content->>'title'='Reviewed slider'
    and content->>'fixture'='slider-crank') then raise exception 'Published fixture unavailable'; end if;
  if not exists (select from public.projects where slug='flange-drawing' and content->>'pdf'='/drawings/flange.pdf')
    then raise exception 'Reviewed PDF unavailable'; end if;
end $$;
reset role;
set local role authenticated;
do $$ begin
  perform public.studio_project_action('unpublish',current_setting('catalogue.slide')::uuid,3);
end $$;
reset role;
set local role anon;
do $$ begin
  if exists (select from public.projects where slug='slider-crank') then raise exception 'Withdrawal failed'; end if;
end $$;
rollback;
