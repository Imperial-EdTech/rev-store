-- =============================================================================
-- RevStore: Christmas sale registrations (/sale)
--
-- People register once to get the sale price, and the first 10 also get a free
-- Rev Tab. Places are first come, first served: `position` numbers every
-- registration 1, 2, 3, ... and `wins_tab` is true for positions up to the
-- number of free tablets.
--
-- Handing out a position must never give two people the same one, so
-- register_for_sale takes a transaction-level advisory lock before it counts.
-- Concurrent registrations queue behind each other and the eleventh person can
-- never get a tablet. One registration per phone number (normalised, so
-- 0803... and +234803... are the same person).
--
-- Both functions are called only by the server (secret key); like every other
-- table, this one is closed to the public API.
-- =============================================================================

create table public.sale_registrations (
  id          uuid primary key default gen_random_uuid(),
  ref         text not null unique,
  position    integer not null unique check (position > 0),
  wins_tab    boolean not null,
  full_name   text not null check (full_name <> ''),
  phone       text not null check (phone <> ''),
  email       text not null check (email <> ''),
  buyer_type  text not null check (buyer_type in ('parent', 'teacher', 'school_owner', 'student', 'business')),
  state       text not null check (state <> ''),
  laptop      text not null check (laptop in ('orion', 'aelia')),
  -- When they accepted the sale terms and being contacted about this registration.
  consented_at timestamptz not null default now(),
  status      text not null default 'registered' check (status in ('registered', 'confirmed', 'purchased', 'withdrawn')),
  status_changed_at timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index sale_registrations_phone_key on public.sale_registrations (phone);
create index sale_registrations_created_idx on public.sale_registrations (created_at desc);

create trigger touch_updated_at before update on public.sale_registrations
  for each row execute function public.touch_updated_at();

/**
 * p: { full_name, phone, email, buyer_type, state, laptop,
 *      free_tabs (how many free tablets there are), ends_at (when the sale ends) }
 * Returns { id, ref, position, wins_tab, spots_left }.
 */
create function public.register_for_sale(p jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_free_tabs integer := (p->>'free_tabs')::integer;
  v_position  integer;
  v_wins      boolean;
  v_id        uuid;
  v_ref       text;
  v_taken     integer;
begin
  if now() > (p->>'ends_at')::timestamptz then
    raise exception using errcode = '22023', message = 'The Christmas Sale has ended.';
  end if;

  -- One registration at a time: the count below is only right while nobody else is inserting.
  perform pg_advisory_xact_lock(hashtext('sale_registrations'));

  select coalesce(max(position), 0) + 1 into v_position from public.sale_registrations;
  v_wins := v_position <= v_free_tabs;

  insert into public.sale_registrations (
    ref, position, wins_tab, full_name, phone, email, buyer_type, state, laptop
  )
  values (
    public.generate_ref('XMS'), v_position, v_wins,
    public.clean_text(p->>'full_name'), public.normalize_phone(p->>'phone'),
    public.normalize_email(p->>'email'), p->>'buyer_type', public.clean_text(p->>'state'), p->>'laptop'
  )
  returning id, ref into v_id, v_ref;

  select count(*) into v_taken from public.sale_registrations where wins_tab;

  return jsonb_build_object(
    'id', v_id, 'ref', v_ref, 'position', v_position, 'wins_tab', v_wins,
    'spots_left', greatest(v_free_tabs - v_taken, 0)
  );
exception
  when unique_violation then
    get stacked diagnostics v_ref = constraint_name;
    if v_ref = 'sale_registrations_phone_key' then
      raise exception using errcode = 'PT409', message = 'This phone number is already registered for the sale.';
    end if;
    -- Re-raise without the row values, so phone numbers never reach the server logs.
    raise exception using errcode = '23505', message = 'Duplicate registration.';
end;
$$;

/** Free tablets still unclaimed. Shown on the home and sale pages. */
create function public.sale_spots_left(p_free_tabs integer)
returns integer
language sql
stable
set search_path = ''
as $$
  select greatest(p_free_tabs - count(*)::integer, 0) from public.sale_registrations where wins_tab;
$$;


-- ─── Permissions (same rules as the initial schema) ──────────────────────────

alter table public.sale_registrations enable row level security;

revoke all on public.sale_registrations from public, anon, authenticated;
revoke all on function public.register_for_sale(jsonb) from public, anon, authenticated;
revoke all on function public.sale_spots_left(integer) from public, anon, authenticated;

grant select, insert, update, delete on public.sale_registrations to service_role;
grant execute on function public.register_for_sale(jsonb) to service_role;
grant execute on function public.sale_spots_left(integer) to service_role;
