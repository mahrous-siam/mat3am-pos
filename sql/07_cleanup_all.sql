select set_config('request.jwt.claims', json_build_object('sub',(select id from public.profiles where username='demo-admin'),'role','authenticated')::text, true);
set local role authenticated;
do $$ declare o record; begin
  for o in select id from public.orders where source='menu' or number=9 loop perform public.set_order_status(o.id,'cancelled'); end loop;
end $$;
reset role;
delete from public.order_log where order_id in (select id from public.orders where source='menu' or number=9);
delete from public.stock_movements where order_id in (select id from public.orders where source='menu' or number=9);
delete from public.orders where source='menu' or number=9;
update public.restaurants set order_counter = coalesce((select max(number) from public.orders where restaurant_id=public.restaurants.id),0);
select (select count(*) from public.orders) orders, (select stock from public.products where name='كابتشينو') capp, (select order_counter from public.restaurants) ctr;
