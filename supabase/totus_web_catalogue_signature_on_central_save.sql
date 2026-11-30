CREATE OR REPLACE FUNCTION public.totus_central_sync_copied_web_product(p_store uuid, p_remote_id bigint, p_item jsonb, p_variants jsonb DEFAULT '[]'::jsonb, p_source_store uuid DEFAULT NULL::uuid, p_source_product uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 actor uuid := auth.uid();
 v_website text;
 v_job_id uuid;
 v_catalogue_binding uuid;
 v_name text;
 v_sku text;
 v_ean text;
 v_active boolean;
 v_net numeric;
 v_tax_group text;
 v_tax_rate numeric := 21.0;
 v_tax_bp integer := 2100;
 v_gross_cents bigint;
 v_brand_id uuid;
 v_supplier_id uuid;
 v_prod_id uuid;
 v_display bigint;
 v_details jsonb;
 v_var jsonb;
 v_var_remote_id bigint;
 v_var_id uuid;
 v_var_sku text;
 v_var_ean text;
 v_var_impact numeric;
 v_var_cost numeric;
 v_var_net numeric;
 v_var_gross_cents bigint;
 v_var_attrs jsonb;
 v_var_name text;
 v_var_count integer := 0;
 v_default_var_uuid text := null;
 v_default_comb_remote text;
 v_existing_stock numeric;
 v_existing_rev bigint;
 v_es_country_id text;
 v_opt_val jsonb;
 v_opt_id text;
 v_opt_row jsonb;
 v_grp_row jsonb;
 v_grp_name text;
 v_val_name text;
 v_clean_keys text[] := ARRAY['__central','__native','__sourceWebsite','__sourceProductId','__sourceVariantId','__language_ids','__primary_language_id','__language_names','__localized','__attributes','__attributeNames','__stock'];
begin
 if actor is null or not exists(select 1 from public.profiles where id = actor and active)
    or (private.totus_can('productos', 'create') is not true and private.totus_can('productos', 'edit') is not true)
    or private.totus_local_store_access(p_store) is not true then
  raise exception 'No tienes permiso para sincronizar productos en esta tienda.';
 end if;

 if p_remote_id is null or p_remote_id < 1 or jsonb_typeof(p_item) is distinct from 'object' then
  raise exception 'Datos del producto remoto no válidos.';
 end if;

 if coalesce(p_item->>'id', p_remote_id::text) <> p_remote_id::text then
  raise exception 'El identificador remoto no coincide con la ficha recibida.';
 end if;

 select w.key into v_website
 from private.totus_websites w
 where w.business_id = p_store and w.status = 'active'
 order by w.key
 limit 1;

 if v_website is null then
  raise exception 'La tienda seleccionada no tiene una web activa asociada.';
 end if;

 -- Use the same lock order as the signed catalogue receiver.
 perform pg_advisory_xact_lock(hashtextextended('web-products:'||v_website,0));
 perform pg_advisory_xact_lock(hashtextextended('web-import:'||v_website,0));
 select b.id into v_catalogue_binding
 from private.totus_catalogue_bindings b
 join private.totus_api_connections c on c.id=b.connection_id and c.revision=b.connection_revision
 where b.website_key=v_website and b.store_id=p_store and b.enabled
 and b.source_signature=private.totus_web_native_source_signature(v_website)
 for update of b;
 perform pg_advisory_xact_lock(hashtextextended('sync-copied-web-product:' || v_website || ':' || p_remote_id::text, 0));

 select j.id into v_job_id
 from private.totus_web_import_jobs j
 where j.website_key = v_website
 order by j.created_at desc
 limit 1;

 if v_job_id is null then
  v_job_id := gen_random_uuid();
  insert into private.totus_web_import_jobs(
    id, website_key, actor_id, connection_revision, resources, state
  ) values (
    v_job_id, v_website, actor, 1, array['products'], 'completed'
  );
 end if;

 insert into private.totus_web_source_records(website_key, resource, source_id, data, job_id)
 values (v_website, 'products', p_remote_id, p_item - v_clean_keys, v_job_id)
 on conflict (website_key, resource, source_id)
 do update set data = excluded.data, job_id = excluded.job_id, imported_at = now();

 update private.totus_web_source_counters
 set revision = revision + 1,
     records = (select count(*) from private.totus_web_source_records where website_key = v_website and resource = 'products')
 where website_key = v_website and resource = 'products';

 if jsonb_typeof(p_item->'name') = 'array' then
  select coalesce(
    (select elem->>'value' from jsonb_array_elements(p_item->'name') elem where btrim(coalesce(elem->>'value','')) <> '' order by (elem->>'id')::int desc limit 1),
    'Producto #' || p_remote_id::text
  ) into v_name;
 elsif jsonb_typeof(p_item#>'{name,language}') = 'array' then
  select coalesce(
    (select elem->>'value' from jsonb_array_elements(p_item#>'{name,language}') elem where btrim(coalesce(elem->>'value','')) <> '' limit 1),
    'Producto #' || p_remote_id::text
  ) into v_name;
 else
  v_name := coalesce(nullif(btrim(p_item->>'name'), ''), 'Producto #' || p_remote_id::text);
 end if;

 v_sku := coalesce(btrim(p_item->>'reference'), '');
 v_ean := coalesce(btrim(p_item->>'ean13'), '');
 v_active := coalesce(p_item->>'active', '0') = '1';
 v_net := coalesce(nullif(regexp_replace(coalesce(p_item->>'price', '0'), ',', '.', 'g'), '')::numeric, 0);
 v_tax_group := coalesce(nullif(btrim(p_item->>'id_tax_rules_group'), ''), '0');

 if v_tax_group = '0' then
  v_tax_rate := 0;
  v_tax_bp := 0;
 else
  select r.source_id::text into v_es_country_id
  from private.totus_web_source_records r
  where r.website_key = v_website and r.resource = 'countries'
    and upper(coalesce(r.data->>'iso_code', '')) = 'ES'
  limit 1;

  if v_es_country_id is not null then
   select coalesce(nullif(tx.data->>'rate', '')::numeric, 21.0) into v_tax_rate
   from private.totus_web_source_records tr
   join private.totus_web_source_records tx
     on tx.website_key = v_website and tx.resource = 'taxes'
    and tx.source_id::text = tr.data->>'id_tax'
   where tr.website_key = v_website and tr.resource = 'tax_rules'
     and tr.data->>'id_tax_rules_group' = v_tax_group
     and tr.data->>'id_country' = v_es_country_id
   order by tr.source_id asc
   limit 1;
  end if;
  v_tax_rate := coalesce(v_tax_rate, 21.0);
  v_tax_bp := greatest(0, least(10000, round(v_tax_rate * 100)::integer));
 end if;

 v_gross_cents := greatest(0, round(v_net * (1.0 + v_tax_bp::numeric / 10000.0) * 100.0)::bigint);

 if coalesce(p_item->>'id_manufacturer', '0') ~ '^[1-9][0-9]*$' then
  select b.id into v_brand_id
  from public.brands b
  where b.store_id = p_store and b.source_website = v_website and b.source_id = (p_item->>'id_manufacturer')::bigint
  limit 1;
 end if;

 if coalesce(p_item->>'id_supplier', '0') ~ '^[1-9][0-9]*$' then
  select s.id into v_supplier_id
  from public.ops_suppliers s
  where s.store_id = p_store and s.source_website = v_website and s.source_id = (p_item->>'id_supplier')::bigint
  limit 1;
 end if;

 select p.id, p.details into v_prod_id, v_details
 from public.products p
 where p.store_id = p_store
   and ((p.source_website = v_website and p.source_id = p_remote_id)
        or (p.source_website is null and v_sku <> '' and lower(btrim(p.sku)) = lower(v_sku)))
 order by (p.source_id = p_remote_id) desc nulls last
 limit 1
 for update;

 if jsonb_typeof(p_variants) = 'array' then
  v_var_count := jsonb_array_length(p_variants);
 end if;

 v_details := coalesce(v_details, '{}'::jsonb) || jsonb_build_object(
   'name', v_name,
   'reference', v_sku,
   'ean', v_ean,
   'active', v_active,
   'brandId', v_brand_id,
   'supplierId', v_supplier_id,
   'metadataWebsite', v_website,
   'sourceData', p_item - v_clean_keys
 );

 if v_prod_id is null then
  v_prod_id := gen_random_uuid();
  if not exists (select 1 from public.products where display_number = p_remote_id) then
   v_display := p_remote_id;
  elsif pg_get_serial_sequence('public.products', 'display_number') is not null then
   v_display := nextval(pg_get_serial_sequence('public.products', 'display_number'));
  else
   select coalesce(max(display_number), 0) + 1 into v_display from public.products;
  end if;

  insert into public.products(
    id, store_id, source_website, source_id, display_number,
    sku, name, product_type, status, current_pvp,
    brand_id, supplier_id, details, created_by, created_at, updated_at
  ) values (
    v_prod_id, p_store, v_website, p_remote_id, v_display,
    v_sku, v_name, case when v_var_count > 0 then 'variants' else 'simple' end,
    'ACEPTADO', round(v_gross_cents::numeric / 100.0, 2),
    v_brand_id, v_supplier_id, v_details, actor, now(), now()
  );
 else
  update public.products
  set source_website = v_website,
      source_id = p_remote_id,
      sku = v_sku,
      name = v_name,
      product_type = case when v_var_count > 0 then 'variants' else 'simple' end,
      current_pvp = round(v_gross_cents::numeric / 100.0, 2),
      brand_id = coalesce(v_brand_id, brand_id),
      supplier_id = coalesce(v_supplier_id, supplier_id),
      details = v_details,
      updated_at = now()
  where id = v_prod_id;
 end if;

 if v_var_count = 0 then
  select c.id, c.stock, c.revision into v_var_id, v_existing_stock, v_existing_rev
  from private.totus_tpv_local_catalogue c
  where c.store_id = p_store and c.product_id = v_prod_id and c.variant_id is null
  limit 1
  for update;

  insert into private.totus_tpv_local_catalogue(
    store_id, id, product_id, variant_id, name, reference, ean,
    price_cents, tax_basis_points, stock, quantity_unit, metadata, revision, active
  ) values (
    p_store, coalesce(v_var_id, v_prod_id), v_prod_id, null,
    v_name, v_sku, v_ean, v_gross_cents, v_tax_bp,
    coalesce(v_existing_stock, 0), 'unit',
    jsonb_strip_nulls(jsonb_build_object(
      'brandId', v_brand_id,
      'currency', 'EUR',
      'attributes', '{}'::jsonb,
      'sourceWebsite', v_website,
      'sourceProductId', p_remote_id,
      'sourceVariantId', 0
    )),
    coalesce(v_existing_rev, 0) + 1,
    v_active
  )
  on conflict (store_id, id) do update set
    name = excluded.name,
    reference = excluded.reference,
    ean = excluded.ean,
    price_cents = excluded.price_cents,
    tax_basis_points = excluded.tax_basis_points,
    metadata = private.totus_tpv_local_catalogue.metadata || excluded.metadata,
    revision = private.totus_tpv_local_catalogue.revision + 1,
    active = excluded.active;
 else
  update private.totus_tpv_local_catalogue
  set active = false, revision = revision + 1
  where store_id = p_store and product_id = v_prod_id and variant_id is null;

  v_default_comb_remote := coalesce(nullif(p_item->>'id_default_combination', ''), nullif(p_item->>'cache_default_attribute', ''));

  for v_var in select value from jsonb_array_elements(p_variants) loop
   if coalesce(v_var->>'id', '') !~ '^[1-9][0-9]*$' then continue; end if;
   v_var_remote_id := (v_var->>'id')::bigint;

   insert into private.totus_web_source_records(website_key, resource, source_id, data, job_id)
   values (v_website, 'combinations', v_var_remote_id, v_var - v_clean_keys, v_job_id)
   on conflict (website_key, resource, source_id)
   do update set data = excluded.data, job_id = excluded.job_id, imported_at = now();

   v_var_attrs := '{}'::jsonb;
   if jsonb_typeof(v_var->'__attributes') = 'array' then
    for v_opt_val in select value from jsonb_array_elements(v_var->'__attributes') loop
     if btrim(coalesce(v_opt_val->>'group', '')) <> '' and btrim(coalesce(v_opt_val->>'value', '')) <> '' then
      v_var_attrs := v_var_attrs || jsonb_build_object(btrim(v_opt_val->>'group'), btrim(v_opt_val->>'value'));
     end if;
    end loop;
   end if;
   if v_var_attrs = '{}'::jsonb and jsonb_typeof(v_var#>'{associations,product_option_values}') = 'array' then
    for v_opt_val in select value from jsonb_array_elements(v_var#>'{associations,product_option_values}') loop
     v_opt_id := coalesce(v_opt_val->>'id', '');
     if v_opt_id ~ '^[1-9][0-9]*$' then
      select r.data into v_opt_row from private.totus_web_source_records r where r.website_key = v_website and r.resource = 'product_option_values' and r.source_id = v_opt_id::bigint;
      if v_opt_row is not null then
       select r.data into v_grp_row from private.totus_web_source_records r where r.website_key = v_website and r.resource = 'product_options' and r.source_id::text = v_opt_row->>'id_attribute_group';
       v_grp_name := coalesce(
         case when jsonb_typeof(v_grp_row->'name') = 'array' then v_grp_row->'name'->0->>'value' else v_grp_row->>'name' end,
         'Opción'
       );
       v_val_name := coalesce(
         case when jsonb_typeof(v_opt_row->'name') = 'array' then v_opt_row->'name'->0->>'value' else v_opt_row->>'name' end,
         '#' || v_opt_id
       );
       v_var_attrs := v_var_attrs || jsonb_build_object(v_grp_name, v_val_name);
      end if;
     end if;
    end loop;
   end if;
   if v_var_attrs = '{}'::jsonb then
    v_var_attrs := jsonb_build_object('Variante', '#' || v_var_remote_id::text);
   end if;

   select string_agg(key || ': ' || value, ' · ' order by key) into v_var_name from jsonb_each_text(v_var_attrs);
   v_var_sku := coalesce(btrim(v_var->>'reference'), '');
   v_var_ean := coalesce(btrim(v_var->>'ean13'), '');
   v_var_impact := coalesce(nullif(regexp_replace(coalesce(v_var->>'price', '0'), ',', '.', 'g'), '')::numeric, 0);
   v_var_cost := case when coalesce(btrim(v_var->>'wholesale_price'), '') ~ '^-?[0-9]+([.,][0-9]+)?$' then greatest(0, replace(btrim(v_var->>'wholesale_price'), ',', '.')::numeric) else null end;
   v_var_net := greatest(0, v_net + v_var_impact);
   v_var_gross_cents := greatest(0, round(v_var_net * (1.0 + v_tax_bp::numeric / 10000.0) * 100.0)::bigint);

   select pv.id into v_var_id
   from public.product_variants pv
   where pv.source_website = v_website and pv.source_id = v_var_remote_id
   limit 1;

   if v_var_id is null then
    v_var_id := gen_random_uuid();
    insert into public.product_variants(
      id, product_id, source_website, source_id, sku, name, attributes,
      cost_net, pvp, active, created_at
    ) values (
      v_var_id, v_prod_id, v_website, v_var_remote_id, v_var_sku,
      coalesce(v_var_name, 'Variante #' || v_var_remote_id::text), v_var_attrs,
      v_var_cost, round(v_var_gross_cents::numeric / 100.0, 2), v_active, now()
    );
   else
    update public.product_variants
    set product_id = v_prod_id,
        sku = v_var_sku,
        name = coalesce(v_var_name, name),
        attributes = v_var_attrs,
        cost_net = coalesce(v_var_cost, cost_net),
        pvp = round(v_var_gross_cents::numeric / 100.0, 2),
        active = v_active
    where id = v_var_id;
   end if;

   if v_default_comb_remote = v_var_remote_id::text or coalesce(v_var->>'default_on', '0') = '1' then
    v_default_var_uuid := v_var_id::text;
   elsif v_default_var_uuid is null then
    v_default_var_uuid := v_var_id::text;
   end if;

   select c.stock, c.revision into v_existing_stock, v_existing_rev
   from private.totus_tpv_local_catalogue c
   where c.store_id = p_store and c.variant_id = v_var_id
   limit 1
   for update;

   insert into private.totus_tpv_local_catalogue(
     store_id, id, product_id, variant_id, name, reference, ean,
     price_cents, tax_basis_points, stock, quantity_unit, metadata, revision, active
   ) values (
     p_store, v_var_id, v_prod_id, v_var_id,
     v_name || ' · ' || coalesce(v_var_name, '#' || v_var_remote_id::text),
     v_var_sku, v_var_ean, v_var_gross_cents, v_tax_bp,
     coalesce(
       case when coalesce(v_var#>>'{__stock,quantity}', '') ~ '^-?[0-9]+(\.[0-9]+)?$' then (v_var#>>'{__stock,quantity}')::numeric else null end,
       v_existing_stock,
       0
     ),
     'unit',
     jsonb_strip_nulls(jsonb_build_object(
       'brandId', v_brand_id,
       'currency', 'EUR',
       'attributes', v_var_attrs,
       'sourceWebsite', v_website,
       'sourceProductId', p_remote_id,
       'sourceVariantId', v_var_remote_id
     )),
     coalesce(v_existing_rev, 0) + 1,
     v_active
   )
   on conflict (store_id, id) do update set
     product_id = excluded.product_id,
     variant_id = excluded.variant_id,
     name = excluded.name,
     reference = excluded.reference,
     ean = excluded.ean,
     price_cents = excluded.price_cents,
     tax_basis_points = excluded.tax_basis_points,
     stock = excluded.stock,
     metadata = private.totus_tpv_local_catalogue.metadata || excluded.metadata,
     revision = private.totus_tpv_local_catalogue.revision + 1,
     active = excluded.active;
  end loop;

  if v_default_var_uuid is not null then
   update public.products
   set details = details || jsonb_build_object('defaultVariantId', v_default_var_uuid)
   where id = v_prod_id;
  end if;

  update private.totus_web_source_counters
  set revision = revision + 1,
      records = (select count(*) from private.totus_web_source_records where website_key = v_website and resource = 'combinations')
  where website_key = v_website and resource = 'combinations';
 end if;

 if p_source_store is not null and p_source_product is not null and p_source_store <> p_store and private.totus_local_store_access(p_source_store) then
  begin
   perform public.totus_store_product_link_save(p_source_store, p_source_product, p_store, v_prod_id, false);
  exception when others then
   null;
  end;
 end if;

 insert into private.totus_web_product_projection(website_key,source_id,product_id,source_hash,target_hash)
  values (v_website,p_remote_id,v_prod_id,'',md5(private.totus_web_product_target(v_prod_id)::text))
  on conflict (website_key,source_id) do update set product_id=excluded.product_id,target_hash=excluded.target_hash,conflict=false,updated_at=now();
 -- Advance an already verified binding only for this transaction's writes.
 -- The event worker verifies and extends the native pricing snapshot afterwards.
 if v_catalogue_binding is not null then
  update private.totus_catalogue_bindings
  set source_signature=private.totus_web_native_source_signature(v_website)
  where id=v_catalogue_binding;
 end if;
 return jsonb_build_object(
   'ok', true,
   'storeId', p_store,
   'productId', v_prod_id,
   'remoteId', p_remote_id
 );
end $function$;
