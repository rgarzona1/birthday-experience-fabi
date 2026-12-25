alter table public.letters
  drop constraint letters_moderation_status_check;

alter table public.letters
  add constraint letters_moderation_status_check
  check (moderation_status in ('pending', 'approved', 'rejected', 'archived', 'deleting'));

alter table public.letters alter column moderation_status set default 'approved';

create table public.recipient_access_settings (
  id boolean primary key default true check (id),
  password_hash text not null,
  updated_at timestamptz not null default now()
);

create table public.private_access_rate_limits (
  scope text not null check (scope in ('admin', 'recipient')),
  requester_hash text not null check (requester_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  request_count smallint not null check (request_count between 1 and 10),
  primary key (scope, requester_hash)
);

alter table public.recipient_access_settings enable row level security;
alter table public.private_access_rate_limits enable row level security;
revoke all on public.recipient_access_settings, public.private_access_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.recipient_access_settings, public.private_access_rate_limits to service_role;

create function public.consume_private_access_rate_limit(p_scope text, p_requester_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_start timestamptz;
  v_count smallint;
begin
  if p_scope not in ('admin', 'recipient') or p_requester_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid rate limit identifier';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_scope || p_requester_hash, 0));
  delete from public.private_access_rate_limits where window_started_at < v_now - interval '24 hours';
  select window_started_at, request_count into v_start, v_count
    from public.private_access_rate_limits
    where scope = p_scope and requester_hash = p_requester_hash for update;
  if not found or v_start <= v_now - interval '10 minutes' then
    insert into public.private_access_rate_limits (scope, requester_hash, window_started_at, request_count)
      values (p_scope, p_requester_hash, v_now, 1)
      on conflict (scope, requester_hash) do update
        set window_started_at = excluded.window_started_at, request_count = 1;
    return true;
  end if;
  if v_count >= 10 then return false; end if;
  update public.private_access_rate_limits set request_count = request_count + 1
    where scope = p_scope and requester_hash = p_requester_hash;
  return true;
end;
$$;

revoke all on function public.consume_private_access_rate_limit(text, text) from public, anon, authenticated;
grant execute on function public.consume_private_access_rate_limit(text, text) to service_role;

create function public.finish_letter_deletion(p_letter_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform 1 from public.letters where id = p_letter_id and moderation_status = 'deleting' for update;
  if not found then return false; end if;
  delete from public.letter_media where letter_id = p_letter_id;
  delete from public.letters where id = p_letter_id and moderation_status = 'deleting';
  return found;
end;
$$;

revoke all on function public.finish_letter_deletion(uuid) from public, anon, authenticated;
grant execute on function public.finish_letter_deletion(uuid) to service_role;
