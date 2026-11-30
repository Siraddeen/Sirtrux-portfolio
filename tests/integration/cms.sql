begin;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into public.portfolio_editors values ('00000000-0000-0000-0000-000000000001');
insert into storage.objects(bucket_id,name) values ('portfolio-visualizations','00000000-0000-4000-8000-000000000004.webp');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$ begin
  perform public.studio_cms_state();
  raise exception 'Non-editor read accepted';
exception when insufficient_privilege then null; end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$
declare target uuid; fixture text := '00000000-0000-4000-8000-000000000004.webp';
begin
  target:=(public.studio_cms_action('lab','save',null,null,jsonb_build_object('title','Fixture Lab','slug','fixture-lab','description','Development example','order',0,'image',fixture))->>'id')::uuid;
  perform set_config('studio.cms_target',target::text,true);
  begin
    perform public.studio_cms_action('lab','publish',target,1);
    raise exception 'Unapproved asset accepted';
  exception when raise_exception then
    if sqlerrm <> 'Referenced asset is unavailable or unapproved' then raise; end if;
  end;
  begin
    perform public.studio_cms_action('lab','publish',target,0);
    raise exception 'Stale revision accepted';
  exception when raise_exception then
    if sqlerrm <> 'This revision changed' then raise; end if;
  end;
  begin
    perform public.studio_cms_action('benchmark','save',null,null,'{"title":"Invalid","schemaVersion":1,"runId":"test","methodology":"Fixture","provenance":"fixture","total":1,"successful":2}');
    raise exception 'Invalid totals accepted';
  exception when raise_exception then
    if sqlerrm <> 'Inconsistent operation outcomes' then raise; end if;
  end;
  perform public.studio_approve_asset(fixture);
  perform public.studio_cms_action('lab','publish',target,1);
  if not exists(select 1 from jsonb_array_elements(public.studio_cms_state()->'events') event where event->>'action'='publish') then raise exception 'Audit event missing'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
  if not exists(select 1 from public.cms_published where content->>'slug'='fixture-lab') then raise exception 'Published record missing'; end if;
  if not exists(select 1 from storage.objects where name='00000000-0000-4000-8000-000000000004.webp') then raise exception 'Published asset not visible'; end if;
  begin
    perform public.studio_cms_state();
    raise exception 'Anon read private CMS';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.cms_published(id,kind,content,version) values(gen_random_uuid(),'lab','{}',1);
    raise exception 'Anon altered public projection';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select public.studio_cms_action('lab','unpublish',current_setting('studio.cms_target')::uuid,2);
reset role;
set local role anon;
do $$ begin
  if exists(select 1 from public.cms_published) or exists(select 1 from storage.objects) then raise exception 'Unpublished content still accessible'; end if;
end $$;
rollback;
