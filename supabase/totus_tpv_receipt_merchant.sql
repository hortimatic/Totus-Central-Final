-- Extend the existing authorized receipt settings without changing their write scope.
do $migration$
declare
 target regprocedure;
 original text;
 revised text;
 fields constant text := '''merchantName'',''merchantAddress'',''merchantCity'',''merchantRegistration'',''merchantPhone''';
 list_start constant text := 'array[''titleAlign'',''footerAlign'',''titleSize'',''giftTitle'',''returnTitle'',''title''';
 validation_start constant text := '(e.key in (''titleAlign'',''footerAlign'') and';
begin
 foreach target in array array[
  'public.totus_tpv_workspace_preferences(uuid,bigint,uuid,jsonb)'::regprocedure,
  'public.totus_tpv_ticket_setup(uuid,jsonb,bigint)'::regprocedure
 ] loop
  original := pg_get_functiondef(target);
  if strpos(original, list_start)=0 or strpos(original, validation_start)=0 then
   raise exception 'Unexpected receipt settings definition: %', target;
  end if;
  revised := replace(original,list_start,'array['||fields||','||substring(list_start from 7));
  revised := replace(revised,validation_start,
   '(e.key in ('||fields||') and (jsonb_typeof(e.value) is distinct from ''string'' or char_length(e.value#>>''{}'')>120 or (e.value#>>''{}'') ~ ''[[:cntrl:]]'')) or '||validation_start);
  execute revised;
 end loop;
end
$migration$;
