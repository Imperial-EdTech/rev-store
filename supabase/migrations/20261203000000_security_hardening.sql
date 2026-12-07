-- =============================================================================
-- RevStore: security hardening
--
-- Run after 20261008010000_nomination_consent.sql. Safe to run on a live
-- database: it adds one table and one column, and replaces functions. No
-- existing rows are changed.
--
--   1. Rate limiting shared by every server instance (src/lib/rate-limit.ts).
--      Until this runs, the app limits each instance separately in memory.
--   2. Public forms can no longer overwrite a saved person's details. Anyone
--      can type anyone's email, so a submission only fills in blanks. What was
--      actually typed is kept on the lead or audit, so the team still sees a
--      new phone number.
-- =============================================================================

begin;

-- ─── Rate limiting ───────────────────────────────────────────────────────────

create table public.rate_limits (
  key          text primary key,
  hits         integer not null,
  window_start timestamptz not null,
  expires_at   timestamptz not null
);
create index rate_limits_expires_idx on public.rate_limits (expires_at);

/** Counts one attempt against `p_key`. False once more than p_limit arrive within the window. */
create function public.hit_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits as r (key, hits, window_start, expires_at)
  values (p_key, 1, now(), now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update
    set hits         = case when r.expires_at <= now() then 1 else r.hits + 1 end,
        window_start = case when r.expires_at <= now() then now() else r.window_start end,
        expires_at   = case when r.expires_at <= now() then excluded.expires_at else r.expires_at end
  returning r.hits into v_hits;

  -- Occasionally sweep expired rows, so the table stays small without a scheduled job.
  if random() < 0.01 then
    delete from public.rate_limits where expires_at <= now();
  end if;

  return v_hits <= p_limit;
end;
$$;


-- ─── Saved details are never overwritten by a public form ────────────────────

create or replace function public.upsert_school(p jsonb)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_name text := public.clean_text(p->>'name');
  v_id uuid;
begin
  if v_name is null then return null; end if;
  insert into public.organizations (kind, name, school_type, state, lga)
  values ('school', v_name, lower(public.clean_text(p->>'school_type')), public.clean_text(p->>'state'), public.clean_text(p->>'lga'))
  on conflict (name_key, state_key) where kind = 'school' do update
    set school_type = coalesce(organizations.school_type, excluded.school_type),
        lga         = coalesce(organizations.lga, excluded.lga)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.upsert_contact(p jsonb, p_organization_id uuid, p_at timestamptz default now())
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_name  text := public.clean_text(p->>'full_name');
  v_email text := public.normalize_email(p->>'email');
  v_id    uuid;
begin
  if v_name is null then
    raise exception using errcode = '22023', message = 'Please enter your name.';
  end if;

  insert into public.contacts (full_name, email, phone, gender, state, lga, job_title, organization_id, created_at, updated_at)
  values (
    v_name, v_email, public.normalize_phone(p->>'phone'), lower(public.clean_text(p->>'gender')),
    public.clean_text(p->>'state'), public.clean_text(p->>'lga'), public.clean_text(p->>'job_title'),
    p_organization_id, p_at, p_at
  )
  on conflict (email) do update
    set phone           = coalesce(contacts.phone, excluded.phone),
        gender          = coalesce(contacts.gender, excluded.gender),
        state           = coalesce(contacts.state, excluded.state),
        lga             = coalesce(contacts.lga, excluded.lga),
        job_title       = coalesce(contacts.job_title, excluded.job_title),
        organization_id = coalesce(contacts.organization_id, excluded.organization_id)
  returning id into v_id;
  return v_id;
end;
$$;

/** What was typed, where it differs from the saved contact; null when nothing differs. */
create function public.submitted_differences(p_contact jsonb, p_contact_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select nullif(jsonb_strip_nulls(jsonb_build_object(
    'submittedName', case when lower(public.clean_text(p_contact->>'full_name')) is distinct from lower(c.full_name)
                          then public.clean_text(p_contact->>'full_name') end,
    'submittedPhone', case when public.normalize_phone(p_contact->>'phone') is distinct from c.phone
                           then public.normalize_phone(p_contact->>'phone') end
  )), '{}'::jsonb)
  from public.contacts c
  where c.id = p_contact_id;
$$;

create or replace function public.submit_lead(p jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_at      timestamptz := coalesce((p->'import'->>'submitted_at')::timestamptz, now());
  v_batch   uuid        := (p->'import'->>'batch_id')::uuid;
  v_status  text        := coalesce(p->'import'->>'status', 'new');
  v_actor   text        := case when v_batch is null then 'website' else 'import' end;
  v_org     uuid        := public.upsert_school(p->'school');
  v_contact uuid        := public.upsert_contact(p->'contact', v_org, v_at);
  v_id      uuid;
begin
  insert into public.leads (
    contact_id, organization_id, source, source_detail, intent, interests, product_id, device_count, details,
    status, status_changed_at, status_changed_by, import_batch_id, created_at, updated_at
  )
  values (
    v_contact, v_org, p->>'source', public.clean_text(p->>'source_detail'), p->>'intent',
    coalesce(array(select jsonb_array_elements_text(p->'interests')), '{}'),
    p->>'product_id', (p->>'device_count')::integer,
    jsonb_strip_nulls(coalesce(p->'details', '{}'))
      || coalesce(public.submitted_differences(p->'contact', v_contact), '{}'),
    v_status, v_at, v_actor, v_batch, v_at, v_at
  )
  returning id into v_id;

  perform public.log_activity(v_contact, 'lead', v_id, 'created', null, v_status, v_actor, v_at);
  return jsonb_build_object('id', v_id);
end;
$$;

/** The name and phone typed on this audit, which is what the team should follow up on. */
alter table public.tech_audits add column submitted_contact jsonb;

create or replace function public.submit_tech_audit(p jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_org     uuid := public.upsert_school(p->'school');
  v_contact uuid := public.upsert_contact(p->'contact', v_org);
  v_id      uuid;
begin
  insert into public.tech_audits (contact_id, organization_id, contact_role, device_estimate, answers,
                                  triggered_products, top_products, section_gaps, notes, submitted_contact)
  values (
    v_contact, v_org, public.clean_text(p->>'contact_role'), public.clean_text(p->>'device_estimate'),
    coalesce(p->'answers', '{}'), coalesce(p->'triggered_products', '{}'),
    coalesce(array(select jsonb_array_elements_text(p->'top_products')), '{}'),
    coalesce(p->'section_gaps', '{}'), public.clean_text(p->>'notes'),
    jsonb_build_object('name', public.clean_text(p->'contact'->>'full_name'),
                       'phone', public.normalize_phone(p->'contact'->>'phone'))
  )
  returning id into v_id;

  perform public.log_activity(v_contact, 'tech_audit', v_id, 'created', null, null, 'website');

  perform public.submit_lead(jsonb_build_object(
    'contact', p->'contact',
    'school', p->'school',
    'source', 'tech_audit',
    'source_detail', 'Tech audit request',
    'intent', 'services',
    'interests', coalesce(p->'top_products', '[]'),
    'details', jsonb_build_object('techAuditId', v_id, 'deviceEstimate', p->>'device_estimate')
  ));

  return jsonb_build_object('id', v_id);
end;
$$;


-- ─── Permissions (same rules as the initial schema) ──────────────────────────

alter table public.rate_limits enable row level security;

revoke all on public.rate_limits from public, anon, authenticated;
revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.submitted_differences(jsonb, uuid) from public, anon, authenticated;

grant select, insert, update, delete on public.rate_limits to service_role;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
grant execute on function public.submitted_differences(jsonb, uuid) to service_role;

commit;
