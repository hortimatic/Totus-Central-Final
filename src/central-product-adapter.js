import {productDisplayId} from './record-identifiers.js?v=a27bb244bc66f98d2210a025b745e387eeec117f';
import {createCentralStoreData} from './central-store-data.js?v=a27bb244bc66f98d2210a025b745e387eeec117f';
import {savedWebsiteTranslations} from './website-localization.js?v=a27bb244bc66f98d2210a025b745e387eeec117f';

const clone=value=>structuredClone(value);
const UUID_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const uuid=value=>typeof value==='string'&&UUID_RE.test(value);
const VALID_LOCAL_DATA_IMAGE=/^data:image\/(?:png|jpe?g|webp|gif);base64,/i;
const CAT_CACHE_PREFIX='cat:v2:',IMG_CACHE_PREFIX='img:v1:',IMG_BATCH_SIZE=6;
const cloneRows=list=>list.map(row=>row&&typeof row==='object'&&'__native' in row?{...clone({...row,__native:undefined}),__native:row.__native}:clone(row));
export const centralDefaultCatalogue=(p,raw=p.details?.sourceData)=>{
 const simple=p.catalogue.find(c=>!c.variant_id);if(simple)return simple;
 const sourceDefault=p.details?.nativePrice?.attribute_id??raw?.cache_default_attribute??raw?.id_default_combination;
 const variant=p.variants.find(v=>String(v.source_id)===String(sourceDefault));
 return p.catalogue.find(c=>c.variant_id===(p.details?.defaultVariantId||variant?.id))||p.catalogue[0]||null;
};
/**
 * Resuelve el EAN del producto padre sin confundirlo con el de una variante.
 * Regla de negocio: cuando existe cualquier variación (`variants.length > 0` o `product_type === 'variants'`),
 * el padre NO tiene EAN (`''` como dato operativo); solo las variaciones pueden tener su propio EAN.
 * En productos simples, un `details.ean` (o `catalogue.ean`) explícitamente vacío (`''`) nunca resucita un `productEan` o `sourceData.ean13` antiguo.
 */
export function centralParentEan(p,raw=p?.details?.sourceData){
 const det=p?.details||{};
 const hasVariants=(Array.isArray(p?.variants)&&p.variants.length>0)||p?.product_type==='variants';
 if(hasVariants)return '';
 const baseCat=centralDefaultCatalogue(p,raw);
 const catEan=baseCat?.ean,detEan=det.ean,prodEan=det.productEan;
 if(catEan!==undefined&&catEan!==null&&String(catEan)!=='')return String(catEan);
 if(catEan==='')return '';
 if(detEan!==undefined&&detEan!==null)return String(detEan);
 if(prodEan!==undefined&&prodEan!==null)return String(prodEan);
 return String(raw?.ean13??'');
}
const netMicros=c=>{
 if(!c||!Number.isSafeInteger(c.price_cents)||c.price_cents<0||!Number.isInteger(c.tax_basis_points)||c.tax_basis_points<0||c.tax_basis_points>10000)throw Error('Falta un precio o impuesto verificado del catálogo.');
 const denominator=10000n+BigInt(c.tax_basis_points);return (BigInt(c.price_cents)*100000000n+denominator/2n)/denominator;
};
const decimal=micros=>{const sign=micros<0n?'-':'',value=micros<0n?-micros:micros;return sign+String(value/1000000n)+'.'+String(value%1000000n).padStart(6,'0');};
export function centralCombinationRecord(p,v,raw={}){
 const c=p.catalogue.find(c=>c.variant_id===v.id),base=centralDefaultCatalogue(p);
 return {...clone(raw),...v,__central:true,__native:v,__sourceWebsite:v.source_website||p.source_website||p.details?.metadataWebsite||null,__sourceVariantId:v.source_id||null,
  id_product:p.id,reference:v.sku||'',ean13:c?.ean||'',price:c&&base?decimal(netMicros(c)-netMicros(base)):'',
  wholesale_price:v.cost_net==null?(raw.wholesale_price??''):String(v.cost_net),__grossCents:c?.price_cents??null,__taxBasisPoints:c?.tax_basis_points??null,
  __attributes:Object.entries(v.attributes||{}).map(([group,value])=>({group,value})),associations:clone(raw.associations||{})};
}
const languages=(p,raw=p.details?.sourceData||{})=>{
 const entries=['name','description','description_short','meta_title','meta_description','link_rewrite'].flatMap(key=>savedWebsiteTranslations(raw,key)||[]);
 const ids=[...new Set(entries.map(e=>String(e?.id??e?.language_id??'')).filter(id=>/^[1-9]\d*$/.test(id)))];
 const primary=String(p.details?.primaryLanguageId||raw.__i18n?.primaryLanguageId||'');
 return primary?[primary,...ids.filter(id=>id!==primary)]:ids.length?ids:['1'];
};
 export function centralProductRecord(p){
 if(!p.details&&(p.light_details||p.fast_details))p={...p,details:{...(p.light_details||{}),...(p.fast_details||{})}};
 const raw=p.details?.sourceData||{},c=centralDefaultCatalogue(p,raw),ids=languages(p,raw),primary=String(p.details?.primaryLanguageId||raw.__i18n?.primaryLanguageId||raw.name?.[0]?.id||ids[0]);
 const detailTags=Array.isArray(p.details?.tags)?p.details.tags.join(', '):(p.details?.metaKeywords??raw.meta_keywords??'');
 const detailCategories=Array.isArray(p.details?.categories)?p.details.categories.map(id=>({id:String(id)})):(raw.associations?.categories||[]);
 const detailRelated=Array.isArray(p.details?.relatedProductIds)?p.details.relatedProductIds.map(id=>({id:String(id)})):(raw.associations?.accessories||[]);
 const detailCost=p.details?.wholesalePrice??(Number(p.details?.suppliers?.[0]?.costNet)>0?p.details.suppliers[0].costNet:undefined)??raw.wholesale_price??'';
 const detailImages=Array.isArray(raw.associations?.images)&&raw.associations.images.length?raw.associations.images:(Array.isArray(p.details?.images)&&p.details.images.length?p.details.images.map((img,i)=>({id:String(img?.id||`local-${i+1}`),...(img?.url?{url:img.url}:{})})) :(p.image_url?[{id:String(raw.id_default_image||'cover'),url:p.image_url}]:[]));
 const record={...raw,__central:true,__native:p,__sourceWebsite:p.source_website||p.details?.metadataWebsite||null,__sourceProductId:p.source_id||raw.id||null,id:p.id,name:p.name,reference:p.sku||'',
  ...(p.image_url?{image_url:p.image_url}:{}),
  ...(p.has_local_image?{__hasLocalImage:true}:{}),
  price:c?decimal(netMicros(c)):'',wholesale_price:detailCost!==''?String(detailCost):'',__grossCents:c?.price_cents??null,__taxBasisPoints:c?.tax_basis_points??(Number.isInteger(p.details?.taxBasisPoints)?p.details.taxBasisPoints:null),
  active:p.catalogue.some(entry=>entry.active)?'1':'0',ean13:centralParentEan(p,raw),id_manufacturer:p.brand_id||'0',id_supplier:p.supplier_id||'0',
  id_category_default:p.details?.defaultCategory?String(p.details.defaultCategory):(raw.id_category_default||''),
  weight:p.details?.weight??raw.weight??'',width:p.details?.width??raw.width??'',height:p.details?.height??raw.height??'',depth:p.details?.depth??raw.depth??'',
  meta_title:p.details?.metaTitle??raw.meta_title??'',meta_description:p.details?.metaDescription??raw.meta_description??'',meta_keywords:detailTags,
  short_index_title:p.details?.shortIndexTitle??'',
  link_rewrite:p.details?.slug??raw.link_rewrite??'',description:p.details?.description??raw.description??'',
  description_short:p.details?.descriptionShort??raw.description_short??'',date_add:raw.date_add||p.created_at,date_upd:p.updated_at,
  __language_ids:ids,__primary_language_id:primary,__language_names:Object.fromEntries((raw.__i18n?.languages||[]).map(row=>[String(row.id),row.name])),
  associations:{...(raw.associations||{}),images:detailImages,categories:detailCategories,accessories:detailRelated,combinations:p.variants.map(v=>({id:v.id}))}};
 let cachedLocalized=null;
 Object.defineProperty(record,'__localized',{enumerable:true,configurable:true,get(){
  if(!cachedLocalized){
   const aliases={name:null,meta_title:'metaTitle',meta_description:'metaDescription',meta_keywords:'metaKeywords',link_rewrite:'slug',description:'description',description_short:'descriptionShort',available_now:null,available_later:null,delivery_in_stock:null,delivery_out_stock:null};
   cachedLocalized=Object.fromEntries(Object.entries(aliases).map(([field,alias])=>{const original=savedWebsiteTranslations(raw,field);const entries=Array.isArray(original)?original.map(row=>({...row})):ids.map(id=>({id,value:id===primary?raw[field]??'':''}));const value=field==='name'?p.name:alias?p.details?.[alias]:undefined;if(value!==undefined){const index=entries.findIndex(row=>String(row.id??row.language_id)===primary);if(index>=0)entries[index]={...entries[index],value};}return [field,entries];}));
  }
  return cachedLocalized;
 }});
 return record;
}
// The legacy product view and Central's TPV consume the same persistent records.
// No PrestaShop request is made here; connection status never gates a local read.
const CACHE_MAX_AGE_MS=24*60*60*1000,CACHE_REVALIDATE_MS=5*60*1000,CONTEXT_CACHE_TTL_MS=180*1000;
function openCatalogueDb(){
 if(typeof indexedDB==='undefined')return Promise.resolve(null);
 return new Promise(resolve=>{
  let settled=false;const done=v=>{if(!settled){settled=true;clearTimeout(timer);resolve(v);}};
  const timer=setTimeout(()=>done(null),1200);
  try{
   const req=indexedDB.open('totus-central-catalogue-cache',1);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('entries'))req.result.createObjectStore('entries');};
   req.onsuccess=()=>{if(settled){try{req.result.close();}catch{}}else done(req.result);};
   req.onerror=()=>done(null);
   req.onblocked=()=>done(null);
  }catch{done(null);}
 });
}
async function idbGet(key){
 const db=await openCatalogueDb();if(!db)return null;
 try{
  return await new Promise(resolve=>{
   const tx=db.transaction('entries','readonly'),req=tx.objectStore('entries').get(key);
   let val=null;req.onsuccess=()=>{val=req.result||null;};
   tx.oncomplete=()=>resolve(val);tx.onerror=()=>resolve(null);tx.onabort=()=>resolve(null);
  });
 }catch{return null;}finally{try{db.close();}catch{}}
}
async function idbSet(key,value){
 const db=await openCatalogueDb();if(!db)return;
 try{
  await new Promise(resolve=>{
   const tx=db.transaction('entries','readwrite');
   tx.objectStore('entries').put({savedAt:Date.now(),value},key);
   tx.oncomplete=resolve;tx.onerror=resolve;tx.onabort=resolve;
  });
 }catch{}finally{try{db.close();}catch{}}
}
async function idbDel(keys){
 const db=await openCatalogueDb();if(!db)return;
 try{
  await new Promise(resolve=>{
   const tx=db.transaction('entries','readwrite'),store=tx.objectStore('entries');
   if(keys===null)store.clear();
   else for(const k of keys)store.delete(k);
   tx.oncomplete=resolve;tx.onerror=resolve;tx.onabort=resolve;
  });
 }catch{}finally{try{db.close();}catch{}}
}
async function shrinkLocalImageDataUrl(dataUrl,maxDim=512){
 if(typeof dataUrl!=='string'||!VALID_LOCAL_DATA_IMAGE.test(dataUrl))return null;
 if(dataUrl.length<=48000||typeof document==='undefined'||typeof Image==='undefined')return dataUrl;
 return new Promise(resolve=>{
  let settled=false;const done=v=>{if(!settled){settled=true;clearTimeout(timer);resolve(v);}};
  const timer=setTimeout(()=>done(dataUrl),2500);
  try{
   const img=new Image();
   img.onload=()=>{
    try{
     const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
     if(!w||!h){done(dataUrl);return;}
     const scale=Math.min(1,maxDim/Math.max(w,h));
     const tw=Math.max(1,Math.round(w*scale)),th=Math.max(1,Math.round(h*scale));
     const canvas=document.createElement('canvas');canvas.width=tw;canvas.height=th;
     const ctx=canvas.getContext('2d');if(!ctx){done(dataUrl);return;}
     ctx.drawImage(img,0,0,tw,th);
     let out=canvas.toDataURL('image/webp',0.86);
     if(!out.startsWith('data:image/webp;base64,'))out=canvas.toDataURL('image/png');
     done(out&&out.length<dataUrl.length?out:dataUrl);
    }catch{done(dataUrl);}
   };
   img.onerror=()=>done(dataUrl);
   img.src=dataUrl;
  }catch{done(dataUrl);}
 });
}
export function createCentralProductAdapter({rpc,actor,fastCatalogue=false}){
 const data=createCentralStoreData({rpc,actor}),catalogues=new Map(),resources=new Map(),projections=new Map(),metas=new Map(),localImages=new Map(),localImagePending=new Map();let choices=[],contextOwner=null,contextLoadedAt=0;
 const auxiliaryKinds=new Set(['languages','categories','combinations','product_options','product_option_values','product_features','product_feature_values','tags','tax_rule_groups','tax_rules','taxes','countries']);
 async function context({fresh=true}={}){const owner=actor();if(owner!==contextOwner){choices=[];catalogues.clear();resources.clear();projections.clear();metas.clear();localImages.clear();localImagePending.clear();contextOwner=null;contextLoadedAt=0;}if(!fresh&&choices.length&&contextOwner===owner&&(Date.now()-contextLoadedAt)<CONTEXT_CACHE_TTL_MS)return {stores:clone(choices)};const next=await data.stores();choices=next;contextOwner=owner;contextLoadedAt=Date.now();for(const key of catalogues.keys())if(!choices.some(s=>s.id===key))catalogues.delete(key);for(const key of metas.keys())if(!choices.some(s=>s.id===key))metas.delete(key);for(const cache of [resources,projections,localImages,localImagePending])for(const key of cache.keys())if(!choices.some(s=>key.startsWith(s.id+'|')))cache.delete(key);return {stores:clone(choices)};}
 function ensure(store){if(!contextOwner||contextOwner!==actor()||!choices.some(s=>s.id===store))throw Error('La tienda ya no está disponible. Actualiza la selección.');}
 const rpcMissing=err=>/does not exist|no existe|unknown rpc|not implemented|42883|PGRST202/i.test(String(err?.message||err||''));
 const validateCatalogue=(store,owner,result)=>{
  if(actor()!==owner||result?.storeId!==store||!Array.isArray(result.items))throw Error('La sesión o la tienda cambió durante la consulta.');
  const seen=new Set();for(const p of result.items){if(p.store_id!==store||seen.has(p.id)||!Array.isArray(p.variants)||!Array.isArray(p.catalogue))throw Error('Catálogo de otra tienda o incompleto.');if(!p.details&&(p.light_details||p.fast_details)){p.details={...(p.light_details||{}),...(p.fast_details||{})};delete p.light_details;delete p.fast_details;}seen.add(p.id);}
  return result.items.filter(product=>product.details?.retiredFromCatalogue!==true&&product.details?.webDeleted!==true);
 };
 const fetchCatalogue=(store,owner)=>rpc('totus_central_product_catalogue_fast',{p_store:store}).then(res=>validateCatalogue(store,owner,res));
 async function catalogue(store,{fresh=false}={}){
  ensure(store);
  const owner=actor(),cacheKey=CAT_CACHE_PREFIX+owner+':'+store;
  if(fresh){catalogues.delete(store);void idbDel([cacheKey]);}
  if(!catalogues.has(store)){
   const promise=(async()=>{
    if(fastCatalogue&&!fresh){
     const cached=await idbGet(cacheKey);
     if(cached&&Array.isArray(cached.value)&&typeof cached.savedAt==='number'&&(Date.now()-cached.savedAt)<CACHE_MAX_AGE_MS){
      if((Date.now()-cached.savedAt)>CACHE_REVALIDATE_MS){
       void fetchCatalogue(store,owner).then(items=>{
        if(actor()===owner&&catalogues.get(store)===promise){
         catalogues.set(store,Promise.resolve(items));
         projections.delete(store+'|products');
         void idbSet(cacheKey,items);
        }
       }).catch(()=>{});
      }
      return cached.value;
     }
    }
    let result;
    if(fastCatalogue){
     try{const items=await fetchCatalogue(store,owner);void idbSet(cacheKey,items);return items;}
     catch(err){if(!rpcMissing(err))throw err;result=await rpc('totus_local_store_workspace',{p_store:store,p_kind:'products'});}
    }else result=await rpc('totus_local_store_workspace',{p_store:store,p_kind:'products'});
    return validateCatalogue(store,owner,result);
   })();catalogues.set(store,promise);promise.catch(()=>{if(catalogues.get(store)===promise)catalogues.delete(store);});
  }
  const pending=catalogues.get(store),result=await pending;ensure(store);
  if(catalogues.get(store)!==pending)throw Error('El catálogo cambió durante la consulta. Actualiza la selección.');
  return result;
 }
 const applyMetaResources=(store,meta)=>{
  resources.set(store+'|categories',Promise.resolve(meta.categories));
  resources.set(store+'|tax_rule_groups',Promise.resolve(meta.taxGroups));
  resources.set(store+'|countries',Promise.resolve(meta.tax.countries));
  resources.set(store+'|tax_rules',Promise.resolve(meta.tax.rules));
  resources.set(store+'|taxes',Promise.resolve(meta.tax.taxes));
  return meta;
 };
 const fetchWorkspaceMeta=async(store,owner)=>{
  const result=await rpc('totus_central_product_workspace_meta',{p_store:store});
  ensure(store);
  if(actor()!==owner||result?.storeId!==store)throw Error('La sesión o la tienda cambió durante la consulta.');
  const categories=Array.isArray(result.categories)?result.categories:[],taxGroups=Array.isArray(result.taxGroups)?result.taxGroups:[],countries=Array.isArray(result.countries)?result.countries:[],rules=Array.isArray(result.rules)?result.rules:[],taxes=Array.isArray(result.taxes)?result.taxes:[];
  return applyMetaResources(store,{brands:Array.isArray(result.brands)?result.brands:[],suppliers:Array.isArray(result.suppliers)?result.suppliers:[],directoryWarnings:[],categories,taxGroups,tax:{countries,rules,taxes}});
 };
 async function workspaceMeta(store,{fresh=false}={}){
  ensure(store);
  const owner=actor(),cacheKey='meta:'+owner+':'+store;
  if(fresh){metas.delete(store);void idbDel([cacheKey]);}
  if(!metas.has(store)){
   const promise=(async()=>{
    if(fastCatalogue&&!fresh){
     const cached=await idbGet(cacheKey);
     if(cached&&cached.value&&typeof cached.savedAt==='number'&&(Date.now()-cached.savedAt)<CACHE_MAX_AGE_MS){
      if((Date.now()-cached.savedAt)>CACHE_REVALIDATE_MS){
       void fetchWorkspaceMeta(store,owner).then(meta=>{
        if(actor()===owner&&metas.get(store)===promise){metas.set(store,Promise.resolve(meta));void idbSet(cacheKey,meta);}
       }).catch(()=>{});
      }
      return applyMetaResources(store,cached.value);
     }
    }
    try{
     if(!fastCatalogue)throw Error('unknown rpc');
     const meta=await fetchWorkspaceMeta(store,owner);
     void idbSet(cacheKey,meta);
     return meta;
    }catch(err){
     if(!rpcMissing(err))throw err;
     const auxiliaryKeys=[['categories','categories'],['tax_rule_groups','taxGroups'],['countries','countries'],['tax_rules','rules'],['taxes','taxes']];
     const [brandsRes,suppliersRes,...auxResults]=await Promise.allSettled([directory(store,'brands'),directory(store,'suppliers'),...auxiliaryKeys.map(([resource])=>auxiliary(store,resource))]);
     const auxiliaryValues=Object.fromEntries(auxiliaryKeys.map(([,key],i)=>[key,auxResults[i].status==='fulfilled'?auxResults[i].value:[]]));
     return {brands:brandsRes.status==='fulfilled'?brandsRes.value:[],suppliers:suppliersRes.status==='fulfilled'?suppliersRes.value:[],directoryWarnings:[brandsRes,suppliersRes,...auxResults].filter(r=>r.status==='rejected').map(r=>r.reason.message),categories:auxiliaryValues.categories,taxGroups:auxiliaryValues.taxGroups,tax:{countries:auxiliaryValues.countries,rules:auxiliaryValues.rules,taxes:auxiliaryValues.taxes}};
    }
   })();metas.set(store,promise);promise.catch(()=>{if(metas.get(store)===promise)metas.delete(store);});
  }
  const pending=metas.get(store),result=await pending;ensure(store);
  if(metas.get(store)!==pending)throw Error('Los metadatos cambiaron durante la consulta. Actualiza la selección.');
  return {...result};
 }
 async function product(store,id){
  ensure(store);
  let item=null;
  if(fastCatalogue){
   try{
    const owner=actor(),full=await rpc('totus_central_product_detail',{p_store:store,p_product:id});
    ensure(store);
    if(actor()===owner&&full?.id===id&&full.store_id===store)item=full;
   }catch(err){if(!rpcMissing(err))throw err;}
  }
  if(!item)item=await data.detail({store,kind:'products',id});
  if(item.details?.retiredFromCatalogue===true||item.details?.webDeleted===true)throw Error('El producto se ha retirado del catálogo.');
  return item;
 }
 async function directory(store,kind){ensure(store);return data.all({store,kind});}
 async function auxiliary(store,resource,{fresh=false}={}){
  ensure(store);if(!auxiliaryKinds.has(resource))throw Error('Recurso auxiliar no válido.');
  const key=store+'|'+resource;if(fresh)resources.delete(key);
  if(!resources.has(key)){
   const owner=actor(),promise=(async()=>{
    if(['product_options','product_option_values','product_features','product_feature_values'].includes(resource)){
     const result=await rpc('totus_central_attribute_catalogue',{p_store:store,p_resource:resource});ensure(store);
     if(actor()!==owner||result?.storeId!==store||result.resource!==resource||!Array.isArray(result.items))throw Error('Atributos de otra tienda o incompletos.');
     const seen=new Set();for(const row of result.items){const id=String(row.id||'');if(!/^(?:[1-9]\d{0,14}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i.test(id)||seen.has(id)||typeof row.__revision!=='string')throw Error('Atributo repetido o sin identidad verificable.');seen.add(id);}
     return result.items;
    }
    const rows=[],seen=new Set();let after=0,revision,website;
    for(;;){
     ensure(store);if(actor()!==owner)throw Error('La sesión cambió durante la consulta.');
     const result=await rpc('totus_central_product_resources',{p_store:store,p_resource:resource,p_after:after,p_limit:1000});
     ensure(store);if(actor()!==owner||result?.storeId!==store||result.resource!==resource||!Array.isArray(result.items)||!Number.isSafeInteger(result.revision)||result.revision<0)throw Error('Recurso auxiliar ajeno a la tienda o incompleto.');
     if(revision!==undefined&&(revision!==result.revision||website!==result.website))throw Error('Los datos auxiliares cambiaron durante la lectura. Actualiza para repetirla.');
     revision=result.revision;website=result.website;
     for(const row of result.items){const id=Number(row.id);if(!Number.isSafeInteger(id)||id<=after||seen.has(id))throw Error('Datos auxiliares repetidos o fuera de orden.');seen.add(id);rows.push(row);}
     if(result.nextCursor===null)return rows;
     const next=result.nextCursor;if(!Number.isSafeInteger(next)||next<=after||next!==Number(result.items.at(-1)?.id))throw Error('La lectura auxiliar no avanzó.');after=next;
    }
   })();resources.set(key,promise);promise.catch(()=>{if(resources.get(key)===promise)resources.delete(key);});
  }
  const pending=resources.get(key),rows=await pending;ensure(store);if(resources.get(key)!==pending)throw Error('Los datos auxiliares cambiaron. Actualiza la selección.');return clone(rows);
 }
 async function project(store,resource){
  let rows;
  if(resource==='products')rows=(await catalogue(store)).map(centralProductRecord);
  else if(['manufacturers','suppliers'].includes(resource))rows=(await directory(store,resource==='manufacturers'?'brands':'suppliers')).map(row=>({...row,active:'1'}));
  else if(resource==='combinations'){
   const [products,original]=await Promise.all([catalogue(store),auxiliary(store,'combinations')]),byId=new Map(original.map(row=>[String(row.id),row]));
   rows=products.flatMap(p=>p.variants.map(v=>{
    const originalRaw=v.source_id&&v.source_website===p.source_website?byId.get(String(v.source_id)):null;
    if(originalRaw&&String(originalRaw.id_product)!==String(p.source_id))throw Error('Los datos originales de la combinación pertenecen a otro producto.');
    const raw=originalRaw||p.details?.copyVariantMetadata?.[v.id]?{...(originalRaw||{}),...(p.details?.copyVariantMetadata?.[v.id]||{})}:null;
    return {...centralCombinationRecord(p,v,raw||{}),__sourceDetailsMissing:!!v.source_id&&!originalRaw};
   }));
  }
  else if(resource==='stock_availables')rows=(await catalogue(store)).flatMap(p=>p.catalogue.map(c=>({id:c.id,id_product:p.id,id_product_attribute:c.variant_id||'0',id_shop:'0',quantity:c.stock})));
  else if(resource==='association_inventory')rows=(await catalogue(store)).map(p=>{const raw=p.details?.sourceData;return {id:p.id,name:p.name,reference:p.sku||'',__central:true,__sourceWebsite:p.source_website||null,
   id_default_image:raw?.id_default_image||'',associations:{product_features:clone(raw?.associations?.product_features||[])},
   variants:p.variants.map(v=>({id:v.id,id_product:p.id,__central:true,__attributes:Object.entries(v.attributes||{}).map(([group,value])=>({group,value}))}))};});
  else if(auxiliaryKinds.has(resource))rows=await auxiliary(store,resource);
  else throw Error('El recurso necesita su adaptador de datos de Central: '+resource);
  return rows;
 }
 async function snapshot(store,resource){
  ensure(store);const key=store+'|'+resource;
  if(!projections.has(key)){const pending=project(store,resource);projections.set(key,pending);pending.catch(()=>{if(projections.get(key)===pending)projections.delete(key);});}
  const pending=projections.get(key),rows=await pending;ensure(store);if(projections.get(key)!==pending)throw Error('El catálogo cambió durante la consulta. Actualiza la selección.');return rows;
 }
 async function read(store,resource,{id=null,search='',page=0,size=100,product_ids=null,display_ids=null,references=null,search_field=null}={}){
  ensure(store);if(!Number.isSafeInteger(page)||page<0||!Number.isInteger(size)||size<1||size>100||!Number.isSafeInteger(page*size))throw Error('Página no válida.');
  let rows;
  if(id&&resource==='combinations'){
   const owner=actor(),result=await rpc('totus_central_product_variant_detail',{p_store:store,p_variant:id});ensure(store);
   if(actor()!==owner||result?.storeId!==store||result.variantId!==id||result.product?.store_id!==store)throw Error('Detalle de combinación ajeno a la selección.');
   const parent=result.product,variant=parent.variants?.find(v=>v.id===id);
   if(!variant||variant.product_id!==parent.id)throw Error('La combinación no pertenece a este producto.');
   const original=result.original,raw={...(original||{}),...(parent.details?.copyVariantMetadata?.[id]||{})};
   if(original&&(String(original.id_product)!==String(parent.source_id)||String(original.id)!==String(variant.source_id)))throw Error('Los datos originales pertenecen a otra combinación.');
   rows=[{...centralCombinationRecord(parent,variant,raw),__sourceDetailsMissing:!!variant.source_id&&!original}];
  }else rows=id&&resource==='products'?[centralProductRecord(await product(store,id))]:await snapshot(store,resource);
  if(id)rows=rows.filter(r=>r.id===id);
  if(product_ids!==null){if(!Array.isArray(product_ids)||product_ids.some(v=>typeof v!=='string'||!v))throw Error('Identificadores de producto no válidos.');const ids=new Set(product_ids);rows=rows.filter(r=>ids.has(String(resource==='products'?r.id:r.id_product)));}
  if(display_ids!==null){if(resource!=='products'||!Array.isArray(display_ids)||display_ids.some(v=>typeof v!=='string'||!v))throw Error('Numeración no válida.');const ids=new Set(display_ids);rows=rows.filter(r=>ids.has(productDisplayId(r)));}
  if(references!==null){if(!Array.isArray(references)||references.some(v=>typeof v!=='string'||!v))throw Error('Referencias no válidas.');const refs=new Set(references);rows=rows.filter(r=>refs.has(String(r.reference||'')));}
  if(search){const needle=search.toLocaleLowerCase('es'),fields=search_field?[search_field]:['name','reference','ean13'];if(fields.some(f=>!['name','reference','ean13'].includes(f)))throw Error('Campo de búsqueda no válido.');rows=rows.filter(r=>fields.some(f=>String(r[f]||'').toLocaleLowerCase('es').includes(needle)));}
  const start=page*size;return {rows:cloneRows(rows.slice(start,start+size)),possibly_more:start+size<rows.length,total:rows.length};
 }
 async function associations(store){const rows=await snapshot(store,'association_inventory');return clone({products:rows.map(({variants,...p})=>p),combinations:rows.flatMap(p=>p.variants)});}
 async function productImages(store,ids){
  ensure(store);
  const owner=actor();
  const unique=[...new Set((Array.isArray(ids)?ids:[]).filter(uuid))];
  if(!unique.length)return {};
  let versionById=new Map();
  if(catalogues.has(store)){
   try{
    const list=await catalogues.get(store);
    if(actor()===owner&&Array.isArray(list))for(const item of list)versionById.set(item.id,String(item.updated_at||''));
   }catch{}
  }
  const resolved={},missing=[];
  for(const id of unique){
   const key=store+'|'+id,version=versionById.get(id)||'';
   if(localImages.has(key)){
    const entry=localImages.get(key);
    if(entry&&entry.version===version){if(entry.url)resolved[id]=entry.url;continue;}
   }
   const idbKey=IMG_CACHE_PREFIX+owner+':'+store+':'+id;
   const cached=fastCatalogue?await idbGet(idbKey):null;
   if(cached?.value&&typeof cached.savedAt==='number'&&(Date.now()-cached.savedAt)<CACHE_MAX_AGE_MS&&cached.value.version===version&&VALID_LOCAL_DATA_IMAGE.test(String(cached.value.url||''))){
    localImages.set(key,{version,url:cached.value.url});
    resolved[id]=cached.value.url;
    continue;
   }
   missing.push(id);
  }
  const toFetch=[],waitPromises=[];
  for(const id of missing){
   const key=store+'|'+id;
   if(localImagePending.has(key))waitPromises.push(localImagePending.get(key).then(url=>{if(url)resolved[id]=url;}));
   else toFetch.push(id);
  }
  for(let i=0;i<toFetch.length;i+=IMG_BATCH_SIZE){
   const chunk=toFetch.slice(i,i+IMG_BATCH_SIZE);
   const batchPromise=(async()=>{
    const result=await rpc('totus_central_product_images',{p_store:store,p_product_ids:chunk});
    ensure(store);
    if(actor()!==owner||result?.storeId!==store||!Array.isArray(result.items))throw Error('Imágenes de catálogo ajenas a la tienda o incompletas.');
    const returned=new Map();
    for(const row of result.items){
     if(uuid(row?.id)&&VALID_LOCAL_DATA_IMAGE.test(String(row.image_url||'')))returned.set(row.id,row.image_url);
    }
    const out=new Map();
    for(const id of chunk){
     const rawUrl=returned.get(id)||null;
     const compact=rawUrl?await shrinkLocalImageDataUrl(rawUrl):null;
     const version=versionById.get(id)||'';
     localImages.set(store+'|'+id,{version,url:compact});
     if(compact){
      out.set(id,compact);
      if(fastCatalogue)void idbSet(IMG_CACHE_PREFIX+owner+':'+store+':'+id,{version,url:compact});
     }
    }
    if(out.size&&catalogues.has(store)){
     try{
      const list=await catalogues.get(store);
      if(actor()===owner&&Array.isArray(list)){
       for(const item of list){
        const url=out.get(item.id);
        if(url){item.image_url=url;item.has_local_image=false;}
       }
      }
     }catch{}
    }
    return out;
   })();
   for(const id of chunk){
    const key=store+'|'+id;
    const itemPromise=batchPromise.then(map=>map.get(id)||null).finally(()=>{if(localImagePending.get(key)===itemPromise)localImagePending.delete(key);});
    localImagePending.set(key,itemPromise);
    waitPromises.push(itemPromise.then(url=>{if(url)resolved[id]=url;}));
   }
  }
  if(waitPromises.length)await Promise.all(waitPromises);
  ensure(store);
  return resolved;
 }
 async function upsertProduct(store,item){
  ensure(store);
  if(!item||typeof item!=='object'||item.store_id!==store||!uuid(item.id))return false;
  const retired=item.details?.retiredFromCatalogue===true||item.details?.webDeleted===true;
  const owner=actor(),cacheKey=CAT_CACHE_PREFIX+owner+':'+store;
  localImages.delete(store+'|'+item.id);
  if(fastCatalogue&&owner)void idbDel([IMG_CACHE_PREFIX+owner+':'+store+':'+item.id]);
  if(catalogues.has(store)){
   try{
    const current=await catalogues.get(store);
    if(actor()!==owner)return false;
    const next=retired?current.filter(p=>p.id!==item.id):(current.some(p=>p.id===item.id)?current.map(p=>p.id===item.id?item:p):[item,...current]);
    catalogues.set(store,Promise.resolve(next));
    projections.delete(store+'|products');
    projections.delete(store+'|stock_availables');
    if(fastCatalogue)void idbSet(cacheKey,next);
   }catch{}
  }
  return true;
 }
 async function removeProduct(store,id){
  ensure(store);
  if(!uuid(id))return false;
  return upsertProduct(store,{id,store_id:store,details:{retiredFromCatalogue:true}});
 }
 function invalidate(store){const owner=actor();if(store){catalogues.delete(store);metas.delete(store);if(fastCatalogue&&owner)void idbDel([CAT_CACHE_PREFIX+owner+':'+store,'cat:'+owner+':'+store,'meta:'+owner+':'+store]);for(const cache of [resources,projections,localImages,localImagePending])for(const key of cache.keys())if(key.startsWith(store+'|'))cache.delete(key);}else{contextLoadedAt=0;catalogues.clear();metas.clear();localImages.clear();localImagePending.clear();if(fastCatalogue)void idbDel(null);resources.clear();projections.clear();}data.invalidate();}
 return {context,catalogue,workspaceMeta,product,productImages,directory,auxiliary,associations,read,upsertProduct,removeProduct,invalidate,get stores(){return clone(choices);}};
}
