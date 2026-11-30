do $migration$
declare
 original text := pg_get_functiondef('public.totus_central_sales_activity(uuid,timestamp,timestamp)'::regprocedure);
 revised text;
begin
 revised := replace(original,
 $old$as methods
  from private.totus_tpv_local_refunds f$old$,
 $new$as methods, f.reason,
 coalesce((select jsonb_agg(jsonb_build_object('id',x->>'productId','name',x->>'name','reference',x->>'reference',
 'quantity',x->'qty','cents',x->'totalCents','restock',x->'restock')) from jsonb_array_elements(f.lines) x),'[]') as lines
  from private.totus_tpv_local_refunds f$new$);
 if revised=original then raise exception 'Unexpected Central refund activity definition'; end if;
 original:=revised;
 revised:=replace(original,
 $old$end
  from private.totus_tpv_refunds f join private.totus_tpv_operations o$old$,
 $new$end, f.intent->>'reason',
 coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'name',coalesce(d.row->>'product_name',c.name),
 'reference',coalesce(d.row->>'product_reference',c.reference),'quantity',x->'quantity','cents',x->'amount_cents','restock',x->'restock'))
 from jsonb_array_elements(coalesce(f.result->'items','[]')) x
 left join lateral (
  select line as row from private.totus_websites w join private.totus_web_source_records m
   on m.website_key=w.key and m.resource='orders' and m.source_id=o.order_id
  cross join lateral jsonb_array_elements(coalesce(m.data#>'{associations,order_rows}','[]')) line
  where w.connection_id=o.connection_id and w.business_id=o.store_id and line->>'id'=x->>'detail_id' limit 1
 ) d on true
 left join lateral (
  select cat.id,cat.name,cat.reference from private.totus_tpv_local_catalogue cat
  where cat.store_id=o.store_id
   and cat.metadata->>'sourceProductId'=coalesce(d.row->>'product_id',case when jsonb_array_length(o.expected->'lines')=1 then o.expected#>>'{lines,0,productId}' end)
   and coalesce(cat.metadata->>'sourceVariantId','0')=coalesce(d.row->>'product_attribute_id',case when jsonb_array_length(o.expected->'lines')=1 then o.expected#>>'{lines,0,attributeId}' end,'0')
  order by cat.active desc,cat.id limit 1
 ) c on true),'[]')
  from private.totus_tpv_refunds f join private.totus_tpv_operations o$new$);
 if revised=original then raise exception 'Unexpected connected refund activity definition';end if;
 execute revised;
end
$migration$;
