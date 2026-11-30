do $migration$
declare
 original text := pg_get_functiondef('public.totus_central_sales_activity(uuid,timestamp,timestamp)'::regprocedure);
 revised text;
begin
 revised := replace(original,
 $old$jsonb_agg(jsonb_build_object('status',f.status,'total_cents',f.total_cents))$old$,
 $new$jsonb_agg(jsonb_build_object('status',f.status,'total_cents',f.total_cents,'confirmed_at',f.updated_at,
 'reference',(select n.prefix||n.number::text from private.totus_tpv_receipt_numbers n where n.operation_id=f.id and n.kind='return')) order by f.updated_at,f.id)$new$);
 if revised=original then raise exception 'Unexpected connected refund projection'; end if;
 execute revised;
end
$migration$;
