create table if not exists public.servers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  ip text not null check (length(trim(ip)) > 0),
  region text not null default '',
  mode text not null default '',
  notes text not null default '',
  is_current_playing boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create unique index if not exists servers_one_current on public.servers (is_current_playing) where is_current_playing;
alter table public.servers enable row level security;

-- Clears the old current server and sets the new one in a single transaction
create or replace function public.set_current_server(server_id uuid) returns void language plpgsql as $$
begin
  update public.servers set is_current_playing = false where is_current_playing and id <> server_id;
  update public.servers set is_current_playing = true where id = server_id;
end $$;

-- Carries over the server name already saved in Server Settings, only while the list is empty
insert into public.servers (name, ip, is_current_playing)
select value, value, true from public.site_settings
where key = 'server_address' and not exists (select 1 from public.servers);
