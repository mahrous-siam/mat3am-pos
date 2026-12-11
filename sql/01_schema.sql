create extension if not exists pgcrypto with schema extensions;

create table public.restaurants(
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo text,
  settings jsonb not null default '{}'::jsonb,
  order_counter int not null default 0,
  created_at timestamptz not null default now()
);
create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  username text not null unique,
  full_name text not null,
  role text not null check (role in ('admin','staff')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.profiles(restaurant_id);

create table public.products(
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  category text not null default 'عام',
  price numeric(10,2) not null check (price >= 0),
  cost numeric(10,2) not null default 0 check (cost >= 0),
  stock numeric(12,2) not null default 0,
  track_stock boolean not null default true,
  low_stock numeric(12,2) not null default 5,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.products(restaurant_id);

create table public.stock_movements(
  id bigint generated always as identity primary key,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  delta numeric(12,2) not null,
  reason text,
  order_id uuid,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index on public.stock_movements(restaurant_id, product_id, created_at desc);

create table public.orders(
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  number int not null,
  type text not null check (type in ('dine_in','takeaway','delivery')),
  table_no text,
  customer_name text,
  customer_phone text,
  address text,
  status text not null default 'new' check (status in ('new','preparing','ready','delivered','cancelled')),
  notes text,
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  service numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  payment_method text not null default 'cash',
  created_by uuid,
  created_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (restaurant_id, number)
);
create index on public.orders(restaurant_id, created_at desc);
create index on public.orders(restaurant_id, status);

create table public.order_items(
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  price numeric(10,2) not null,
  cost numeric(10,2) not null default 0,
  qty numeric(10,2) not null check (qty > 0),
  notes text
);
create index on public.order_items(order_id);

create table public.order_log(
  id bigint generated always as identity primary key,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  by_name text,
  at timestamptz not null default now()
);
create index on public.order_log(order_id);

create table public.attendance(
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  work_date date not null,
  check_in timestamptz not null default now(),
  check_out timestamptz
);
create index on public.attendance(restaurant_id, work_date);
create index on public.attendance(user_id, work_date);

-- helpers
create function public.my_restaurant() returns uuid language sql stable security definer set search_path = public as
$$ select restaurant_id from public.profiles where id = auth.uid() and active $$;
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from public.profiles where id = auth.uid() and active and role = 'admin') $$;

-- RLS
alter table public.restaurants enable row level security;
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.stock_movements enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_log enable row level security;
alter table public.attendance enable row level security;

create policy r_sel on public.restaurants for select to authenticated using (id = public.my_restaurant());
create policy r_upd on public.restaurants for update to authenticated using (id = public.my_restaurant() and public.is_admin()) with check (id = public.my_restaurant() and public.is_admin());
create policy p_sel on public.profiles for select to authenticated using (restaurant_id = public.my_restaurant());
create policy pr_sel on public.products for select to authenticated using (restaurant_id = public.my_restaurant());
create policy pr_ins on public.products for insert to authenticated with check (restaurant_id = public.my_restaurant() and public.is_admin());
create policy pr_upd on public.products for update to authenticated using (restaurant_id = public.my_restaurant() and public.is_admin()) with check (restaurant_id = public.my_restaurant() and public.is_admin());
create policy pr_del on public.products for delete to authenticated using (restaurant_id = public.my_restaurant() and public.is_admin());
create policy sm_sel on public.stock_movements for select to authenticated using (restaurant_id = public.my_restaurant());
create policy o_sel on public.orders for select to authenticated using (restaurant_id = public.my_restaurant());
create policy oi_sel on public.order_items for select to authenticated using (restaurant_id = public.my_restaurant());
create policy ol_sel on public.order_log for select to authenticated using (restaurant_id = public.my_restaurant());
create policy a_sel on public.attendance for select to authenticated using (restaurant_id = public.my_restaurant() and (public.is_admin() or user_id = auth.uid()));

revoke all on all tables in schema public from anon;
revoke insert, update, delete on public.profiles, public.stock_movements, public.orders, public.order_items, public.order_log, public.attendance from authenticated;
revoke insert, delete on public.restaurants from authenticated;
revoke update on public.restaurants from authenticated;
grant update (name, logo, settings) on public.restaurants to authenticated;

-- internal user creation (not exposed)
create function public._mk_user(p_username text, p_password text) returns uuid language plpgsql security definer set search_path = public, auth, extensions as $$
declare uid uuid := gen_random_uuid(); em text := lower(p_username) || '@rstpos.app';
begin
  insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,recovery_token,email_change_token_new,email_change,email_change_token_current,reauthentication_token,phone_change,phone_change_token)
  values ('00000000-0000-0000-0000-000000000000',uid,'authenticated','authenticated',em,crypt(p_password,gen_salt('bf')),now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','','','','','');
  insert into auth.identities(id,user_id,provider_id,identity_data,provider,last_sign_in_at,created_at,updated_at)
  values (gen_random_uuid(),uid,uid::text,jsonb_build_object('sub',uid::text,'email',em,'email_verified',true),'email',now(),now(),now());
  return uid;
end $$;
revoke all on function public._mk_user(text,text) from public, anon, authenticated;

create function public.create_staff(p_username text, p_password text, p_name text, p_role text) returns uuid language plpgsql security definer set search_path = public, auth, extensions as $$
declare rid uuid := public.my_restaurant(); uid uuid; u text := lower(trim(p_username));
begin
  if rid is null or not public.is_admin() then raise exception 'غير مسموح'; end if;
  if u !~ '^[a-z0-9._-]{3,30}$' then raise exception 'اسم المستخدم لازم يكون حروف إنجليزية وأرقام (3 إلى 30 حرف) بدون مسافات'; end if;
  if length(coalesce(p_password,'')) < 6 then raise exception 'كلمة السر لازم تكون 6 حروف على الأقل'; end if;
  if p_role not in ('admin','staff') then raise exception 'صلاحية غير صحيحة'; end if;
  if exists(select 1 from public.profiles where username = u) then raise exception 'اسم المستخدم مستخدم بالفعل'; end if;
  uid := public._mk_user(u, p_password);
  insert into public.profiles(id, restaurant_id, username, full_name, role) values (uid, rid, u, trim(p_name), p_role);
  return uid;
end $$;

create function public.update_staff(p_id uuid, p_name text, p_role text, p_active boolean, p_password text default null) returns void language plpgsql security definer set search_path = public, auth, extensions as $$
declare rid uuid := public.my_restaurant(); t public.profiles;
begin
  if rid is null or not public.is_admin() then raise exception 'غير مسموح'; end if;
  select * into t from public.profiles where id = p_id and restaurant_id = rid;
  if not found then raise exception 'الموظف غير موجود'; end if;
  if p_role not in ('admin','staff') then raise exception 'صلاحية غير صحيحة'; end if;
  if t.role = 'admin' and t.active and (p_role <> 'admin' or not p_active)
     and not exists(select 1 from public.profiles where restaurant_id = rid and role = 'admin' and active and id <> p_id) then
    raise exception 'لازم يفضل مدير واحد على الأقل';
  end if;
  update public.profiles set full_name = trim(p_name), role = p_role, active = p_active where id = p_id;
  if p_password is not null and p_password <> '' then
    if length(p_password) < 6 then raise exception 'كلمة السر لازم تكون 6 حروف على الأقل'; end if;
    update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now() where id = p_id;
  end if;
end $$;

create function public.place_order(p_type text, p_table text, p_customer text, p_phone text, p_address text, p_notes text, p_discount numeric, p_payment text, p_items jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare rid uuid := public.my_restaurant(); s jsonb; n int; oid uuid := gen_random_uuid(); it jsonb; pr public.products; q numeric;
  sub numeric := 0; disc numeric; base numeric; sv numeric := 0; tx numeric := 0; uname text;
begin
  if rid is null then raise exception 'غير مسموح'; end if;
  if p_type not in ('dine_in','takeaway','delivery') then raise exception 'نوع الطلب غير صحيح'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'الطلب فاضي'; end if;
  select full_name into uname from public.profiles where id = auth.uid();
  update public.restaurants set order_counter = order_counter + 1 where id = rid returning order_counter, settings into n, s;
  insert into public.orders(id, restaurant_id, number, type, table_no, customer_name, customer_phone, address, notes, payment_method, created_by, created_by_name)
  values (oid, rid, n, p_type, nullif(trim(p_table),''), nullif(trim(p_customer),''), nullif(trim(p_phone),''), nullif(trim(p_address),''), nullif(trim(p_notes),''), coalesce(nullif(p_payment,''),'cash'), auth.uid(), uname);
  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'qty')::numeric;
    if q is null or q <= 0 then raise exception 'كمية غير صحيحة'; end if;
    select * into pr from public.products where id = (it->>'product_id')::uuid and restaurant_id = rid and active for update;
    if not found then raise exception 'منتج غير متاح'; end if;
    if pr.track_stock then
      if pr.stock < q then raise exception 'المخزون غير كافي: % (المتاح %)', pr.name, pr.stock; end if;
      update public.products set stock = stock - q where id = pr.id;
      insert into public.stock_movements(restaurant_id, product_id, delta, reason, order_id, created_by) values (rid, pr.id, -q, 'طلب #' || n, oid, auth.uid());
    end if;
    insert into public.order_items(restaurant_id, order_id, product_id, name, price, cost, qty, notes) values (rid, oid, pr.id, pr.name, pr.price, pr.cost, q, nullif(trim(it->>'notes'),''));
    sub := sub + pr.price * q;
  end loop;
  disc := least(greatest(coalesce(p_discount,0),0), sub);
  base := sub - disc;
  if p_type = 'dine_in' then sv := round(base * coalesce((s->>'service_percent')::numeric,0) / 100, 2); end if;
  tx := round((base + sv) * coalesce((s->>'tax_percent')::numeric,0) / 100, 2);
  update public.orders set subtotal = sub, discount = disc, service = sv, tax = tx, total = base + sv + tx where id = oid;
  insert into public.order_log(restaurant_id, order_id, status, by_name) values (rid, oid, 'new', uname);
  return oid;
end $$;

create function public.set_order_status(p_id uuid, p_status text) returns void language plpgsql security definer set search_path = public as $$
declare rid uuid := public.my_restaurant(); o public.orders; uname text; i record;
begin
  if rid is null then raise exception 'غير مسموح'; end if;
  if p_status not in ('new','preparing','ready','delivered','cancelled') then raise exception 'مرحلة غير صحيحة'; end if;
  select * into o from public.orders where id = p_id and restaurant_id = rid for update;
  if not found then raise exception 'الطلب غير موجود'; end if;
  if o.status = p_status then return; end if;
  if o.status = 'cancelled' then raise exception 'الطلب ملغي'; end if;
  select full_name into uname from public.profiles where id = auth.uid();
  if p_status = 'cancelled' then
    for i in select oi.product_id, oi.qty from public.order_items oi join public.products p on p.id = oi.product_id where oi.order_id = p_id and p.track_stock loop
      update public.products set stock = stock + i.qty where id = i.product_id;
      insert into public.stock_movements(restaurant_id, product_id, delta, reason, order_id, created_by) values (rid, i.product_id, i.qty, 'إلغاء طلب #' || o.number, p_id, auth.uid());
    end loop;
  end if;
  update public.orders set status = p_status, updated_at = now() where id = p_id;
  insert into public.order_log(restaurant_id, order_id, status, by_name) values (rid, p_id, p_status, uname);
end $$;

create function public.adjust_stock(p_product uuid, p_delta numeric, p_reason text) returns void language plpgsql security definer set search_path = public as $$
declare rid uuid := public.my_restaurant();
begin
  if rid is null or not public.is_admin() then raise exception 'غير مسموح'; end if;
  update public.products set stock = stock + p_delta where id = p_product and restaurant_id = rid;
  if not found then raise exception 'المنتج غير موجود'; end if;
  insert into public.stock_movements(restaurant_id, product_id, delta, reason, created_by) values (rid, p_product, p_delta, coalesce(nullif(p_reason,''),'تعديل يدوي'), auth.uid());
end $$;

create function public.check_in() returns uuid language plpgsql security definer set search_path = public as $$
declare rid uuid := public.my_restaurant(); aid uuid;
begin
  if rid is null then raise exception 'غير مسموح'; end if;
  if exists(select 1 from public.attendance where user_id = auth.uid() and check_out is null) then raise exception 'أنت مسجل حضور بالفعل'; end if;
  insert into public.attendance(restaurant_id, user_id, work_date) values (rid, auth.uid(), (now() at time zone 'Africa/Cairo')::date) returning id into aid;
  return aid;
end $$;
create function public.check_out() returns void language plpgsql security definer set search_path = public as $$
begin
  if public.my_restaurant() is null then raise exception 'غير مسموح'; end if;
  update public.attendance set check_out = now() where user_id = auth.uid() and check_out is null;
  if not found then raise exception 'مفيش حضور مفتوح'; end if;
end $$;

do $$ declare f text; begin
  for f in select unnest(array['create_staff(text,text,text,text)','update_staff(uuid,text,text,boolean,text)','place_order(text,text,text,text,text,text,numeric,text,jsonb)','set_order_status(uuid,text)','adjust_stock(uuid,numeric,text)','check_in()','check_out()','my_restaurant()','is_admin()']) loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

alter publication supabase_realtime add table public.orders, public.products, public.attendance, public.profiles;
