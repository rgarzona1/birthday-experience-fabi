create table public.letters (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null check (char_length(btrim(sender_name)) between 1 and 100),
  relationship text check (relationship is null or char_length(relationship) <= 100),
  message text not null check (char_length(btrim(message)) between 10 and 2000),
  moderation_status text not null default 'pending'
    check (moderation_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table public.letter_media (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters(id) on delete restrict,
  object_path text not null unique check (char_length(object_path) between 1 and 512),
  media_type text not null check (media_type in (
    'image/jpeg', 'image/png', 'image/webp',
    'video/mp4', 'video/webm', 'video/quicktime'
  )),
  size_bytes bigint not null check (
    size_bytes > 0 and
    ((media_type like 'image/%' and size_bytes <= 15000000) or
     (media_type like 'video/%' and size_bytes <= 50000000))
  ),
  duration_seconds numeric check (
    (media_type like 'image/%' and duration_seconds is null) or
    (media_type like 'video/%' and duration_seconds is not null and duration_seconds > 0 and duration_seconds <= 60)
  ),
  position smallint not null check (position between 0 and 4),
  created_at timestamptz not null default now(),
  unique (letter_id, position)
);

create index letters_moderation_created_idx
  on public.letters (moderation_status, created_at desc);
create index letter_media_letter_idx on public.letter_media (letter_id);

alter table public.letters enable row level security;
alter table public.letter_media enable row level security;

revoke all on public.letters, public.letter_media from public, anon, authenticated;
grant select, insert, update, delete on public.letters, public.letter_media to service_role;
