do $migration$
declare
 original text := pg_get_functiondef('public.totus_central_sales_activity(uuid,timestamp,timestamp)'::regprocedure);
 revised text;
begin
 revised := replace(original,
 $old$select f.id,f.confirmed_at as at,f.total_cents as cents$old$,
 $new$select f.id,f.confirmed_at as at,f.total_cents as cents,f.sale_id,
 coalesce((select d.prefix||d.number::text from private.totus_tpv_local_documents d where d.sale_id=f.sale_id and d.store_id=f.store_id),'') as sale_reference,
 f.ticket_number->>'label' as reference,
 coalesce((select jsonb_agg(distinct x->>'method') from jsonb_array_elements(f.payments) x),'[]') as methods$new$);
 if revised=original then raise exception 'Unexpected Central refund projection';end if;
 original:=revised;
 revised:=replace(original,$old$select f.id,f.updated_at,f.total_cents$old$,
 $new$select f.id,f.updated_at,f.total_cents,f.sale_id,
 coalesce((select nullif(m.data->>'reference','') from private.totus_websites w join private.totus_web_source_records m on m.website_key=w.key and m.resource='orders' and m.source_id=o.order_id where w.connection_id=o.connection_id and w.business_id=o.store_id limit 1),
 (select n.prefix||n.number::text from private.totus_tpv_receipt_numbers n where n.operation_id=o.id and n.kind='sale'),'Pedido #'||o.order_id::text),
 (select n.prefix||n.number::text from private.totus_tpv_receipt_numbers n where n.operation_id=f.id and n.kind='return'),
 case when f.settlement_method='voucher' then '["voucher"]'::jsonb else coalesce((select jsonb_agg(distinct p.method) from private.totus_tpv_refund_payments p where p.refund_id=f.id),'[]') end$new$);
 if revised=original then raise exception 'Unexpected connected refund activity projection';end if;
 execute revised;
end
$migration$;
