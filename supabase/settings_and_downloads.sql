create table if not exists public.site_settings (
  key text primary key,
  value text not null
);
insert into public.site_settings (key, value)
values ('server_address', 'ADDICTED.OLD-GAMING.RO')
on conflict (key) do nothing;

create table if not exists public.skin_downloads (
  skin_id uuid not null references public.skins(id) on delete cascade,
  visitor_hash text not null,
  created_at timestamptz not null default now(),
  unique (skin_id, visitor_hash)
);

alter table public.site_settings enable row level security;
alter table public.skin_downloads enable row level security;
