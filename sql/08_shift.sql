-- 08_shift.sql : shift open/close + printable shift summary
create table if not exists public.shifts(
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  status text not null default 'open' check (status in ('open','closed')),
  opened_at timestamptz not null default now(),
  opened_by uuid,
  opened_by_name text,
  closed_at timestamptz,
  closed_by uuid,
  closed_by_name text,
  summary jsonb,
  created_at timestamptz not null default now()
);
create index if not exists shifts_rest_opened on public.shifts(restaurant_id, opened_at desc);
create unique index if not exists shifts_one_open on public.shifts(restaurant_id) where status = 'open';

alter table public.shifts enable row level security;
drop policy if exists sh_sel on public.shifts;
create policy sh_sel on public.shifts for select to authenticated using (restaurant_id = public.my_restaurant());
revoke insert, update, delete on public.shifts from authenticated;

create or replace function public.open_shift() returns public.shifts language plpgsql security definer set search_path = public as $$
declare rid uuid := public.my_restaurant(); s public.shifts; uname text;
begin
  if rid is null or not public.is_admin() then raise exception 'غير مسموح'; end if;
  select * into s from public.shifts where restaurant_id = rid and status = 'open' order by opened_at desc limit 1;
  if found then return s; end if;
  select full_name into uname from public.profiles where id = auth.uid();
  insert into public.shifts(restaurant_id, opened_by, opened_by_name) values (rid, auth.uid(), uname) returning * into s;
  return s;
end $$;

create or replace function public.close_shift(p_id uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare rid uuid := public.my_restaurant(); s public.shifts; v_to timestamptz := now(); uname text;
  v_orders int := 0; v_cancelled int := 0; v_qty numeric := 0;
  v_sub numeric := 0; v_disc numeric := 0; v_svc numeric := 0; v_tax numeric := 0; v_total numeric := 0;
  v_lines jsonb := '[]'::jsonb; v_pay jsonb := '{}'::jsonb; v_types jsonb := '{}'::jsonb; v_sum jsonb;
begin
  if rid is null or not public.is_admin() then raise exception 'غير مسموح'; end if;
  select * into s from public.shifts where id = p_id and restaurant_id = rid for update;
  if not found then raise exception 'الشيفت غير موجود'; end if;
  if s.status <> 'open' then raise exception 'الشيفت مقفول بالفعل'; end if;
  select full_name into uname from public.profiles where id = auth.uid();

  select count(*),
         coalesce(sum(o.subtotal),0), coalesce(sum(o.discount),0), coalesce(sum(o.service),0),
         coalesce(sum(o.tax),0), coalesce(sum(o.total),0)
    into v_orders, v_sub, v_disc, v_svc, v_tax, v_total
  from public.orders o
  where o.restaurant_id = rid and o.status <> 'cancelled'
    and o.created_at >= s.opened_at and o.created_at < v_to;

  select count(*) into v_cancelled
  from public.orders o
  where o.restaurant_id = rid and o.status = 'cancelled'
    and o.created_at >= s.opened_at and o.created_at < v_to;

  select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'price', t.price, 'qty', t.qty, 'total', t.total)
                            order by t.total desc, t.name), '[]'::jsonb),
         coalesce(sum(t.qty),0)
    into v_lines, v_qty
  from (
    select oi.name, oi.price, sum(oi.qty) as qty, sum(oi.qty * oi.price) as total
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where o.restaurant_id = rid and o.status <> 'cancelled'
      and o.created_at >= s.opened_at and o.created_at < v_to
    group by oi.name, oi.price
  ) t;

  select coalesce(jsonb_object_agg(x.pm, x.tot), '{}'::jsonb) into v_pay from (
    select coalesce(nullif(o.payment_method,''),'cash') as pm, sum(o.total) as tot
    from public.orders o
    where o.restaurant_id = rid and o.status <> 'cancelled'
      and o.created_at >= s.opened_at and o.created_at < v_to
    group by 1
  ) x;

  select coalesce(jsonb_object_agg(x.ty, x.cnt), '{}'::jsonb) into v_types from (
    select o.type as ty, count(*) as cnt
    from public.orders o
    where o.restaurant_id = rid and o.status <> 'cancelled'
      and o.created_at >= s.opened_at and o.created_at < v_to
    group by 1
  ) x;

  v_sum := jsonb_build_object(
    'shift_id', s.id,
    'from', s.opened_at, 'to', v_to,
    'opened_by', s.opened_by_name, 'closed_by', uname,
    'restaurant', (select name from public.restaurants where id = rid),
    'orders', v_orders, 'cancelled', v_cancelled, 'qty', v_qty,
    'subtotal', v_sub, 'discount', v_disc, 'service', v_svc, 'tax', v_tax, 'total', v_total,
    'lines', v_lines, 'pay', v_pay, 'types', v_types
  );

  update public.shifts
     set status = 'closed', closed_at = v_to, closed_by = auth.uid(), closed_by_name = uname, summary = v_sum
   where id = s.id;

  return v_sum;
end $$;

do $$ declare f text; begin
  for f in select unnest(array['open_shift()','close_shift(uuid)']) loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='shifts') then
    alter publication supabase_realtime add table public.shifts;
  end if;
end $$;
