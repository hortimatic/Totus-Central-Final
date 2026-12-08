-- Sesión B2B recordada por proveedora (webs con captcha, p. ej. Vaperalia).
-- Se guarda cifrada en Vault con el mismo esquema que las contraseñas de APIs
-- ('totus_b2b_pass:<dominio>'). Solo la Edge Function (service_role) puede leerla o escribirla.
-- Caduca a los 14 días; además, la Edge la borra en cuanto deja de dar acceso.
CREATE OR REPLACE FUNCTION public.totus_supplier_b2b_session(p_action text, p_domain text, p_cookie text DEFAULT NULL)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'vault'
AS $function$
DECLARE
  v_dom text := regexp_replace(lower(trim(coalesce(p_domain, ''))), '^https?://(?:www\.)?|/.*$', '', 'g');
  v_name text;
  v_cookie text;
BEGIN
  IF v_dom = '' OR position('.' in v_dom) = 0 THEN
    RAISE EXCEPTION 'Dominio no válido.';
  END IF;
  v_name := 'totus_b2b_session:' || v_dom;
  IF p_action = 'get' THEN
    SELECT decrypted_secret INTO v_cookie FROM vault.decrypted_secrets
    WHERE name = v_name AND created_at > now() - interval '14 days' LIMIT 1;
    RETURN coalesce(v_cookie, '');
  ELSIF p_action = 'set' THEN
    v_cookie := left(regexp_replace(coalesce(p_cookie, ''), '[\r\n]', '', 'g'), 4000);
    IF length(trim(v_cookie)) = 0 THEN RAISE EXCEPTION 'Sesión vacía.'; END IF;
    DELETE FROM vault.secrets WHERE name = v_name;
    PERFORM vault.create_secret(v_cookie, v_name, 'Supplier B2B session for ' || v_dom);
    RETURN 'ok';
  ELSIF p_action = 'clear' THEN
    DELETE FROM vault.secrets WHERE name = v_name;
    RETURN 'ok';
  END IF;
  RAISE EXCEPTION 'Acción no válida.';
END;
$function$;

REVOKE ALL ON FUNCTION public.totus_supplier_b2b_session(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.totus_supplier_b2b_session(text, text, text) TO service_role;

-- Al borrar un acceso B2B en APIs se borra también su sesión recordada.
CREATE OR REPLACE FUNCTION public.totus_delete_supplier_b2b_account(p_domain text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'vault'
AS $function$
DECLARE
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_dom text := regexp_replace(lower(trim(coalesce(p_domain, ''))), '^https?://(?:www\.)?|/.*$', '', 'g');
BEGIN
  IF auth.uid() IS NULL OR v_email = '' THEN
    RAISE EXCEPTION 'Sesión autenticada requerida.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.team_members tm
    WHERE lower(tm.email) = v_email AND tm.active = true AND tm.role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Solo administración puede eliminar accesos B2B.';
  END IF;
  DELETE FROM public.totus_supplier_b2b_accounts WHERE domain = v_dom;
  DELETE FROM vault.secrets WHERE name IN ('totus_b2b_pass:' || v_dom, 'totus_b2b_session:' || v_dom);
  RETURN jsonb_build_object('ok', true);
END;
$function$;
