CREATE OR REPLACE FUNCTION public.totus_central_product_catalogue_fast(p_store uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
 SET statement_timeout TO '30s'
AS $function$
declare
  v_items jsonb;
begin
  if auth.uid() is null or not exists(select 1 from public.profiles where id = auth.uid() and active)
     or (private.totus_can('productos','view') is not true and private.totus_can('pricing','view') is not true)
     or private.totus_local_store_access(p_store) is not true then
    raise exception 'No tienes acceso al catálogo de esta tienda.';
  end if;

  with v_agg as (
    select v.product_id,
           jsonb_agg(jsonb_build_object(
             'id', v.id,
             'product_id', v.product_id,
             'source_website', v.source_website,
             'source_id', v.source_id,
             'sku', v.sku,
             'name', v.name,
             'attributes', v.attributes,
             'pvp', v.pvp,
             'cost_net', v.cost_net,
             'active', v.active
           ) order by v.name) as variants
      from public.product_variants v
      join public.products p0 on p0.id = v.product_id
     where p0.store_id = p_store
     group by v.product_id
  ),
  c_agg as (
    select c.product_id,
           jsonb_agg(jsonb_build_object(
             'id', c.id,
             'product_id', c.product_id,
             'variant_id', c.variant_id,
             'reference', c.reference,
             'ean', c.ean,
             'price_cents', c.price_cents,
             'tax_basis_points', c.tax_basis_points,
             'stock', c.stock,
             'quantity_unit', c.quantity_unit,
             'active', c.active,
             'revision', c.revision
           ) order by c.reference) as catalogue
      from private.totus_tpv_local_catalogue c
     where c.store_id = p_store
     group by c.product_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id,
    'store_id', p.store_id,
    'source_website', p.source_website,
    'source_id', p.source_id,
    'sku', p.sku,
    'name', p.name,
    'product_type', p.product_type,
    'status', p.status,
    'current_pvp', p.current_pvp,
    'brand_id', p.brand_id,
    'supplier_id', p.supplier_id,
    'display_number', p.display_number,
    'created_at', p.created_at,
    'updated_at', p.updated_at,
    'image_url', (
      select btrim(image.value->>'url')
      from jsonb_array_elements(
        case when jsonb_typeof(p.details->'images') = 'array'
             then p.details->'images' else '[]'::jsonb end
      ) with ordinality as image(value, position)
      where btrim(image.value->>'url') ~* '^https?://'
      order by coalesce(image.value->'isCover' = 'true'::jsonb, false) desc, image.position
      limit 1
    ),
    'details', coalesce(ld.light_details, '{}'::jsonb),
    'variants', coalesce(va.variants, '[]'::jsonb),
    'catalogue', coalesce(ca.catalogue, '[]'::jsonb)
  )), '[]'::jsonb)
  into v_items
  from public.products p
  left join private.totus_product_light_details ld on ld.product_id = p.id
  left join v_agg va on va.product_id = p.id
  left join c_agg ca on ca.product_id = p.id
  where p.store_id = p_store
    and coalesce(p.details->>'webDeleted','false') <> 'true'
    and coalesce(p.details->>'retiredFromCatalogue','false') <> 'true'
    and p.id not in ('3d9ec537-baf5-49e8-9d61-453d92821542'::uuid, '9916c6a7-e9df-4817-bf46-556c83cb5b53'::uuid);

  return jsonb_build_object('storeId', p_store, 'items', v_items);
end $function$;
