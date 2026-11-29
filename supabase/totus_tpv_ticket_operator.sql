create function public.totus_tpv_ticket_operator(p_drawer uuid, p_sale uuid)
returns text language plpgsql stable security definer set search_path='' as $function$
declare
 operator_id uuid;
 local_store uuid;
begin
 if auth.uid() is null or private.totus_can('ventas','view') is not true then return null; end if;
 select coalesce(s.dispatched_by,s.created_by) into operator_id
 from private.totus_tpv_operations s
 where s.id=p_sale and s.status='confirmed' and exists (
  select 1 from jsonb_array_elements(public.totus_tpv_context()->'workstations') w
  where w->>'drawerId'=p_drawer::text and w->>'connectionId'=s.connection_id::text
   and w->>'storeId'=s.store_id::text and w->>'shopId'=s.shop_id::text
 );
 if operator_id is null then
  select d.store_id into local_store from public.ops_cash_drawers d where d.id=p_drawer;
  if exists(select 1 from private.totus_tpv_local_sales s where s.id=p_sale and s.store_id=local_store) then
   perform totus_tpv_internal.local_authorize(p_drawer,'view');
   select s.actor_id into operator_id from private.totus_tpv_local_sales s where s.id=p_sale and s.store_id=local_store;
  end if;
 end if;
 return (select nullif(btrim(p.full_name),'') from public.profiles p where p.id=operator_id);
end
$function$;
revoke all on function public.totus_tpv_ticket_operator(uuid,uuid) from public,anon,service_role;
grant execute on function public.totus_tpv_ticket_operator(uuid,uuid) to authenticated;
