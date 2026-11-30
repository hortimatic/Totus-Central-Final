create function public.totus_central_sales_activity(p_store uuid,p_from timestamp,p_to timestamp)
returns jsonb language plpgsql stable security definer set search_path='' as $fn$
declare
 start_at timestamptz := p_from at time zone 'Europe/Madrid';
 end_at timestamptz := (p_to + interval '1 second') at time zone 'Europe/Madrid';
 can_cash boolean;
 sales jsonb;
 refunds jsonb;
 moves jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and active)
 or private.totus_can('ventas','view') is not true or private.totus_local_store_access(p_store) is not true then
  raise exception 'No tienes acceso a las ventas de esta tienda.';
 end if;
 if start_at is null or end_at is null or not isfinite(start_at) or not isfinite(end_at) or start_at>=end_at then
  raise exception 'Revisa el periodo de consulta.';
 end if;
 can_cash := private.totus_can('cajas','view') is true;

 select coalesce(jsonb_agg(jsonb_build_object(
  'id',o.id,'source','connected','store_id',o.store_id,'drawer_id',o.drawer_id,'created_at',coalesce(o.confirmed_at,o.created_at),
  'mirror_id',case when w.key is not null then md5(w.key||':order:'||o.order_id::text)::uuid end,
  'reference',coalesce(nullif(m.data->>'reference',''),n.prefix||n.number::text,'Pedido #'||o.order_id::text),
  'total_cents',(o.expected->>'totalCents')::bigint,'paid_cents',p.paid,
  'payments',p.items,'refunds',coalesce((select jsonb_agg(jsonb_build_object('status',f.status,'total_cents',f.total_cents)) from private.totus_tpv_refunds f where f.sale_id=o.id and f.status='confirmed'),'[]'),
  'employee_name',pr.full_name,
  'snapshot',jsonb_build_object('currency',o.currency,'productsNetCents',(o.expected->>'productsTaxExclCents')::bigint,
   'discountCents',(o.expected->>'discountCents')::bigint,'lines',l.items)
  ) order by coalesce(o.confirmed_at,o.created_at) desc),'[]') into sales
 from private.totus_tpv_operations o
 left join private.totus_tpv_native_profiles nprofile on nprofile.connection_id=o.connection_id and nprofile.shop_id=o.shop_id and nprofile.store_id=o.store_id
 left join private.totus_websites w on w.key=nprofile.website_key and w.business_id=o.store_id
 left join private.totus_web_source_records m on m.website_key=w.key and m.resource='orders' and m.source_id=o.order_id
 left join private.totus_tpv_receipt_numbers n on n.operation_id=o.id and n.kind='sale'
 left join public.profiles pr on pr.id=coalesce(o.dispatched_by,o.created_by)
 cross join lateral (
  select coalesce(sum((v->>'amountCents')::bigint),0)::bigint as paid,
   coalesce(jsonb_agg(jsonb_build_object('method',v->>'method','amount_cents',(v->>'amountCents')::bigint)),'[]') as items
  from jsonb_array_elements(o.payments) v
 ) p
 cross join lateral (
  select coalesce(jsonb_agg(jsonb_build_object('productId',coalesce(c.id::text,v->>'productId'),
   'name',coalesce(c.name,d.data->>'product_name','Producto #'||(v->>'productId')),
   'reference',coalesce(nullif(c.reference,''),d.data->>'product_reference',''),
   'qty',(v->>'qty')::numeric,'netCents',(v->>'lineTaxExclCents')::bigint,
   'totalCents',(v->>'lineTaxInclCents')::bigint,'unitCents',round((v->>'unitTaxInclMicros')::numeric/10000)::bigint)
   order by ord),'[]') as items
  from jsonb_array_elements(o.expected->'lines') with ordinality item(v,ord)
  left join lateral (
   select cat.id,cat.name,cat.reference from private.totus_tpv_local_catalogue cat
   where cat.store_id=o.store_id and cat.metadata->>'sourceProductId'=v->>'productId'
    and coalesce(cat.metadata->>'sourceVariantId','0')=coalesce(v->>'attributeId','0')
   order by cat.active desc,cat.id limit 1
  ) c on true
  left join lateral (
   select detail as data from jsonb_array_elements(coalesce(m.data#>'{associations,order_rows}','[]')) detail
   where detail->>'product_id'=v->>'productId' and coalesce(detail->>'product_attribute_id','0')=coalesce(v->>'attributeId','0')
   limit 1
  ) d on true
 ) l
 where o.store_id=p_store and o.status='confirmed' and o.order_id is not null
  and coalesce(o.confirmed_at,o.created_at)>=start_at and coalesce(o.confirmed_at,o.created_at)<end_at
  and not (coalesce(w.key,'')='web-b6b1d9c8-1c64-4a78-8b9a-bcdd73835fb7' and o.order_id in (46560,46561,47050,47051,47052))
  and not (coalesce(w.key,'')='web-c7b84b82-1d3b-4538-9e16-5d7492bb57dd' and o.order_id in (15667,15668));

 select coalesce(jsonb_agg(to_jsonb(x)),'[]') into refunds from (
  select f.id,f.confirmed_at as at,f.total_cents as cents
  from private.totus_tpv_local_refunds f
  where f.store_id=p_store and f.status='confirmed' and f.confirmed_at>=start_at and f.confirmed_at<end_at
  union all
  select f.id,f.updated_at,f.total_cents
  from private.totus_tpv_refunds f join private.totus_tpv_operations o on o.id=f.sale_id
  where o.store_id=p_store and o.status='confirmed' and f.status='confirmed' and f.updated_at>=start_at and f.updated_at<end_at
   and not exists(select 1 from private.totus_tpv_local_refunds l where l.id=f.id and l.store_id=p_store and l.status='confirmed')
 ) x;

 if can_cash then
  select coalesce(jsonb_agg(to_jsonb(x)),'[]') into moves from (
   select m.id,m.created_at as at,m.kind,m.amount_cents as cents from private.totus_tpv_local_cash_moves m
   join private.totus_tpv_local_sessions s on s.id=m.session_id
   where s.store_id=p_store and m.created_at>=start_at and m.created_at<end_at
   union all
   select m.id,m.recorded_at,m.kind,m.amount_cents from private.totus_tpv_cash_movements m
   join private.totus_tpv_sessions s on s.id=m.session_id
   where s.store_id=p_store and m.recorded_at>=start_at and m.recorded_at<end_at
    and not exists(select 1 from private.totus_tpv_local_cash_moves l where l.id=m.id)
  ) x;
 end if;
 return jsonb_build_object('storeId',p_store,'items',sales,'refunds',refunds,'movements',moves);
end
$fn$;
revoke all on function public.totus_central_sales_activity(uuid,timestamp,timestamp) from public,anon,service_role;
grant execute on function public.totus_central_sales_activity(uuid,timestamp,timestamp) to authenticated;
