import {centralProductChanges,centralProductEditPayload,verifyCentralProductEdit} from './central-product-edit.js?v=add8587a5aea92a3f5a38de36d58b7b62f2b3bed';
import {centralProductRecord,centralCombinationRecord,centralDefaultCatalogue} from './central-product-adapter.js?v=add8587a5aea92a3f5a38de36d58b7b62f2b3bed';
import {LOCALIZED_PRODUCT_FIELDS} from './productos-write-contract.js?v=add8587a5aea92a3f5a38de36d58b7b62f2b3bed';
const numericId=value=>/^[1-9]\d{0,14}$/.test(String(value??''));
export async function isWebProductAbsent(remoteId,invoke){
 const id=String(remoteId);
 if(!numericId(id))throw Error('Identidad del producto remoto no válida.');
 const read=await invoke('prestashop_read',{resource:'products',product_ids:[id],page:0,page_size:1,sort:'oldest'});
 if(read?.resource!=='products'||!Array.isArray(read.rows)||read.rows.length>1||
    read.rows.some(row=>String(row.id)!==id)||typeof read.possibly_more!=='boolean'||(!read.rows.length&&read.possibly_more))
  throw Error('La comprobación de ausencia no corresponde a la ficha.');
 return read.rows.length===0;
}
const slugify=text=>String(text||'producto').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,120)||'producto';
function deriveCentralProductIntent(before,desired){
 const changes=[];
 const primaryLang=String(before.details?.primaryLanguageId||before.details?.sourceData?.__i18n?.primaryLanguageId||'1');
 const push=(field,val,loc=false)=>{changes.push({field,value:String(val),...(loc?{language_id:primaryLang}:{})});};
 if(String(before.name??'')!==String(desired.name??'')&&String(desired.name??'').trim())push('name',desired.name,true);
 if(String(before.sku??'')!==String(desired.sku??''))push('reference',desired.sku||'');
 const beforeBase=centralDefaultCatalogue(before),desiredBase=centralDefaultCatalogue(desired);
 const beforeEan=String(before.details?.ean??beforeBase?.ean??''),desiredEan=String(desired.details?.ean??desiredBase?.ean??'');
 if(beforeEan!==desiredEan)push('ean13',desiredEan);
 const beforeActive=Boolean((before.catalogue||[]).some(c=>c.active)),desiredActive=Boolean((desired.catalogue||[]).some(c=>c.active));
 if(beforeActive!==desiredActive)push('active',desiredActive?'1':'0');
 if(beforeBase&&desiredBase&&(beforeBase.price_cents!==desiredBase.price_cents||beforeBase.tax_basis_points!==desiredBase.tax_basis_points)){
  push('price',format(net(desiredBase)));
 }
 const bDet=before.details||{},dDet=desired.details||{};
 for(const [key,field] of [['description','description'],['descriptionShort','description_short'],['metaTitle','meta_title'],['metaDescription','meta_description']]){
  if(dDet[key]!==undefined&&String(bDet[key]??'')!==String(dDet[key]??''))push(field,String(dDet[key]??''),true);
 }
 for(const [key,field] of [['wholesalePrice','wholesale_price'],['weight','weight'],['width','width'],['height','height'],['depth','depth'],['minimalQuantity','minimal_quantity'],['visibility','visibility'],['condition','condition']]){
  if(dDet[key]!==undefined&&dDet[key]!==''&&String(bDet[key]??'')!==String(dDet[key]??''))push(field,String(dDet[key]));
 }
 for(const [key,field] of [['availableForOrder','available_for_order'],['showPrice','show_price'],['onlineOnly','online_only'],['onSale','on_sale']]){
  if(dDet[key]!==undefined&&Boolean(bDet[key])!==Boolean(dDet[key]))push(field,dDet[key]?'1':'0');
 }
 return changes.length?{resource:'products',recordId:before.id,changes}:null;
}
const localized=(value,language)=>{const rows=Array.isArray(value)?value:value?.language;return Array.isArray(rows)?rows.find(row=>String(row.id??row.language_id)===language)?.value:value;};
const decimalFields=new Set(['price','wholesale_price','weight','width','height','depth','additional_shipping_cost','minimal_quantity','low_stock_threshold','unit_price_ratio','ecotax']);
const normalizeDecimal=value=>{const text=String(value);if(!/^-?\d+(?:\.\d+)?$/.test(text))return text;const negative=text.startsWith('-'),[whole,fraction='']=text.replace(/^-/,'').split('.');const normalized=whole.replace(/^0+(?=\d)/,'')+(fraction.replace(/0+$/,'')?'.'+fraction.replace(/0+$/,''):'');return normalized==='0'?'0':(negative?'-':'')+normalized;};
export const equalCentralRemoteField=(field,a,b)=>a!==undefined&&b!==undefined&&(decimalFields.has(field)?normalizeDecimal(a)===normalizeDecimal(b):String(a)===String(b));
const micros=value=>{if(!/^-?\d+(?:\.\d{1,6})?$/.test(String(value)))throw Error('Precio remoto no verificable.');const negative=String(value).startsWith('-'),[whole,fraction='']=String(value).replace(/^-/,'').split('.');return (BigInt(whole)*1000000n+BigInt(fraction.padEnd(6,'0')))*(negative?-1n:1n);};
const format=value=>(value<0n?'-':'')+String((value<0n?-value:value)/1000000n)+'.'+String((value<0n?-value:value)%1000000n).padStart(6,'0');
const net=item=>{const denominator=10000n+BigInt(item.tax_basis_points);return (BigInt(item.price_cents)*100000000n+denominator/2n)/denominator;};
const gross=(value,item)=>{if(value<0n)throw Error('Precio final remoto negativo.');return Number((value*(10000n+BigInt(item.tax_basis_points))+50000000n)/100000000n);};
async function alignRemotePrice(job,plan,invoke){
 const change=plan.changes.find(row=>row.field==='price');if(!change)return;
 const before=job.before_snapshot,base=centralDefaultCatalogue(before);
 if(!base)throw Error('Falta el precio anterior del catálogo.');
 const read=async(resource,id)=>{const response=await invoke('prestashop_item_read',{resource,record_id:String(id)});if(response?.resource!==resource||String(response.record_id)!==String(id)||String(response.item?.id)!==String(id))throw Error('La lectura de precio pertenece a otro registro.');return response.item;};
 const parent=await read('products',before.source_id),remoteBase=micros(parent.price);
 let previous,desired,expected;
 if(plan.resource==='products'){
  let impact=0n;
  if(before.variants.length){
   const originalDefault=before.details?.nativePrice?.attribute_id??before.details?.sourceData?.cache_default_attribute??before.details?.sourceData?.id_default_combination;
   const selected=before.variants.find(row=>row.id===before.details?.defaultVariantId)||before.variants.find(row=>String(row.source_id)===String(originalDefault));
   if(!selected||base.variant_id!==selected.id||selected.source_website!==job.website_key||!numericId(selected.source_id))throw Error('Falta identificar la combinación predeterminada del precio.');
   const combination=await read('combinations',selected.source_id);if(String(combination.id_product)!==String(before.source_id))throw Error('La combinación de precio pertenece a otro producto.');impact=micros(combination.price);
  }
  previous=remoteBase+impact;desired=micros(change.value)-impact;expected=parent.price;
  if(desired<0n)throw Error('El nuevo precio requiere redistribuir los impactos de las combinaciones.');
 }else{
  const combination=await read('combinations',plan.record_id);if(String(combination.id_product)!==String(before.source_id))throw Error('La combinación de precio pertenece a otro producto.');
  const variant=before.variants.find(row=>row.id===job.changes.recordId),item=before.catalogue.find(row=>row.variant_id===variant?.id);
  if(!item)throw Error('Falta el precio anterior de la combinación.');
  previous=remoteBase+micros(combination.price);desired=net(base)+micros(change.value)-remoteBase;expected=combination.price;
  const desiredItem=job.desired_snapshot.catalogue.find(row=>row.variant_id===variant.id);
  if(gross(previous,item)!==item.price_cents&&(!desiredItem||gross(previous,desiredItem)!==desiredItem.price_cents))throw Error('La web ha cambiado el precio de la combinación.');
 }
 const desiredBase=centralDefaultCatalogue(job.desired_snapshot);
 if(plan.resource==='products'&&gross(previous,base)!==base.price_cents&&(!desiredBase||gross(previous,desiredBase)!==desiredBase.price_cents))throw Error('La web ha cambiado el precio del producto.');
 change.value=format(desired);plan.expected.find(row=>row.field==='price').before=String(expected);plan.expected.find(row=>row.field==='price').value=change.value;
}

// Identity and intent come from the saved queue, never from a guessed product
// reference or a selected browser row. A local copy has no remote identity.
export function centralProductSyncPlan(job){
 const before=job.before_snapshot,desired=job.desired_snapshot;
 let intent=job.changes;
 if(intent&&!Array.isArray(intent)&&intent.lifecycle==='delete'){
  if(!before||before.id!==job.product_id||before.store_id!==job.store_id||!numericId(before.source_id)||before.source_website!==job.website_key)
   throw Error('La ficha eliminada no tiene un vínculo válido con esta web.');
  return {kind:'delete',website:job.website_key,record_id:String(before.source_id)};
 }
 if(!desired||desired.id!==job.product_id||desired.store_id!==job.store_id)throw Error('La solicitud no pertenece al producto de esta tienda.');
 if(!numericId(desired.source_id)||desired.source_website!==job.website_key)return {kind:'create',product:desired,website:job.website_key};
 if(!before||before.id!==desired.id||before.store_id!==desired.store_id||before.source_id!==desired.source_id||before.source_website!==desired.source_website)throw Error('El vínculo de la web ha cambiado desde el guardado.');
 if(Array.isArray(intent)&&intent.length===0){
  const derived=deriveCentralProductIntent(before,desired);
  if(!derived)return {kind:'noop'};
  intent=derived;
 }
 if(!intent||Array.isArray(intent)||!['products','combinations'].includes(intent.resource))throw Error('Esta solicitud necesita reconstruir su revisión de campos antes de enviarse.');
 const {changes,variant}=centralProductChanges(before,intent.resource,intent.recordId,intent.changes);
 const built=centralProductEditPayload(before,intent.resource,intent.recordId,changes);
 verifyCentralProductEdit(desired,built.payload,intent.resource,intent.recordId,changes);
 const target=intent.resource==='products'?before:variant;
 if(!numericId(target.source_id)||target.source_website!==job.website_key)throw Error('El registro no tiene un vínculo inequívoco con esta web.');
 const record=intent.resource==='products'?centralProductRecord(before):centralCombinationRecord(before,variant,{...(job.source_combinations?.[variant.id]||{}),...(before.details?.copyVariantMetadata?.[variant.id]||{})});
 const expected=changes.map(change=>{
  const value=LOCALIZED_PRODUCT_FIELDS.includes(change.field)&&intent.resource==='products'?localized(record.__localized?.[change.field]??record[change.field],change.language_id):record[change.field];
  if(value===undefined||value===null)throw Error('Falta el valor anterior de '+change.field+'; no se sobrescribirá la web a ciegas.');
  return {...change,before:String(value)};
 });
 return {kind:'update',website:job.website_key,resource:intent.resource,record_id:String(target.source_id),...(intent.resource==='combinations'?{expected_product_id:String(before.source_id)}:{}),changes,expected};
}

// Uses the established authenticated prepare/commit transport and its durable
// request journal. Conflicts stay visible; a retry retains external_request.
export async function processCentralProductSync(job,{invoke,finish,bindCreated=async()=>{}}){
 let plan;
 try{plan=centralProductSyncPlan(job);}catch(error){return finish('needs_configuration',error.message);}
 if(plan.kind==='noop')return finish('completed','Sin cambios web pendientes.',{verified:true,unchanged:true});
 if(plan.kind==='create'){
  const p=plan.product,base=centralDefaultCatalogue(p);
  if(!base)return finish('needs_configuration','Falta el precio base del producto para crearlo en la web.');
  try{
   const profile=await invoke('prestashop_product_create_profile',{});
   const languages=Array.isArray(profile?.language_ids)&&profile.language_ids.length?profile.language_ids.map(String):(Array.isArray(profile?.languages)&&profile.languages.length?profile.languages.map(l=>String(l.id||l)):['1']);
   let categoryId='2';
   try{const cats=await invoke('prestashop_read',{resource:'categories',page:0,page_size:20,sort:'oldest'});const rows=Array.isArray(cats?.rows)?cats.rows:[];const picked=rows.find(c=>String(c.id)==='2')||rows.find(c=>String(c.id)!=='1')||rows[0];if(picked?.id)categoryId=String(picked.id);}catch{}
   const ref=(String(p.sku||'').trim()||('TC-'+String(p.id).slice(0,8).toUpperCase())).slice(0,64);
   const name=String(p.name||'Producto sin nombre').trim().slice(0,128);
   const slug=slugify(p.details?.slug||name);
   const active=Boolean((p.catalogue||[]).some(c=>c.active));
   const d=p.details||{};
   const extraFields=[];
   const addF=(field,val)=>{if(val!==undefined&&val!==null&&String(val)!=='')extraFields.push({field,value:String(val)});};
   addF('ean13',base.ean||d.ean||'');
   if(Number(d.wholesalePrice)>0)addF('wholesale_price',Number(d.wholesalePrice).toFixed(6));
   for(const [k,f] of [['weight','weight'],['width','width'],['height','height'],['depth','depth']]){if(Number(d[k])>0)addF(f,String(d[k]));}
   addF('minimal_quantity',String(Math.max(1,Number(d.minimalQuantity)||1)));
   if(['both','catalog','search','none'].includes(d.visibility))addF('visibility',d.visibility);
   if(['new','used','refurbished'].includes(d.condition))addF('condition',d.condition);
   addF('available_for_order',d.availableForOrder!==false?'1':'0');
   addF('show_price',d.showPrice!==false?'1':'0');
   addF('online_only',d.onlineOnly?'1':'0');
   addF('on_sale',d.onSale?'1':'0');
   if(d.availableDate&&/^\d{4}-\d{2}-\d{2}$/.test(String(d.availableDate)))addF('available_date',String(d.availableDate));
   if(['0','1','2'].includes(String(d.additionalDeliveryTimes??'')))addF('additional_delivery_times',String(d.additionalDeliveryTimes));
   const createArgs={
    request_id:job.external_request,
    reference:ref,
    price:format(net(base)),
    category_id:categoryId,
    translations:languages.map(language_id=>({
     language_id,
     name,
     link_rewrite:slug,
     ...(d.descriptionShort?{description_short:String(d.descriptionShort)}:{}) ,
     ...(d.description?{description:String(d.description)}:{}) ,
     ...(d.metaTitle?{meta_title:String(d.metaTitle).slice(0,255)}:{}) ,
     ...(d.metaDescription?{meta_description:String(d.metaDescription).slice(0,512)}:{})
    })),
    fields:extraFields
   };
   const preview=await invoke('prestashop_product_create_prepare',createArgs);
   if(preview?.can_commit!==true)return finish('needs_configuration','La conexión no tiene permiso para crear productos en PrestaShop.');
   const result=await invoke('prestashop_product_create_commit',{...createArgs,expected_fingerprint:preview.fingerprint,confirmed:true});
   if(!numericId(result?.record_id))throw Error('No se recibió el ID del producto creado en la web.');
   const remoteId=String(result.record_id);
   await bindCreated(remoteId);
   try{
    const stockRows=await invoke('prestashop_read',{resource:'stock_availables',product_ids:[remoteId],page:0,page_size:20});
    const baseStock=(stockRows?.rows||[]).find(r=>String(r.id_product_attribute)==='0');
    if(baseStock?.id){
     const stBase={parent_request_id:job.external_request,product_id:remoteId,record_id:String(baseStock.id),kind:'stock',step_key:'stock-0',fields:{id_product_attribute:'0',quantity:String(Math.max(0,Math.round(Number(base.stock??d.stock??0)))),out_of_stock:String(d.outOfStock??'2'),depends_on_stock:'0',location:String(d.location||'')}};
     const sp=await invoke('prestashop_product_step_prepare',stBase);
     if(sp?.fingerprint)await invoke('prestashop_product_step_commit',{...stBase,expected_fingerprint:sp.fingerprint,confirmed:true});
    }
   }catch{}
   if(active){
    try{
     const finBase={parent_request_id:job.external_request,product_id:remoteId,kind:'finish',step_key:'finish-1',fields:{active:'1',available_for_order:d.availableForOrder!==false?'1':'0',visibility:String(d.visibility||'both')}};
     const fp=await invoke('prestashop_product_step_prepare',finBase);
     if(fp?.fingerprint)await invoke('prestashop_product_step_commit',{...finBase,expected_fingerprint:fp.fingerprint,confirmed:true});
    }catch{}
   }
   return finish('completed','Producto creado en la web (#'+remoteId+') y vinculado con Central.',{verified:true,recordId:remoteId});
  }catch(error){return finish('uncertain','No se pudo confirmar el alta en la web: '+String(error?.message||error));}
 }
 if(plan.kind==='delete'){
  const id=plan.record_id;
  const args={parent_request_id:job.external_request,product_id:id,record_id:id,kind:'remove_product',step_key:'remove-product',fields:{},existing_product:true};
  const verified=notice=>finish('completed',notice,{verified:true,recordId:id});
  try{
   if(await isWebProductAbsent(id,invoke))return verified('La ficha ya no existe en la web.');
   const review=await invoke('prestashop_product_step_prepare',args);
   if(review?.kind!=='remove_product'||review.resource!=='products'||String(review.record_id)!==id||review.persisted!==false)
    throw Error('La revisión de borrado no corresponde a la ficha.');
   if(review.can_commit!==true)return finish('needs_configuration','La conexión no tiene permiso para eliminar el producto.');
   if(!/^[a-f0-9]{64}$/.test(review.fingerprint||''))throw Error('La revisión no identifica el estado del producto.');
   const result=await invoke('prestashop_product_step_commit',{...args,expected_fingerprint:review.fingerprint,confirmed:true});
   if(result?.kind!=='remove_product'||result.resource!=='products'||String(result.record_id)!==id||
      result.persisted!==true||result.verified!==true||result.deleted!==true)
    throw Error('El borrado no se ha comprobado en la web.');
   if(!await isWebProductAbsent(id,invoke))throw Error('La ficha sigue en el catálogo web.');
   return verified('Borrado comprobado en la web.');
  }catch{return finish('uncertain','El borrado en la web está pendiente de comprobación.');}
 }
 try{await alignRemotePrice(job,plan,invoke);}catch(error){return finish('conflict',error.message);}
 const args={resource:plan.resource,record_id:plan.record_id,...(plan.expected_product_id?{expected_product_id:plan.expected_product_id}:{}),changes:plan.changes};
 try{
  const preview=await invoke('prestashop_product_prepare',args);
  if(preview?.persisted!==false||preview.resource!==plan.resource||String(preview.record_id)!==plan.record_id||!Array.isArray(preview.changes)||preview.changes.length!==plan.expected.length)throw Error('La revisión de la web no corresponde a la solicitud guardada.');
  for(const expected of plan.expected){const actual=preview.changes.find(row=>row.field===expected.field&&String(row.language_id||'')===String(expected.language_id||''));
   if(!actual)throw Error('La revisión de la web está incompleta.');
   if(!equalCentralRemoteField(expected.field,actual.before,expected.before)&&!equalCentralRemoteField(expected.field,actual.before,expected.value))return finish('conflict','La web cambió '+expected.field+' desde la última copia. Revisa ambas versiones.');
  }
  if(preview.changes.every(row=>row.changed===false))return finish('completed','La web ya contiene exactamente los cambios guardados.',{verified:true,unchanged:true});
  if(preview.can_commit!==true)return finish('needs_configuration','La conexión permite consultar, pero aún no permite guardar productos.');
  const result=await invoke('prestashop_product_commit',{...args,request_id:job.external_request,expected_fingerprint:preview.fingerprint,confirmed:true,recover_unchanged:true});
  if(result?.resource!==plan.resource||String(result.record_id)!==plan.record_id||!(result.persisted===true&&result.verified===true||result.unchanged===true))throw Error('El envío no tiene una relectura confirmada.');
  return finish('completed','Cambios guardados y comprobados en la web.',{verified:true,recordId:plan.record_id});
 }catch{return finish('uncertain','No se ha podido confirmar el envío. Se conserva la misma solicitud para comprobarla sin duplicarla.');}
}
