select set_config('request.jwt.claims', json_build_object('sub',(select id from public.profiles where username='demo-staff'),'role','authenticated')::text, true);
set local role authenticated;
do $$
declare p jsonb; o uuid;
begin
  select jsonb_object_agg(name, id) into p from public.products;
  o := public.place_order('dine_in','3',null,null,null,'من غير سكر',0,'cash', jsonb_build_array(jsonb_build_object('product_id',p->>'لاتيه','qty',2),jsonb_build_object('product_id',p->>'تشيز كيك','qty',1)));
  perform public.set_order_status(o,'delivered');
  o := public.place_order('takeaway',null,'م. كريم',null,null,null,0,'cash', jsonb_build_array(jsonb_build_object('product_id',p->>'كلوب ساندوتش','qty',1),jsonb_build_object('product_id',p->>'مياه معدنية','qty',1)));
  perform public.set_order_status(o,'ready');
  o := public.place_order('dine_in','5',null,null,null,null,0,'card', jsonb_build_array(jsonb_build_object('product_id',p->>'كابتشينو','qty',2,'notes','سكر زيادة'),jsonb_build_object('product_id',p->>'كرواسون جبنة','qty',2)));
  perform public.set_order_status(o,'preparing');
  o := public.place_order('delivery',null,'أ. هدى سمير','01001234567','٤٥ شارع الجلاء، الزقازيق','الجرس عطلان، اتصل عند الوصول',10,'cash', jsonb_build_array(jsonb_build_object('product_id',p->>'باستا ألفريدو','qty',2),jsonb_build_object('product_id',p->>'عصير برتقال فريش','qty',2)));
  perform public.set_order_status(o,'preparing');
  o := public.place_order('dine_in','1',null,null,null,null,0,'cash', jsonb_build_array(jsonb_build_object('product_id',p->>'إسبريسو','qty',1),jsonb_build_object('product_id',p->>'براونيز','qty',1)));
  o := public.place_order('takeaway',null,'منة',null,null,'بدون ثلج',0,'cash', jsonb_build_array(jsonb_build_object('product_id',p->>'آيس لاتيه','qty',1)));
end $$;
