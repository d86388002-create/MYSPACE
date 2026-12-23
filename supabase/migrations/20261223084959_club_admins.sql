-- Роли админов. Политик нет намеренно: читает и меняет таблицу только сервер (service role).
create table public.club_admins (
  nick text primary key check (nick = lower(nick) and nick !~ '^@'),
  role text not null check (role in ('owner', 'admin')),
  name text not null default '',
  telegram_id text unique, -- заполняется сам при первом входе
  created_at timestamptz not null default now()
);
alter table public.club_admins enable row level security;
insert into public.club_admins (nick, role, name) values
  ('dilshod_228', 'owner', 'Дилшод'),
  ('renatamurtazina', 'admin', 'Рената'),
  ('sportrun_05', 'admin', 'Лена'),
  ('bloodmistr', 'admin', 'Таня');

-- Хранилище файлов: только картинки и голосовые, до 10 МБ.
update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'audio/webm', 'audio/mp4']
where id = 'media';
