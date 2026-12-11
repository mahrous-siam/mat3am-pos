-- 05: public customer menu per restaurant
alter table public.restaurants add column if not exists slug text;
update public.restaurants set slug = 'elite-cafe' where slug is null;
alter table public.restaurants alter column slug set not null;
create unique index if not exists restaurants_slug_key on public.restaurants (lower(slug));

alter table public.products add column if not exists sizes jsonb not null default '[]'::jsonb;

alter table public.orders add column if not exists source text not null default 'pos';
alter table public.orders add column if not exists delivery_fee numeric(12,2) not null default 0;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'orders_source_chk') then
    alter table public.orders add constraint orders_source_chk check (source in ('pos','menu'));
  end if;
end $$;

-- demo: sizes for drinks, and a delivery fee
update public.products set sizes = jsonb_build_array(
    jsonb_build_object('name','وسط','price',price),
    jsonb_build_object('name','كبير','price',price + 15))
  where name in ('كابتشينو','لاتيه','آيس لاتيه','عصير برتقال فريش','ليمون بالنعناع')
    and restaurant_id = (select id from public.restaurants where slug = 'elite-cafe');
update public.restaurants set settings = settings || '{"delivery_fee":15}'::jsonb where slug = 'elite-cafe';

-- public menu payload (no stock numbers, no cost)
create or replace function public.get_menu(p_slug text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.restaurants; out jsonb;
begin
  select * into r from public.restaurants where lower(slug) = lower(trim(coalesce(p_slug,'')));
  if not found then return null; end if;
  select jsonb_build_object(
    'slug', r.slug,
    'name', r.name,
    'logo', r.logo,
    'phone', coalesce(r.settings->>'phone',''),
    'address', coalesce(r.settings->>'address',''),
    'header_text', coalesce(r.settings->>'header_text',''),
    'currency', coalesce(r.settings->>'currency','ج.م'),
    'tax_percent', coalesce((r.settings->>'tax_percent')::numeric,0),
    'delivery_fee', coalesce((r.settings->>'delivery_fee')::numeric,0),
    'products', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'name', p.name, 'category', p.category, 'price', p.price,
        'sizes', coalesce(p.sizes,'[]'::jsonb),
        'available', (not p.track_stock or p.stock > 0)) order by p.category, p.name)
      from public.products p where p.restaurant_id = r.id and p.active), '[]'::jsonb)
  ) into out;
  return out;
end $$;

-- customer order, straight into the orders board
create or replace function public.place_menu_order(p_slug text, p_type text, p_name text, p_phone text, p_address text, p_notes text, p_items jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r public.restaurants; n int; oid uuid := gen_random_uuid(); it jsonb; pr public.products;
  q numeric; sz text; unit numeric; v_sub numeric := 0; v_tx numeric := 0; v_fee numeric := 0; v_total numeric;
  nm text := trim(coalesce(p_name,'')); ph text := trim(coalesce(p_phone,'')); ad text := trim(coalesce(p_address,''));
  cnt int;
begin
  select * into r from public.restaurants where lower(slug) = lower(trim(coalesce(p_slug,'')));
  if not found then raise exception 'المطعم غير موجود'; end if;
  if p_type not in ('delivery','takeaway') then raise exception 'نوع الطلب غير صحيح'; end if;
  if length(nm) < 2 or length(nm) > 60 then raise exception 'اكتب اسمك'; end if;
  if ph !~ '^[0-9+\- ]{8,20}$' then raise exception 'اكتب رقم موبايل صحيح'; end if;
  if p_type = 'delivery' and length(ad) < 6 then raise exception 'اكتب العنوان بالتفصيل'; end if;
  if length(coalesce(p_notes,'')) > 300 or length(ad) > 300 then raise exception 'النص طويل أوي'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'السلة فاضية'; end if;
  if jsonb_array_length(p_items) > 60 then raise exception 'الطلب كبير أوي'; end if;

  select count(*) into cnt from public.orders
    where restaurant_id = r.id and source = 'menu' and customer_phone = ph
      and created_at > now() - interval '10 minutes';
  if cnt >= 3 then raise exception 'في أكتر من طلب بنفس الرقم دلوقتي. كلم المطعم.'; end if;

  update public.restaurants set order_counter = order_counter + 1 where id = r.id returning order_counter into n;
  insert into public.orders(id, restaurant_id, number, type, customer_name, customer_phone, address, notes, payment_method, created_by_name, source)
  values (oid, r.id, n, p_type, nm, ph, nullif(ad,''), nullif(trim(coalesce(p_notes,'')),''), 'cash', 'منيو أونلاين', 'menu');

  for it in select * from jsonb_array_elements(p_items) loop
    q := coalesce((it->>'qty')::numeric, 0);
    if q <= 0 or q > 99 then raise exception 'كمية غير صحيحة'; end if;
    select * into pr from public.products where id = (it->>'product_id')::uuid and restaurant_id = r.id and active for update;
    if not found then raise exception 'فيه صنف مش متاح'; end if;
    unit := pr.price;
    sz := nullif(trim(coalesce(it->>'size','')),'');
    if jsonb_array_length(coalesce(pr.sizes,'[]'::jsonb)) > 0 then
      if sz is null then raise exception 'اختر الحجم: %', pr.name; end if;
      select (x->>'price')::numeric into unit from jsonb_array_elements(pr.sizes) x where x->>'name' = sz;
      if unit is null then raise exception 'الحجم غير متاح: %', pr.name; end if;
    else
      sz := null;
    end if;
    if pr.track_stock then
      if pr.stock < q then raise exception 'خلص من المخزون: %', pr.name; end if;
      update public.products set stock = stock - q where id = pr.id;
      insert into public.stock_movements(restaurant_id, product_id, delta, reason, order_id)
      values (r.id, pr.id, -q, 'طلب أونلاين #' || n, oid);
    end if;
    insert into public.order_items(restaurant_id, order_id, product_id, name, price, cost, qty, notes)
    values (r.id, oid, pr.id, case when sz is null then pr.name else pr.name || ' (' || sz || ')' end,
            unit, pr.cost, q, nullif(trim(coalesce(it->>'notes','')),''));
    v_sub := v_sub + unit * q;
  end loop;

  v_fee := case when p_type = 'delivery' then coalesce((r.settings->>'delivery_fee')::numeric,0) else 0 end;
  v_tx := round(v_sub * coalesce((r.settings->>'tax_percent')::numeric,0) / 100, 2);
  v_total := v_sub + v_tx + v_fee;
  update public.orders set subtotal = v_sub, discount = 0, service = 0, tax = v_tx, delivery_fee = v_fee, total = v_total where id = oid;
  insert into public.order_log(restaurant_id, order_id, status, by_name) values (r.id, oid, 'new', 'منيو أونلاين');
  return jsonb_build_object('id', oid, 'number', n, 'subtotal', v_sub, 'tax', v_tx, 'delivery_fee', v_fee, 'total', v_total);
end $$;

revoke all on function public.get_menu(text) from public;
revoke all on function public.place_menu_order(text,text,text,text,text,text,jsonb) from public;
grant execute on function public.get_menu(text) to anon, authenticated;
grant execute on function public.place_menu_order(text,text,text,text,text,text,jsonb) to anon, authenticated;

select slug, name, (select count(*) from public.products p where p.restaurant_id = r.id and jsonb_array_length(p.sizes) > 0) sized from public.restaurants r;
