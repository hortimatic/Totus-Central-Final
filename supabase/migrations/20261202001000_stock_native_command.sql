-- Independent command journal RPC for the Stock module.
-- Authorizes strictly via active profile, productos:edit permission, and active website/connection.
-- Does not require TPV drawers, TPV sessions, TPV assignments, or ventas/cajas permissions.

begin;

create or replace function public.totus_stock_native_command(
  p_action text,
  p_id uuid,
  p_scope jsonb,
  p_data jsonb default '{}'::jsonb
) returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
  r private.totus_tpv_native_commands;
  won boolean := false;
  command_name text;
  v_email text;
  v_store_id uuid;
  v_conn_id uuid;
  v_rev bigint;
begin
  if p_action not in ('claim', 'get', 'complete', 'uncertain')
    or p_id is null
    or jsonb_typeof(p_scope) is distinct from 'object'
    or jsonb_typeof(p_data) is distinct from 'object' then
    raise exception 'STOCK_NATIVE_REQUEST_INVALID';
  end if;

  select email into v_email
  from public.profiles
  where id = nullif(p_scope->>'actorId', '')::uuid
    and active;

  if v_email is null or not private.totus_module_can(v_email, 'productos', 'edit') then
    raise exception 'STOCK_FORBIDDEN';
  end if;

  v_store_id := nullif(p_scope->>'storeId', '')::uuid;
  v_conn_id := nullif(p_scope->>'connectionId', '')::uuid;
  v_rev := nullif(p_scope->>'connectionRevision', '')::bigint;

  if v_store_id is null or v_conn_id is null or v_rev is null or not exists (
    select 1
    from private.totus_websites w
    join private.totus_api_connections c on c.id = w.connection_id
    join public.ops_stores s on s.id = w.business_id and s.active
    where w.business_id = v_store_id
      and w.connection_id = v_conn_id
      and w.status = 'active'
      and c.enabled
      and c.real_data_authorized
      and c.protocol = 'prestashop'
      and c.revision = v_rev
      and c.verified_revision = c.revision
  ) then
    raise exception 'STOCK_STORE_FORBIDDEN';
  end if;

  select * into r from private.totus_tpv_native_commands where id = p_id;
  command_name := case when p_action = 'claim' then p_data->>'command' else r.command end;

  if command_name is distinct from 'stock.receive' then
    raise exception 'STOCK_NATIVE_REQUEST_INVALID';
  end if;

  if p_action = 'claim' then
    if jsonb_typeof(p_data->'payload') is distinct from 'object'
      or length(p_data::text) > 65536
      or (p_data - array['command', 'payload']) <> '{}'::jsonb then
      raise exception 'STOCK_NATIVE_REQUEST_INVALID';
    end if;

    insert into private.totus_tpv_native_commands(id, scope, command, payload)
    values (p_id, p_scope, 'stock.receive', p_data->'payload')
    on conflict(id) do nothing;
    won := found;
  end if;

  select * into r from private.totus_tpv_native_commands where id = p_id for update;
  if not found then
    return null;
  end if;

  if (r.scope->>'storeId' is distinct from p_scope->>'storeId'
      or r.scope->>'connectionId' is distinct from p_scope->>'connectionId')
    or (p_action = 'claim' and (r.command is distinct from 'stock.receive' or r.payload is distinct from p_data->'payload')) then
    raise exception 'STOCK_NATIVE_REQUEST_ALREADY_BOUND';
  end if;

  if p_action = 'complete' then
    if jsonb_typeof(p_data->'result') is distinct from 'object'
      or p_data->'result'->'verified' is distinct from 'true'::jsonb
      or p_data->'result'->>'native_reference' is null
      or length(p_data::text) > 262144 then
      raise exception 'STOCK_NATIVE_READBACK_REQUIRED';
    end if;
    if r.status = 'verified' and r.result is distinct from p_data->'result' then
      raise exception 'STOCK_NATIVE_RESULT_CHANGED';
    end if;
    update private.totus_tpv_native_commands
    set status = 'verified',
        result = p_data->'result',
        reason = null,
        updated_at = clock_timestamp()
    where id = p_id
    returning * into r;
  elsif p_action = 'uncertain' and r.status <> 'verified' then
    update private.totus_tpv_native_commands
    set status = 'uncertain',
        reason = 'STOCK_NATIVE_RESULT_UNCERTAIN',
        updated_at = clock_timestamp()
    where id = p_id
    returning * into r;
  end if;

  return jsonb_build_object(
    'id', r.id,
    'scope', r.scope,
    'command', r.command,
    'payload', r.payload,
    'status', r.status,
    'result', r.result,
    'won', won
  );
end $$;

revoke all on function public.totus_stock_native_command(text, uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.totus_stock_native_command(text, uuid, jsonb, jsonb) to service_role;

commit;
