begin;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into public.portfolio_editors values ('00000000-0000-0000-0000-000000000001');
insert into storage.objects(bucket_id,name) values
  ('portfolio-visualizations','10000000-0000-4000-8000-000000000001.glb'),
  ('portfolio-visualizations','10000000-0000-4000-8000-000000000002.png'),
  ('portfolio-visualizations','10000000-0000-4000-8000-000000000003.pdf');
set local role anon;
do $$ begin
  begin
    perform public.studio_asset_cleanup_action('prepare','10000000-0000-4000-8000-000000000001.glb');
    raise exception 'Anonymous cleanup accepted';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$ begin
  begin
    perform public.studio_delete_record('project',gen_random_uuid(),1,true);
    raise exception 'Unauthorized delete accepted';
  exception when insufficient_privilege then null;
  end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$
declare
  record_id uuid;
  second_id uuid;
  item jsonb := '{"slug":"delete-fixture","source":"approved","title":"Disposable","software":"Fixture","category":"CAD","summary":"Fixture","date":"2026-12-01","assets":{"model":"10000000-0000-4000-8000-000000000001.glb","image":"10000000-0000-4000-8000-000000000002.png"}}';
  shared text := '10000000-0000-4000-8000-000000000001.glb';
  image text := '10000000-0000-4000-8000-000000000002.png';
  pdf text := '10000000-0000-4000-8000-000000000003.pdf';
  result jsonb;
begin
  record_id := (public.studio_project_action('save',null,null,item)->>'id')::uuid;
  second_id := (public.studio_project_action('save',null,null,
    jsonb_set(jsonb_set(item,'{slug}','"retained-fixture"'),'{assets}',jsonb_build_object('model',shared)))->>'id')::uuid;
  begin
    perform public.studio_asset_cleanup_action('prepare',shared);
    raise exception 'Shared asset was reserved';
  exception when raise_exception then
    if sqlerrm <> 'Asset is still referenced' then raise; end if;
  end;
  delete from storage.objects where name=pdf;
  if found then raise exception 'Direct storage deletion bypassed preparation'; end if;
  perform public.studio_project_action('publish',record_id,1);
  begin
    perform public.studio_delete_record('project',record_id,2,true);
    raise exception 'Published deletion accepted';
  exception when raise_exception then
    if sqlerrm not like 'Withdraw%' then raise; end if;
  end;
  perform public.studio_project_action('archive',record_id,2);
  begin
    perform public.studio_delete_record('project',record_id,2,true);
    raise exception 'Stale deletion accepted';
  exception when raise_exception then
    if sqlerrm not like 'Revision changed%' then raise; end if;
  end;
  result := public.studio_delete_record('project',record_id,3,true);
  if result->'pending' <> to_jsonb(array[image]) or result->'retained' <> to_jsonb(array[shared])
    then raise exception 'Incorrect cleanup plan'; end if;
  if not exists(select 1 from public.projects where id=second_id) then raise exception 'Unrelated project removed'; end if;
  if not (public.studio_delete_record('project',record_id,3,true)->>'alreadyDeleted')::boolean then raise exception 'Deletion retry failed'; end if;
  begin
    perform public.studio_project_action('save',null,null,jsonb_set(item,'{slug}','"late-fixture"'));
    raise exception 'Attached an asset after its reservation';
  exception when raise_exception then
    if sqlerrm not like 'An attached asset%' then raise; end if;
  end;
  begin
    perform public.studio_asset_cleanup_action('finish',image);
    raise exception 'Finalized an existing object';
  exception when raise_exception then
    if sqlerrm not like 'Storage object still exists%' then raise; end if;
  end;
  -- PostgreSQL stand-in simulates the authorization used by the Storage HTTP API.
  delete from storage.objects where name=image;
  if not found then raise exception 'Reserved object cleanup denied'; end if;
  if not (public.studio_asset_cleanup_action('finish',image)->>'complete')::boolean then
    raise exception 'Cleanup was not finalized';
  end if;
  perform public.studio_delete_record('project',second_id,1,false);
  if not exists(select 1 from storage.objects where name=shared) then raise exception 'Project-only deletion removed its asset'; end if;
  record_id := (public.studio_cms_action('website','save',null,null,'{"heroTitle":"Temporary override"}')->>'id')::uuid;
  perform public.studio_cms_action('website','publish',record_id,1);
  begin
    perform public.studio_delete_record('website',record_id,2,false);
    raise exception 'Published website override was removed';
  exception when raise_exception then
    if sqlerrm not like 'Withdraw%' then raise; end if;
  end;
  perform public.studio_cms_action('website','unpublish',record_id,2);
  perform public.studio_delete_record('website',record_id,3,false);
  record_id := (public.studio_import_catalogue('slider-crank')->>'id')::uuid;
  perform public.studio_delete_record('project',record_id,1,true);
  perform public.studio_import_catalogue('slider-crank');
end $$;
rollback;
