do $$
declare rid uuid := gen_random_uuid(); a uuid; s1 uuid; s2 uuid; s3 uuid; pid uuid;
begin
  insert into public.restaurants(id, name, logo, settings) values (rid, 'كافيه النخبة', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjAgMTIwIj48Y2lyY2xlIGN4PSI2MCIgY3k9IjYwIiByPSI1OCIgZmlsbD0iIzFmM2QzNiIvPjxjaXJjbGUgY3g9IjYwIiBjeT0iNjAiIHI9IjUyIiBmaWxsPSJub25lIiBzdHJva2U9IiNlOGIwNGEiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zNCA1Mmg0NHYxNGMwIDEyLTkgMjEtMjIgMjFzLTIyLTktMjItMjF6IiBmaWxsPSIjZThiMDRhIi8+PHBhdGggZD0iTTc4IDU2aDZhNyA3IDAgMCAxIDAgMTRoLTciIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2U4YjA0YSIgc3Ryb2tlLXdpZHRoPSI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNNDggNDZjMC02IDYtNiA2LTEyTTYwIDQ2YzAtNiA2LTYgNi0xMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZjNlM2JkIiBzdHJva2Utd2lkdGg9IjMuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+Cg==',
   '{"paper":"80","show_logo":true,"show_name":true,"show_contact":true,"show_tax_number":true,"show_order_no":true,"show_date":true,"show_cashier":true,"show_type":true,"show_table":true,"show_customer":true,"show_item_notes":true,"show_totals_breakdown":true,"header_text":"أهلاً بيك في كافيه النخبة","footer_text":"شكراً لزيارتكم، نورتونا ❤","phone":"0100 000 0000","address":"شارع التحرير، الزقازيق","tax_number":"","service_percent":12,"tax_percent":14,"currency":"ج.م"}'::jsonb);
  a := public._mk_user('demo-admin','Admin@1234');
  s1 := public._mk_user('demo-staff','Staff@1234');
  s2 := public._mk_user('ahmed','Staff@1234');
  s3 := public._mk_user('mona','Staff@1234');
  insert into public.profiles(id,restaurant_id,username,full_name,role) values
   (a,rid,'demo-admin','المدير - محروس','admin'),(s1,rid,'demo-staff','سارة (كاشير)','staff'),(s2,rid,'ahmed','أحمد علي','staff'),(s3,rid,'mona','منى حسن','staff');
  insert into public.products(restaurant_id,name,category,price,cost,stock,low_stock) values
   (rid,'إسبريسو','قهوة',35,9,120,20),(rid,'قهوة تركي','قهوة',30,7,150,20),(rid,'كابتشينو','قهوة',55,16,90,15),(rid,'لاتيه','قهوة',60,18,80,15),
   (rid,'شاي كشري','مشروبات ساخنة',20,3,200,30),(rid,'نعناع','مشروبات ساخنة',20,3,100,20),
   (rid,'عصير برتقال فريش','مشروبات باردة',50,18,40,10),(rid,'ليمون بالنعناع','مشروبات باردة',40,10,45,10),(rid,'آيس لاتيه','مشروبات باردة',65,20,60,10),(rid,'مياه معدنية','مشروبات باردة',10,4,6,12),
   (rid,'كرواسون جبنة','مخبوزات',45,15,25,8),(rid,'تشيز كيك','حلويات',75,28,14,5),(rid,'براونيز','حلويات',55,18,20,6),
   (rid,'ساندوتش حلومي','ساندوتشات',70,26,30,8),(rid,'كلوب ساندوتش','ساندوتشات',95,38,22,8),(rid,'باستا ألفريدو','وجبات',120,48,18,6);
  -- attendance history (last 6 days) + open shift for staff today
  insert into public.attendance(restaurant_id,user_id,work_date,check_in,check_out)
  select rid, u.id, d::date, d + time '09:00' + (random()*30||' minutes')::interval, d + time '17:00' + (random()*40||' minutes')::interval
  from generate_series((now() at time zone 'Africa/Cairo')::date - 6, (now() at time zone 'Africa/Cairo')::date - 1, interval '1 day') d, (select id from public.profiles where restaurant_id=rid and role='staff') u;
  insert into public.attendance(restaurant_id,user_id,work_date,check_in) values (rid,s2,(now() at time zone 'Africa/Cairo')::date, now() - interval '3 hours');
  insert into public.attendance(restaurant_id,user_id,work_date,check_in) values (rid,a,(now() at time zone 'Africa/Cairo')::date, now() - interval '3 hours 20 minutes');
end $$;
