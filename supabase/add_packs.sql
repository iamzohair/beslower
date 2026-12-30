do $$
declare c record;
begin
  for c in select conname from pg_constraint
    where conrelid = 'public.skins'::regclass and contype = 'c'
      and (pg_get_constraintdef(oid) ilike '%weapon_category%' or pg_get_constraintdef(oid) ilike '%rarity%')
  loop
    execute format('alter table public.skins drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.skins alter column rarity drop not null;
alter table public.skins alter column rarity set default '';
alter table public.skins add constraint skins_category_check
  check (weapon_category in ('Pack', 'Rifle', 'Sniper', 'Knife', 'Pistol', 'SMG', 'Other')) not valid;
