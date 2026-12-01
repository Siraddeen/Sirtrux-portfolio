begin;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000002');
insert into public.portfolio_editors values ('00000000-0000-0000-0000-000000000001');
do $$
begin
  begin
    insert into public.portfolio_editors values ('00000000-0000-0000-0000-000000000002');
    raise exception 'A second owner was provisioned';
  exception when unique_violation then null;
  end;
  begin
    insert into public.projects(content, status)
    values ('{"slug":"private-field","privateNotes":"internal"}', 'published');
    raise exception 'Unexpected private field in a public project';
  exception when check_violation then null;
  end;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$
begin
  if public.is_portfolio_editor() then raise exception 'Unauthorized owner'; end if;
  begin
    insert into public.portfolio_editors values ('00000000-0000-0000-0000-000000000002');
    raise exception 'Unexpected self-provisioning';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
delete from public.portfolio_editors where user_id = '00000000-0000-0000-0000-000000000001';
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$
begin
  if public.is_portfolio_editor() then raise exception 'Revoked owner retained access'; end if;
end $$;
rollback;
