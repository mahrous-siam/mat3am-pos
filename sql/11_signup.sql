-- 11_signup.sql : self-serve restaurant signup + slug management
-- The browser creates the auth user with supabase.auth.signUp (email = <username>@rstpos.app,
-- the same convention the login screen uses), then calls create_restaurant() once.
-- create_restaurant() is security definer so it can insert the tenant and the admin profile
-- without opening an insert policy on restaurants/profiles.

create or replace function public.slug_ok(p_slug text) returns boolean
language sql immutable as $$
  select coalesce(p_slug,'') ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'
     and position('--' in coalesce(p_slug,'')) = 0
     and lower(p_slug) not in ('admin','api','app','login','signup','menu','pos','kitchen','www','mail','static','assets','dashboard','restaurant')
$$;

create or replace function public.slug_available(p_slug text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.slug_ok(p_slug)
     and not exists (select 1 from public.restaurants r where lower(r.slug) = lower(trim(p_slug)))
$$;
grant execute on function public.slug_available(text) to anon, authenticated;

create or replace function public.create_restaurant(p_name text, p_slug text, p_full_name text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  v_name text := trim(coalesce(p_name,''));
  v_slug text := lower(trim(coalesce(p_slug,'')));
  v_full text := trim(coalesce(p_full_name,''));
  v_user text;
  v_rid uuid;
  v_recent int;
begin
  if uid is null then raise exception 'لازم تسجل دخول الأول'; end if;
  if exists (select 1 from public.profiles where id = uid) then
    raise exception 'الحساب ده متسجل بمطعم بالفعل';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 60 then
    raise exception 'اسم المطعم لازم يكون من ٢ لـ ٦٠ حرف';
  end if;
  if char_length(v_full) < 2 or char_length(v_full) > 60 then
    raise exception 'اكتب اسم المسؤول';
  end if;
  if not public.slug_ok(v_slug) then
    raise exception 'اللينك لازم يكون حروف إنجليزي صغيرة وأرقام وشرطات، من ٣ لـ ٤٠ حرف، ويبدأ وينتهي بحرف أو رقم';
  end if;
  if exists (select 1 from public.restaurants r where lower(r.slug) = v_slug) then
    raise exception 'اللينك ده محجوز، جرّب اسم تاني';
  end if;

  -- light abuse guard: at most 5 new restaurants per hour
  select count(*) into v_recent from public.profiles where created_at > now() - interval '1 hour';
  if v_recent >= 5 then
    raise exception 'في ضغط على التسجيل دلوقتي، جرّب تاني بعد شوية';
  end if;

  v_user := split_part(coalesce(auth.email(), ''), '@', 1);
  if char_length(v_user) < 3 then raise exception 'اسم المستخدم مش واضح'; end if;

  insert into public.restaurants(name, slug, settings)
  values (v_name, v_slug, '{"currency":"ج.م","service_percent":0,"tax_percent":0,"delivery_fee":0,"footer_text":"شكراً لزيارتكم"}'::jsonb)
  returning id into v_rid;

  insert into public.profiles(id, restaurant_id, username, full_name, role)
  values (uid, v_rid, v_user, v_full, 'admin');

  return jsonb_build_object('restaurant_id', v_rid, 'slug', v_slug, 'name', v_name, 'username', v_user);
end $$;
revoke all on function public.create_restaurant(text, text, text) from public, anon;
grant execute on function public.create_restaurant(text, text, text) to authenticated;

create or replace function public.change_slug(p_slug text) returns text
language plpgsql security definer set search_path = public as $$
declare
  rid uuid := public.my_restaurant();
  v_slug text := lower(trim(coalesce(p_slug,'')));
begin
  if rid is null or not public.is_admin() then raise exception 'غير مسموح'; end if;
  if not public.slug_ok(v_slug) then
    raise exception 'اللينك لازم يكون حروف إنجليزي صغيرة وأرقام وشرطات، من ٣ لـ ٤٠ حرف، ويبدأ وينتهي بحرف أو رقم';
  end if;
  if exists (select 1 from public.restaurants r where lower(r.slug) = v_slug and r.id <> rid) then
    raise exception 'اللينك ده محجوز، جرّب اسم تاني';
  end if;
  update public.restaurants set slug = v_slug where id = rid;
  return v_slug;
end $$;
revoke all on function public.change_slug(text) from public, anon;
grant execute on function public.change_slug(text) to authenticated;
