create table public.letter_submission_intents (
  id uuid primary key default gen_random_uuid(),
  idempotency_key uuid not null unique,
  requester_hash text not null check (requester_hash ~ '^[0-9a-f]{64}$'),
  finish_token_hash text not null check (finish_token_hash ~ '^[0-9a-f]{64}$'),
  sender_name text,
  relationship text,
  message text,
  media_manifest jsonb,
  verification_attempts smallint not null default 0 check (verification_attempts between 0 and 5),
  status text not null default 'uploading'
    check (status in ('uploading', 'completed')),
  letter_id uuid references public.letters(id) on delete set null,
  expires_at timestamptz not null default now() + interval '1 hour',
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  check (
    (status = 'uploading' and sender_name is not null and message is not null and media_manifest is not null and letter_id is null and completed_at is null)
    or
    (status = 'completed' and sender_name is null and relationship is null and message is null and media_manifest is null and completed_at is not null)
  )
);

create index letter_submission_intents_expiry_idx
  on public.letter_submission_intents (expires_at)
  where status = 'uploading';

create table public.letter_submission_rate_limits (
  requester_hash text primary key check (requester_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  request_count smallint not null check (request_count between 1 and 5)
);

alter table public.letter_submission_intents enable row level security;
alter table public.letter_submission_rate_limits enable row level security;

revoke all on public.letter_submission_intents, public.letter_submission_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.letter_submission_intents to service_role;
grant select, insert, update, delete on public.letter_submission_rate_limits to service_role;

create function public.consume_letter_submission_rate_limit(p_requester_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_window_started timestamptz;
  v_count smallint;
begin
  if p_requester_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid requester hash';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_requester_hash, 0));

  delete from public.letter_submission_rate_limits
  where window_started_at < v_now - interval '24 hours';

  select window_started_at, request_count
    into v_window_started, v_count
    from public.letter_submission_rate_limits
    where requester_hash = p_requester_hash
    for update;

  if not found or v_window_started <= v_now - interval '1 hour' then
    insert into public.letter_submission_rate_limits (requester_hash, window_started_at, request_count)
    values (p_requester_hash, v_now, 1)
    on conflict (requester_hash) do update
      set window_started_at = excluded.window_started_at,
          request_count = 1;
    return true;
  end if;

  if v_count >= 5 then
    return false;
  end if;

  update public.letter_submission_rate_limits
    set request_count = request_count + 1
    where requester_hash = p_requester_hash;
  return true;
end;
$$;

revoke all on function public.consume_letter_submission_rate_limit(text) from public, anon, authenticated;
grant execute on function public.consume_letter_submission_rate_limit(text) to service_role;

create function public.claim_letter_submission_verification(p_intent_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.letter_submission_intents
    set verification_attempts = verification_attempts + 1
    where id = p_intent_id
      and status = 'uploading'
      and expires_at > now()
      and verification_attempts < 5;
  return found;
end;
$$;

revoke all on function public.claim_letter_submission_verification(uuid) from public, anon, authenticated;
grant execute on function public.claim_letter_submission_verification(uuid) to service_role;

create function public.finalize_letter_submission(
  p_intent_id uuid,
  p_finish_token_hash text,
  p_verified_media jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_intent public.letter_submission_intents%rowtype;
  v_letter_id uuid;
  v_total_bytes bigint;
begin
  select * into v_intent
    from public.letter_submission_intents
    where id = p_intent_id
    for update;

  if not found or v_intent.finish_token_hash <> p_finish_token_hash then
    raise exception 'invalid submission intent';
  end if;

  if v_intent.status = 'completed' then
    return v_intent.letter_id;
  end if;

  if v_intent.expires_at <= now() then
    raise exception 'submission intent expired';
  end if;

  if jsonb_typeof(p_verified_media) <> 'array'
    or jsonb_array_length(p_verified_media) > 5
    or jsonb_array_length(p_verified_media) <> jsonb_array_length(v_intent.media_manifest) then
    raise exception 'invalid verified media';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_verified_media) as item(value)
    where item.value->>'object_path' is null
      or item.value->>'media_type' is null
      or item.value->>'size_bytes' is null
      or item.value->>'position' is null
      or not exists (
        select 1
        from jsonb_array_elements(v_intent.media_manifest) as expected(value)
        where expected.value->>'object_path' = item.value->>'object_path'
          and expected.value->>'media_type' = item.value->>'media_type'
          and expected.value->>'size_bytes' = item.value->>'size_bytes'
          and expected.value->>'position' = item.value->>'position'
      )
  ) then
    raise exception 'verified media does not match upload intent';
  end if;

  select coalesce(sum((item.value->>'size_bytes')::bigint), 0)
    into v_total_bytes
    from jsonb_array_elements(p_verified_media) as item(value);
  if v_total_bytes > 100000000 then
    raise exception 'total media size exceeded';
  end if;

  insert into public.letters (sender_name, relationship, message)
    values (v_intent.sender_name, v_intent.relationship, v_intent.message)
    returning id into v_letter_id;

  insert into public.letter_media (
    letter_id, object_path, media_type, size_bytes, duration_seconds, position
  )
  select
    v_letter_id,
    item.value->>'object_path',
    item.value->>'media_type',
    (item.value->>'size_bytes')::bigint,
    nullif(item.value->>'duration_seconds', 'null')::numeric,
    (item.value->>'position')::smallint
  from jsonb_array_elements(p_verified_media) as item(value);

  update public.letter_submission_intents
    set sender_name = null,
        relationship = null,
        message = null,
        media_manifest = null,
        status = 'completed',
        letter_id = v_letter_id,
        completed_at = now()
    where id = p_intent_id;

  return v_letter_id;
end;
$$;

revoke all on function public.finalize_letter_submission(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.finalize_letter_submission(uuid, text, jsonb) to service_role;
