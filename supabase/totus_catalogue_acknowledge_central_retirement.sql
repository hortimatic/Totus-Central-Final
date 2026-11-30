CREATE OR REPLACE FUNCTION public.totus_catalogue_delta_commit(p_binding uuid, p_product bigint, p_lease uuid, p_revision text, p_data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare b private.totus_catalogue_bindings;q private.totus_catalogue_pending;j private.totus_web_native_catalogue_jobs;entry private.totus_web_product_projection;v_product uuid;target jsonb;row_data jsonb;v_resource text;items jsonb;fingerprint text;old_fingerprint text;result jsonb;conflict boolean:=false;lang jsonb;old_claims text:=current_setting('request.jwt.claims',true);
begin
 b:=private.totus_catalogue_binding(p_binding);perform private.totus_catalogue_actor(b.actor_id,b.store_id);
 perform pg_advisory_xact_lock(hashtextextended('web-products:'||b.website_key,0));
 perform pg_advisory_xact_lock(hashtextextended('web-import:'||b.website_key,0));
 perform private.totus_catalogue_source_check(b.id);
 select * into strict q from private.totus_catalogue_pending where binding_id=b.id and product_id=p_product for update;
 if q.state<>'running' or q.lease is distinct from p_lease or q.lease_until<now() then raise exception 'La actualización ya no está reclamada.';end if;
 if q.revision<>p_revision then update private.totus_catalogue_pending set state='pending',lease=null,lease_until=null where binding_id=b.id and product_id=p_product;return jsonb_build_object('retry',true);end if;
 if exists(select 1 from private.totus_web_import_jobs where website_key=b.website_key and state in('running','paused')) or exists(select 1 from private.totus_web_native_catalogue_jobs where website_key=b.website_key and state in('running','paused')) then raise exception 'Hay una preparación manual en curso.';end if;
 select * into j from private.totus_web_native_catalogue_jobs where website_key=b.website_key and state='completed' and shop_id=b.shop_id and connection_revision=b.connection_revision order by created_at desc limit 1;
 if j.id is null or j.profile->>'installation_id' is distinct from b.installation_id::text then raise exception 'La instalación ha cambiado.';end if;
 if jsonb_typeof(p_data) is distinct from 'object' or octet_length(p_data::text)>8388608 or jsonb_typeof(p_data->'deleted') is distinct from 'boolean' then raise exception 'Lectura de cambio no válida.';end if;
 select d.fingerprint into old_fingerprint from private.totus_catalogue_delta_reads d where d.binding_id=b.id and d.product_id=p_product;
 if p_data->>'deleted'='true' then
  if (p_data->>'productId')::bigint is distinct from p_product then raise exception 'El producto eliminado no coincide.';end if;
  select p.id into v_product from public.products p where p.source_website=b.website_key and p.source_id=p_product and p.store_id=b.store_id for update;
  if v_product is not null then
   select * into entry from private.totus_web_product_projection where website_key=b.website_key and source_id=p_product for update;target:=private.totus_web_product_target(v_product);
   conflict:=(entry.target_hash is distinct from md5(target::text)) and not exists(
    select 1 from private.totus_central_product_sync_queue outgoing
    join public.products retired on retired.id=outgoing.product_id
    where outgoing.store_id=b.store_id and outgoing.website_key=b.website_key and outgoing.product_id=v_product
     and outgoing.changes->>'lifecycle'='delete' and outgoing.before_snapshot->>'source_id'=p_product::text
     and outgoing.status in ('pending','running','uncertain','completed')
     and retired.details->>'retiredFromCatalogue'='true'
   );
   if not conflict then
    update private.totus_tpv_local_catalogue set active=false,revision=revision+1 where store_id=b.store_id and product_id=v_product and active;
    update public.product_variants set active=false where product_id=v_product and active;
    update public.products set details=details||jsonb_build_object('webDeleted',true),updated_at=now() where id=v_product;
    update private.totus_web_product_projection set source_hash=md5('deleted:'||source_hash),target_hash=md5(private.totus_web_product_target(v_product)::text),updated_at=now() where website_key=b.website_key and source_id=p_product;
   end if;
  end if;
  fingerprint:='deleted';
 else
  if (p_data#>>'{product,id}')::bigint is distinct from p_product or jsonb_typeof(p_data->'combinations') is distinct from 'array' or jsonb_typeof(p_data->'stock') is distinct from 'array' or jsonb_typeof(p_data->'items') is distinct from 'array' then raise exception 'La lectura pertenece a otro producto.';end if;
  if exists(select 1 from jsonb_array_elements((p_data->'combinations')||(p_data->'stock')) x where coalesce(x->>'id','')!~'^[1-9][0-9]{0,14}$' or (x->>'id_product')::bigint is distinct from p_product) or exists(select 1 from jsonb_array_elements(p_data->'items') x where (x->>'product_id')::bigint is distinct from p_product or coalesce((x->>'preview_cents')::bigint,-1)<0) then raise exception 'La lectura contiene relaciones ajenas.';end if;
  if jsonb_array_length(p_data->'items')<>greatest(1,jsonb_array_length(p_data->'combinations')) or (select count(distinct (x->>'attribute_id')::bigint) from jsonb_array_elements(p_data->'items') x)<>jsonb_array_length(p_data->'items') then raise exception 'Faltan precios de las combinaciones.';end if;
  fingerprint:=md5(jsonb_build_object('metadataRevision',b.metadata_revision,'product',(p_data->'product')-array['date_upd','date_add'],'combinations',(select coalesce(jsonb_agg(value-array['date_upd','date_add'] order by (value->>'id')::bigint),'[]') from jsonb_array_elements(p_data->'combinations')),'stock',p_data->'stock','items',p_data->'items')::text);
  if fingerprint is distinct from old_fingerprint then
   lang:=p_data#>'{product,__i18n}';
   insert into private.totus_web_import_jobs(id,website_key,actor_id,connection_revision,resources,resource_index,imported,state,progress,language_context)
   values(p_lease,b.website_key,b.actor_id,b.connection_revision,array['products','combinations','stock_availables'],4,1+jsonb_array_length(p_data->'combinations')+jsonb_array_length(p_data->'stock'),'completed',jsonb_build_object('products',1,'combinations',jsonb_array_length(p_data->'combinations'),'stock_availables',jsonb_array_length(p_data->'stock')),lang);
   for v_resource,items in select * from (values ('products',jsonb_build_array(p_data->'product')),('combinations',p_data->'combinations'),('stock_availables',p_data->'stock')) x loop
    delete from private.totus_web_source_records r where r.website_key=b.website_key and r.resource=v_resource and r.data->>'id_product'=p_product::text and not exists(select 1 from jsonb_array_elements(items) x where x->>'id'=r.source_id::text);
    for row_data in select value from jsonb_array_elements(items) loop
     insert into private.totus_web_source_records(website_key,resource,source_id,data,job_id) values(b.website_key,v_resource,(row_data->>'id')::bigint,row_data,p_lease)
     on conflict(website_key,resource,source_id) do update set data=excluded.data,job_id=excluded.job_id,imported_at=now();
    end loop;
   end loop;
   delete from private.totus_web_native_catalogue_items where website_key=b.website_key and shop_id=b.shop_id and product_id=p_product;
   for row_data in select value from jsonb_array_elements(p_data->'items') loop
    insert into private.totus_web_native_catalogue_items(website_key,shop_id,product_id,attribute_id,data,job_id) values(b.website_key,b.shop_id,p_product,(row_data->>'attribute_id')::bigint,row_data,j.id);
   end loop;
   result:=private.totus_web_product_projection_selected(b.website_key,0,true,p_product,p_data->'profile');conflict:=(result->>'conflicts')::integer>0;
  end if;
 end if;
 if conflict then
  update private.totus_catalogue_pending set state='conflict',notice='La web y Central tienen cambios distintos. Revisa el producto antes de sustituir sus datos.',lease=null,lease_until=null,updated_at=now() where binding_id=b.id and product_id=p_product;
 else
  insert into private.totus_catalogue_delta_reads(binding_id,product_id,fingerprint,revision) values(b.id,p_product,fingerprint,p_revision) on conflict(binding_id,product_id) do update set fingerprint=excluded.fingerprint,revision=excluded.revision,read_at=now();
  delete from private.totus_catalogue_pending where binding_id=b.id and product_id=p_product;
  if fingerprint is distinct from old_fingerprint then update private.totus_catalogue_bindings set revision=revision+1,updated_at=now() where id=b.id;end if;
 end if;
 perform private.totus_catalogue_source_finish(b.id);
 perform set_config('request.jwt.claims',coalesce(old_claims,''),true);
 return jsonb_build_object('storeId',b.store_id,'changed',fingerprint is distinct from old_fingerprint,'conflict',conflict);
end $function$;
