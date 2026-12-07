-- =============================================================================
-- RevStore: record the buyer's agreement to MDM device tracking on an order.
--
-- Rev laptops can be tracked with MDM, so checkout asks the buyer to confirm
-- they understand this before the order is placed. `mdm_consented_at` is the
-- time they did; null means the order had no tracked device (or predates this).
-- place_web_order is replaced with the same behaviour plus this field; once
-- given, consent on an order is never removed by a later edit.
-- =============================================================================

alter table public.orders add column mdm_consented_at timestamptz;

/**
 * p: { client_key, buyer: { name, email, phone, fulfillment, address?, mdm_consent? },
 *      lines: [{ product_id, product_name, unit_price, quantity }] }
 * Prices come from the server's catalogue, never the browser.
 * Same client_key again: the unpaid order is updated in place; once it has
 * moved past awaiting_payment it is final (PT409).
 * Returns { id, ref }.
 */
create or replace function public.place_web_order(p jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_key     uuid  := (p->>'client_key')::uuid;
  v_buyer   jsonb := p->'buyer';
  v_consent boolean := coalesce((v_buyer->>'mdm_consent')::boolean, false);
  v_contact uuid;
  v_id      uuid;
  v_ref     text;
  v_status  text;
begin
  if coalesce(jsonb_typeof(p->'lines'), '') <> 'array' or jsonb_array_length(p->'lines') = 0 then
    raise exception using errcode = '22023', message = 'Your cart is empty.';
  end if;

  v_contact := public.upsert_contact(
    jsonb_build_object('full_name', v_buyer->>'name', 'email', v_buyer->>'email', 'phone', v_buyer->>'phone'),
    null
  );

  select id, ref, status into v_id, v_ref, v_status from public.orders where client_key = v_key for update;

  if v_id is not null and v_status <> 'awaiting_payment' then
    raise exception using errcode = 'PT409', message = 'This order has already been confirmed. Please start a new checkout for another order.';
  end if;

  if v_id is null then
    loop
      v_ref := public.generate_ref('ORD');
      exit when not exists (select 1 from public.orders where ref = v_ref);
    end loop;
    insert into public.orders (ref, client_key, channel, contact_id, customer_name, customer_email, customer_phone,
                               fulfillment, delivery_address, mdm_consented_at, status_changed_by)
    values (v_ref, v_key, 'web', v_contact, public.clean_text(v_buyer->>'name'), public.normalize_email(v_buyer->>'email'),
            public.clean_text(v_buyer->>'phone'), v_buyer->>'fulfillment', public.clean_text(v_buyer->>'address'),
            case when v_consent then now() end, 'website')
    returning id into v_id;
    perform public.log_activity(v_contact, 'order', v_id, 'created', null, 'awaiting_payment', 'website');
  else
    update public.orders
       set contact_id       = v_contact,
           customer_name    = public.clean_text(v_buyer->>'name'),
           customer_email   = public.normalize_email(v_buyer->>'email'),
           customer_phone   = public.clean_text(v_buyer->>'phone'),
           fulfillment      = v_buyer->>'fulfillment',
           delivery_address = public.clean_text(v_buyer->>'address'),
           mdm_consented_at = coalesce(mdm_consented_at, case when v_consent then now() end)
     where id = v_id;
    delete from public.order_items where order_id = v_id;
  end if;

  insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
  select v_id, l.product_id, l.product_name, l.unit_price, l.quantity
  from jsonb_to_recordset(p->'lines') as l(product_id text, product_name text, unit_price numeric, quantity integer);

  update public.orders
     set total = (select sum(line_total) from public.order_items where order_id = v_id)
   where id = v_id;

  return jsonb_build_object('id', v_id, 'ref', v_ref);
end;
$$;

-- Same permissions as before: only the server (secret key) can call it.
revoke all on function public.place_web_order(jsonb) from public, anon, authenticated;
grant execute on function public.place_web_order(jsonb) to service_role;
