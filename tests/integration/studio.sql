begin;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into public.portfolio_editors values ('00000000-0000-0000-0000-000000000001');
insert into storage.objects(bucket_id,name) values ('portfolio-visualizations','00000000-0000-4000-8000-000000000003.glb');
set local role anon;
do $$
begin
  begin
    insert into storage.objects(bucket_id,name)
      values ('portfolio-visualizations','00000000-0000-4000-8000-000000000006.glb');
    raise exception 'Anonymous visualization upload accepted';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$
begin
  perform public.studio_list_projects();
  raise exception 'Non-editor could list drafts';
exception when insufficient_privilege then null;
end $$;
do $$
begin
  begin
    insert into storage.objects(bucket_id,name)
      values ('portfolio-visualizations','00000000-0000-4000-8000-000000000007.glb');
    raise exception 'Non-owner visualization upload accepted';
  exception when insufficient_privilege then null;
  end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
insert into storage.objects(bucket_id,name) values ('portfolio-visualizations','00000000-0000-4000-8000-000000000008.glb');
do $$
declare
  target_id uuid;
  draft jsonb := '{"source":"approved","slug":"studio-test","title":"First","summary":"Summary","category":"3D","software":"Fixture","date":"2026-11-30","assets":{"model":"00000000-0000-4000-8000-000000000003.glb"}}';
begin
  target_id := (public.studio_project_action('save',null,null,draft)->>'id')::uuid;
  perform set_config('studio.test_id',target_id::text,true);
  if exists(select 1 from public.projects where id=target_id and status='published') then raise exception 'Draft was published'; end if;
  perform public.studio_project_action('publish',target_id,1,null);
  perform public.studio_project_action('save',target_id,2,jsonb_set(draft,'{title}','"Second"'));
  if (select content->>'title' from public.projects where id=target_id) <> 'First' then raise exception 'Draft overwrote publication'; end if;
  perform public.studio_project_action('publish',target_id,3,null);
  if not exists(select 1 from public.studio_publication_events where project_id=target_id and action='publish') then raise exception 'Missing publication audit'; end if;
  begin
    update public.projects set status='draft' where id=target_id;
    raise exception 'Editor could bypass publication RPC';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set local role anon;
do $$
begin
  if not exists(select 1 from public.projects where slug='studio-test' and content->>'title'='Second') then raise exception 'Public revision missing'; end if;
  if not exists(select 1 from storage.objects where bucket_id='portfolio-visualizations') then raise exception 'Published asset inaccessible'; end if;
  begin
    perform public.studio_list_projects();
    raise exception 'Anonymous role could list Studio data';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set local role authenticated;
select public.studio_project_action('unpublish',current_setting('studio.test_id')::uuid,4,null);
reset role;
set local role anon;
do $$
begin
  if exists(select 1 from public.projects where slug='studio-test') or exists(select 1 from storage.objects where bucket_id='portfolio-visualizations') then raise exception 'Unpublished data still visible'; end if;
end $$;
rollback;
