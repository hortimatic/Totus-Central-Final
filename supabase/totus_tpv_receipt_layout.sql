CREATE OR REPLACE FUNCTION public.totus_tpv_workspace_preferences(p_connection uuid, p_shop bigint, p_drawer uuid, p_preferences jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 actor uuid:=auth.uid();
 ctx jsonb;
 saved private.totus_tpv_workspace_preferences;
 display_defaults constant jsonb:='{"showPrices":true,"showStock":true,"showReferences":true,"beepOnAdd":false,"ticketNewestFirst":false,"returnToStart":false,"requireQuantity":false,"showTaxBreakdown":false,"layout":"balanced","priceMode":"gross","variantOrder":"name:asc","variantGrouping":"selector","titleAlign":"center","footerAlign":"left","titleSize":13,"giftTitle":"Ticket regalo","returnTitle":"Ticket de devolución"}';
 receipt_defaults constant jsonb:='{"title":"Justificante de compra","footer":"","fontFamily":"arial","fontSize":11,"dateFormat":"native","showLogo":true,"showBarcode":false,"showUnitPrice":false,"showUnitMeasure":false,"showLineTax":false,"showOperator":false,"showWebsite":false,"showAfterSale":false,"printAfterSale":false,"showOrderReference":true,"numberLines":false,"showCustomer":false,"showCustomerPhone":false,"showCustomerEmail":false,"showAddressComment":false,"showDeliveryAddress":false,"showCustomerCompany":false,"showCustomerExtra":false,"customerExtraField":"taxId","customerExtraLabel":"Dato fiscal","showReferences":true,"showAddress":true,"showPhone":true,"showPayments":true,"showDiscounts":true,"showDate":true,"showOriginalPrice":false,"showLineDiscount":false,"includeLineDiscountsInTotal":false,"showAttributes":true,"showPaymentReferences":false,"showVouchers":false,"showGiftDiscounts":false,"showOnlineTickets":false,"showGroupDiscount":false,"showDiscountedPrices":true}';
 cash_defaults constant jsonb:='{"denominations":[50000,20000,10000,5000,2000,1000,500,200,100,50,20,10,5,2,1]}';
 search_defaults constant jsonb:='{"fields":["reference","ean13","upc","name"],"numericKeyboard":false,"includeDisabledStock":false}';
 catalogue_defaults constant jsonb:='{"hideUnavailable":false,"excludedCategories":[],"extraDetails":false}';
 customer_defaults constant jsonb:='{"enabled":false,"showPrices":true,"showCustomer":false,"color":"#1773c9","fontSize":23}';
begin
 if actor is null then raise exception 'TPV_AUTH_REQUIRED';end if;
 ctx:=public.totus_tpv_context();
 if ctx->>'actorId' is distinct from actor::text or not exists(
  select 1 from jsonb_array_elements(ctx->'workstations') w where w->>'connectionId'=p_connection::text
   and w->>'shopId'=p_shop::text and w->>'drawerId'=p_drawer::text and w->>'canReconcile'='true')
 then raise exception 'TPV_WORKSPACE_PREFERENCES_FORBIDDEN';end if;
 select * into saved from private.totus_tpv_workspace_preferences
  where actor_id=actor and connection_id=p_connection and shop_id=p_shop and drawer_id=p_drawer;
 if p_preferences is not null then
  if jsonb_typeof(p_preferences) is distinct from 'object' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  if exists(select 1 from jsonb_each(p_preferences) e where e.key in ('viewMode','sortField','sortDirection') and jsonb_typeof(e.value) is distinct from 'string'
   or e.key='initialCategoryId' and jsonb_typeof(e.value) not in ('number','string')) then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  if jsonb_typeof(p_preferences) is distinct from 'object' or length(p_preferences::text)>4000
   or p_preferences-array['viewMode','initialCategoryId','columns','sortField','sortDirection','display','receipt','customerDisplay','cash','search','catalogue','stockPolicy','lineOptions','parking','taxPolicy']<>'{}'::jsonb
   or coalesce(p_preferences->>'viewMode',saved.view_mode,'grid') not in ('grid','compact','list','table')
   or coalesce(p_preferences->>'initialCategoryId',saved.initial_category_id::text,'0') !~ '^(0|[1-9][0-9]{0,9})$'
   or coalesce(p_preferences->>'initialCategoryId',saved.initial_category_id::text,'0')::bigint>2147483647
   or coalesce(p_preferences->>'sortField',saved.sort_field,'name') not in ('name','reference','stock','id','cost','manufacturer','supplier','price')
   or coalesce(p_preferences->>'sortDirection',saved.sort_direction,'asc') not in ('asc','desc')
   then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  if p_preferences?'columns' then
   if jsonb_typeof(p_preferences->'columns') is distinct from 'array' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if jsonb_array_length(p_preferences->'columns') not between 1 and 11 or not (p_preferences->'columns'?'name')
    or exists(select 1 from jsonb_array_elements(p_preferences->'columns') c where jsonb_typeof(c) is distinct from 'string'
     or c#>>'{}' not in ('photo','name','reference','barcode','stock','price','netPrice','manufacturer','supplier','cost','id'))
    or (select count(distinct c) from jsonb_array_elements(p_preferences->'columns') c)<>jsonb_array_length(p_preferences->'columns')
    then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  end if;
  if p_preferences?'display' then
   if jsonb_typeof(p_preferences->'display') is distinct from 'object' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if (p_preferences->'display')-array['showPrices','showStock','showReferences','beepOnAdd','ticketNewestFirst','returnToStart','requireQuantity','showTaxBreakdown','layout','priceMode','variantOrder','variantGrouping']<>'{}'::jsonb
    or exists(select 1 from jsonb_each(p_preferences->'display') e where e.key not in ('layout','priceMode','variantOrder','variantGrouping') and jsonb_typeof(e.value) is distinct from 'boolean'
     or e.key='layout' and (jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' not in ('balanced','catalogue','ticket'))
     or e.key='priceMode' and (jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' not in ('gross','net'))
     or e.key='variantOrder' and (jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' not in ('name:asc','name:desc','stock:asc','stock:desc','price:asc','price:desc','reference:asc','reference:desc'))
     or e.key='variantGrouping' and (jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' not in ('selector','expanded')))
    then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  end if;
  if p_preferences?'parking' then
   if not exists(select 1 from jsonb_array_elements(ctx->'workstations') w where w->>'connectionId'=p_connection::text and w->>'shopId'=p_shop::text and w->>'drawerId'=p_drawer::text and w->>'canSell'='true')
    or not private.totus_module_can((select email from public.profiles where id=actor),'ventas','create')
    or not private.totus_module_can((select email from public.profiles where id=actor),'cajas','create') then raise exception 'TPV_PARKING_FORBIDDEN';end if;
   if jsonb_typeof(p_preferences->'parking') is distinct from 'object' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if (p_preferences->'parking')-array['enabled','ttlDays']<>'{}'::jsonb or exists(select 1 from jsonb_each(p_preferences->'parking') e where e.key='enabled' and jsonb_typeof(e.value) is distinct from 'boolean' or e.key='ttlDays' and (jsonb_typeof(e.value) is distinct from 'number' or e.value::text not in ('0','1','7','15','30','90','365'))) then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  end if;
  if p_preferences?'taxPolicy' then
   if not private.totus_module_can((select email from public.profiles where id=actor),'productos','edit') then raise exception 'TPV_TAX_CHANGE_FORBIDDEN';end if;
   if jsonb_typeof(p_preferences->'taxPolicy') is distinct from 'object' or (p_preferences->'taxPolicy')-array['allowTaxChanges']<>'{}'::jsonb then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if exists(select 1 from jsonb_each(p_preferences->'taxPolicy') e where jsonb_typeof(e.value) is distinct from 'boolean') then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  end if;
  if p_preferences?'lineOptions' then
   if not private.totus_module_can((select email from public.profiles where id=actor),'ventas','edit') then raise exception 'TPV_PRICE_CHANGE_FORBIDDEN';end if;
   if jsonb_typeof(p_preferences->'lineOptions') is distinct from 'object' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if (p_preferences->'lineOptions')-array['allowPriceChanges','requireSaleNote','allowNameChanges']<>'{}'::jsonb or exists(select 1 from jsonb_each(p_preferences->'lineOptions') e where jsonb_typeof(e.value) is distinct from 'boolean') then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  end if;
  if p_preferences?'stockPolicy' then
   if not exists(select 1 from jsonb_array_elements(ctx->'workstations') w where w->>'connectionId'=p_connection::text and w->>'shopId'=p_shop::text and w->>'drawerId'=p_drawer::text and w->>'canSell'='true') then raise exception 'TPV_STOCK_POLICY_FORBIDDEN';end if;
   if jsonb_typeof(p_preferences->'stockPolicy') is distinct from 'object' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if (p_preferences->'stockPolicy')-array['allowOutOfStock']<>'{}'::jsonb or exists(select 1 from jsonb_each(p_preferences->'stockPolicy') e where jsonb_typeof(e.value) is distinct from 'boolean') then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  end if;
  if p_preferences?'customerDisplay' then
   if jsonb_typeof(p_preferences->'customerDisplay') is distinct from 'object' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if (p_preferences->'customerDisplay')-array['enabled','showPrices','showCustomer','color','fontSize']<>'{}'::jsonb
    or exists(select 1 from jsonb_each(p_preferences->'customerDisplay') e where
     e.key in ('enabled','showPrices','showCustomer') and jsonb_typeof(e.value) is distinct from 'boolean'
     or e.key='color' and (jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' !~ '^#[a-fA-F0-9]{6}$')
     or e.key='fontSize' and (jsonb_typeof(e.value) is distinct from 'number' or e.value::text !~ '^(1[4-9]|[23][0-9]|40)$'))
    then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  end if;
  if p_preferences?'cash' then
   if jsonb_typeof(p_preferences->'cash') is distinct from 'object' or (p_preferences->'cash')-array['denominations']<>'{}'::jsonb
   then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if p_preferences->'cash'?'denominations' then
    if jsonb_typeof(p_preferences->'cash'->'denominations') is distinct from 'array'
    then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
    if jsonb_array_length(p_preferences->'cash'->'denominations') not between 1 and 15
     or exists(select 1 from jsonb_array_elements(p_preferences->'cash'->'denominations') e
      where jsonb_typeof(e) is distinct from 'number' or e::text not in ('50000','20000','10000','5000','2000','1000','500','200','100','50','20','10','5','2','1'))
     or (select count(distinct e) from jsonb_array_elements(p_preferences->'cash'->'denominations') e)<>jsonb_array_length(p_preferences->'cash'->'denominations')
    then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   end if;
  end if;
  if p_preferences?'search' then
   if jsonb_typeof(p_preferences->'search') is distinct from 'object' or (p_preferences->'search')-array['fields','numericKeyboard','includeDisabledStock']<>'{}'::jsonb
    then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if p_preferences->'search'?'fields' then
    if jsonb_typeof(p_preferences->'search'->'fields') is distinct from 'array' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
    if jsonb_array_length(p_preferences->'search'->'fields') not between 1 and 5
     or exists(select 1 from jsonb_array_elements(p_preferences->'search'->'fields') e where jsonb_typeof(e) is distinct from 'string' or e#>>'{}' not in ('reference','ean13','upc','isbn','name'))
     or (select count(distinct e) from jsonb_array_elements(p_preferences->'search'->'fields') e)<>jsonb_array_length(p_preferences->'search'->'fields')
     then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   end if;
   if p_preferences->'search'?'includeDisabledStock' and jsonb_typeof(p_preferences->'search'->'includeDisabledStock') is distinct from 'boolean' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if p_preferences->'search'?'numericKeyboard' and jsonb_typeof(p_preferences->'search'->'numericKeyboard') is distinct from 'boolean' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  end if;
  if p_preferences?'catalogue' then
   if jsonb_typeof(p_preferences->'catalogue') is distinct from 'object' or (p_preferences->'catalogue')-array['hideUnavailable','excludedCategories','extraDetails']<>'{}'::jsonb
    or exists(select 1 from jsonb_each(p_preferences->'catalogue') e where e.key in ('hideUnavailable','extraDetails') and jsonb_typeof(e.value) is distinct from 'boolean')
    then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if p_preferences->'catalogue'?'excludedCategories' then
    if jsonb_typeof(p_preferences->'catalogue'->'excludedCategories') is distinct from 'array' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
    if jsonb_array_length(p_preferences->'catalogue'->'excludedCategories')>100
     or exists(select 1 from jsonb_array_elements(p_preferences->'catalogue'->'excludedCategories') e where case when jsonb_typeof(e)='number' and e::text ~ '^[1-9][0-9]{0,9}$' then (e::text)::numeric>2147483647 else true end)
     or (select count(distinct e) from jsonb_array_elements(p_preferences->'catalogue'->'excludedCategories') e)<>jsonb_array_length(p_preferences->'catalogue'->'excludedCategories')
     then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   end if;
  end if;
  if p_preferences?'receipt' then
   if jsonb_typeof(p_preferences->'receipt') is distinct from 'object' then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
   if (p_preferences->'receipt')-array['titleAlign','footerAlign','titleSize','giftTitle','returnTitle','title','footer','fontFamily','fontSize','dateFormat','showLogo','showBarcode','showUnitPrice','showUnitMeasure','showLineTax','showOperator','showWebsite','showAfterSale','printAfterSale','showOrderReference','numberLines','showCustomer','showCustomerPhone','showCustomerEmail','showAddressComment','showDeliveryAddress','showCustomerCompany','showCustomerExtra','customerExtraField','customerExtraLabel','showReferences','showAddress','showPhone','showPayments','showDiscounts','showDate','showOriginalPrice','showLineDiscount','includeLineDiscountsInTotal','showAttributes','showPaymentReferences','showVouchers','showGroupDiscount','showGiftDiscounts','showOnlineTickets','showDiscountedPrices']<>'{}'::jsonb
    or exists(select 1 from jsonb_each(p_preferences->'receipt') e where
      e.key in ('showLogo','showBarcode','showUnitPrice','showUnitMeasure','showLineTax','showOperator','showWebsite','showAfterSale','printAfterSale','showOrderReference','numberLines','showCustomer','showCustomerPhone','showCustomerEmail','showAddressComment','showDeliveryAddress','showCustomerCompany','showCustomerExtra','showReferences','showAddress','showPhone','showPayments','showDiscounts','showDate','showOriginalPrice','showLineDiscount','includeLineDiscountsInTotal','showAttributes','showPaymentReferences','showVouchers','showGroupDiscount','showGiftDiscounts','showOnlineTickets','showDiscountedPrices') and jsonb_typeof(e.value) is distinct from 'boolean'
      or e.key in ('title','footer','fontFamily','dateFormat','customerExtraField','customerExtraLabel') and jsonb_typeof(e.value) is distinct from 'string'
      or e.key='fontSize' and (jsonb_typeof(e.value) is distinct from 'number' or e.value::text !~ '^(1[0-6])$'))
    or (p_preferences->'receipt'?'title' and (length(btrim(p_preferences->'receipt'->>'title')) not between 1 and 80 or p_preferences->'receipt'->>'title' ~ '[[:cntrl:]]'))
    or (p_preferences->'receipt'?'footer' and (length(p_preferences->'receipt'->>'footer')>500 or translate(p_preferences->'receipt'->>'footer',E'\n\r\t','') ~ '[[:cntrl:]]'))
    or (p_preferences->'receipt'?'customerExtraField' and p_preferences->'receipt'->>'customerExtraField' not in ('taxId','company','comment'))
    or (p_preferences->'receipt'?'customerExtraLabel' and (length(btrim(p_preferences->'receipt'->>'customerExtraLabel')) not between 1 and 40 or p_preferences->'receipt'->>'customerExtraLabel' ~ '[[:cntrl:]]'))
    or (p_preferences->'receipt'?'fontFamily' and p_preferences->'receipt'->>'fontFamily' not in ('arial','monospace'))
    or (p_preferences->'receipt'?'dateFormat' and p_preferences->'receipt'->>'dateFormat' not in ('native','short','long'))
     or exists(select 1 from jsonb_each((p_preferences->'receipt')) e where
   (e.key in ('titleAlign','footerAlign') and (jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' not in ('left','center','right')))
   or (e.key='titleSize' and (jsonb_typeof(e.value) is distinct from 'number' or e.value::text !~ '^1[0-8]$'))
   or (e.key in ('giftTitle','returnTitle') and (jsonb_typeof(e.value) is distinct from 'string' or char_length(btrim(e.value#>>'{}')) not between 1 and 80 or (e.value#>>'{}') ~ '[[:cntrl:]]')))
  then raise exception 'TPV_WORKSPACE_PREFERENCES_INVALID';end if;
  end if;
  insert into private.totus_tpv_workspace_preferences(actor_id,connection_id,shop_id,drawer_id,view_mode,initial_category_id,catalogue_columns,sort_field,sort_direction,display_options,receipt_options,customer_display_options,cash_options,search_options,catalogue_options,stock_policy,line_options,parking_options,tax_policy)
   values(actor,p_connection,p_shop,p_drawer,coalesce(p_preferences->>'viewMode',saved.view_mode,'grid'),
    coalesce(p_preferences->>'initialCategoryId',saved.initial_category_id::text,'0')::bigint,
    coalesce(p_preferences->'columns',saved.catalogue_columns,'["photo","name","reference","stock","price"]'),
    coalesce(p_preferences->>'sortField',saved.sort_field,'name'),coalesce(p_preferences->>'sortDirection',saved.sort_direction,'asc'),
    display_defaults||coalesce(saved.display_options,'{}'::jsonb)||coalesce(p_preferences->'display','{}'),
    receipt_defaults||coalesce(saved.receipt_options,'{}'::jsonb)||coalesce(p_preferences->'receipt','{}'),
    customer_defaults||coalesce(saved.customer_display_options,'{}'::jsonb)||coalesce(p_preferences->'customerDisplay','{}'),
    cash_defaults||coalesce(saved.cash_options,'{}'::jsonb)||coalesce(p_preferences->'cash','{}'),
    search_defaults||coalesce(saved.search_options,'{}'::jsonb)||coalesce(p_preferences->'search','{}'),
    catalogue_defaults||coalesce(saved.catalogue_options,'{}'::jsonb)||coalesce(p_preferences->'catalogue','{}'),
    '{"allowOutOfStock":false}'::jsonb||coalesce(saved.stock_policy,'{}'::jsonb)||coalesce(p_preferences->'stockPolicy','{}'),
    '{"allowPriceChanges":false,"requireSaleNote":false,"allowNameChanges":false}'::jsonb||coalesce(saved.line_options,'{}'::jsonb)||coalesce(p_preferences->'lineOptions','{}'),
    '{"enabled":true,"ttlDays":0}'::jsonb||coalesce(saved.parking_options,'{}'::jsonb)||coalesce(p_preferences->'parking','{}'),
    '{"allowTaxChanges":false}'::jsonb||coalesce(saved.tax_policy,'{}'::jsonb)||coalesce(p_preferences->'taxPolicy','{}'))
   on conflict(actor_id,connection_id,shop_id,drawer_id) do update set view_mode=excluded.view_mode,
    initial_category_id=excluded.initial_category_id,catalogue_columns=excluded.catalogue_columns,
    sort_field=excluded.sort_field,sort_direction=excluded.sort_direction,display_options=excluded.display_options,receipt_options=excluded.receipt_options,customer_display_options=excluded.customer_display_options,cash_options=excluded.cash_options,search_options=excluded.search_options,catalogue_options=excluded.catalogue_options,stock_policy=excluded.stock_policy,line_options=excluded.line_options,parking_options=excluded.parking_options,tax_policy=excluded.tax_policy,updated_at=clock_timestamp();
  select * into saved from private.totus_tpv_workspace_preferences
   where actor_id=actor and connection_id=p_connection and shop_id=p_shop and drawer_id=p_drawer;
 end if;
 return jsonb_build_object('viewMode',coalesce(saved.view_mode,'grid'),'initialCategoryId',coalesce(saved.initial_category_id,0),
  'columns',coalesce(saved.catalogue_columns,'["photo","name","reference","stock","price"]'),
  'sortField',coalesce(saved.sort_field,'name'),'sortDirection',coalesce(saved.sort_direction,'asc'),
  'display',display_defaults||coalesce(saved.display_options,'{}'::jsonb),
  'receipt',receipt_defaults||coalesce(saved.receipt_options,'{}'::jsonb),
  'customerDisplay',customer_defaults||coalesce(saved.customer_display_options,'{}'::jsonb),
  'cash',cash_defaults||coalesce(saved.cash_options,'{}'::jsonb),'search',search_defaults||coalesce(saved.search_options,'{}'::jsonb),'stockPolicy','{"allowOutOfStock":false}'::jsonb||coalesce(saved.stock_policy,'{}'::jsonb),'lineOptions','{"allowPriceChanges":false,"requireSaleNote":false,"allowNameChanges":false}'::jsonb||coalesce(saved.line_options,'{}'::jsonb),'parking','{"enabled":true,"ttlDays":0}'::jsonb||coalesce(saved.parking_options,'{}'::jsonb),'catalogue',catalogue_defaults||coalesce(saved.catalogue_options,'{}'::jsonb),'taxPolicy','{"allowTaxChanges":false}'::jsonb||coalesce(saved.tax_policy,'{}'::jsonb));
end
$function$;

CREATE OR REPLACE FUNCTION public.totus_tpv_ticket_setup(p_drawer uuid, p_settings jsonb DEFAULT NULL::jsonb, p_revision bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=totus_tpv_internal.general_setup_authorized();base jsonb;saved private.totus_tpv_general_templates;value jsonb;key text;
 defaults constant jsonb:='{"title":"Justificante de compra","footer":"","fontFamily":"arial","fontSize":11,"dateFormat":"native","showLogo":true,"showBarcode":false,"showUnitPrice":false,"showUnitMeasure":false,"showLineTax":false,"showOperator":false,"showWebsite":false,"showAfterSale":false,"printAfterSale":false,"showOrderReference":true,"numberLines":false,"showCustomer":false,"showCustomerPhone":false,"showCustomerEmail":false,"showAddressComment":false,"showDeliveryAddress":false,"showCustomerCompany":false,"showCustomerExtra":false,"customerExtraField":"taxId","customerExtraLabel":"Dato fiscal","showAttributes":true,"showReferences":true,"showAddress":true,"showPhone":true,"showPayments":true,"showPaymentReferences":false,"showVouchers":false,"showGroupDiscount":false,"showGiftDiscounts":false,"showOnlineTickets":false,"showDiscountedPrices":true,"showDiscounts":true,"showDate":true,"showOriginalPrice":false,"showLineDiscount":false,"includeLineDiscountsInTotal":false,"titleAlign":"center","footerAlign":"left","titleSize":13,"giftTitle":"Ticket regalo","returnTitle":"Ticket de devolución"}';
begin
 base:=public.totus_tpv_general_setup(p_drawer,null,null);
 select * into saved from private.totus_tpv_general_templates where drawer_id=p_drawer;
 value:=defaults||coalesce(saved.receipt_options,'{}'::jsonb);
 if p_settings is not null then
  if (base->>'connected')::boolean then raise exception 'TPV_GENERAL_USE_CONNECTED_SETTINGS';end if;
  if jsonb_typeof(p_settings) is distinct from 'object' or length(p_settings::text)>6000 or p_settings-array['titleAlign','footerAlign','titleSize','giftTitle','returnTitle','title','footer','fontFamily','fontSize','dateFormat','showLogo','showBarcode','showUnitPrice','showUnitMeasure','showLineTax','showOperator','showWebsite','showAfterSale','printAfterSale','showOrderReference','numberLines','showCustomer','showCustomerPhone','showCustomerEmail','showAddressComment','showDeliveryAddress','showCustomerCompany','showCustomerExtra','customerExtraField','customerExtraLabel','showAttributes','showReferences','showAddress','showPhone','showPayments','showPaymentReferences','showVouchers','showGroupDiscount','showGiftDiscounts','showOnlineTickets','showDiscountedPrices','showDiscounts','showDate','showOriginalPrice','showLineDiscount','includeLineDiscountsInTotal']<>'{}'::jsonb or not(p_settings?&array['title','footer','fontFamily','fontSize','dateFormat','showLogo','showBarcode','showUnitPrice','showUnitMeasure','showLineTax','showOperator','showWebsite','showAfterSale','printAfterSale','showOrderReference','numberLines','showCustomer','showCustomerPhone','showCustomerEmail','showAddressComment','showDeliveryAddress','showCustomerCompany','showCustomerExtra','customerExtraField','customerExtraLabel','showAttributes','showReferences','showAddress','showPhone','showPayments','showPaymentReferences','showVouchers','showGroupDiscount','showGiftDiscounts','showOnlineTickets','showDiscountedPrices','showDiscounts','showDate','showOriginalPrice','showLineDiscount','includeLineDiscountsInTotal']) then raise exception 'TPV_RECEIPT_SETTINGS_INVALID';end if;
  foreach key in array array['showLogo','showBarcode','showUnitPrice','showUnitMeasure','showLineTax','showOperator','showWebsite','showAfterSale','printAfterSale','showOrderReference','numberLines','showCustomer','showCustomerPhone','showCustomerEmail','showAddressComment','showDeliveryAddress','showCustomerCompany','showCustomerExtra','showAttributes','showReferences','showAddress','showPhone','showPayments','showPaymentReferences','showVouchers','showGroupDiscount','showOnlineTickets','showGiftDiscounts','showDiscountedPrices','showDiscounts','showDate','showOriginalPrice','showLineDiscount','includeLineDiscountsInTotal'] loop if jsonb_typeof(p_settings->key) is distinct from 'boolean' then raise exception 'TPV_RECEIPT_SETTINGS_INVALID';end if;end loop;
  foreach key in array array['title','footer','fontFamily','dateFormat','customerExtraField','customerExtraLabel'] loop if jsonb_typeof(p_settings->key) is distinct from 'string' then raise exception 'TPV_RECEIPT_SETTINGS_INVALID';end if;end loop;
  if char_length(p_settings->>'title') not between 1 and 80 or btrim(p_settings->>'title')='' or btrim(p_settings->>'title')<>p_settings->>'title' or (p_settings->>'title')~'[[:cntrl:]]'
   or char_length(p_settings->>'footer')>500 or translate(p_settings->>'footer',chr(9)||chr(10)||chr(13),'')~'[[:cntrl:]]'
   or p_settings->>'fontFamily' not in ('arial','monospace') or p_settings->>'dateFormat' not in ('native','short','long')
   or jsonb_typeof(p_settings->'fontSize') is distinct from 'number' or p_settings->>'fontSize' not in ('10','11','12','13','14','15','16')
   or p_settings->>'customerExtraField' not in ('taxId','company','comment') or char_length(p_settings->>'customerExtraLabel') not between 1 and 40 or btrim(p_settings->>'customerExtraLabel')='' or btrim(p_settings->>'customerExtraLabel')<>p_settings->>'customerExtraLabel' or (p_settings->>'customerExtraLabel')~'[[:cntrl:]]'  or exists(select 1 from jsonb_each(p_settings) e where
   (e.key in ('titleAlign','footerAlign') and (jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' not in ('left','center','right')))
   or (e.key='titleSize' and (jsonb_typeof(e.value) is distinct from 'number' or e.value::text !~ '^1[0-8]$'))
   or (e.key in ('giftTitle','returnTitle') and (jsonb_typeof(e.value) is distinct from 'string' or char_length(btrim(e.value#>>'{}')) not between 1 and 80 or (e.value#>>'{}') ~ '[[:cntrl:]]')))
  then raise exception 'TPV_RECEIPT_SETTINGS_INVALID';end if;
  if saved.drawer_id is null then
   perform public.totus_tpv_general_setup(p_drawer,base->'settings',(base->>'revision')::bigint);
   select * into saved from private.totus_tpv_general_templates where drawer_id=p_drawer;
  end if;
  if p_settings<>value or saved.receipt_revision=0 then
   if p_revision is distinct from saved.receipt_revision then raise exception 'TPV_RECEIPT_SETTINGS_STALE';end if;
   update private.totus_tpv_general_templates set receipt_options=p_settings,receipt_revision=receipt_revision+1,receipt_updated_by=actor,receipt_updated_at=clock_timestamp() where drawer_id=p_drawer returning * into saved;
   value:=defaults||saved.receipt_options;
  end if;
 end if;
 return jsonb_build_object('drawerId',p_drawer,'settings',value,'revision',coalesce(saved.receipt_revision,0),'connected',(base->>'connected')::boolean);
end $function$;

create function public.totus_tpv_thermal_return(p_drawer uuid,p_sale uuid,p_refund uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $function$
declare
 station jsonb;
 sale private.totus_tpv_operations;
 r private.totus_tpv_refunds;
 serial private.totus_tpv_receipt_numbers;
begin
 if auth.uid() is null or private.totus_can('ventas','view') is not true then
  raise exception 'TPV_REFUND_FORBIDDEN';
 end if;
 select * into sale from private.totus_tpv_operations where id=p_sale and status='confirmed';
 if not found then raise exception 'TPV_REFUND_NOT_FOUND'; end if;
 select w into station from jsonb_array_elements(public.totus_tpv_context()->'workstations') w
 where w->>'drawerId'=p_drawer::text and w->>'connectionId'=sale.connection_id::text
   and w->>'shopId'=sale.shop_id::text and w->>'storeId'=sale.store_id::text;
 if station is null then raise exception 'TPV_REFUND_FORBIDDEN';end if;
 select * into r from private.totus_tpv_refunds where id=p_refund and sale_id=sale.id and status='confirmed';
 if not found then raise exception 'TPV_REFUND_NOT_FOUND';end if;
 select * into serial from private.totus_tpv_receipt_numbers where operation_id=r.id and kind='return';
 return jsonb_build_object('refundId',r.id,'totalCents',r.total_cents,'createdAt',r.updated_at,
  'ticketNumber',case when serial.number is null then null else jsonb_build_object('kind','return','number',serial.number,'prefix',serial.prefix,'label',serial.prefix||serial.number) end,
  'payments',case when exists(select 1 from private.totus_tpv_promotions p where p.source_refund=r.id) then jsonb_build_object('voucher',r.total_cents)
    else coalesce((select jsonb_object_agg(p.method,p.amount_cents) from private.totus_tpv_refund_payments p where p.refund_id=r.id),'{}'::jsonb) end,
  'items',coalesce((select jsonb_agg(jsonb_build_object('quantity',i->'quantity','amount',i->'amount_cents','detail',i->'detail_id') order by ord)
    from jsonb_array_elements(r.result->'items') with ordinality items(i,ord)),'[]'::jsonb));
end
$function$;
revoke all on function public.totus_tpv_thermal_return(uuid,uuid,uuid) from public,anon;
grant execute on function public.totus_tpv_thermal_return(uuid,uuid,uuid) to authenticated;
