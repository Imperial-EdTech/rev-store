-- =============================================================================
-- RevStore: Spin and win claims (/spin)
--
-- The server picks the prize; a row here is a prize somebody claimed with their
-- phone number. One prize per phone number (normalised, so 0803... and
-- +234803... are the same person), and one claim per spin.
--
-- A free Rev Tab is held for the winner the moment the wheel lands on it, so no
-- more can be won than there are to give; the team hands it over and marks the
-- row "given". Free delivery and 20% off come off by themselves at checkout: reserve_spin_prize ties the
-- prize to that checkout, so it can't be used on two orders.
--
-- Called only by the server (secret key); closed to the public API.
-- =============================================================================

create table public.spin_claims (
  id          uuid primary key default gen_random_uuid(),
  spin_id     uuid not null unique,
  -- Empty only for a Rev Tab that was won but not claimed yet.
  phone       text unique check (phone <> ''),
  prize       text not null check (prize in ('tab', 'off', 'ship')),
  code        text not null unique,
  status      text not null default 'claimed' check (status in ('held', 'claimed', 'given', 'used', 'cancelled')),
  status_changed_at timestamptz not null default now(),
  -- The checkout session that used the prize (orders.client_key).
  order_key   uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (phone is not null or (prize = 'tab' and status in ('held', 'cancelled')))
);
create index spin_claims_created_idx on public.spin_claims (created_at desc);
create index spin_claims_order_key_idx on public.spin_claims (order_key);

create trigger touch_updated_at before update on public.spin_claims
  for each row execute function public.touch_updated_at();

create function public.new_spin_code()
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_code text;
begin
  loop
    v_code := public.generate_ref('REV');
    exit when not exists (select 1 from public.spin_claims where code = v_code);
  end loop;
  return v_code;
end;
$$;

/** Holds a Rev Tab for this spin. False when all p_limit of them have been won. */
create function public.hold_spin_tab(p_spin uuid, p_limit integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('spin_claims'));
  if (select count(*) from public.spin_claims where prize = 'tab' and status <> 'cancelled') >= p_limit then
    return false;
  end if;
  insert into public.spin_claims (spin_id, prize, status, code) values (p_spin, 'tab', 'held', public.new_spin_code());
  return true;
end;
$$;

/**
 * p: { spin_id, phone, prize }
 * Returns { new, prize, code, status }. `new` is false when the number already
 * has a prize: the row returned is then the one it already had.
 */
create function public.claim_spin_prize(p jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_phone text := public.normalize_phone(p->>'phone');
  v_row   public.spin_claims;
begin
  perform pg_advisory_xact_lock(hashtext('spin_claims'));

  select * into v_row from public.spin_claims where phone = v_phone;
  if found then
    return jsonb_build_object('new', false, 'prize', v_row.prize, 'code', v_row.code, 'status', v_row.status);
  end if;

  select * into v_row from public.spin_claims where spin_id = (p->>'spin_id')::uuid;
  if found and v_row.status = 'held' then
    update public.spin_claims set phone = v_phone, status = 'claimed', status_changed_at = now()
     where id = v_row.id returning * into v_row;
  elsif found then
    raise exception using errcode = 'PT409', message = 'This prize has already been claimed or is no longer available.';
  elsif p->>'prize' = 'tab' then
    raise exception using errcode = 'PT409', message = 'This prize is no longer available.';
  else
    insert into public.spin_claims (spin_id, phone, prize, code)
    values ((p->>'spin_id')::uuid, v_phone, p->>'prize', public.new_spin_code())
    returning * into v_row;
  end if;
  return jsonb_build_object('new', true, 'prize', v_row.prize, 'code', v_row.code, 'status', v_row.status);
end;
$$;

/**
 * Ties a checkout to the buyer's prize, just before the order is saved.
 * p_prizes: the prizes this cart can use. Returns the prize taken, or null.
 * Saving the same checkout again keeps, changes or frees the prize to match,
 * unless its order has already moved past awaiting payment.
 */
create function public.reserve_spin_prize(p_phone text, p_key uuid, p_prizes text[])
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_phone text := public.normalize_phone(p_phone);
  v_prize text;
begin
  if exists (select 1 from public.orders where client_key = p_key and status <> 'awaiting_payment') then
    return null;
  end if;

  update public.spin_claims
     set status = 'claimed', order_key = null, status_changed_at = now()
   where order_key = p_key and status = 'used' and (phone <> v_phone or prize <> all (p_prizes));

  update public.spin_claims
     set status = 'used', order_key = p_key, status_changed_at = case when status = 'used' then status_changed_at else now() end
   where phone = v_phone and prize = any (p_prizes)
     and (status = 'claimed' or (status = 'used' and order_key = p_key))
  returning prize into v_prize;
  return v_prize;
end;
$$;


-- ─── Permissions (same rules as the initial schema) ──────────────────────────

alter table public.spin_claims enable row level security;

revoke all on public.spin_claims from public, anon, authenticated;
revoke all on function public.new_spin_code() from public, anon, authenticated;
revoke all on function public.hold_spin_tab(uuid, integer) from public, anon, authenticated;
revoke all on function public.claim_spin_prize(jsonb) from public, anon, authenticated;
revoke all on function public.reserve_spin_prize(text, uuid, text[]) from public, anon, authenticated;

grant select, insert, update, delete on public.spin_claims to service_role;
grant execute on function public.new_spin_code() to service_role;
grant execute on function public.hold_spin_tab(uuid, integer) to service_role;
grant execute on function public.claim_spin_prize(jsonb) to service_role;
grant execute on function public.reserve_spin_prize(text, uuid, text[]) to service_role;
