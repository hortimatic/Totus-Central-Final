-- Registro de cada alta de producto desde la URL de un proveedor (totus-product-vision).
-- Sirve para medir aciertos de la IA y de las reglas, y para depurar casos concretos.
-- Solo escribe la Edge Function (service role). Lectura: administración.

create table if not exists public.product_ai_imports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  source_url text not null,
  source_host text not null,
  store_id text,
  prompt_version text not null,
  rules_version text not null,
  ai_model text,
  ai_status text not null,
  ai_error text,
  user_hints jsonb not null default '{}'::jsonb,
  ai_output jsonb,
  plan jsonb,
  fields jsonb,
  validation jsonb,
  elapsed_ms integer,
  photo_count integer,
  b2b_logged_in boolean not null default false,
  b2b jsonb,
  -- Lo que finalmente se guardó, para comparar con lo propuesto (lo rellena el navegador al guardar).
  saved_product_id text,
  saved_values jsonb,
  saved_at timestamptz
);

create index if not exists product_ai_imports_created_idx on public.product_ai_imports (created_at desc);
create index if not exists product_ai_imports_host_idx on public.product_ai_imports (source_host, created_at desc);

alter table public.product_ai_imports enable row level security;

revoke all on public.product_ai_imports from anon, authenticated;
grant select on public.product_ai_imports to authenticated;

drop policy if exists product_ai_imports_admin_read on public.product_ai_imports;
create policy product_ai_imports_admin_read on public.product_ai_imports
  for select to authenticated
  using (exists (
    select 1 from public.team_members tm
    where lower(tm.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and tm.active = true and tm.role = 'admin'
  ));

-- El navegador anota qué se guardó al final (solo su propia importación reciente).
create or replace function public.totus_product_ai_import_saved(p_import uuid, p_product text, p_values jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if auth.uid() is null then
    raise exception 'Sesión autenticada requerida.';
  end if;
  update public.product_ai_imports
     set saved_product_id = left(coalesce(p_product, ''), 64),
         saved_values = p_values,
         saved_at = now()
   where id = p_import
     and created_at > now() - interval '1 day'
     and (created_by is null or created_by = auth.uid());
  return jsonb_build_object('ok', found);
end;
$$;

revoke all on function public.totus_product_ai_import_saved(uuid, text, jsonb) from public, anon;
grant execute on function public.totus_product_ai_import_saved(uuid, text, jsonb) to authenticated;
