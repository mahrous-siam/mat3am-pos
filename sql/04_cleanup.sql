select set_config('request.jwt.claims', json_build_object('sub',(select id from public.profiles where username='demo-staff'),'role','authenticated')::text, true);
set local role authenticated;
do $$ declare o uuid; begin select id into o from public.orders where number=7; if o is not null then perform public.set_order_status(o,'cancelled'); end if; end $$;
reset role;
delete from public.stock_movements where order_id in (select id from public.orders where number=7);
delete from public.orders where number=7;
update public.restaurants set order_counter=6;
delete from public.attendance where user_id=(select id from public.profiles where username='demo-staff') and work_date=(now() at time zone 'Africa/Cairo')::date;
select (select count(*) from public.orders) o, (select stock from public.products where name='تشيز كيك') cheesecake;
