-- The native return keeps its original payment allocation for credit-note readback.
-- The drawer records the selected settlement independently, in the journal transaction.
alter table private.totus_tpv_refunds
 add column settlement_method text check (settlement_method in ('cash','voucher')),
 add column settlement_voucher_days integer,
 add constraint totus_tpv_refund_settlement_days_check check (
  case when settlement_method='voucher' then settlement_voucher_days is not null and settlement_voucher_days between 1 and 3650
       else settlement_voucher_days is null end
 );

CREATE OR REPLACE FUNCTION private.totus_tpv_cash_summary(p_session uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 with amounts as (select s.*,
  s.opening_cents+coalesce((select sum(p.amount_cents) from private.totus_tpv_payment_events p where p.session_id=s.id and p.method='cash'),0)
  +coalesce((select sum(case when m.kind='cash-in' then m.amount_cents else -m.amount_cents end) from private.totus_tpv_cash_movements m where m.session_id=s.id),0)
  -coalesce((select sum(p.amount_cents) from private.totus_tpv_refund_payments p where p.session_id=s.id and p.method='cash' and not exists(select 1 from private.totus_tpv_promotions v where v.source_refund=p.refund_id)),0) expected,
  coalesce((select sum(case r.settlement_method
   when 'cash' then r.total_cents when 'voucher' then 0
   else (select coalesce(sum((p->>'amount_cents')::bigint),0) from jsonb_array_elements(r.intent->'payments') p where p->>'method'='cash') end)
   from private.totus_tpv_refunds r where r.session_id=s.id and r.status in ('dispatched','uncertain')),0) reserved
  from private.totus_tpv_sessions s where s.id=p_session)
 select jsonb_build_object('sessionId',s.id,'status',s.status,'openingCents',s.opening_cents,
  'expectedCashCents',s.expected,'reservedCashCents',s.reserved,'availableCashCents',s.expected-s.reserved,
  'countedCents',s.counted_cents,'differenceCents',case when s.counted_cents is null then null else s.counted_cents-s.expected end,
  'unresolvedSales',(select count(*) from private.totus_tpv_operations where session_id=s.id and status in ('dispatched','uncertain')),
  'pendingRefunds',(select count(*) from private.totus_tpv_refunds where session_id=s.id and status in ('ready','dispatched','uncertain')),
  'closedAt',s.closed_at,'closingRequestId',s.closing_request_id,
  'payments',coalesce((select jsonb_object_agg(t.method,t.amount) from (
   select p.method,sum(p.amount_cents) amount from private.totus_tpv_payment_events p where p.session_id=s.id group by p.method)t),'{}'::jsonb),
  'refunds',coalesce((select jsonb_object_agg(t.method,t.amount) from (
   select case when exists(select 1 from private.totus_tpv_promotions v where v.source_refund=p.refund_id) then 'voucher' else p.method end as method,sum(p.amount_cents) amount from private.totus_tpv_refund_payments p where p.session_id=s.id group by 1)t),'{}'::jsonb))
 from amounts s
$function$;
CREATE OR REPLACE FUNCTION totus_tpv_internal.refund_before_sensitive(p_action text, p_id uuid, p_scope jsonb, p_data jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r private.totus_tpv_refunds; source uuid; payment jsonb; cash_due bigint; won boolean:=false; available bigint;
begin
 if p_action not in ('prepare','get','claim','uncertain','confirm','cancel') or p_id is null or jsonb_typeof(p_data) is distinct from 'object'
 then raise exception 'TPV_REFUND_REQUEST_INVALID';end if;
 perform private.totus_tpv_authorize(p_scope,case when p_action in ('prepare','claim') then 'sell' else 'reconcile' end);
 if not private.totus_module_can((select email from public.profiles where id=(p_scope->>'actorId')::uuid),'ventas','edit')
 then raise exception 'TPV_REFUND_FORBIDDEN';end if;
 if p_action='prepare' then
  if jsonb_typeof(p_data->'intent') is distinct from 'object' or (p_data-array['intent','totalCents','lineAmounts'])<>'{}'::jsonb
   or (p_data->'intent')-array['sale_operation_id','state_fingerprint','items','payments','reason']<>'{}'::jsonb
   or (p_data->'intent' ? 'reason' and (jsonb_typeof(p_data->'intent'->'reason') is distinct from 'string'
    or length(p_data->'intent'->>'reason') not between 1 and 500 or (p_data->'intent'->>'reason')<>btrim(p_data->'intent'->>'reason')
    or (p_data->'intent'->>'reason') ~ '[[:cntrl:]]'))
   or length(p_data::text)>65536 or coalesce(p_data->>'totalCents','') !~ '^(0|[1-9][0-9]{0,11})$'
   or coalesce(p_data->'intent'->>'state_fingerprint','') !~ '^[a-f0-9]{64}$'
   or jsonb_typeof(p_data->'intent'->'items') is distinct from 'array' or jsonb_array_length(p_data->'intent'->'items') not between 1 and 200
   or jsonb_typeof(p_data->'intent'->'payments') is distinct from 'array' or jsonb_array_length(p_data->'intent'->'payments')>4
   or jsonb_typeof(p_data->'lineAmounts') is distinct from 'array'
   then raise exception 'TPV_REFUND_INTENT_INVALID';end if;
  source:=(p_data->'intent'->>'sale_operation_id')::uuid;
  perform public.totus_tpv_sale_for_return(p_scope,source);
  perform 1 from private.totus_tpv_operations where id=source for update;
  if exists(select 1 from private.totus_tpv_refunds where sale_id=source and id<>p_id and status in ('ready','dispatched','uncertain'))
   then raise exception 'TPV_REFUND_ALREADY_PENDING';end if;
  if exists(select 1 from jsonb_array_elements(p_data->'intent'->'payments') p
   where coalesce(p->>'method','') not in ('cash','card','bizum','transfer') or coalesce(p->>'amount_cents','') !~ '^[1-9][0-9]{0,11}$'
   or p-array['method','amount_cents']<>'{}'::jsonb)
   or (select count(distinct p->>'method') from jsonb_array_elements(p_data->'intent'->'payments') p)<>jsonb_array_length(p_data->'intent'->'payments')
   or (select coalesce(sum((p->>'amount_cents')::numeric),0) from jsonb_array_elements(p_data->'intent'->'payments') p)<>(p_data->>'totalCents')::numeric
   then raise exception 'TPV_REFUND_PAYMENT_INVALID';end if;
  insert into private.totus_tpv_refunds(id,sale_id,session_id,actor_id,scope,intent,line_amounts,total_cents)
   values(p_id,source,(p_scope->>'sessionId')::uuid,(p_scope->>'actorId')::uuid,p_scope,p_data->'intent',p_data->'lineAmounts',(p_data->>'totalCents')::bigint)
   on conflict(id) do nothing;
 end if;
 select * into r from private.totus_tpv_refunds where id=p_id for update;
 if not found then return null;end if;
 if r.scope<>p_scope or (p_action='prepare' and (r.intent is distinct from p_data->'intent' or r.line_amounts is distinct from p_data->'lineAmounts'
  or r.total_cents is distinct from (p_data->>'totalCents')::bigint))
 then raise exception 'TPV_REFUND_ALREADY_BOUND';end if;
 if p_action='cancel' then
  if r.status not in ('ready','cancelled') then raise exception 'TPV_REFUND_ALREADY_DISPATCHED';end if;
  update private.totus_tpv_refunds set status='cancelled',updated_at=clock_timestamp() where id=p_id returning * into r;
 elsif p_action='claim' and r.status='ready' then
  if p_data->'confirmation'->'accepted' is distinct from 'true'::jsonb or p_data->'confirmation'->>'operationId' is distinct from p_id::text
   or p_data->'confirmation'->>'currency' is distinct from p_scope->>'currency'
   or (p_data->'confirmation'->>'totalCents')::bigint is distinct from r.total_cents
   then raise exception 'TPV_REFUND_CONFIRMATION_REQUIRED';end if;
  perform 1 from private.totus_tpv_sessions where id=r.session_id and status='open' for update;
  if not found then raise exception 'TPV_CASH_SESSION_CLOSED';end if;
  select coalesce(sum((p->>'amount_cents')::bigint),0) into cash_due from jsonb_array_elements(r.intent->'payments') p where p->>'method'='cash';
  cash_due:=case r.settlement_method when 'cash' then r.total_cents when 'voucher' then 0 else cash_due end;
  available:=(private.totus_tpv_cash_summary(r.session_id)->>'availableCashCents')::bigint;
  if cash_due>available then raise exception 'TPV_REFUND_CASH_INSUFFICIENT';end if;
  update private.totus_tpv_refunds set status='dispatched',confirmation=p_data->'confirmation',updated_at=clock_timestamp() where id=p_id returning * into r;
  won:=true;
 elsif p_action='confirm' then
  if r.status='ready' or p_data->'result'->'verified' is distinct from 'true'::jsonb
   or (p_data->'result'->>'total_cents')::bigint is distinct from r.total_cents
   or p_data->'result'->'refund_payments' is distinct from r.intent->'payments'
   or p_data->'result'->>'sale_operation_id' is distinct from r.sale_id::text
   then raise exception 'TPV_REFUND_READBACK_REQUIRED';end if;
  if r.status='confirmed' and r.result is distinct from p_data->'result' then raise exception 'TPV_REFUND_RESULT_CHANGED';end if;
  if r.status<>'confirmed' then
   if r.settlement_method='cash' then
    if r.total_cents>0 then
     insert into private.totus_tpv_refund_payments(refund_id,method,session_id,amount_cents)
       values(r.id,'cash',r.session_id,r.total_cents);
    end if;
   else
   foreach payment in array array(select value from jsonb_array_elements(r.intent->'payments')) loop
    insert into private.totus_tpv_refund_payments(refund_id,method,session_id,amount_cents)
     values(r.id,payment->>'method',r.session_id,(payment->>'amount_cents')::bigint);
   end loop;
   end if;
   if r.settlement_method='voucher' then
    insert into private.totus_tpv_promotions(source_refund,store_id,issued_cents,available_cents,minimum_cents,expires_at,settings_snapshot)
     values(r.id,(r.scope->>'storeId')::uuid,r.total_cents,r.total_cents,0,clock_timestamp()+make_interval(days=>r.settlement_voucher_days),
       jsonb_build_object('kind','refund','validDays',r.settlement_voucher_days,'drawerId',r.scope->>'drawerId'));
   end if;
   update private.totus_tpv_refunds set status='confirmed',result=p_data->'result',updated_at=clock_timestamp() where id=p_id returning * into r;
  end if;
 elsif p_action='uncertain' and r.status in ('dispatched','uncertain') then
  update private.totus_tpv_refunds set status='uncertain',updated_at=clock_timestamp() where id=p_id returning * into r;
 end if;
 return jsonb_build_object('id',r.id,'saleId',r.sale_id,'status',r.status,'scope',r.scope,'totalCents',r.total_cents,
  'intent',r.intent,'lineAmounts',r.line_amounts,'result',r.result,'won',won);
end $function$;
CREATE OR REPLACE FUNCTION public.totus_tpv_issue_refund_voucher(p_refund uuid, p_drawer uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid();ctx jsonb;station jsonb;r private.totus_tpv_refunds;sale private.totus_tpv_operations;pol private.totus_tpv_return_policies;p private.totus_tpv_promotions;days integer:=30;
begin
 if actor is null then raise exception 'TPV_AUTH_REQUIRED';end if;
 if private.totus_can('ventas','edit') is not true then raise exception 'TPV_PROMOTION_FORBIDDEN';end if;
 ctx:=public.totus_tpv_context();if ctx->>'actorId' is distinct from actor::text then raise exception 'TPV_PROMOTION_FORBIDDEN';end if;
 select * into r from private.totus_tpv_refunds where id=p_refund and status='confirmed';
 if not found then raise exception 'TPV_REFUND_NOT_FOUND';end if;
 if r.settlement_method='cash' then raise exception 'TPV_REFUND_SETTLEMENT_BOUND';end if;
 select * into sale from private.totus_tpv_operations where id=r.sale_id;
 if not found then raise exception 'TPV_REFUND_NOT_FOUND';end if;
 select w into station from jsonb_array_elements(ctx->'workstations') w where w->>'drawerId'=p_drawer::text and w->>'connectionId'=sale.connection_id::text and w->>'shopId'=sale.shop_id::text and w->>'storeId'=sale.store_id::text;
 if station is null then raise exception 'TPV_PROMOTION_FORBIDDEN';end if;
 select * into p from private.totus_tpv_promotions where source_refund=r.id;
 if not found then
 select * into pol from private.totus_tpv_return_policies where connection_id=sale.connection_id and shop_id=sale.shop_id and drawer_id=p_drawer;
 if not found or pol.voucher_enabled is not true then raise exception 'TPV_REFUND_VOUCHER_DISABLED';end if;
 days:=coalesce(pol.voucher_expiry_days,30);
 if r.total_cents<=0 then raise exception 'TPV_REFUND_AMOUNT_INVALID';end if;
 insert into private.totus_tpv_promotions(source_refund,store_id,issued_cents,available_cents,minimum_cents,expires_at,settings_snapshot)
  values(r.id,sale.store_id,r.total_cents,r.total_cents,0,clock_timestamp()+make_interval(days=>days),jsonb_build_object('kind','refund','validDays',days,'drawerId',p_drawer))
  on conflict(source_refund) do nothing;
 select * into p from private.totus_tpv_promotions where source_refund=r.id;
 end if;
 return jsonb_build_object('code',p.code,'amountCents',p.available_cents,'issuedCents',p.issued_cents,'minimumCents',p.minimum_cents,'expiresAt',p.expires_at,'status',case when p.used_operation is not null then 'used' when p.available_cents=0 then 'cancelled' when p.expires_at<=clock_timestamp() then 'expired' else 'available' end);
end $function$;

create function public.totus_tpv_bind_refund_settlement(p_refund uuid,p_method text)
returns jsonb
language plpgsql
security definer
set search_path=''
as $function$
declare
 actor uuid:=auth.uid();
 r private.totus_tpv_refunds;
 days integer;
begin
 if actor is null or private.totus_can('ventas','edit') is not true then
  raise exception 'TPV_REFUND_FORBIDDEN';
 end if;
 if p_method is null or p_method not in ('cash','voucher') then
  raise exception 'TPV_REFUND_SETTLEMENT_INVALID';
 end if;
 select * into r from private.totus_tpv_refunds where id=p_refund and actor_id=actor;
 if not found then raise exception 'TPV_REFUND_NOT_FOUND'; end if;
 perform private.totus_tpv_authorize(r.scope,'sell');
 select * into r from private.totus_tpv_refunds where id=p_refund and actor_id=actor for update;
 if not found then raise exception 'TPV_REFUND_NOT_FOUND'; end if;
 if r.status<>'ready' or (r.settlement_method is not null and r.settlement_method<>p_method) then
  raise exception 'TPV_REFUND_SETTLEMENT_BOUND';
 end if;
 if r.settlement_method is null then
  if p_method='voucher' then
   select coalesce(voucher_expiry_days,30) into days from private.totus_tpv_return_policies
   where connection_id=(r.scope->>'connectionId')::uuid and shop_id=(r.scope->>'shopId')::bigint
     and drawer_id=(r.scope->>'drawerId')::uuid and voucher_enabled;
   if days is null then raise exception 'TPV_REFUND_VOUCHER_DISABLED';end if;
   if r.total_cents<=0 then raise exception 'TPV_REFUND_AMOUNT_INVALID';end if;
  end if;
  if p_method='cash' and r.total_cents>(private.totus_tpv_cash_summary(r.session_id)->>'availableCashCents')::bigint then
   raise exception 'TPV_REFUND_CASH_INSUFFICIENT';
  end if;
  update private.totus_tpv_refunds set settlement_method=p_method,settlement_voucher_days=days
   where id=r.id returning * into r;
 end if;
 return jsonb_build_object('id',r.id,'method',r.settlement_method,'voucherExpiryDays',r.settlement_voucher_days);
end
$function$;
revoke all on function public.totus_tpv_bind_refund_settlement(uuid,text) from public, anon;
grant execute on function public.totus_tpv_bind_refund_settlement(uuid,text) to authenticated;
