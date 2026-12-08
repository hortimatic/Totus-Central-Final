-- Allow zona_ia in totus_record_activity so opening Sistema -> Zona IA never triggers pending activity banner
CREATE OR REPLACE FUNCTION public.totus_record_activity(p_area text, p_action text, p_reference text DEFAULT NULL::text, p_expected_actor text DEFAULT NULL::text, p_event uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  actor text;
  uid uuid = auth.uid();
  event_id uuid = coalesce(p_event, gen_random_uuid());
  perm_module text;
BEGIN
  SELECT lower(t.email) INTO actor
  FROM public.team_members t
  JOIN auth.users u ON lower(u.email) = lower(t.email)
  WHERE u.id = uid AND t.active
  LIMIT 1;

  IF p_expected_actor IS NOT NULL AND lower(p_expected_actor) IS DISTINCT FROM actor THEN
    RAISE EXCEPTION 'La sesión de actividad ha cambiado';
  END IF;
  IF actor IS NULL THEN
    RAISE EXCEPTION 'Sin acceso al registro de actividad';
  END IF;
  IF p_area NOT IN (
    'inicio','pricing','cajas','gastos','facturacion','documentos',
    'fiscalidad','informes','administracion','equipo','tareas',
    'recepciones','stock','clientes','proveedores','marcas','ventas',
    'productos','totustpv','configuracion','automatizaciones','apis','prestashop','zona_ia'
  ) OR p_action NOT IN (
    'abrir_modulo','abrir_seccion','consultar_documento','descarga_preparada',
    'aplicar_filtros','consultar_estado','error_operacion','acceso_denegado',
    'crear','actualizar','eliminar','guardar_configuracion','sincronizar','exportar'
  ) THEN
    RAISE EXCEPTION 'Actividad no válida';
  END IF;
  IF p_reference IS NOT NULL AND (length(p_reference) > 80 OR p_reference !~ '^[A-Za-z0-9_-]+$') THEN
    RAISE EXCEPTION 'Referencia no válida';
  END IF;

  perm_module := CASE p_area
    WHEN 'recepciones' THEN 'documentos'
    WHEN 'stock' THEN 'productos'
    WHEN 'clientes' THEN 'facturacion'
    WHEN 'proveedores' THEN 'gastos'
    WHEN 'marcas' THEN 'productos'
    WHEN 'apis' THEN 'configuracion'
    WHEN 'zona_ia' THEN 'configuracion'
    WHEN 'prestashop' THEN 'ventas'
    ELSE p_area
  END;

  IF p_action <> 'acceso_denegado' AND NOT private.totus_can(perm_module, 'view') THEN
    RAISE EXCEPTION 'Sin acceso a ese módulo';
  END IF;

  INSERT INTO public.ops_audit_log(user_id, user_email, area, action, detail)
  VALUES (
    uid,
    actor,
    p_area,
    p_action,
    jsonb_build_object('referencia', p_reference, 'origen', 'Interfaz Totus Central', 'evento', event_id)
  )
  ON CONFLICT DO NOTHING;

  IF NOT EXISTS (
    SELECT 1 FROM public.ops_audit_log
    WHERE detail->>'evento' = event_id::text
      AND user_id = uid
      AND area = p_area
      AND action = p_action
      AND detail = jsonb_build_object('referencia', p_reference, 'origen', 'Interfaz Totus Central', 'evento', event_id)
  ) THEN
    RAISE EXCEPTION 'El identificador de actividad ya está usado';
  END IF;
END;
$function$;
