-- 10_track.sql : public order tracking for the customer menu page
-- The order id (uuid v4) is the capability: whoever holds the link can read that
-- one order's status, items and total. Nothing else is exposed (no phone, no address,
-- no cost).
create or replace function public.track_order(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o public.orders; r public.restaurants; it jsonb; lg jsonb;
begin
  if p_id is null then return null; end if;
  select * into o from public.orders where id = p_id;
  if o.id is null then return null; end if;
  select * into r from public.restaurants where id = o.restaurant_id;

  select coalesce(jsonb_agg(jsonb_build_object('name', oi.name, 'qty', oi.qty, 'notes', oi.notes) order by oi.id), '[]'::jsonb)
    into it from public.order_items oi where oi.order_id = o.id;

  select coalesce(jsonb_agg(jsonb_build_object('status', l.status, 'at', l.at) order by l.at), '[]'::jsonb)
    into lg from public.order_log l where l.order_id = o.id;

  return jsonb_build_object(
    'id', o.id,
    'number', o.number,
    'status', o.status,
    'type', o.type,
    'created_at', o.created_at,
    'updated_at', o.updated_at,
    'total', o.total,
    'currency', coalesce(r.settings->>'currency', 'ج.م'),
    'restaurant', r.name,
    'phone', r.settings->>'phone',
    'items', it,
    'log', lg);
end $$;

revoke all on function public.track_order(uuid) from public;
grant execute on function public.track_order(uuid) to anon, authenticated;
