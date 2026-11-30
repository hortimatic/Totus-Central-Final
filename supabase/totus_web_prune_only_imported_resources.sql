CREATE OR REPLACE FUNCTION public.totus_web_prune_obsolete(p_website text, p_apply boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  w private.totus_websites;
  last_job uuid;
  inspected_resources text[];
  removed jsonb := '{}'::jsonb;
  n bigint;
  r text;
  catalogue text[] := array['products','combinations','product_suppliers','stock_availables','specific_prices'];
begin
  if auth.uid() is null then raise exception 'Inicia sesion.'; end if;
  perform private.totus_api_admin();
  select * into strict w from private.totus_websites where key = p_website;
  if exists(select 1 from private.totus_web_import_jobs where website_key = w.key and state in ('running','paused')) then
    raise exception 'Termina o cancela la importacion activa antes de depurar.';
  end if;
  select id, resources into last_job, inspected_resources from private.totus_web_import_jobs
   where website_key = w.key and state = 'completed' order by created_at desc limit 1;
  if last_job is null then raise exception 'Aun no hay una importacion completada de esta web.'; end if;
  perform pg_advisory_xact_lock(hashtextextended('web-import:' || w.key, 0));
  foreach r in array catalogue loop
    if not coalesce(r = any(inspected_resources), false) then continue; end if;
    if p_apply then
      with d as (delete from private.totus_web_source_records
                  where website_key = w.key and resource = r and job_id <> last_job returning 1)
      select count(*) into n from d;
    else
      select count(*) into n from private.totus_web_source_records
       where website_key = w.key and resource = r and job_id <> last_job;
    end if;
    if n > 0 then removed := removed || jsonb_build_object(r, n); end if;
  end loop;
  if p_apply and removed <> '{}'::jsonb then
    insert into public.ops_audit_log(user_id,user_email,area,action,detail)
    values (auth.uid(), lower(auth.jwt()->>'email'), 'administracion', 'web_prune_obsolete',
            jsonb_build_object('website', w.key, 'removed', removed));
  end if;
  return jsonb_build_object(
    'website', w.key, 'applied', p_apply, 'obsolete', removed,
    'centralWithoutSource', (select count(*) from public.products p where p.source_website = w.key
       and not exists (select 1 from private.totus_web_source_records s
                        where s.website_key = w.key and s.resource = 'products' and s.source_id = p.source_id)));
end $function$;
