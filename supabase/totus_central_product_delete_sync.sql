begin;

-- Keep the product and its catalogue identities for historical tickets.
create or replace function private.totus_retire_catalogue_product(p_store uuid,p_id uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update public.products
 set details=coalesce(details,'{}'::jsonb)||jsonb_build_object('retiredFromCatalogue',true)
 where id=p_id and store_id=p_store and coalesce(details->>'retiredFromCatalogue','false')<>'true';
 if not found then return false;end if;
 update private.totus_tpv_local_catalogue
 set active=false,metadata=coalesce(metadata,'{}'::jsonb)||jsonb_build_object('retiredFromCatalogue',true),revision=revision+1
 where store_id=p_store and product_id=p_id;
 return true;
end $$;
revoke all on function private.totus_retire_catalogue_product(uuid,uuid) from public,anon,authenticated;

-- Refreshing the imported snapshot cannot re-list a withdrawn product.
create or replace function private.totus_keep_product_retired()
returns trigger language plpgsql set search_path='' as $$
begin
 if old.details->>'retiredFromCatalogue'='true' then
  new.details:=coalesce(new.details,'{}'::jsonb)||jsonb_build_object('retiredFromCatalogue',true);
 end if;
 return new;
end $$;
drop trigger if exists totus_keep_product_retired on public.products;
create trigger totus_keep_product_retired before update of details on public.products
 for each row execute function private.totus_keep_product_retired();

create or replace function private.totus_keep_catalogue_item_retired()
returns trigger language plpgsql set search_path='' as $$
 declare flags jsonb;
 begin
 select p.details into flags from public.products p where p.id=new.product_id and p.store_id=new.store_id;
 if flags->>'retiredFromCatalogue'='true' then
  new.active:=false;
  new.metadata:=coalesce(new.metadata,'{}'::jsonb)||jsonb_build_object('retiredFromCatalogue',true);
 end if;
 if flags->>'webDeleted'='true' then
  new.active:=false;
  new.metadata:=coalesce(new.metadata,'{}'::jsonb)||jsonb_build_object('webDeleted',true);
 else
  new.metadata:=new.metadata-'webDeleted';
 end if;
 return new;
end $$;
drop trigger if exists totus_keep_catalogue_item_retired on private.totus_tpv_local_catalogue;
create trigger totus_keep_catalogue_item_retired before insert or update of active,metadata on private.totus_tpv_local_catalogue
 for each row execute function private.totus_keep_catalogue_item_retired();
revoke all on function private.totus_keep_product_retired() from public,anon,authenticated;
revoke all on function private.totus_keep_catalogue_item_retired() from public,anon,authenticated;

create or replace function private.totus_apply_web_catalogue_removal()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 update private.totus_tpv_local_catalogue
 set active=false,metadata=coalesce(metadata,'{}'::jsonb)||jsonb_build_object('webDeleted',true),revision=revision+1
 where store_id=new.store_id and product_id=new.id and (active is true or metadata->>'webDeleted' is distinct from 'true');
 return new;
end $$;
drop trigger if exists totus_apply_web_catalogue_removal on public.products;
create trigger totus_apply_web_catalogue_removal after insert or update of details on public.products
 for each row when (new.details->>'webDeleted'='true') execute function private.totus_apply_web_catalogue_removal();
revoke all on function private.totus_apply_web_catalogue_removal() from public,anon,authenticated;

update private.totus_tpv_local_catalogue c
 set active=false,metadata=coalesce(c.metadata,'{}'::jsonb)||jsonb_build_object('webDeleted',true),revision=c.revision+1
 from public.products p where p.id=c.product_id and p.store_id=c.store_id and p.details->>'webDeleted'='true'
 and (c.active is true or c.metadata->>'webDeleted' is distinct from 'true');

create or replace function public.totus_central_product_delete(p_store uuid,p_id uuid,p_request uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 snapshot jsonb;
 destination private.totus_websites;
 result jsonb;
 intent jsonb:=jsonb_build_object('store',p_store,'kind','products','action','retire','id',p_id);
 prior private.totus_local_workspace_requests;
begin
 if actor is null or p_store is null or p_id is null or p_request is null
 or not exists(select 1 from public.profiles where id=actor and active)
 or private.totus_can('productos','delete') is not true
 or private.totus_local_store_access(p_store) is not true
 then raise exception 'No tienes permiso para eliminar este producto.';end if;

 perform pg_advisory_xact_lock(hashtextextended('native-workspace:'||p_request::text,0));
 select * into prior from private.totus_local_workspace_requests where id=p_request;
 if found then
  if prior.actor_id<>actor or prior.intent<>intent then raise exception 'La solicitud ya contiene otros datos.';end if;
  return prior.result;
 end if;
 perform 1 from public.products where id=p_id and store_id=p_store for update;
 if not found then raise exception 'El producto no pertenece a esta tienda o ya no existe.';end if;
 snapshot:=private.totus_central_product_snapshot(p_store,p_id);
 if snapshot->>'source_id' is not null then
  select * into destination from private.totus_websites
  where key=snapshot->>'source_website' and business_id=p_store and status<>'retired' for key share;
  if not found then raise exception 'La ficha no tiene un vínculo válido con la web de esta tienda.';end if;
 end if;
 if not private.totus_retire_catalogue_product(p_store,p_id) then raise exception 'El producto ya está retirado del catálogo.';end if;

 result:=jsonb_build_object('id',p_id,'storeId',p_store,'deleted',true,'queued',case when destination.key is null then 0 else 1 end);
 if destination.key is not null then
  insert into private.totus_central_product_sync_queue(
   request_id,actor_id,store_id,product_id,website_key,before_snapshot,desired_snapshot,changes,destination)
  values(p_request,actor,p_store,p_id,destination.key,snapshot,
   jsonb_build_object('id',p_id,'store_id',p_store,'removed',true),
   jsonb_build_object('lifecycle','delete'),
   jsonb_build_object('origin',destination.origin,'connectionId',destination.connection_id));
 end if;
 insert into private.totus_local_workspace_requests(id,actor_id,store_id,intent,result)
 values(p_request,actor,p_store,intent,result);
 return result;
end $$;

revoke all on function public.totus_central_product_delete(uuid,uuid,uuid) from public,anon;
grant execute on function public.totus_central_product_delete(uuid,uuid,uuid) to authenticated;

-- The web worker calls this only after an authenticated, exact-ID read proves
-- absence. No user-facing RPC can mark a web item as removed.
create or replace function public.totus_central_accept_web_product_absence(
 p_store uuid,p_website text,p_connection uuid,p_remote_id bigint
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 target uuid;
 retired boolean;
begin
 if p_remote_id is null or p_remote_id<1 or not exists(
  select 1 from private.totus_websites
  where key=p_website and business_id=p_store and connection_id=p_connection and status='active'
  for key share
 ) then raise exception 'La confirmación no pertenece a una web activa de la tienda.';end if;

 select p.id into strict target from public.products p
 where p.store_id=p_store and p.source_website=p_website and p.source_id=p_remote_id
 for update;
 retired:=private.totus_retire_catalogue_product(p_store,target);
 return jsonb_build_object('storeId',p_store,'productId',target,'remoteId',p_remote_id,'retired',retired);
exception when no_data_found then
 return jsonb_build_object('storeId',p_store,'remoteId',p_remote_id,'retired',false);
end $$;
revoke all on function public.totus_central_accept_web_product_absence(uuid,text,uuid,bigint) from public,anon,authenticated;
grant execute on function public.totus_central_accept_web_product_absence(uuid,text,uuid,bigint) to service_role;
commit;
