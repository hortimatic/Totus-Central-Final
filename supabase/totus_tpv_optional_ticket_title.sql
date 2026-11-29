do $migration$
declare
 target regprocedure;
 original text;
 revised text;
begin
 foreach target in array array[
  'public.totus_tpv_workspace_preferences(uuid,bigint,uuid,jsonb)'::regprocedure,
  'public.totus_tpv_ticket_setup(uuid,jsonb,bigint)'::regprocedure
 ] loop
  original := pg_get_functiondef(target);
  revised := replace(original,
    $old$length(btrim(p_preferences->'receipt'->>'title')) not between 1 and 80$old$,
    $new$length(btrim(p_preferences->'receipt'->>'title'))>80$new$);
  revised := replace(revised,
    $old$char_length(p_settings->>'title') not between 1 and 80 or btrim(p_settings->>'title')=''$old$,
    $new$char_length(p_settings->>'title')>80$new$);
  if revised=original then raise exception 'Unexpected ticket title validation: %',target;end if;
  execute revised;
 end loop;
end
$migration$;
