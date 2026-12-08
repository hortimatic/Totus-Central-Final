-- 1. Cancel stale duplicate/uncertain queue items from Dec 6-7 so the sync queue is clean
update private.totus_central_product_sync_queue
set status = 'cancelled',
    notice = 'Cola saneada: ficha duplicada o etapa previa resuelta.',
    lease_id = null,
    lease_actor = null,
    lease_until = null,
    updated_at = clock_timestamp()
where status in ('pending', 'uncertain')
  and created_at < '2026-12-08 00:00:00+00';

-- 2. Harden totus_central_bind_web_product against duplicate products_source_identity_unique crashes
CREATE OR REPLACE FUNCTION public.totus_central_bind_web_product(p_store uuid, p_product uuid, p_website text, p_remote_id bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_existing_id uuid;
  v_existing_name text;
begin
  if auth.uid() is not null and (
    private.totus_can('productos','edit') is not true
    or private.totus_local_store_access(p_store) is not true
  ) then
    raise exception 'No tienes permiso para vincular este producto.';
  end if;
  if p_store is null or p_product is null or p_website is null or p_remote_id is null or p_remote_id < 1 then
    raise exception 'Datos de vinculación no válidos.';
  end if;

  select id, name into v_existing_id, v_existing_name
  from public.products
  where source_website = p_website
    and source_id = p_remote_id
    and id <> p_product
  limit 1;

  if v_existing_id is not null then
    raise exception 'El producto web #% ya está vinculado a otra ficha en Central (%). Usa o edita esa ficha existente en lugar de duplicarla.', p_remote_id, coalesce(v_existing_name, v_existing_id::text);
  end if;

  update public.products
    set source_website = p_website,
        source_id = p_remote_id
  where id = p_product and store_id = p_store and (source_id is null or source_id = p_remote_id);
  if not found then
    raise exception 'No se pudo vincular el producto creado en la web.';
  end if;
  insert into private.totus_web_product_projection(website_key, source_id, product_id, source_hash, target_hash, conflict, updated_at)
  values (p_website, p_remote_id, p_product, 'pending-initial-sync', md5(private.totus_web_product_target(p_product)::text), false, now())
  on conflict (website_key, source_id) do update
    set product_id = excluded.product_id,
        target_hash = excluded.target_hash,
        conflict = false,
        updated_at = now();
  return jsonb_build_object('storeId', p_store, 'productId', p_product, 'website', p_website, 'remoteId', p_remote_id);
end
$function$;
