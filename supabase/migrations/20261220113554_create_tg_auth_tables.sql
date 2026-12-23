-- Уже применено в проекте myspace-club. Здесь — для истории и развёртывания с нуля.
create table if not exists public.tg_auth_codes (
  code text primary key,
  nick text not null,
  created_at timestamptz not null default now(),
  used_at timestamptz,
  from_user text,
  from_id text,
  from_name text
);
create index if not exists tg_auth_codes_nick on public.tg_auth_codes (nick);
create table if not exists public.tg_kv (
  key text primary key,
  value text not null
);
alter table public.tg_auth_codes enable row level security;
alter table public.tg_kv enable row level security;
