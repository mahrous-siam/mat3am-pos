-- 09_reports.sql : admin-only sales reports over a date range (Cairo days)
create or replace function public.report_data(p_from date, p_to date) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  rid uuid := public.my_restaurant();
  v_start timestamptz; v_end timestamptz;
  v_orders bigint; v_sub numeric; v_disc numeric; v_svc numeric; v_tax numeric; v_total numeric;
  v_qty numeric; v_cogs numeric; v_days jsonb; v_items jsonb; v_types jsonb; v_pay jsonb; v_hours jsonb;
begin
  if rid is null or not public.is_admin() then raise exception 'غير مسموح'; end if;
  if p_from is null or p_to is null or p_to <= p_from then raise exception 'فترة غير صحيحة'; end if;
  if (p_to - p_from) > 400 then raise exception 'الفترة طويلة أوي، اختار أقل من سنة'; end if;
  v_start := (p_from::timestamp at time zone 'Africa/Cairo');
  v_end := (p_to::timestamp at time zone 'Africa/Cairo');

  select count(*), coalesce(sum(o.subtotal),0), coalesce(sum(o.discount),0), coalesce(sum(o.service),0),
         coalesce(sum(o.tax),0), coalesce(sum(o.total),0)
    into v_orders, v_sub, v_disc, v_svc, v_tax, v_total
  from public.orders o
  where o.restaurant_id = rid and o.status <> 'cancelled'
    and o.created_at >= v_start and o.created_at < v_end;

  select coalesce(sum(oi.qty),0), coalesce(sum(oi.qty * oi.cost),0)
    into v_qty, v_cogs
  from public.order_items oi join public.orders o on o.id = oi.order_id
  where o.restaurant_id = rid and o.status <> 'cancelled'
    and o.created_at >= v_start and o.created_at < v_end;

  select coalesce(jsonb_agg(jsonb_build_object('d', t.d, 'orders', t.n, 'total', t.total) order by t.d), '[]'::jsonb)
    into v_days from (
    select (o.created_at at time zone 'Africa/Cairo')::date as d, count(*) as n, sum(o.total) as total
    from public.orders o
    where o.restaurant_id = rid and o.status <> 'cancelled'
      and o.created_at >= v_start and o.created_at < v_end
    group by 1
  ) t;

  select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'qty', t.qty, 'total', t.total, 'cogs', t.cogs) order by t.total desc, t.name), '[]'::jsonb)
    into v_items from (
    select oi.name, sum(oi.qty) as qty, sum(oi.qty * oi.price) as total, sum(oi.qty * oi.cost) as cogs
    from public.order_items oi join public.orders o on o.id = oi.order_id
    where o.restaurant_id = rid and o.status <> 'cancelled'
      and o.created_at >= v_start and o.created_at < v_end
    group by oi.name
  ) t;

  select coalesce(jsonb_object_agg(x.k, jsonb_build_object('orders', x.n, 'total', x.total)), '{}'::jsonb)
    into v_types from (
    select o.type as k, count(*) as n, sum(o.total) as total
    from public.orders o
    where o.restaurant_id = rid and o.status <> 'cancelled'
      and o.created_at >= v_start and o.created_at < v_end
    group by 1
  ) x;

  select coalesce(jsonb_object_agg(x.k, jsonb_build_object('orders', x.n, 'total', x.total)), '{}'::jsonb)
    into v_pay from (
    select coalesce(nullif(o.payment_method,''),'cash') as k, count(*) as n, sum(o.total) as total
    from public.orders o
    where o.restaurant_id = rid and o.status <> 'cancelled'
      and o.created_at >= v_start and o.created_at < v_end
    group by 1
  ) x;

  select coalesce(jsonb_agg(jsonb_build_object('h', t.h, 'orders', t.n, 'total', t.total) order by t.h), '[]'::jsonb)
    into v_hours from (
    select extract(hour from (o.created_at at time zone 'Africa/Cairo'))::int as h, count(*) as n, sum(o.total) as total
    from public.orders o
    where o.restaurant_id = rid and o.status <> 'cancelled'
      and o.created_at >= v_start and o.created_at < v_end
    group by 1
  ) t;

  return jsonb_build_object(
    'from', p_from, 'to', p_to,
    'totals', jsonb_build_object(
      'orders', v_orders, 'subtotal', v_sub, 'discount', v_disc, 'service', v_svc, 'tax', v_tax,
      'total', v_total, 'qty', v_qty, 'cogs', v_cogs, 'profit', v_sub - v_cogs,
      'avg', case when v_orders > 0 then round(v_total / v_orders, 2) else 0 end),
    'days', v_days, 'items', v_items, 'types', v_types, 'pay', v_pay, 'hours', v_hours);
end $$;

revoke all on function public.report_data(date, date) from public, anon;
grant execute on function public.report_data(date, date) to authenticated;
