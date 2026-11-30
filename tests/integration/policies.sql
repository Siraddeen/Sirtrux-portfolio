begin;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
insert into public.portfolio_editors values ('00000000-0000-0000-0000-000000000001');
insert into public.projects (content,status) values ('{"slug":"public","source":"approved"}','published'),('{"slug":"secret","source":"approved"}','draft');
insert into public.benchmarks (content,status) values ('{"provenance":"recorded"}','published'),('{"provenance":"recorded"}','draft');
insert into storage.objects (bucket_id,name) values ('portfolio-staging','private.glb');

set local role anon;
do $$
begin
  if (select count(*) from public.projects) <> 1 or (select count(*) from public.benchmarks) <> 1 then raise exception 'Anonymous record visibility failed'; end if;
  if exists (select 1 from storage.objects) then raise exception 'Anonymous user can read staged files'; end if;
  begin
    insert into public.projects (content) values ('{"slug":"anon-write"}');
    raise exception 'Unexpected anonymous write';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$
begin
  if public.is_portfolio_editor() or (select count(*) from public.projects) <> 1 then raise exception 'Non-editor access failed'; end if;
  if exists (select 1 from storage.objects) then raise exception 'Non-editor can read staged files'; end if;
  begin
    insert into storage.objects (bucket_id,name) values ('portfolio-staging','unauthorized.glb');
    raise exception 'Unexpected non-editor staging write';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.projects (content) values ('{"slug":"unexpected-draft"}');
    raise exception 'Unexpected non-editor write';
  exception when insufficient_privilege then null;
  end;
end $$;

select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$
begin
  if not public.is_portfolio_editor() or (select count(*) from public.projects) <> 2 then raise exception 'Editor access failed'; end if;
  insert into public.projects (content) values ('{"slug":"editor-draft","source":"approved"}');
  update public.projects set status='published' where slug='editor-draft';
  if not found then raise exception 'Editor publish failed'; end if;
  insert into storage.objects (bucket_id,name) values ('portfolio-staging','editor-model.glb');
  begin
    insert into storage.objects (bucket_id,name) values ('portfolio-approved','editor-model.glb');
    raise exception 'Unexpected browser write into approved bucket';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.benchmarks (content,status) values ('{"provenance":"illustrative"}','published');
    raise exception 'Illustrative result could be published';
  exception when check_violation then null;
  end;
end $$;
rollback;

