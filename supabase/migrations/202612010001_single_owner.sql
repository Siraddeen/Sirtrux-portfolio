-- Existing installations must explicitly resolve multiple owners before applying.
create unique index portfolio_editors_one_owner on public.portfolio_editors ((true));

create function public.check_public_project_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and (
    jsonb_typeof(new.content) is distinct from 'object' or
    new.content - array[
      'slug','title','category','software','summary','date','assets','gallery',
      'lab','description','tags','featured','source','fixture','model','image',
      'drawing','pdf','caseStudy','comparison','video','specifications',
      'verification','assembly','mechanism','motion'
    ] <> '{}'::jsonb
  ) then
    raise exception 'Published projects may only contain public project fields' using errcode = '23514';
  end if;
  return new;
end;
$$;

revoke all on function public.check_public_project_fields() from public;
create trigger check_public_project_fields
before insert or update of content, status on public.projects
for each row execute function public.check_public_project_fields();
