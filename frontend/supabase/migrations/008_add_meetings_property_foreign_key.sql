do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'meetings_property_id_fkey'
      and conrelid = 'public.meetings'::regclass
  ) then
    alter table public.meetings
      add constraint meetings_property_id_fkey
      foreign key (property_id)
      references public.properties(our_id)
      on delete cascade
      not valid;
  end if;
end;
$$;
