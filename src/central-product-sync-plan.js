import {centralProductChanges,centralProductEditPayload,verifyCentralProductEdit} from './central-product-edit.js?v=2a1cdfab8a2dc8970396912e26732c5242463893';
import {centralProductRecord,centralCombinationRecord,centralDefaultCatalogue,centralParentEan} from './central-product-adapter.js?v=2a1cdfab8a2dc8970396912e26732c5242463893';
import {LOCALIZED_PRODUCT_FIELDS} from './productos-write-contract.js?v=2a1cdfab8a2dc8970396912e26732c5242463893';
import {isValidSpecificPriceRow} from './productos-stages-contract.js?v=2a1cdfab8a2dc8970396912e26732c5242463893';
const numericId=value=>/^[1-9]\d{0,14}$/.test(String(value??''));
const replacesProductImage=(image,previous)=>numericId(image?.id)&&
 typeof image.url==='string'&&image.url.startsWith('data:image/png;base64,')&&
 (image.pendingReplace===true||image.url!==previous?.url);
export async function isWebProductAbsent(remoteId,invoke){
 const id=String(remoteId);
 if(!numericId(id))throw Error('Identidad del producto remoto no válida.');
 const read=await invoke('prestashop_read',{resource:'products',product_ids:[id],page:0,page_size:1,sort:'oldest'});
 if(read?.resource!=='products'||!Array.isArray(read.rows)||read.rows.length>1||
    read.rows.some(row=>String(row.id)!==id)||typeof read.possibly_more!=='boolean'||(!read.rows.length&&read.possibly_more))
  throw Error('La comprobación de ausencia no corresponde a la ficha.');
 if(read.rows.length)return false;
 const stock=await invoke('prestashop_read',{resource:'stock_availables',product_ids:[id],page:0,page_size:1,sort:'oldest'});
 if(stock?.resource!=='stock_availables'||!Array.isArray(stock.rows)||stock.rows.length>1
    ||stock.rows.some(row=>String(row.id_product)!==id)||typeof stock.possibly_more!=='boolean'||(!stock.rows.length&&stock.possibly_more))
  throw Error('No se pudo comprobar el stock de la ficha eliminada.');
 if(stock.rows.length)throw Error('La ficha no aparece en la web, pero conserva filas de stock.');
 return true;
}
function pendingSuppliersList(job){
 const list=Array.isArray(job?.pending_suppliers)?job.pending_suppliers:(Array.isArray(job?.result?.pending_suppliers)?job.result.pending_suppliers:[]);
 return list.filter(item=>item&&typeof item==='object');
}
function isPendingSupplierTarget(pendingTargets,sup,supWebId,variant,supAttr){
 return pendingTargets.some(target=>{
  const matchSup=(target.id_supplier!=null&&String(target.id_supplier)===String(supWebId))
   ||(target.supplierId!=null&&String(target.supplierId)===String(sup?.supplierId||''));
  if(!matchSup)return false;
  if(target.id_product_attribute!=null)return String(target.id_product_attribute)===String(supAttr);
  if(target.variantId!==undefined)return target.variantId===null?!variant:Boolean(variant&&String(variant.id)===String(target.variantId));
  return false;
 });
}
const supplierTermSignature=sup=>[String(sup?.reference||''),Number(sup?.costNet||0).toFixed(6),supplierCurrencyCode(sup)].join('|');
export function extractPendingSuppliersFromJob(job,resolvedRelations=null){
 const before=job?.before_snapshot,desired=job?.desired_snapshot;
 if(!before||!desired)return [];
 const bDet=before.details||{},dDet=desired.details||{};
 const dSups=Array.isArray(dDet.suppliers)?dDet.suppliers:[];
 const bSups=Array.isArray(bDet.suppliers)?bDet.suppliers:[];
 const rel=resolvedRelations||job?.resolved_relations||{};
 const resolveSupWebId=sup=>sup?(rel.suppliers?.[sup.supplierId]||(sup.supplierId===desired.supplier_id||!sup.supplierId?rel.supplier_id:null)):null;
 const prevByKey=new Map(bSups.filter(s=>s&&(s.supplierId||numericId(resolveSupWebId(s)))).map(s=>[String(resolveSupWebId(s)||s.supplierId),s]));
 const pending=[];
 const seen=new Set();
 for(const sup of dSups){
  if(!sup)continue;
  const supWebId=resolveSupWebId(sup);
  const supKey=String(supWebId||sup.supplierId||'');
  if(!supKey)continue;
  const prevSup=prevByKey.get(supKey)||bSups.find(s=>s?.supplierId&&s.supplierId===sup.supplierId);
  for(const variant of [null,...(desired.variants||[])]){
   const hasVariantOverride=Boolean(variant&&(dDet.variantMeta?.[variant.id]||dDet.variantMeta?.[variant.sku])?.suppliers?.[sup.supplierId]);
   if(variant&&!hasVariantOverride)continue;
   const prevVar=variant&&(before.variants||[]).find(v=>v.id===variant.id);
   const terms=combinationSupplierTerms(dDet,variant,sup);
   const sameLocal=Boolean(prevSup&&(!variant||prevVar)&&supplierTermSignature(combinationSupplierTerms(bDet,prevVar,prevSup))===supplierTermSignature(terms));
   if(sameLocal)continue;
   const attrId=variant&&numericId(variant.source_id)?String(variant.source_id):'0';
   const dedup=supKey+'|'+(variant?variant.id:'0');
   if(seen.has(dedup))continue;
   seen.add(dedup);
   pending.push({
    ...(sup.supplierId?{supplierId:sup.supplierId}:{}),
    ...(numericId(supWebId)?{id_supplier:String(supWebId)}:{}),
    variantId:variant?variant.id:null,
    ...(variant&&numericId(variant.source_id)?{id_product_attribute:attrId}:(!variant?{id_product_attribute:'0'}:{})),
   });
  }
 }
 return pending;
}
export function buildSafeSupplierRecoveryJob({currentProduct,previousJob=null,pendingSuppliers=null,websiteKey=null,connectorConfig=null,resolvedRelations=null,externalRequest=null}={}){
 if(!currentProduct||!numericId(currentProduct.source_id))throw Error('Falta la ficha actual vinculada a la web para recuperar el proveedor.');
 const extracted=previousJob?extractPendingSuppliersFromJob(previousJob,resolvedRelations):[];
 const priorPending=previousJob?pendingSuppliersList(previousJob):[];
 const rawTargets=[...(Array.isArray(pendingSuppliers)?pendingSuppliers:[]),...priorPending,...extracted];
 const targets=[];
 const seen=new Set();
 for(const t of rawTargets){
  if(!t||typeof t!=='object')continue;
  const supKey=String(t.id_supplier??t.supplierId??'');
  const varKey=t.id_product_attribute!=null?String(t.id_product_attribute):(t.variantId===null?'0':String(t.variantId??''));
  if(!supKey||!varKey)continue;
  const k=supKey+'|'+varKey;
  if(seen.has(k))continue;
  seen.add(k);
  targets.push(structuredClone(t));
 }
 const snapshot=structuredClone(currentProduct);
 return {
  id:crypto.randomUUID(),
  product_id:snapshot.id,
  store_id:snapshot.store_id,
  website_key:websiteKey||snapshot.source_website||previousJob?.website_key,
  external_request:externalRequest||crypto.randomUUID(),
  changes:[],
  before_snapshot:structuredClone(snapshot),
  desired_snapshot:snapshot,
  pending_suppliers:targets,
  resolved_relations:resolvedRelations||previousJob?.resolved_relations||{},
  connector_config:connectorConfig||previousJob?.connector_config||{syncPrices:true,syncStock:true,conflictPolicy:'ask'},
 };
}
export function combinationSupplierTerms(details,variant,supplier){
 if(!variant)return supplier;
 const meta=details.variantMeta?.[variant.id]||details.variantMeta?.[variant.sku];
 const override=meta?.suppliers?.[supplier.supplierId];
 return override?{...supplier,...override}:supplier;
}
const supplierCurrencyCode=terms=>String(terms?.currency??'').trim().toUpperCase();
function supplierCurrencyLookup(invoke,relations){
 let catalogue;
 return async terms=>{
  const code=supplierCurrencyCode(terms);
  if(!code){
   if(!numericId(relations.currency_id))throw Error('Falta verificar la moneda nativa de esta tienda.');
   return String(relations.currency_id);
  }
  if(!/^[A-Z]{3}$/.test(code))throw Error('Código de moneda del proveedor no válido.');
  catalogue??=invoke('prestashop_read',{resource:'currencies',page:0,page_size:100,sort:'oldest'});
  const data=await catalogue;
  if(data?.resource!=='currencies'||!Array.isArray(data.rows)||data.possibly_more!==false)
   throw Error('No se pudo comprobar el catálogo de monedas de la tienda.');
  const matches=data.rows.filter(row=>String(row.iso_code??'').toUpperCase()===code);
  if(matches.length!==1||!numericId(matches[0].id))throw Error('La moneda '+code+' no identifica un registro único de la tienda.');
  return String(matches[0].id);
 };
}
const slugify=text=>String(text||'producto').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,120)||'producto';
async function deriveSubRequestId(baseUuid,tag){
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(baseUuid)+'|'+String(tag))));
 digest[6]=(digest[6]&0x0f)|0x40;
 digest[8]=(digest[8]&0x3f)|0x80;
 const hex=Array.from(digest.slice(0,16),b=>b.toString(16).padStart(2,'0')).join('');
 return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20,32)}`;
}
function normalizeDerivedDesired(before,desired){
 const copy=structuredClone(desired);
 copy.details=copy.details||{};
 const beforeRaw=before?.details?.sourceData||{};
 const raw={...structuredClone(beforeRaw),...structuredClone(copy.details.sourceData||{})};
 const primaryLang=String(copy.details?.primaryLanguageId||raw.__i18n?.primaryLanguageId||before?.details?.primaryLanguageId||'1');
 const desiredBase=centralDefaultCatalogue(copy),beforeBase=centralDefaultCatalogue(before);
 raw.reference=String(copy.sku??'');
 const desiredEan=centralParentEan(copy,raw);
 raw.ean13=desiredEan;
 copy.details.ean=desiredEan;
 if('productEan' in copy.details)copy.details.productEan=desiredEan;
 raw.active=Boolean((copy.catalogue||[]).some(c=>c.active))?'1':'0';
 if(copy.details.basePriceNet!==undefined&&copy.details.basePriceNet!==null&&Number.isFinite(Number(copy.details.basePriceNet))){
  raw.price=Number(copy.details.basePriceNet).toFixed(6);
 }else if(beforeBase&&desiredBase&&(beforeBase.price_cents!==desiredBase.price_cents||beforeBase.tax_basis_points!==desiredBase.tax_basis_points)){
  raw.price=format(net(desiredBase));
 }
 const syncLoc=(field,val)=>{
  if(val===undefined)return;
  const text=String(val??'');
  if(Array.isArray(raw[field])){
   const idx=raw[field].findIndex(row=>String(row.id??row.language_id)===primaryLang);
   if(idx>=0)raw[field][idx]={...raw[field][idx],value:text};
   else raw[field].push({id:primaryLang,value:text});
  }else if(raw[field]?.language&&Array.isArray(raw[field].language)){
   const idx=raw[field].language.findIndex(row=>String(row.id??row.language_id)===primaryLang);
   if(idx>=0)raw[field].language[idx]={...raw[field].language[idx],value:text};
   else raw[field].language.push({id:primaryLang,value:text});
  }else{
   raw[field]=[{id:primaryLang,value:text}];
  }
 };
 if(String(copy.name??'').trim())syncLoc('name',copy.name);
 const dDet=copy.details;
 if(dDet.description!==undefined)syncLoc('description',dDet.description);
 if(dDet.descriptionShort!==undefined)syncLoc('description_short',dDet.descriptionShort);
 if(dDet.metaTitle!==undefined)syncLoc('meta_title',dDet.metaTitle);
 if(dDet.metaDescription!==undefined)syncLoc('meta_description',dDet.metaDescription);
 if(dDet.metaKeywords!==undefined)syncLoc('meta_keywords',dDet.metaKeywords);
 if(dDet.slug!==undefined&&String(dDet.slug||'').trim())syncLoc('link_rewrite',dDet.slug);
 if(dDet.availableNow!==undefined)syncLoc('available_now',dDet.availableNow);
 if(dDet.availableLater!==undefined)syncLoc('available_later',dDet.availableLater);
 if(dDet.deliveryInStock!==undefined)syncLoc('delivery_in_stock',dDet.deliveryInStock);
 if(dDet.deliveryOutStock!==undefined)syncLoc('delivery_out_stock',dDet.deliveryOutStock);
 for(const [key,field] of [['wholesalePrice','wholesale_price'],['weight','weight'],['width','width'],['height','height'],['depth','depth'],['minimalQuantity','minimal_quantity'],['visibility','visibility'],['condition','condition'],['upc','upc'],['isbn','isbn'],['mpn','mpn'],['ecotax','ecotax'],['unitPriceRatio','unit_price_ratio'],['unity','unity'],['additionalShippingCost','additional_shipping_cost'],['availableDate','available_date'],['additionalDeliveryTimes','additional_delivery_times'],['redirectType','redirect_type'],['idTypeRedirected','id_type_redirected'],['lowStockThreshold','low_stock_threshold']]){
  if(dDet[key]!==undefined&&dDet[key]!==null&&dDet[key]!=='')raw[field]=String(dDet[key]);
 }
 for(const [key,field] of [['availableForOrder','available_for_order'],['showPrice','show_price'],['onlineOnly','online_only'],['onSale','on_sale'],['showCondition','show_condition'],['lowStockAlert','low_stock_alert']]){
  if(dDet[key]!==undefined)raw[field]=dDet[key]?'1':'0';
 }
 copy.details.sourceData=raw;
 return copy;
}
function deriveCentralProductIntent(before,desired,config={}){
 const changes=[],seen=new Set(),syncPrices=config?.syncPrices!==false;
 const beforeRec=centralProductRecord(before);
 const primaryLang=String(before.details?.primaryLanguageId||before.details?.sourceData?.__i18n?.primaryLanguageId||'1');
 const push=(field,val,loc=false)=>{
  const key=field+'|'+(loc?primaryLang:'');
  if(seen.has(key))return;
  const prev=loc?localized(beforeRec.__localized?.[field]??beforeRec[field],primaryLang):beforeRec[field];
  // An explicit switch off is safe for this binary field even on older imports.
  if((prev===undefined||prev===null)&&!(field==='available_for_order'&&val==='0'))return;
  seen.add(key);
  changes.push({field,value:String(val),...(loc?{language_id:primaryLang}:{})});
 };
 if(String(before.name??'')!==String(desired.name??'')&&String(desired.name??'').trim())push('name',desired.name,true);
 if(String(before.sku??'')!==String(desired.sku??''))push('reference',desired.sku||'');
 const beforeEan=centralParentEan(before);
 const desiredEan=centralParentEan(desired);
 const historicModalEanWipe=beforeEan!==''&&desiredEan===''&&desired.details?.ean===''&&String(desired.details?.productEan??'')===beforeEan;
 if(beforeEan!==desiredEan&&!historicModalEanWipe)push('ean13',desiredEan);
 const beforeActive=Boolean((before.catalogue||[]).some(c=>c.active)),desiredActive=Boolean((desired.catalogue||[]).some(c=>c.active));
 if(beforeActive!==desiredActive)push('active',desiredActive?'1':'0');
 const beforeBase=centralDefaultCatalogue(before),desiredBase=centralDefaultCatalogue(desired);
 const bHasBaseNet=before.details?.basePriceNet!=null&&Number.isFinite(Number(before.details.basePriceNet));
 const dHasBaseNet=desired.details?.basePriceNet!=null&&Number.isFinite(Number(desired.details.basePriceNet));
 if(syncPrices){
  if(bHasBaseNet&&dHasBaseNet){
   if(Math.round(Number(before.details.basePriceNet)*1e6)!==Math.round(Number(desired.details.basePriceNet)*1e6)){
    push('price',Number(desired.details.basePriceNet).toFixed(6));
   }
  }else if(beforeBase&&desiredBase&&(beforeBase.price_cents!==desiredBase.price_cents||beforeBase.tax_basis_points!==desiredBase.tax_basis_points)){
   push('price',format(net(desiredBase)));
  }
 }
 const bDet=before.details||{},dDet=desired.details||{};
 for(const [key,field] of [['description','description'],['descriptionShort','description_short'],['metaTitle','meta_title'],['metaDescription','meta_description'],['metaKeywords','meta_keywords'],['slug','link_rewrite'],['availableNow','available_now'],['availableLater','available_later'],['deliveryInStock','delivery_in_stock'],['deliveryOutStock','delivery_out_stock']]){
  if(dDet[key]!==undefined&&String(bDet[key]??'')!==String(dDet[key]??'')){
   if(field==='link_rewrite'&&!String(dDet[key]||'').trim())continue;
   push(field,String(dDet[key]??''),true);
  }
 }
 for(const [key,field] of [['wholesalePrice','wholesale_price'],['weight','weight'],['width','width'],['height','height'],['depth','depth'],['minimalQuantity','minimal_quantity'],['visibility','visibility'],['condition','condition'],['upc','upc'],['isbn','isbn'],['mpn','mpn'],['ecotax','ecotax'],['unitPriceRatio','unit_price_ratio'],['unity','unity'],['additionalShippingCost','additional_shipping_cost'],['availableDate','available_date'],['additionalDeliveryTimes','additional_delivery_times'],['redirectType','redirect_type'],['idTypeRedirected','id_type_redirected'],['lowStockThreshold','low_stock_threshold']]){
  if(dDet[key]!==undefined&&dDet[key]!==null&&dDet[key]!==''&&String(bDet[key]??'')!==String(dDet[key]??''))push(field,String(dDet[key]));
 }
 for(const [key,field] of [['availableForOrder','available_for_order'],['showPrice','show_price'],['onlineOnly','online_only'],['onSale','on_sale'],['showCondition','show_condition'],['lowStockAlert','low_stock_alert']]){
  if(dDet[key]!==undefined&&(Boolean(bDet[key])!==Boolean(dDet[key])
   ||(key==='availableForOrder'&&dDet[key]===false&&bDet[key]==null)))push(field,dDet[key]?'1':'0');
 }
 return changes.length?{resource:'products',recordId:before.id,changes}:null;
}
function hasCombinationPriceChange(bDet,dDet,beforeBase,desiredBase,bCat,dCat,bMeta={},dMeta={}){
 const bHasBaseNet=bDet?.basePriceNet!=null&&Number.isFinite(Number(bDet.basePriceNet));
 const dHasBaseNet=dDet?.basePriceNet!=null&&Number.isFinite(Number(dDet.basePriceNet));
 const baseNetChanged=bHasBaseNet&&dHasBaseNet&&Math.round(Number(bDet.basePriceNet)*1e6)!==Math.round(Number(dDet.basePriceNet)*1e6);
 const priceImpactChanged=bMeta.priceImpact!==undefined&&dMeta.priceImpact!==undefined&&Math.round(Number(bMeta.priceImpact)*1e6)!==Math.round(Number(dMeta.priceImpact)*1e6);
 const baseChanged=(bHasBaseNet&&dHasBaseNet)?baseNetChanged:(beforeBase&&desiredBase&&beforeBase.price_cents!==desiredBase.price_cents);
 const catChanged=Boolean(bCat&&dCat&&(bCat.price_cents!==dCat.price_cents||bCat.tax_basis_points!==dCat.tax_basis_points));
 return Boolean(priceImpactChanged||(dCat&&(baseChanged||catChanged)));
}
function hasExistingProductExtensions(before,desired,config={}){
 const syncStock=config?.syncStock!==false,syncPrices=config?.syncPrices!==false;
 const bDet=before.details||{},dDet=desired.details||{};
 const beforeBase=centralDefaultCatalogue(before),desiredBase=centralDefaultCatalogue(desired);
 for(const v of (desired.variants||[])){
  if(!numericId(v.source_id)){if(v.active!==false)return true;continue;}
  const bv=(before.variants||[]).find(x=>x.id===v.id);
  if(!bv)continue;
  const bCat=(before.catalogue||[]).find(c=>c.variant_id===v.id);
  const dCat=(desired.catalogue||[]).find(c=>c.variant_id===v.id);
  if(String(bv.sku??'')!==String(v.sku??'')&&String(v.sku??'').trim())return true;
  if(bCat&&dCat&&String(bCat.ean??'')!==String(dCat.ean??''))return true;
  if(v.cost_net!=null&&String(bv.cost_net??'')!==String(v.cost_net??''))return true;
  if(syncPrices&&bCat&&dCat&&hasCombinationPriceChange(bDet,dDet,beforeBase,desiredBase,bCat,dCat))return true;
  const bImg=String(bDet.variantImages?.[v.id]??bDet.variantImages?.[v.sku]??''),dImg=String(dDet.variantImages?.[v.id]??dDet.variantImages?.[v.sku]??'');
  if(numericId(v.source_id)&&dImg&&bImg!==dImg)return true;
  const bMeta=bDet.variantMeta?.[v.id]||{},dMeta=dDet.variantMeta?.[v.id]||{};
  if(syncPrices&&bMeta.priceImpact!==undefined&&dMeta.priceImpact!==undefined&&Math.round(Number(bMeta.priceImpact)*1e6)!==Math.round(Number(dMeta.priceImpact)*1e6))return true;
  if(Number(bMeta.weightImpact??0)!==Number(dMeta.weightImpact??0))return true;
  if(JSON.stringify(bMeta.suppliers??bDet.variantMeta?.[v.sku]?.suppliers??{})!==JSON.stringify(dMeta.suppliers??dDet.variantMeta?.[v.sku]?.suppliers??{}))return true;
  if(String(bMeta.minimalQuantity??'1')!==String(dMeta.minimalQuantity??'1'))return true;
  for(const k of ['upc','isbn','mpn']){if(String(bMeta[k]??'')!==String(dMeta[k]??''))return true;}
  if(Number(bMeta.ecotax??0)!==Number(dMeta.ecotax??0))return true;
 }
 if(String(bDet.defaultVariantId||'')!==String(dDet.defaultVariantId||''))return true;
 if(JSON.stringify(bDet.relatedProductIds||[])!==JSON.stringify(dDet.relatedProductIds||[])||(Array.isArray(dDet.relatedProductIds)&&dDet.relatedProductIds.length>0))return true;
 if(JSON.stringify(bDet.features||[])!==JSON.stringify(dDet.features||[]))return true;
 if(JSON.stringify(bDet.specificPrices||[])!==JSON.stringify(dDet.specificPrices||[]))return true;
 const bCover=Array.isArray(bDet.images)?bDet.images.find(i=>i?.isCover)?.id:'';
 const dCover=Array.isArray(dDet.images)?dDet.images.find(i=>i?.isCover)?.id:'';
 if(dCover&&String(bCover||'')!==String(dCover))return true;
 if(Array.isArray(dDet.images)&&dDet.images.some(i=>!numericId(i?.id)&&i?.url))return true;
 for(const bv of (before.variants||[])){
  if(!numericId(bv.source_id)||bv.active===false)continue;
  const dv=(desired.variants||[]).find(x=>x.id===bv.id);
  if(!dv||dv.active===false)return true;
 }
 if(before.brand_id!==desired.brand_id||before.supplier_id!==desired.supplier_id)return true;
 if(bDet.taxRulesGroupId!==dDet.taxRulesGroupId||String(bDet.defaultCategory||'')!==String(dDet.defaultCategory||''))return true;
 if(JSON.stringify(bDet.categories||[])!==JSON.stringify(dDet.categories||[]))return true;
 if(syncStock){
  for(const dCat of (desired.catalogue||[])){
   const bCat=(before.catalogue||[]).find(c=>c.variant_id===dCat.variant_id);
   if(!bCat||Number(bCat.stock)!==Number(dCat.stock))return true;
  }
 }
 if(Array.isArray(dDet.images)&&dDet.images.some(img=>!numericId(img?.id)&&typeof img?.url==='string'&&img.url.startsWith('data:image/')))return true;
 const bImgs=Array.isArray(bDet.images)?bDet.images:[],dImgs=Array.isArray(dDet.images)?dDet.images:[];
 if(dImgs.some(image=>replacesProductImage(image,bImgs.find(previous=>String(previous?.id)===String(image?.id)))))return true;
 if(bImgs.some(bi=>numericId(bi?.id)&&!dImgs.some(di=>String(di?.id||'')===String(bi.id))))return true;
 if(dImgs.some(di=>!numericId(di?.id)&&String(di?.url||'')&&String(di?.legend??'').trim()))return true;
 if(dImgs.some((di,idx)=>{if(!numericId(di?.id))return false;const biIdx=bImgs.findIndex(bi=>String(bi?.id||'')===String(di.id));return biIdx>=0&&(biIdx!==idx||String(bImgs[biIdx]?.legend||'')!==String(di.legend||''));}))return true;
 if(JSON.stringify(bDet.suppliers||[])!==JSON.stringify(dDet.suppliers||[]))return true;
 return false;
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
 const hasExplicitBaseNet=before.details?.basePriceNet!=null&&job.desired_snapshot?.details?.basePriceNet!=null&&Number.isFinite(Number(before.details.basePriceNet))&&Number.isFinite(Number(job.desired_snapshot.details.basePriceNet));
 let previous,desired,expected;
 if(plan.resource==='products'){
  if(hasExplicitBaseNet){
   previous=remoteBase;desired=micros(Number(job.desired_snapshot.details.basePriceNet).toFixed(6));expected=parent.price;
   const savedBaseNet=Number(before.details.basePriceNet).toFixed(6);
   if(job.connector_config?.conflictPolicy!=='prefer_central'&&!equalCentralRemoteField('price',parent.price,savedBaseNet)){
    let impact=0n;
    if(before.variants.length){
     const originalDefault=before.details?.nativePrice?.attribute_id??before.details?.sourceData?.cache_default_attribute??before.details?.sourceData?.id_default_combination;
     const selected=before.variants.find(row=>row.id===before.details?.defaultVariantId)||before.variants.find(row=>String(row.source_id)===String(originalDefault));
     if(selected&&selected.source_website===job.website_key&&numericId(selected.source_id)){
      const combination=await read('combinations',selected.source_id);
      if(String(combination.id_product)===String(before.source_id))impact=micros(combination.price);
     }
    }
    const desiredBase=centralDefaultCatalogue(job.desired_snapshot);
    if(gross(remoteBase+impact,base)!==base.price_cents&&(!desiredBase||gross(remoteBase+impact,desiredBase)!==desiredBase.price_cents))throw Error('La web ha cambiado el precio del producto.');
   }
  }else{
   let impact=0n;
   if(before.variants.length){
    const originalDefault=before.details?.nativePrice?.attribute_id??before.details?.sourceData?.cache_default_attribute??before.details?.sourceData?.id_default_combination;
    const selected=before.variants.find(row=>row.id===before.details?.defaultVariantId)||before.variants.find(row=>String(row.source_id)===String(originalDefault));
    if(!selected||base.variant_id!==selected.id||selected.source_website!==job.website_key||!numericId(selected.source_id))throw Error('Falta identificar la combinación predeterminada del precio.');
    const combination=await read('combinations',selected.source_id);if(String(combination.id_product)!==String(before.source_id))throw Error('La combinación de precio pertenece a otro producto.');impact=micros(combination.price);
   }
   previous=remoteBase+impact;desired=micros(change.value)-impact;expected=parent.price;
   if(desired<0n)throw Error('El nuevo precio requiere redistribuir los impactos de las combinaciones.');
   const desiredBase=centralDefaultCatalogue(job.desired_snapshot);
   const hasOfferOnBefore=Array.isArray(before.details?.specificPrices)&&before.details.specificPrices.length>0;
   const matchesStoredBase=hasOfferOnBefore&&before.details?.basePriceNet!=null&&equalCentralRemoteField('price',parent.price,Number(before.details.basePriceNet).toFixed(6));
   if(!matchesStoredBase&&gross(previous,base)!==base.price_cents&&(!desiredBase||gross(previous,desiredBase)!==desiredBase.price_cents))throw Error('La web ha cambiado el precio del producto.');
  }
 }else{
  const combination=await read('combinations',plan.record_id);if(String(combination.id_product)!==String(before.source_id))throw Error('La combinación de precio pertenece a otro producto.');
  const variant=before.variants.find(row=>row.id===job.changes.recordId),item=before.catalogue.find(row=>row.variant_id===variant?.id);
  if(!item)throw Error('Falta el precio anterior de la combinación.');
  previous=remoteBase+micros(combination.price);desired=net(base)+micros(change.value)-remoteBase;expected=combination.price;
  const desiredItem=job.desired_snapshot.catalogue.find(row=>row.variant_id===variant.id);
  const hasOfferOnBefore=Array.isArray(before.details?.specificPrices)&&before.details.specificPrices.length>0;
  const matchesStoredBase=hasOfferOnBefore&&before.details?.basePriceNet!=null&&equalCentralRemoteField('price',parent.price,Number(before.details.basePriceNet).toFixed(6));
  if(!matchesStoredBase&&gross(previous,item)!==item.price_cents&&(!desiredItem||gross(previous,desiredItem)!==desiredItem.price_cents))throw Error('La web ha cambiado el precio de la combinación.');
 }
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
 let validationDesired=desired,payloadBefore=before;
 if(Array.isArray(intent)&&intent.length===0){
  const derived=deriveCentralProductIntent(before,desired,job.connector_config);
  if(!derived){
   if(hasExistingProductExtensions(before,desired,job.connector_config)||pendingSuppliersList(job).length>0){
    return {kind:'extensions_only',website:job.website_key,record_id:String(before.source_id)};
   }
   return {kind:'noop'};
  }
  intent=derived;
  validationDesired=normalizeDerivedDesired(before,desired);
  if((before.catalogue||[]).some(bc=>{const dc=(desired.catalogue||[]).find(c=>(bc.variant_id&&c.variant_id===bc.variant_id)||c.id===bc.id);return dc&&dc.tax_basis_points!==bc.tax_basis_points;})){
   payloadBefore=structuredClone(before);
   for(const bc of payloadBefore.catalogue||[]){
    const dc=(desired.catalogue||[]).find(c=>(bc.variant_id&&c.variant_id===bc.variant_id)||c.id===bc.id);
    if(dc)bc.tax_basis_points=dc.tax_basis_points;
   }
  }
 }
 if(!intent||Array.isArray(intent)||!['products','combinations'].includes(intent.resource))throw Error('Esta solicitud necesita reconstruir su revisión de campos antes de enviarse.');
 const {changes,variant}=centralProductChanges(payloadBefore,intent.resource,intent.recordId,intent.changes);
 const built=centralProductEditPayload(payloadBefore,intent.resource,intent.recordId,changes);
 verifyCentralProductEdit(validationDesired,built.payload,intent.resource,intent.recordId,changes);
 const target=intent.resource==='products'?before:variant;
 if(!numericId(target.source_id)||target.source_website!==job.website_key)throw Error('El registro no tiene un vínculo inequívoco con esta web.');
 const record=intent.resource==='products'?centralProductRecord(before):centralCombinationRecord(before,variant,{...(job.source_combinations?.[variant.id]||{}),...(before.details?.copyVariantMetadata?.[variant.id]||{})});
 const expected=changes.map(change=>{
  const value=LOCALIZED_PRODUCT_FIELDS.includes(change.field)&&intent.resource==='products'?localized(record.__localized?.[change.field]??record[change.field],change.language_id):record[change.field];
  if(value==null&&intent.resource==='products'&&change.field==='available_for_order'&&change.value==='0'){
   return {...change,before:'1'};
  }
  if(value===undefined||value===null)throw Error('Falta el valor anterior de '+change.field+'; no se sobrescribirá la web a ciegas.');
  return {...change,before:String(value)};
 });
 return {kind:'update',website:job.website_key,resource:intent.resource,record_id:String(target.source_id),...(intent.resource==='combinations'?{expected_product_id:String(before.source_id)}:{}),changes,expected};
}

const foldName=v=>String(v||'').normalize('NFKC').trim().toLocaleLowerCase('es');
const readTransName=(row,primary)=>{const v=row?.name;if(typeof v==='string')return v;const list=Array.isArray(v)?v:v?.language;return Array.isArray(list)?(list.find(x=>String(x.id)===String(primary))?.value||list[0]?.value||''):'';};
async function readAllPrestashopPages(invoke,resource){
 const rows=[];
 for(let page=0;page<20;page++){
  const res=await invoke('prestashop_read',{resource,page,page_size:100,sort:'oldest'});
  const batch=Array.isArray(res?.rows)?res.rows:[];
  rows.push(...batch);
  if(batch.length<100||!res?.possibly_more)break;
 }
 return rows;
}
async function resolveOrCreateOptionValues(invoke,parentRequestId,remoteId,languages,variant,existingProduct){
 const entries=Object.entries(variant?.attributes||{});
 const pairs=entries.length?entries:[['Variante',String(variant?.name||'Estándar')]];
 const primary=languages[0]||'1';
 const options=await readAllPrestashopPages(invoke,'product_options');
 const optionValues=await readAllPrestashopPages(invoke,'product_option_values');
 const valueIds=[];
 for(let i=0;i<pairs.length;i++){
  const [groupRaw,valRaw]=pairs[i];
  const groupName=String(groupRaw||'Atributo').trim().slice(0,120),valName=String(valRaw||'Valor').trim().slice(0,120);
  if(!groupName||!valName)continue;
  let group=options.find(g=>foldName(readTransName(g,primary))===foldName(groupName));
  if(!group){
   const stepArgs={parent_request_id:parentRequestId,product_id:remoteId,kind:'attribute_group',step_key:'ag-'+slugify(groupName).slice(0,40),fields:{group_type:'select',name:languages.map(l=>({language_id:l,value:groupName})),public_name:languages.map(l=>({language_id:l,value:groupName.slice(0,64)}))},...(existingProduct?{existing_product:true}:{})};
   const prep=await invoke('prestashop_product_step_prepare',stepArgs);
   if(prep?.fingerprint){
    const res=await invoke('prestashop_product_step_commit',{...stepArgs,expected_fingerprint:prep.fingerprint,confirmed:true});
    if(numericId(res?.record_id)){group={id:String(res.record_id),name:groupName};options.push(group);}
   }
  }
  if(!group?.id)throw Error('No se pudo resolver el grupo de atributo '+groupName+'.');
  let optVal=optionValues.find(v=>String(v.id_attribute_group)===String(group.id)&&foldName(readTransName(v,primary))===foldName(valName));
  if(!optVal){
   const valArgs={parent_request_id:parentRequestId,product_id:remoteId,kind:'attribute_value',step_key:'av-'+String(group.id)+'-'+slugify(valName).slice(0,32),fields:{id_attribute_group:String(group.id),color:'',name:languages.map(l=>({language_id:l,value:valName}))},...(existingProduct?{existing_product:true}:{})};
   const prep=await invoke('prestashop_product_step_prepare',valArgs);
   if(prep?.fingerprint){
    const res=await invoke('prestashop_product_step_commit',{...valArgs,expected_fingerprint:prep.fingerprint,confirmed:true});
    if(numericId(res?.record_id)){optVal={id:String(res.record_id),id_attribute_group:String(group.id),name:valName};optionValues.push(optVal);}
   }
  }
  if(!optVal?.id)throw Error('No se pudo resolver el valor de atributo '+valName+'.');
  valueIds.push(String(optVal.id));
 }
 return valueIds;
}
async function applyStockChanges(invoke,parentRequestId,remoteId,items,d,existingProduct=true){
 if(!items.length)return 0;
 const stockRows=await invoke('prestashop_read',{resource:'stock_availables',product_ids:[remoteId],page:0,page_size:100});
 const rows=Array.isArray(stockRows?.rows)?stockRows.rows:[];
 let updated=0;
 for(const item of items){
  const match=rows.find(r=>String(r.id_product_attribute)===String(item.attributeId));
  if(!match?.id)continue;
  const qty=Math.max(0,Math.round(Number(item.quantity)));
  if(Number(match.quantity)===qty)continue;
  const stArgs={parent_request_id:parentRequestId,product_id:remoteId,record_id:String(match.id),kind:'stock',step_key:'stock-'+String(item.attributeId),fields:{id_product_attribute:String(item.attributeId),quantity:String(qty),out_of_stock:String(d.outOfStock??match.out_of_stock??'2'),depends_on_stock:'0',...(d.location!==undefined?{location:String(d.location||'')}:{})},...(existingProduct?{existing_product:true}:{})};
  const sp=await invoke('prestashop_product_step_prepare',stArgs);
  if(sp?.can_commit&&sp?.fingerprint){
   await invoke('prestashop_product_step_commit',{...stArgs,expected_fingerprint:sp.fingerprint,confirmed:true});
   updated++;
  }
 }
 return updated;
}
const legendTranslations=(text,details,storeLanguages=null)=>{const clean=String(text||'').replace(/[<>{}=]/g,' ').trim().slice(0,128);const explicit=Array.isArray(storeLanguages)&&storeLanguages.length?[...new Set(storeLanguages.map(id=>String(id||'')).filter(id=>/^[1-9]\d{0,14}$/.test(id)))]:[];const langs=explicit.length?explicit:(Array.isArray(details?.sourceData?.languages)&&details.sourceData.languages.length?[...new Set(details.sourceData.languages.map(l=>String(l?.id||'')).filter(id=>/^[1-9]\d{0,14}$/.test(id)))]:[String(details?.primaryLanguageId||details?.sourceData?.__i18n?.primaryLanguageId||'1')]);return langs.map(language_id=>({language_id,value:clean}));};
async function resolveStoreLanguageIds(invoke,details=null,explicitLangs=null){
 if(Array.isArray(explicitLangs)&&explicitLangs.length)return [...new Set(explicitLangs.map(id=>String(id||'')).filter(id=>/^[1-9]\d{0,14}$/.test(id)))];
 if(Array.isArray(details?.sourceData?.languages)&&details.sourceData.languages.length){
  const fromSource=[...new Set(details.sourceData.languages.map(l=>String(l?.id||'')).filter(id=>/^[1-9]\d{0,14}$/.test(id)))];
  if(fromSource.length)return fromSource;
 }
 try{
  const profile=await invoke('prestashop_product_create_profile',{});
  const ids=Array.isArray(profile?.language_ids)&&profile.language_ids.length?profile.language_ids.map(String):(Array.isArray(profile?.languages)&&profile.languages.length?profile.languages.map(l=>String(l?.id||l)):[]);
  const valid=[...new Set(ids.filter(id=>/^[1-9]\d{0,14}$/.test(id)))];
  if(valid.length)return valid;
 }catch{}
 return [String(details?.primaryLanguageId||details?.sourceData?.__i18n?.primaryLanguageId||'1')];
}
// El Webservice oficial puede no exponer `totus_product_images`. La foto puede
// haberse guardado mientras sus metadatos quedan pendientes en esa tienda.
function imageLegendUnsupported(err){return /totus_product_images/i.test(String(err?.message||err))&&/HTTP 400|HTTP 404|no admit|no disponible|necesita (?:GET|PUT)/i.test(String(err?.message||err));}
async function uploadPendingProductImages(invoke,parentRequestId,remoteId,images,existingProduct,details=null,previousImages=[],storeLanguages=null){
 const idByUrl={},warnings=[];let uploaded=0,lastErr='';
 if(!Array.isArray(images))return {uploaded,idByUrl,warnings};
 const previousList=Array.isArray(previousImages)?previousImages:[];
 const previousByUrl=new Map(previousList.filter(image=>image?.url).map(image=>[String(image.url),image]));
 const previousById=new Map(previousList.filter(image=>numericId(image?.id)).map(image=>[String(image.id),image]));
 const uploadedByUrl={};
 for(let i=0;i<images.length;i++){
  const img=images[i],url=String(img?.url||'');
  const replace=existingProduct&&replacesProductImage(img,previousById.get(String(img?.id)));
  if(numericId(img?.id)&&!replace){
   if(url)idByUrl[url]=String(img.id);
   continue;
  }
  const previous=previousByUrl.get(url);
  if(!replace&&(numericId(previous?.id)||idByUrl[url])){
   const id=String(numericId(previous?.id)?previous.id:idByUrl[url]);
   idByUrl[url]=id;
   if(img?.id)idByUrl[String(img.id)]=id;
   continue;
  }
  let mime='image/png',ext='.png',base64='';
  if(url.startsWith('data:image/')){
   const comma=url.indexOf(',');if(comma<0)continue;
   base64=url.slice(comma+1);
   if(url.startsWith('data:image/jpeg')){mime='image/jpeg';ext='.jpg';}
  }else if(/^https?:\/\//i.test(url)){
   try{
    const resp=await fetch(url,{redirect:'follow',headers:{'User-Agent':'Mozilla/5.0','Accept':'image/jpeg,image/png,image/*,*/*;q=0.8'},signal:AbortSignal.timeout(15000)});
    if(!resp.ok){lastErr='HTTP '+resp.status+' al descargar '+url;continue;}
    const ct=(resp.headers.get('content-type')||'').toLowerCase();
    const bytes=new Uint8Array(await resp.arrayBuffer());
    if(!bytes.length||bytes.length>4000000){lastErr='Tamaño imagen inválido: '+bytes.length;continue;}
    let bin='';for(let b=0;b<bytes.length;b++)bin+=String.fromCharCode(bytes[b]);
    base64=btoa(bin);
    const isPngBytes=bytes.length>=4&&bytes[0]===0x89&&bytes[1]===0x50&&bytes[2]===0x4e&&bytes[3]===0x47;
    const isJpgBytes=bytes.length>=3&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
    if(isPngBytes){mime='image/png';ext='.png';}
    else if(isJpgBytes||(!isPngBytes&&(ct.includes('jpeg')||ct.includes('jpg')||/\.jpe?g(\?|$)/i.test(url)))){mime='image/jpeg';ext='.jpg';}
   }catch(err){lastErr='Fetch img err: '+(err?.message||err);continue;}
  }else continue;
  if(!base64||base64.length>5592408){lastErr='Datos no válidos para la imagen '+(i+1)+'.';continue;}
  const rawName=String(img?.name||`imagen-${i+1}`).replace(/[^\w.-]+/g,'-').replace(/\.[^.]+$/,'').slice(0,100)||`imagen-${i+1}`;
  const imgArgs={parent_request_id:parentRequestId,product_id:remoteId,...(existingProduct?{existing_product:true}:{}),
   ...(replace?{kind:'image_replace',record_id:String(img.id),step_key:'img-replace-'+img.id}:{kind:'image',step_key:'img-'+i}),
   image:{name:rawName+ext,mime,base64}};
  try{
   const ip=await invoke('prestashop_product_step_prepare',imgArgs);
   if(ip?.can_commit&&ip?.fingerprint){
    const ir=await invoke('prestashop_product_step_commit',{...imgArgs,expected_fingerprint:ip.fingerprint,confirmed:true});
    if(numericId(ir?.record_id)&&(!replace||(String(ir.record_id)===String(img.id)&&ir.verified===true))){
     const id=String(ir.record_id);
     idByUrl[url]=id;
     if(img?.id)idByUrl[String(img.id)]=id;
     if(!ir.deduplicated){if(!replace)uploadedByUrl[url]=id;uploaded++;}
    }
    else lastErr='La imagen '+(i+1)+' no tiene un ID nativo comprobado.';
   }else{lastErr='Cannot commit img-'+i+': '+JSON.stringify(ip);}
  }catch(err){lastErr='Stage img-'+i+' err: '+(err?.message||err);}
 }
 if(lastErr)throw Error(lastErr);
 // Leyendas de imágenes recién subidas: se envían con el paso nativo image_metadata ya existente.
 const legendPending=images.filter(img=>String(img?.legend??'').trim()&&numericId(!numericId(img?.id)?uploadedByUrl[String(img?.url||'')]:''));
 const resolvedLangs=legendPending.length?await resolveStoreLanguageIds(invoke,details,storeLanguages):null;
 for(const img of images){
  const legend=String(img?.legend??'').trim();
  const newId=!numericId(img?.id)?uploadedByUrl[String(img?.url||'')]:'';
  if(!legend||!numericId(newId))continue;
  const metaArgs={parent_request_id:parentRequestId,product_id:remoteId,record_id:String(newId),existing_product:true,kind:'image_metadata',step_key:'imgmeta-'+String(newId),fields:{legend:legendTranslations(legend,details,resolvedLangs)}};
  try{
   const mp=await invoke('prestashop_product_step_prepare',metaArgs);
   if(!mp?.can_commit||!mp?.fingerprint)throw Error('No se pudo preparar la leyenda.');
   const saved=await invoke('prestashop_product_step_commit',{...metaArgs,expected_fingerprint:mp.fingerprint,confirmed:true});
   if(saved?.verified!==true)throw Error('No se pudo releer la leyenda.');
  }catch(err){
   if(!imageLegendUnsupported(err))throw Error('Leyenda imagen '+newId+': '+(err?.message||err));
   warnings.push('Leyenda de imagen #'+newId+' pendiente: recurso nativo no disponible ('+String(err?.message||err).replace(/\s+/g,' ').slice(0,420)+').');
  }
 }
 return {uploaded,idByUrl,warnings};
}
async function applyExistingProductExtensions(invoke,job,before,desired,remoteId,{bindCreatedVariant}){
 const cfg=job.connector_config||{},syncStock=cfg.syncStock!==false,syncPrices=cfg.syncPrices!==false,conflictPolicy=cfg.conflictPolicy||'ask';
 const rel=job.resolved_relations||{},d=desired.details||{},bDet=before.details||{};
 let applied=0;
 const stageErrors=[];
 const {uploaded:uploadedImgs,idByUrl,warnings}=await uploadPendingProductImages(invoke,job.external_request,remoteId,d.images,true,d,bDet.images);
 applied+=uploadedImgs;
 const beforeBase=centralDefaultCatalogue(before),desiredBase=centralDefaultCatalogue(desired);
 const variantIdMap={};
 for(const v of [...(before.variants||[]),...(desired.variants||[])]){
  if(numericId(v?.source_id)&&(!v.source_website||v.source_website===job.website_key)){
   variantIdMap[String(v.id)]=String(v.source_id);
   if(v.sku)variantIdMap[String(v.sku)]=String(v.source_id);
   variantIdMap[String(v.source_id)]=String(v.source_id);
  }
 }
 const resolveAttrId=raw=>{const k=String(raw||'0');return k==='0'?'0':(variantIdMap[k]||(numericId(k)?k:'0'));};
 const newVariants=(desired.variants||[]).filter(v=>(!numericId(v.source_id)||(v.source_website&&v.source_website!==job.website_key))&&v.active!==false);
 const needsParentBaseNet=syncPrices&&((desired.variants||[]).some(v=>{if(!numericId(v.source_id)||v.source_website!==job.website_key)return false;const bCat=(before.catalogue||[]).find(c=>c.variant_id===v.id),dCat=(desired.catalogue||[]).find(c=>c.variant_id===v.id),bMeta=bDet.variantMeta?.[v.id]||{},dMeta=d.variantMeta?.[v.id]||{};return hasCombinationPriceChange(bDet,d,beforeBase,desiredBase,bCat,dCat,bMeta,dMeta);})||newVariants.length>0);
 let remoteParentBaseMicros=null;
 if(needsParentBaseNet){
  try{
   const pRes=await invoke('prestashop_item_read',{resource:'products',record_id:remoteId});
   if(pRes?.item?.price!==undefined&&/^-?\d+(?:\.\d{1,6})?$/.test(String(pRes.item.price)))remoteParentBaseMicros=micros(pRes.item.price);
  }catch{}
  if(remoteParentBaseMicros===null){
   if(d.basePriceNet!=null&&Number.isFinite(Number(d.basePriceNet)))remoteParentBaseMicros=micros(Number(d.basePriceNet).toFixed(6));
   else if(desiredBase)remoteParentBaseMicros=net(desiredBase);
  }
 }
 // 1. Existing combinations edits (SKU, EAN, cost, price)
 for(const v of (desired.variants||[])){
  if(!numericId(v.source_id)||v.source_website!==job.website_key)continue;
  const bv=(before.variants||[]).find(x=>x.id===v.id);
  if(!bv)continue;
  const bCat=(before.catalogue||[]).find(c=>c.variant_id===v.id);
  const dCat=(desired.catalogue||[]).find(c=>c.variant_id===v.id);
  const cChanges=[];
  if(String(bv.sku??'')!==String(v.sku??'')&&String(v.sku??'').trim())cChanges.push({field:'reference',value:String(v.sku)});
  if(bCat&&dCat&&String(bCat.ean??'')!==String(dCat.ean??''))cChanges.push({field:'ean13',value:String(dCat.ean||'')});
  if(v.cost_net!=null&&Number.isFinite(Number(v.cost_net))&&(bv.cost_net==null||Math.round(Number(bv.cost_net)*1e6)!==Math.round(Number(v.cost_net)*1e6)))cChanges.push({field:'wholesale_price',value:Number(v.cost_net).toFixed(6)});
  const bMeta=bDet.variantMeta?.[v.id]||{},dMeta=d.variantMeta?.[v.id]||{};
  if(syncPrices&&dCat&&remoteParentBaseMicros!==null&&hasCombinationPriceChange(bDet,d,beforeBase,desiredBase,bCat,dCat,bMeta,dMeta)){
   const impact=dMeta.priceImpact!==undefined&&d.basePriceNet!=null&&Number.isFinite(Number(dMeta.priceImpact))?micros(Number(dMeta.priceImpact).toFixed(6)):(net(dCat)-remoteParentBaseMicros);
   cChanges.push({field:'price',value:format(impact)});
  }
  if(Number(bMeta.weightImpact??0)!==Number(dMeta.weightImpact??0))cChanges.push({field:'weight',value:Number(dMeta.weightImpact??0).toFixed(6)});
  if(String(bMeta.minimalQuantity??'1')!==String(dMeta.minimalQuantity??'1'))cChanges.push({field:'minimal_quantity',value:String(Math.max(1,Number(dMeta.minimalQuantity||1)))});
  for(const k of ['upc','isbn','mpn']){if(String(bMeta[k]??'')!==String(dMeta[k]??''))cChanges.push({field:k,value:String(dMeta[k]??'')});}
  if(Number(bMeta.ecotax??0)!==Number(dMeta.ecotax??0))cChanges.push({field:'ecotax',value:Number(dMeta.ecotax??0).toFixed(6)});
  if(cChanges.length){
   const combReq=await deriveSubRequestId(job.external_request,'comb-'+v.source_id);
   const args={resource:'combinations',record_id:String(v.source_id),expected_product_id:remoteId,changes:cChanges};
   const preview=await invoke('prestashop_product_prepare',args);
   if(preview?.persisted!==false||!Array.isArray(preview.changes))throw Error('No se pudo preparar la combinación #'+v.source_id+'.');
   if(conflictPolicy==='ask'){
    const bRec=centralCombinationRecord(before,bv,{...(job.source_combinations?.[bv.id]||{}),...(bDet?.copyVariantMetadata?.[bv.id]||{})});
    for(const ch of cChanges){
     const act=preview.changes.find(x=>x.field===ch.field);
     const baseBefore=ch.field==='price'&&bMeta.priceImpact!==undefined&&Number.isFinite(Number(bMeta.priceImpact))?Number(bMeta.priceImpact).toFixed(6):(ch.field==='wholesale_price'&&bRec[ch.field]===''?'0.000000':bRec[ch.field]);
     if(act&&baseBefore!==undefined&&!equalCentralRemoteField(ch.field,act.before,baseBefore)&&!equalCentralRemoteField(ch.field,act.before,ch.value)){
      return {conflict:'La web cambió '+ch.field+' de la combinación #'+(v.sku||v.source_id)+'.'};
     }
    }
   }
   if(preview.changes.some(r=>r.changed!==false)){
    if(preview.can_commit!==true)throw Error('La conexión no permite editar combinaciones.');
    await invoke('prestashop_product_commit',{...args,request_id:combReq,expected_fingerprint:preview.fingerprint,confirmed:true,recover_unchanged:true});
    applied++;
   }
  }
  const beforeImgId=String(bDet.variantImages?.[v.id]||bDet.variantImages?.[v.sku]||job.source_combinations?.[v.id]?.associations?.images?.[0]?.id||'');
  const rawDesiredImg=String(d.variantImages?.[v.id]||d.variantImages?.[v.sku]||'');
  const desiredImgId=idByUrl[rawDesiredImg]||rawDesiredImg;
  if(rawDesiredImg&&rawDesiredImg!==beforeImgId&&!numericId(desiredImgId))
   throw Error('No se pudo identificar la imagen vinculada a la combinación #'+(v.sku||v.source_id)+'.');
  if(numericId(desiredImgId)&&desiredImgId!==beforeImgId){
   const imgArgs={parent_request_id:job.external_request,product_id:remoteId,record_id:String(v.source_id),existing_product:true,kind:'variation_edit',step_key:'vimg-'+String(v.source_id),fields:{},associations:{images:[desiredImgId]}};
   const ip=await invoke('prestashop_product_step_prepare',imgArgs);
   if(!ip?.can_commit||!ip?.fingerprint)throw Error('No se pudo preparar la foto de la combinación.');
   const result=await invoke('prestashop_product_step_commit',{...imgArgs,expected_fingerprint:ip.fingerprint,confirmed:true});
   if(result?.verified!==true)throw Error('No se pudo releer la foto vinculada a la combinación.');
   applied++;
  }
 }
 // 1a. Update default combination first if switching to an existing variant, so removing the old default cannot fail
 let defaultUpdatedEarly=false;
 if(String(bDet.defaultVariantId||'')!==String(d.defaultVariantId||'')&&d.defaultVariantId){
  const defVar=(desired.variants||[]).find(x=>x.id===d.defaultVariantId);
  if(defVar&&numericId(defVar.source_id)){
   try{
    const defArgs={parent_request_id:job.external_request,product_id:remoteId,existing_product:true,kind:'finish',step_key:'finish-defvar',fields:{id_default_combination:String(defVar.source_id)}};
    const dfp=await invoke('prestashop_product_step_prepare',defArgs);
    if(dfp?.can_commit&&dfp?.fingerprint){
     await invoke('prestashop_product_step_commit',{...defArgs,expected_fingerprint:dfp.fingerprint,confirmed:true});
     applied++;defaultUpdatedEarly=true;
    }
   }catch(err){stageErrors.push('defvar: '+(err?.message||err));}
  }
 }
 // 1b. Deactivated/removed combinations in Central
 const removedRemoteIds=new Set();
 for(const bv of (before.variants||[])){
  if(!numericId(bv.source_id)||bv.active===false)continue;
  const dv=(desired.variants||[]).find(x=>x.id===bv.id);
  if(dv&&dv.active!==false)continue;
  try{
   const rmArgs={parent_request_id:job.external_request,product_id:remoteId,record_id:String(bv.source_id),existing_product:true,kind:'remove_variation',step_key:'rmvar-'+String(bv.source_id),fields:{}};
   const rp=await invoke('prestashop_product_step_prepare',rmArgs);
   if(rp?.can_commit&&rp?.fingerprint){
    await invoke('prestashop_product_step_commit',{...rmArgs,expected_fingerprint:rp.fingerprint,confirmed:true});
    removedRemoteIds.add(String(bv.source_id));
    applied++;
   }
  }catch(err){
   let alreadyAbsent=false;
   try{
    const remCombs=await invoke('prestashop_read',{resource:'combinations',product_ids:[remoteId],page:0,page_size:100});
    if(Array.isArray(remCombs?.rows)&&!remCombs.possibly_more&&!remCombs.rows.some(r=>String(r.id)===String(bv.source_id)))alreadyAbsent=true;
   }catch{}
   if(!alreadyAbsent&&/ya fue eliminad/i.test(String(err?.message||err)))alreadyAbsent=true;
   if(alreadyAbsent)removedRemoteIds.add(String(bv.source_id));
   else stageErrors.push('rmvar-'+bv.source_id+': '+(err?.message||err));
  }
 }
 if(!(desired.variants||[]).some(v=>v.active!==false)&&((before.variants||[]).length>0||desired.product_type==='simple'||before.product_type==='variants'||(Array.isArray(before.details?.sourceData?.associations?.combinations)&&before.details.sourceData.associations.combinations.length>0))){
  try{
   const remCombs=await invoke('prestashop_read',{resource:'combinations',product_ids:[remoteId],page:0,page_size:100});
   for(const rc of (Array.isArray(remCombs?.rows)?remCombs.rows:[])){
    const cid=String(rc?.id||'');
    if(!numericId(cid)||removedRemoteIds.has(cid))continue;
    try{
     const rmArgs={parent_request_id:job.external_request,product_id:remoteId,record_id:cid,existing_product:true,kind:'remove_variation',step_key:'rmvar-'+cid,fields:{}};
     const rp=await invoke('prestashop_product_step_prepare',rmArgs);
     if(rp?.can_commit&&rp?.fingerprint){
      await invoke('prestashop_product_step_commit',{...rmArgs,expected_fingerprint:rp.fingerprint,confirmed:true});
      removedRemoteIds.add(cid);
      applied++;
     }
    }catch(err){
     if(!/ya fue eliminad/i.test(String(err?.message||err)))stageErrors.push('rmvar-'+cid+': '+(err?.message||err));
    }
   }
  }catch{}
 }
 // 2. New variants created in Central
 if(newVariants.length){
  const profile=await invoke('prestashop_product_create_profile',{});
  const languages=Array.isArray(profile?.language_ids)&&profile.language_ids.length?profile.language_ids.map(String):(Array.isArray(profile?.languages)&&profile.languages.length?profile.languages.map(l=>String(l.id||l)):['1']);
  const createdStockPairs=[];
  let remoteCombosCache=null;
  const loadRemoteCombos=async()=>{if(remoteCombosCache)return remoteCombosCache;try{const r=await invoke('prestashop_read',{resource:'combinations',product_ids:[remoteId],page:0,page_size:100});remoteCombosCache=Array.isArray(r?.rows)?r.rows:[];}catch{remoteCombosCache=[];}if(!remoteCombosCache.length){try{const it=await invoke('prestashop_item_read',{resource:'products',record_id:String(remoteId)});const ids=it?.item?.associations?.combinations;if(Array.isArray(ids))remoteCombosCache=ids.map(x=>({id:String(x?.id??x)})).filter(x=>numericId(x.id));}catch{}}return remoteCombosCache;};
  for(const v of newVariants){
   const dCat=(desired.catalogue||[]).find(c=>c.variant_id===v.id);
   const optionValueIds=await resolveOrCreateOptionValues(invoke,job.external_request,remoteId,languages,v,true);
   if(!optionValueIds.length)continue;
   const ref=(String(v.sku||'').trim()||(String(desired.sku||'TC').trim().slice(0,48)+'-'+v.id.slice(0,6).toUpperCase())).slice(0,64);
   const remoteCombos=await loadRemoteCombos();
    let hitRemote=remoteCombos.find(c=>numericId(c?.id)&&String(c?.reference||'').trim().toUpperCase()===ref.toUpperCase());
    // Respaldo: si la web ya tiene tantas combinaciones como las nuevas pero la lectura no trae la referencia, se emparejan por orden de id.
    if(!hitRemote&&remoteCombos.length>0&&remoteCombos.length>=newVariants.length){const cand=[...remoteCombos].filter(c=>numericId(c?.id)).sort((a,b)=>Number(a.id)-Number(b.id))[newVariants.indexOf(v)];if(cand&&!Object.values(variantIdMap).includes(String(cand.id)))hitRemote=cand;}
   if(hitRemote){variantIdMap[String(v.id)]=String(hitRemote.id);if(v.sku)variantIdMap[String(v.sku)]=String(hitRemote.id);variantIdMap[ref]=String(hitRemote.id);await bindCreatedVariant(v.id,hitRemote.id);if(syncStock&&dCat)createdStockPairs.push({attributeId:String(hitRemote.id),quantity:dCat.stock});applied++;continue;}
   const dMeta=d.variantMeta?.[v.id]||d.variantMeta?.[v.sku]||d.variantMeta?.[ref]||{};
   const impact=dMeta.priceImpact!==undefined&&d.basePriceNet!=null&&Number.isFinite(Number(dMeta.priceImpact))?Number(dMeta.priceImpact).toFixed(6):(dCat&&remoteParentBaseMicros!==null?format(net(dCat)-remoteParentBaseMicros):'0.000000');
   const varImg=String(d.variantImages?.[v.id]||d.variantImages?.[v.sku]||d.variantImages?.[ref]||'');
   const resolvedVarImg=idByUrl[varImg]||varImg;
   const hasExplicitDefault=Boolean(d.defaultVariantId&&newVariants.some(nv=>nv.id===d.defaultVariantId));
   const varArgs={parent_request_id:job.external_request,product_id:remoteId,existing_product:true,kind:'variation',step_key:'var-'+v.id.slice(0,12),fields:{reference:ref,ean13:String(dCat?.ean||''),price:impact,...(dMeta.weightImpact?{weight:Number(dMeta.weightImpact).toFixed(6)}:{}),...(v.cost_net!=null&&Number(v.cost_net)>=0?{wholesale_price:Number(v.cost_net).toFixed(6)}:{}),minimal_quantity:String(Math.max(1,Number(dMeta.minimalQuantity||1))),default_on:(hasExplicitDefault?d.defaultVariantId===v.id:(dMeta.isDefault??newVariants.indexOf(v)===0))?'1':'0'},associations:{product_option_values:optionValueIds,...(numericId(resolvedVarImg)?{images:[resolvedVarImg]}:{})}};
   const vp=await invoke('prestashop_product_step_prepare',varArgs);
   if(vp?.can_commit&&vp?.fingerprint){
    const vr=await invoke('prestashop_product_step_commit',{...varArgs,expected_fingerprint:vp.fingerprint,confirmed:true});
    if(numericId(vr?.record_id)){
     variantIdMap[String(v.id)]=String(vr.record_id);if(v.sku)variantIdMap[String(v.sku)]=String(vr.record_id);variantIdMap[ref]=String(vr.record_id);
     await bindCreatedVariant(v.id,vr.record_id);
     if(syncStock&&dCat)createdStockPairs.push({attributeId:String(vr.record_id),quantity:dCat.stock});
     applied++;
    }
   }
  }
  if(createdStockPairs.length)applied+=await applyStockChanges(invoke,job.external_request,remoteId,createdStockPairs,d,true);
 }
 // 3. Relations (brand, supplier, tax_rules_group, default category, categories)
 const finishFields={},finishAssocs={};
 if(before.brand_id!==desired.brand_id&&rel.brand_id!==undefined)finishFields.id_manufacturer=String(rel.brand_id);
 if(before.supplier_id!==desired.supplier_id&&rel.supplier_id!==undefined)finishFields.id_supplier=String(rel.supplier_id);
 if(bDet.taxRulesGroupId!==d.taxRulesGroupId&&rel.tax_rules_group_id!==undefined)finishFields.id_tax_rules_group=String(rel.tax_rules_group_id);
 if(String(bDet.defaultCategory||'')!==String(d.defaultCategory||'')&&numericId(d.defaultCategory))finishFields.id_category_default=String(d.defaultCategory);
 const beforeCoverId=Array.isArray(bDet.images)?bDet.images.find(i=>i?.isCover)?.id:'';
 const dCoverObj=Array.isArray(d.images)?d.images.find(i=>i?.isCover):null;
 const dCoverId=dCoverObj?(idByUrl[dCoverObj.url]||dCoverObj.id||''):'';
 const checkCoverAfterWrites=numericId(dCoverId)&&String(beforeCoverId||'')!==String(dCoverId);
 if(!defaultUpdatedEarly&&String(bDet.defaultVariantId||'')!==String(d.defaultVariantId||'')&&d.defaultVariantId){
  const defVar=(desired.variants||[]).find(x=>x.id===d.defaultVariantId);
  const defId=defVar?(variantIdMap[String(defVar.id)]||defVar.source_id):null;
  if(numericId(defId))finishFields.id_default_combination=String(defId);
 }
 if(JSON.stringify(bDet.categories||[])!==JSON.stringify(d.categories||[])&&Array.isArray(d.categories)&&d.categories.length){
  const cats=d.categories.map(String).filter(numericId);
  if(cats.length){
   const mainCat=finishFields.id_category_default||(numericId(d.defaultCategory)?String(d.defaultCategory):null);
   finishAssocs.categories=mainCat&&!cats.includes(mainCat)?[mainCat,...cats]:cats;
  }
 }
 if(Array.isArray(d.relatedProductIds)){
  const desiredAcc=d.relatedProductIds.map(String).filter(id=>numericId(id)&&id!==remoteId);
  let syncAcc=JSON.stringify(bDet.relatedProductIds||[])!==JSON.stringify(d.relatedProductIds||[]);
  if(!syncAcc&&desiredAcc.length){
   try{
    const pRes=await invoke('prestashop_item_read',{resource:'products',record_id:remoteId});
    const rawAcc=pRes?.item?.associations?.accessories;
    const remoteAcc=(Array.isArray(rawAcc)?rawAcc:[]).map(a=>String(a?.id??a??'')).filter(numericId).sort();
    if(JSON.stringify(remoteAcc)!==JSON.stringify([...desiredAcc].sort()))syncAcc=true;
   }catch{}
  }
  if(syncAcc)finishAssocs.accessories=desiredAcc;
 }
 if(JSON.stringify(bDet.features||[])!==JSON.stringify(d.features||[])&&Array.isArray(d.features)){
  const feats=d.features.map(f=>({feature_id:String(f.feature_id||f.id||''),value_id:String(f.value_id||f.id_feature_value||'')})).filter(f=>numericId(f.feature_id)&&numericId(f.value_id));
  if(feats.length)finishAssocs.product_features=feats;
 }
 if(Object.keys(finishFields).length||Object.keys(finishAssocs).length){
  const finArgs={parent_request_id:job.external_request,product_id:remoteId,existing_product:true,kind:'finish',step_key:'finish-rel',fields:finishFields,...(Object.keys(finishAssocs).length?{associations:finishAssocs}:{})};
  const fp=await invoke('prestashop_product_step_prepare',finArgs);
  if(fp?.can_commit&&fp?.fingerprint){
   await invoke('prestashop_product_step_commit',{...finArgs,expected_fingerprint:fp.fingerprint,confirmed:true});
   applied++;
  }
 }
 // 3b. Specific prices / offers created or updated in Central
 const isOfferActive=sp=>Boolean(sp&&(Number(sp.reduction||0)>0||(sp.price!=null&&Number(sp.price)>=0)));
 const spKey=sp=>[resolveAttrId(sp.attributeId),String(sp.shopId||'0'),String(sp.shopGroupId||'0'),String(sp.currencyId||'0'),String(sp.countryId||'0'),String(sp.groupId||'0'),String(sp.customerId||'0'),String(Math.max(1,Number(sp.fromQuantity||1))),String(sp.from||'0000-00-00 00:00:00'),String(sp.to||'0000-00-00 00:00:00')].join('|');
 const spVal=sp=>{const rt=sp.reductionType==='amount'?'amount':'percentage';const rv=rt==='percentage'?(Number(sp.reduction||0)>1?Number(sp.reduction)/100:Number(sp.reduction||0)):Number(sp.reduction||0);return [rt,rv.toFixed(6),sp.reductionTax===false?'0':'1',sp.price!=null&&Number(sp.price)>=0?Number(sp.price).toFixed(6):'-1'].join('|');};
 const spFields=sp=>{
  const redType=sp.reductionType==='amount'?'amount':'percentage';
  const redVal=redType==='percentage'?(Number(sp.reduction||0)>1?Number(sp.reduction)/100:Number(sp.reduction||0)):Number(sp.reduction||0);
  return {id_product_attribute:resolveAttrId(sp.attributeId),id_shop:String(sp.shopId||'0'),id_shop_group:String(sp.shopGroupId||'0'),id_currency:String(sp.currencyId||'0'),id_country:String(sp.countryId||'0'),id_group:String(sp.groupId||'0'),id_customer:String(sp.customerId||'0'),id_cart:'0',price:sp.price!=null&&Number(sp.price)>=0?Number(sp.price).toFixed(6):'-1',from_quantity:String(Math.max(1,Number(sp.fromQuantity||1))),reduction:redVal.toFixed(6),reduction_tax:sp.reductionTax===false?'0':'1',reduction_type:redType,from:sp.from||'0000-00-00 00:00:00',to:sp.to||'0000-00-00 00:00:00'};
 };
 const remoteKey=row=>[String(row.id_product_attribute||'0'),String(row.id_shop||'0'),String(row.id_shop_group||'0'),String(row.id_currency||'0'),String(row.id_country||'0'),String(row.id_group||'0'),String(row.id_customer||'0'),String(Math.max(1,Number(row.from_quantity||1))),String(row.from||'0000-00-00 00:00:00'),String(row.to||'0000-00-00 00:00:00')].join('|');
 const remoteVal=row=>{const rt=row.reduction_type==='amount'?'amount':'percentage';return [rt,Number(row.reduction||0).toFixed(6),String(row.reduction_tax??'1')==='0'?'0':'1',row.price!=null&&Number(row.price)>=0?Number(row.price).toFixed(6):'-1'].join('|');};
 let remoteSpCache=null;
 const readRemoteSpecificPrices=async()=>{
  if(remoteSpCache)return remoteSpCache;
  const rows=[],seenIds=new Set();let prevId=0n;
  for(let page=0;page<20;page++){
   const r=await invoke('prestashop_read',{resource:'specific_prices',product_ids:[remoteId],page,page_size:100,sort:'oldest'});
   if(r?.resource!=='specific_prices'||!Array.isArray(r.rows)||typeof r.possibly_more!=='boolean')throw Error('No se pudieron comprobar las ofertas en la web.');
   for(const row of r.rows){
    const rid=String(row?.id||'');
    if(!numericId(rid)||seenIds.has(rid)||!isValidSpecificPriceRow(row,remoteId))throw Error('Lectura incompleta o inconsistente de ofertas en la web.');
    const numRid=BigInt(rid);
    if(numRid<=prevId)throw Error('Lectura paginada desordenada de ofertas en la web.');
    prevId=numRid;seenIds.add(rid);rows.push(row);
   }
   if(!r.possibly_more)return (remoteSpCache=rows);
   if(!r.rows.length||page===19)throw Error('Lectura incompleta de ofertas en la web.');
  }
  return (remoteSpCache=rows);
 };
 let offerWriteFailed=false,offerConflict=null;
 const keptOfferIds=new Set(),linkedScopeEdits=new Map(),reconciledOffers=new Set(),reconciledBeforeOffers=new Set();
 if(JSON.stringify(bDet.specificPrices||[])!==JSON.stringify(d.specificPrices||[])&&Array.isArray(d.specificPrices)){
  const bActive=(Array.isArray(bDet.specificPrices)?bDet.specificPrices:[]).filter(isOfferActive);
  const dActive=d.specificPrices.filter(isOfferActive);
  const prevById=new Map(bActive.filter(sp=>numericId(sp.id)).map(sp=>[String(sp.id),sp]));
  const prevByKey=new Map(bActive.map(sp=>[spKey(sp),sp]));
  const dExplicitIds=new Set(dActive.filter(sp=>numericId(sp.id)).map(sp=>String(sp.id)));
  const dKeepKeys=new Set(dActive.map(spKey));
  const unmatchedDesired=dActive.filter(sp=>!numericId(sp.id)&&!prevByKey.has(spKey(sp)));
  const unmatchedBefore=bActive.filter(sp=>!(numericId(sp.id)&&dExplicitIds.has(String(sp.id)))&&!dKeepKeys.has(spKey(sp)));
  if(unmatchedDesired.length===1&&unmatchedBefore.length===1){
   try{
    const remote=await readRemoteSpecificPrices();
    const bSp=unmatchedBefore[0],dSp=unmatchedDesired[0],bId=numericId(bSp.id)?String(bSp.id):null;
    const hit=remote.filter(row=>String(row.id_cart||'0')==='0'&&(!bId||String(row.id)===bId)&&remoteKey(row)===spKey(bSp)&&remoteVal(row)===spVal(bSp));
    if(hit.length===1){
     linkedScopeEdits.set(dSp,{recordId:String(hit[0].id),prev:bSp});
     keptOfferIds.add(String(hit[0].id));
    }else if(hit.length>1){
     offerWriteFailed=true;
     offerConflict='Hay varias ofertas idénticas en PrestaShop; no se puede identificar cuál editar sin riesgo de duplicar.';
    }else{
     const dHit=remote.filter(row=>String(row.id_cart||'0')==='0'&&(!bId||String(row.id)===bId)&&remoteKey(row)===spKey(dSp)&&remoteVal(row)===spVal(dSp));
     if(dHit.length===1){
      reconciledOffers.add(dSp);
      reconciledBeforeOffers.add(bSp);
      keptOfferIds.add(String(dHit[0].id));
      applied++;
     }else{
      offerWriteFailed=true;
      offerConflict='Conflicto: la oferta anterior en PrestaShop cambió o ya no coincide antes de editar el ámbito; no se creará otra oferta.';
     }
    }
   }catch(err){offerWriteFailed=true;stageErrors.push('link-sp: '+(err?.message||err));}
  }else if(unmatchedDesired.length>0&&unmatchedBefore.length>0){
   offerWriteFailed=true;
   offerConflict='No se puede distinguir entre alta/baja simultánea y edición de ámbito sin ID de oferta; revisa antes de sincronizar.';
  }
  if(!offerConflict&&!offerWriteFailed){
   for(let i=0;i<d.specificPrices.length;i++){
    const sp=d.specificPrices[i];
    if(!isOfferActive(sp)||reconciledOffers.has(sp))continue;
    const linked=linkedScopeEdits.get(sp);
    const explicitId=numericId(sp.id)?String(sp.id):(linked?linked.recordId:null);
    if(explicitId)keptOfferIds.add(explicitId);
    const prevOffer=linked?linked.prev:(explicitId?prevById.get(explicitId):prevByKey.get(spKey(sp)))||null;
    if(prevOffer&&!linked){
     if(spKey(sp)===spKey(prevOffer)&&spVal(sp)===spVal(prevOffer))continue;
    }
    const spArgs={parent_request_id:job.external_request,product_id:remoteId,existing_product:true,...(explicitId?{record_id:explicitId}:{}),...(prevOffer?{expected_before:spFields(prevOffer)}:{}),kind:'special_price',step_key:explicitId?'sp-id-'+explicitId:'sp-'+i,fields:spFields(sp)};
    try{
     const spp=await invoke('prestashop_product_step_prepare',spArgs);
     if(spp?.persisted===true&&spp?.verified===true){applied++;continue;}
     if(!spp?.can_commit||!spp?.fingerprint)throw Error('No se pudo preparar la oferta en PrestaShop.');
     const saved=await invoke('prestashop_product_step_commit',{...spArgs,expected_fingerprint:spp.fingerprint,confirmed:true});
     if(saved?.verified!==true)throw Error('No se pudo verificar la oferta en PrestaShop.');
     applied++;
    }catch(err){
     offerWriteFailed=true;
     const msg=String(err?.message||err);
     if(/^Conflicto:/i.test(msg)){offerConflict=msg;break;}
     stageErrors.push((explicitId?'sp-id-'+explicitId:'sp-'+i)+': '+msg);
    }
   }
  }
 }
 // 3b-bis. Offers removed (or whose native key changed without an explicit ID) in Central are deleted in PrestaShop
  if(!offerConflict&&!offerWriteFailed&&Array.isArray(bDet.specificPrices)&&Array.isArray(d.specificPrices)&&bDet.specificPrices.length){
   const keep=new Set(d.specificPrices.filter(isOfferActive).map(spKey));
   const gone=bDet.specificPrices.filter(sp=>{
    if(!isOfferActive(sp))return false;
    if(numericId(sp.id)&&keptOfferIds.has(String(sp.id)))return false;
    if([...linkedScopeEdits.values()].some(l=>l.prev===sp))return false;
    if(reconciledBeforeOffers.has(sp))return false;
    return !keep.has(spKey(sp));
   });
   if(gone.length){
    let remote=null;
    try{remote=await readRemoteSpecificPrices();}
    catch(err){stageErrors.push('read-sp: '+(err?.message||err));}
    if(remote){
     const matchedIds=new Set();
     for(const sp of gone){
      const explicitId=numericId(sp.id)?String(sp.id):null;
      const hit=explicitId
       ?remote.filter(row=>String(row.id)===explicitId&&String(row.id_product)===remoteId&&String(row.id_cart||'0')==='0')
       :remote.filter(row=>String(row.id_product)===remoteId&&String(row.id_cart||'0')==='0'&&remoteKey(row)===spKey(sp));
      if(hit.length>1){stageErrors.push('rmsp-ambiguous: hay '+hit.length+' ofertas coincidentes en PrestaShop; no se borra a ciegas.');continue;}
      if(hit.length===0){
       if(!explicitId&&remote.some(row=>String(row.id_product)===remoteId&&String(row.id_cart||'0')==='0'&&!keptOfferIds.has(String(row.id))&&!keep.has(remoteKey(row))&&!matchedIds.has(String(row.id)))){
        offerConflict='Conflicto: la oferta a eliminar no coincide en PrestaShop y existen otras ofertas no reconocidas; revisa la ficha.';break;
       }
       continue;
      }
      if(!numericId(hit[0].id))continue;
      matchedIds.add(String(hit[0].id));
      const rmSp={parent_request_id:job.external_request,product_id:remoteId,record_id:String(hit[0].id),expected_before:spFields(sp),existing_product:true,kind:'remove_special_price',step_key:'rmsp-'+String(hit[0].id),fields:{}};
      try{
       const rp=await invoke('prestashop_product_step_prepare',rmSp);
       if(rp?.deleted===true&&rp?.verified===true){applied++;continue;}
       if(!rp?.can_commit||!rp?.fingerprint)throw Error('No se pudo preparar la eliminación de la oferta.');
       const rmRes=await invoke('prestashop_product_step_commit',{...rmSp,expected_fingerprint:rp.fingerprint,confirmed:true});
       if(rmRes?.verified!==true||(rmRes?.deleted!==undefined&&rmRes.deleted!==true))throw Error('No se pudo confirmar la eliminación de la oferta.');
       applied++;
      }catch(err){
       const msg=String(err?.message||err);
       if(/^Conflicto:/i.test(msg)){offerConflict=msg;break;}
       stageErrors.push('rmsp-'+hit[0].id+': '+msg);
      }
     }
    }
   }
  }
  if(offerConflict)return {conflict:offerConflict};
  // 3c. Existing image metadata (position / legend) & removed images
 const bImgList=Array.isArray(bDet.images)?bDet.images:[],dImgList=Array.isArray(d.images)?d.images:[];
 for(const bi of bImgList){
  if(!numericId(bi?.id)||dImgList.some(di=>String(numericId(di?.id)?di.id:idByUrl[di?.url]||'')===String(bi.id)))continue;
  try{
   const rmImgArgs={parent_request_id:job.external_request,product_id:remoteId,record_id:String(bi.id),existing_product:true,kind:'remove_image',step_key:'rmimg-'+String(bi.id),fields:{}};
   const rip=await invoke('prestashop_product_step_prepare',rmImgArgs);
   if(rip?.can_commit&&rip?.fingerprint){await invoke('prestashop_product_step_commit',{...rmImgArgs,expected_fingerprint:rip.fingerprint,confirmed:true});applied++;}
  }catch(err){stageErrors.push('rmimg-'+bi.id+': '+(err?.message||err));}
 }
 const hasMetaChange=dImgList.some((di,idx)=>{if(!numericId(di?.id))return false;const biIdx=bImgList.findIndex(bi=>String(bi?.id||'')===String(di.id));return !(biIdx<0||(biIdx===idx&&String(bImgList[biIdx]?.legend||'')===String(di.legend||'')));});
 const metaLangs=hasMetaChange?await resolveStoreLanguageIds(invoke,d):null;
 for(let idx=0;idx<dImgList.length;idx++){
  const di=dImgList[idx];if(!numericId(di?.id))continue;
  const biIdx=bImgList.findIndex(bi=>String(bi?.id||'')===String(di.id));
  if(biIdx<0||(biIdx===idx&&String(bImgList[biIdx]?.legend||'')===String(di.legend||'')))continue;
  try{
   const metaArgs={parent_request_id:job.external_request,product_id:remoteId,record_id:String(di.id),existing_product:true,kind:'image_metadata',step_key:'imgmeta-'+String(di.id),fields:{...(biIdx!==idx?{position:String(idx+1)}:{}),legend:legendTranslations(di.legend||'',d,metaLangs)}};
   const mp=await invoke('prestashop_product_step_prepare',metaArgs);
   if(!mp?.can_commit||!mp?.fingerprint)throw Error('No se pudo preparar la leyenda.');
   const saved=await invoke('prestashop_product_step_commit',{...metaArgs,expected_fingerprint:mp.fingerprint,confirmed:true});
   if(saved?.verified!==true)throw Error('No se pudo releer la leyenda.');
   applied++;
  }catch(err){
   if(imageLegendUnsupported(err))warnings.push('Leyenda de imagen #'+di.id+' pendiente: recurso nativo no disponible.');
   else stageErrors.push('imgmeta-'+di.id+': '+(err?.message||err));
  }
 }
 // 3d. Supplier prices / references (product_suppliers — supports multiple suppliers & removals)
 if(Array.isArray(d.suppliers)){
  const resolveSupWebId=sup=>{
   if(!sup)return null;
   return rel.suppliers?.[sup.supplierId]||(sup.supplierId===desired.supplier_id||!sup.supplierId?rel.supplier_id:null);
  };
  const supKey=sup=>String(resolveSupWebId(sup)||sup?.supplierId||'');
  const currencyId=supplierCurrencyLookup(invoke,rel);
  const supVal=supplierTermSignature;
  const prevSupMap=new Map((Array.isArray(bDet.suppliers)?bDet.suppliers:[]).filter(s=>numericId(resolveSupWebId(s))).map(s=>[supKey(s),s]));
  const pendingTargets=pendingSuppliersList(job);
  let remoteSupsCache=null;
  const readRemoteSuppliers=async()=>{
   if(remoteSupsCache)return remoteSupsCache;
   const rows=[];
   for(let page=0;page<100;page++){
    const r=await invoke('prestashop_read',{resource:'product_suppliers',product_ids:[remoteId],page,page_size:100});
    if(r?.resource!=='product_suppliers'||!Array.isArray(r.rows)||typeof r.possibly_more!=='boolean')
     throw Error('No se pudieron verificar los precios de proveedor en la web.');
    rows.push(...r.rows);
    if(!r.possibly_more)break;
    if(!r.rows.length||page===99)throw Error('Lectura incompleta de precios de proveedor en la web.');
   }
   remoteSupsCache=rows;
   return rows;
  };
  for(let i=0;i<d.suppliers.length;i++){
   const sup=d.suppliers[i];if(!sup)continue;
   const supWebId=resolveSupWebId(sup);
   if(!numericId(supWebId))continue;
   const previousSupplier=prevSupMap.get(String(supWebId));
   const supplierVariants=(desired.variants||[]).filter(v=>numericId(variantIdMap[v.id])
    &&(v.active!==false||(d.active===false&&v.source_website===job.website_key&&numericId(v.source_id)
     &&(before.variants||[]).some(previous=>previous.id===v.id&&previous.active===false&&String(previous.source_id)===String(v.source_id)))));
   for(const variant of [null,...supplierVariants]){
    const supAttr=variant?variantIdMap[variant.id]:'0';
    const previousVariant=variant&&(before.variants||[]).find(v=>v.id===variant.id);
    const terms=combinationSupplierTerms(d,variant,sup);
    const hasVariantOverride=Boolean(variant&&(d.variantMeta?.[variant.id]||d.variantMeta?.[variant.sku])?.suppliers?.[sup.supplierId]);
    const sameLocalSup=Boolean(previousSupplier&&(!variant||previousVariant)&&supVal(combinationSupplierTerms(bDet,previousVariant,previousSupplier))===supVal(terms));
    const explicitlyPending=isPendingSupplierTarget(pendingTargets,sup,supWebId,variant,supAttr);
    if(sameLocalSup&&!explicitlyPending)continue;
    if(sameLocalSup&&explicitlyPending){
     if(variant&&!hasVariantOverride)continue;
     if(Number(terms.costNet||0)===0&&String(terms.reference||'').trim()==='')continue;
     const remoteSups=await readRemoteSuppliers();
     const remoteMatch=remoteSups.find(r=>String(r.id_product)===remoteId&&String(r.id_supplier||'')===String(supWebId)&&String(r.id_product_attribute||'0')===String(supAttr));
     if(remoteMatch){
      const remotePrice=Number(remoteMatch.product_supplier_price_te||0);
      const remoteRef=String(remoteMatch.product_supplier_reference||'');
      const expectedPrice=Number(terms.costNet||0);
      const expectedRef=String(terms.reference||'');
      if(remotePrice.toFixed(6)===expectedPrice.toFixed(6)&&remoteRef===expectedRef)continue;
      const recoverableZero=remotePrice===0&&(remoteRef===''||remoteRef===expectedRef);
      if(!recoverableZero&&conflictPolicy!=='prefer_central'){
       return {conflict:'La web cambió el proveedor o coste de '+(variant?'la combinación #'+(variant.sku||supAttr):'la ficha #'+(desired.sku||remoteId))+'.'};
      }
     }
    }
    try{
      const supArgs={parent_request_id:job.external_request,product_id:remoteId,existing_product:true,kind:'supplier_price',step_key:'sup-'+i+(supAttr==='0'?'':'-'+supAttr),fields:{id_product_attribute:supAttr,id_supplier:String(supWebId),id_currency:await currencyId(terms),product_supplier_reference:String(terms.reference||''),product_supplier_price_te:Number(terms.costNet||0).toFixed(6)}};
      const sp=await invoke('prestashop_product_step_prepare',supArgs);
      if(!sp?.can_commit||!sp?.fingerprint)throw Error('No se pudo preparar el precio del proveedor.');
      const saved=await invoke('prestashop_product_step_commit',{...supArgs,expected_fingerprint:sp.fingerprint,confirmed:true});
      if(saved?.verified!==true)throw Error('No se pudo releer el precio y la moneda del proveedor.');
      applied++;
     }catch(err){stageErrors.push('sup-'+i+(supAttr==='0'?'':'-'+supAttr)+': '+(err?.message||err));}
    }
  }
  const keepSups=new Set(d.suppliers.map(s=>resolveSupWebId(s)).filter(numericId).map(String));
  const goneSups=(Array.isArray(bDet.suppliers)?bDet.suppliers:[]).map(s=>resolveSupWebId(s)).filter(id=>numericId(id)&&!keepSups.has(String(id))).map(String);
  if(goneSups.length){
   const remoteSups=await readRemoteSuppliers();
   const goneSet=new Set(goneSups);
   for(const row of remoteSups){
    if(String(row.id_product)!==remoteId||!goneSet.has(String(row.id_supplier||''))||!numericId(row.id))continue;
    const rmSup={parent_request_id:job.external_request,product_id:remoteId,record_id:String(row.id),existing_product:true,kind:'remove_supplier_price',step_key:'rmsup-'+String(row.id),fields:{}};
    try{
     const rp=await invoke('prestashop_product_step_prepare',rmSup);
     if(rp?.can_commit&&rp?.fingerprint){await invoke('prestashop_product_step_commit',{...rmSup,expected_fingerprint:rp.fingerprint,confirmed:true});applied++;}
    }catch(err){stageErrors.push('rmsup-'+row.id+': '+(err?.message||err));}
   }
  }
 }
 // 4. Stock changes on simple product or existing combinations
 if(syncStock){
  const stockPairs=[];
  for(const dCat of (desired.catalogue||[])){
   const bCat=(before.catalogue||[]).find(c=>c.variant_id===dCat.variant_id);
   if(bCat&&Number(bCat.stock)===Number(dCat.stock))continue;
   if(!dCat.variant_id){
    stockPairs.push({attributeId:'0',quantity:dCat.stock});
   }else{
    const v=(desired.variants||[]).find(x=>x.id===dCat.variant_id);
    if(v&&numericId(v.source_id))stockPairs.push({attributeId:String(v.source_id),quantity:dCat.stock});
   }
  }
  if(stockPairs.length)applied+=await applyStockChanges(invoke,job.external_request,remoteId,stockPairs,d,true);
 }
 if(numericId(dCoverId)&&(checkCoverAfterWrites||applied>0)){
  const coverId=String(dCoverId);
  const readCover=async()=>{
   const result=await invoke('prestashop_item_read',{resource:'products',record_id:remoteId});
   const product=result?.item;
   if(String(product?.id)!==remoteId||!Array.isArray(product.associations?.images)
    ||!product.associations.images.some(image=>String(image.id)===coverId))
    throw Error('La portada prevista no pertenece a la ficha web.');
   return String(product.id_default_image??'');
  };
  if(await readCover()!==coverId){
   const args={parent_request_id:job.external_request,product_id:remoteId,existing_product:true,kind:'finish',
    step_key:'confirm-cover-'+coverId,fields:{id_default_image:coverId}};
   const preview=await invoke('prestashop_product_step_prepare',args);
   if(!preview?.can_commit||!preview?.fingerprint)throw Error('No se pudo preparar la portada.');
   const result=await invoke('prestashop_product_step_commit',{...args,expected_fingerprint:preview.fingerprint,confirmed:true});
   if(result?.verified!==true||await readCover()!==coverId)throw Error('No se pudo confirmar la portada en la ficha web.');
   applied++;
  }
 }
 if(stageErrors.length)throw Error('Fallaron etapas secundarias en PrestaShop: '+stageErrors.join(' | '));
 return {applied,warnings};
}

// Uses the established authenticated prepare/commit transport and its durable
// request journal. Conflicts stay visible; a retry retains external_request.
export async function processCentralProductSync(job,{invoke,finish,bindCreated=async()=>{},bindCreatedVariant=async()=>{}}){
 let plan;
 try{plan=centralProductSyncPlan(job);}catch(error){return finish('needs_configuration',error.message);}
 const cfg=job.connector_config||{},syncStock=cfg.syncStock!==false,rel=job.resolved_relations||{};
 const complete=(notice,result,warnings=[])=>finish('completed',[notice,...warnings].join(' '),{...result,...(warnings.length?{warnings}:{})});
 if(plan.kind==='noop'){
  if(Array.isArray(job.changes)){
   try{
    const ext=await applyExistingProductExtensions(invoke,job,job.before_snapshot,job.desired_snapshot,String(job.desired_snapshot.source_id),{bindCreatedVariant});
    if(ext.conflict)return finish('conflict',ext.conflict);
    if(ext.applied>0||ext.warnings?.length)return complete('Cambios procesados en la web.',{verified:true,recordId:String(job.desired_snapshot.source_id),extensions:ext.applied},ext.warnings);
   }catch(error){return finish('uncertain','No se ha podido confirmar el envío: '+String(error?.message||error));}
  }
  return finish('completed','Sin cambios web pendientes.',{verified:true,unchanged:true});
 }
 if(plan.kind==='create'){
  const p=plan.product,base=centralDefaultCatalogue(p);
  if(!base)return finish('needs_configuration','Falta el precio base del producto para crearlo en la web.');
  if(p.supplier_id&&!numericId(rel.supplier_id))return finish('needs_configuration','El proveedor predeterminado aún no está vinculado a esta tienda.');
  try{
   const profile=await invoke('prestashop_product_create_profile',{});
   const languages=Array.isArray(profile?.language_ids)&&profile.language_ids.length?profile.language_ids.map(String):(Array.isArray(profile?.languages)&&profile.languages.length?profile.languages.map(l=>String(l.id||l)):['1']);
   const d=p.details||{};
   let categoryId=numericId(d.defaultCategory)?String(d.defaultCategory):'2';
   if(categoryId==='2'){
    try{const cats=await invoke('prestashop_read',{resource:'categories',page:0,page_size:20,sort:'oldest'});const rows=Array.isArray(cats?.rows)?cats.rows:[];const picked=rows.find(c=>String(c.id)==='2')||rows.find(c=>String(c.id)!=='1')||rows[0];if(picked?.id)categoryId=String(picked.id);}catch{}
   }
   const ref=(String(p.sku||'').trim()||('TC-'+String(p.id).slice(0,8).toUpperCase())).slice(0,64);
   // Si la web ya tiene exactamente un producto con esta referencia (p. ej. creado por un envío anterior de la cola),
    // se enlaza con Central en vez de lanzar un segundo alta que chocaría con "Ya existe un producto con esa referencia".
     // Busca en la web el producto con esta referencia (id único) para COMPLETARLO en vez de duplicarlo o darlo por bueno a medias.
     const findExistingRemote=async()=>{
      try{
       const found=await invoke('prestashop_read',{resource:'products',page:0,page_size:5,sort:'oldest',references:[ref]});
       const same=(Array.isArray(found?.rows)?found.rows:[]).filter(r=>numericId(r?.id)&&String(r?.reference||'').trim().toUpperCase()===ref.toUpperCase());
       return same.length===1?String(same[0].id):null;
      }catch{return null;}
     };
     let adoptedRemoteId=await findExistingRemote();
    const name=String(p.name||'Producto sin nombre').trim().slice(0,128);
   const slug=slugify(d.slug||name);
   const active=Boolean((p.catalogue||[]).some(c=>c.active));
   const extraFields=[];
   const addF=(field,val)=>{if(val!==undefined&&val!==null&&String(val)!=='')extraFields.push({field,value:String(val)});};
   for(const [k,f] of [['upc','upc'],['isbn','isbn'],['mpn','mpn'],['unity','unity']]){if(d[k])addF(f,String(d[k]));}
   if(Number(d.wholesalePrice)>0)addF('wholesale_price',Number(d.wholesalePrice).toFixed(6));
   for(const [k,f] of [['weight','weight'],['width','width'],['height','height'],['depth','depth'],['ecotax','ecotax'],['unitPriceRatio','unit_price_ratio'],['additionalShippingCost','additional_shipping_cost']]){if(Number(d[k])>0)addF(f,String(d[k]));}
   addF('minimal_quantity',String(Math.max(1,Number(d.minimalQuantity)||1)));
   if(['both','catalog','search','none'].includes(d.visibility))addF('visibility',d.visibility);
   if(['new','used','refurbished'].includes(d.condition))addF('condition',d.condition);
   addF('available_for_order',d.availableForOrder!==false?'1':'0');
   addF('show_price',d.showPrice!==false?'1':'0');
   addF('online_only',d.onlineOnly?'1':'0');
   addF('on_sale',d.onSale?'1':'0');
   if(d.availableDate&&/^\d{4}-\d{2}-\d{2}$/.test(String(d.availableDate)))addF('available_date',String(d.availableDate));
   if(['0','1','2'].includes(String(d.additionalDeliveryTimes??'')))addF('additional_delivery_times',String(d.additionalDeliveryTimes));
   // Central marks all catalogue rows inactive on a draft. Keep its new,
   // explicitly configured combinations without reviving retired combinations.
   const variants=(p.variants||[]).filter(v=>v.active!==false
    ||(!active&&!v.source_id&&d.variantMeta?.[v.sku]?.priceImpact!==undefined));
   const isVariable=variants.length>0||p.product_type==='variants';
   const parentEan=isVariable?'':centralParentEan(p);
   if(!isVariable&&parentEan)addF('ean13',parentEan);
   const storedBaseNet=Number(d.basePriceNet);
   const consistentBase=d.basePriceNet!=null&&Number.isFinite(storedBaseNet)&&storedBaseNet>=0
    &&(variants.length||Math.round(storedBaseNet*(100+base.tax_basis_points/100))===base.price_cents);
   const createBaseNetMicros=consistentBase?micros(storedBaseNet.toFixed(6)):net(base);
   const createArgs={
    request_id:job.external_request,
    reference:ref,
    price:format(createBaseNetMicros),
    category_id:categoryId,
    translations:languages.map(language_id=>({
     language_id,
     name,
     link_rewrite:slug,
     ...(d.descriptionShort?{description_short:String(d.descriptionShort)}:{}) ,
     ...(d.description?{description:String(d.description)}:{}) ,
     ...(d.metaTitle?{meta_title:String(d.metaTitle).slice(0,255)}:{}) ,
     ...(d.metaDescription?{meta_description:String(d.metaDescription).slice(0,512)}:{}) ,
     ...(d.metaKeywords?{meta_keywords:String(d.metaKeywords).slice(0,255)}:{})
    })),
    fields:extraFields
   };
   const {request_id:_createReqId,...createPrepareArgs}=createArgs;
    // Carrera con el envío de fondo: si otro proceso crea el producto entre la comprobación y el alta, se continúa sobre ese producto (sin duplicar).
    let remoteId;
    const isDuplicate=err=>/Ya existe un producto con esa referencia/i.test(String(err?.message||err));
    if(adoptedRemoteId){remoteId=adoptedRemoteId;}
    else{
     let preview;
     try{preview=await invoke('prestashop_product_create_prepare',createPrepareArgs);}catch(err){if(isDuplicate(err))adoptedRemoteId=await findExistingRemote();if(!adoptedRemoteId)throw err;}
     if(adoptedRemoteId)remoteId=adoptedRemoteId;
     else{
      if(preview?.can_commit!==true)return finish('needs_configuration','La conexión no tiene permiso para crear productos en PrestaShop.');
      let result;
      try{result=await invoke('prestashop_product_create_commit',{...createArgs,expected_fingerprint:preview.fingerprint,confirmed:true});}catch(err){if(isDuplicate(err))adoptedRemoteId=await findExistingRemote();if(!adoptedRemoteId)throw err;}
      if(adoptedRemoteId)remoteId=adoptedRemoteId;
      else{if(!numericId(result?.record_id))throw Error('No se recibió el ID del producto creado en la web.');remoteId=String(result.record_id);}
     }
    }
    await bindCreated(remoteId);
    if(adoptedRemoteId){
     // El producto ya existía en la web (p. ej. alta a medias de otro proceso): se COMPLETA con las etapas de producto existente, no se da por bueno tal cual.
     try{
      let taxId=numericId(rel.tax_rules_group_id)?String(rel.tax_rules_group_id):'';
      if(!taxId&&Number(d.taxBasisPoints??p.catalogue?.[0]?.tax_basis_points??2100)===2100){try{const tg=await invoke('prestashop_read',{resource:'tax_rule_groups',page:0,page_size:100,sort:'oldest'});const pick=(Array.isArray(tg?.rows)?tg.rows:[]).find(r=>numericId(r?.id)&&/21/.test(JSON.stringify(r?.name??'')));if(pick)taxId=String(pick.id);}catch{}}
      const rel2={...rel,...(taxId?{tax_rules_group_id:taxId}:{})};
      const desiredAdopted={...p,source_id:Number(remoteId),source_website:job.website_key,details:{...d,...(taxId?{taxRulesGroupId:taxId}:{}),defaultVariantId:d.defaultVariantId||(p.variants||[]).find(x=>x.active!==false)?.id||'',...(numericId(d.defaultCategory)?{}:{defaultCategory:'2'}),...((Array.isArray(d.categories)&&d.categories.length)?{}:{categories:[numericId(d.defaultCategory)?String(d.defaultCategory):'2']})}};
      const beforeEmpty={id:p.id,store_id:p.store_id,source_id:Number(remoteId),source_website:job.website_key,brand_id:null,supplier_id:null,details:{},catalogue:[],variants:[]};
      const ext=await applyExistingProductExtensions(invoke,{...job,resolved_relations:rel2},beforeEmpty,desiredAdopted,remoteId,{bindCreatedVariant});
      if(ext.conflict)return finish('conflict',ext.conflict);
      return complete('Producto existente en la web (#'+remoteId+') vinculado con Central.',{verified:true,recordId:remoteId,adopted:true,extensions:ext.applied},ext.warnings);
     }catch(error){return finish('uncertain','La web ya tenía el producto #'+remoteId+' con esta referencia; se enlazó pero no se pudo completar: '+String(error?.message||error));}
    }
   const {idByUrl:createdImgsByUrl,warnings:imageWarnings}=await uploadPendingProductImages(invoke,job.external_request,remoteId,d.images,Boolean(adoptedRemoteId),d,[],languages);
   const stockPairs=[],variantIdMap={},createErrors=[];
   if(variants.length){
    for(let i=0;i<variants.length;i++){
     const v=variants[i],vCat=(p.catalogue||[]).find(c=>c.variant_id===v.id);
     try{
      const optionValueIds=await resolveOrCreateOptionValues(invoke,job.external_request,remoteId,languages,v,false);
      if(!optionValueIds.length)throw Error('No se pudieron resolver los atributos de la combinación.');
      const vRef=(String(v.sku||'').trim()||(ref.slice(0,48)+'-'+(i+1))).slice(0,64);
      const dMeta=d.variantMeta?.[v.id]||d.variantMeta?.[v.sku]||d.variantMeta?.[vRef]||{};
      const impact=dMeta.priceImpact!==undefined&&d.basePriceNet!=null&&Number.isFinite(Number(dMeta.priceImpact))?Number(dMeta.priceImpact).toFixed(6):(vCat?format(net(vCat)-createBaseNetMicros):'0.000000');
      const rawVImg=String(d.variantImages?.[v.id]||d.variantImages?.[v.sku]||d.variantImages?.[vRef]||'');
      const resolvedVImg=createdImgsByUrl[rawVImg]||rawVImg;
      if(rawVImg&&!numericId(resolvedVImg))throw Error('No se pudo identificar la imagen vinculada a la combinación.');
      const hasExplicitCreateDef=Boolean(d.defaultVariantId&&variants.some(xv=>xv.id===d.defaultVariantId));
      const isDef=hasExplicitCreateDef?d.defaultVariantId===v.id:(dMeta.isDefault??i===0);
      const varArgs={parent_request_id:job.external_request,product_id:remoteId,kind:'variation',step_key:'var-'+i,fields:{reference:vRef,ean13:String(vCat?.ean||''),price:impact,...(dMeta.weightImpact?{weight:Number(dMeta.weightImpact).toFixed(6)}:{}),...(v.cost_net!=null&&Number(v.cost_net)>=0?{wholesale_price:Number(v.cost_net).toFixed(6)}:{}),minimal_quantity:String(Math.max(1,Number(dMeta.minimalQuantity||1))),default_on:isDef?'1':'0'},associations:{product_option_values:optionValueIds,...(numericId(resolvedVImg)?{images:[resolvedVImg]}:{})}};
      const vp=await invoke('prestashop_product_step_prepare',varArgs);
      if(!vp?.fingerprint)throw Error('No se pudo preparar la combinación.');
      const vr=await invoke('prestashop_product_step_commit',{...varArgs,expected_fingerprint:vp.fingerprint,confirmed:true});
      if(!numericId(vr?.record_id))throw Error('La combinación no tiene ID nativo comprobado.');
      variantIdMap[String(v.id)]=String(vr.record_id);if(v.sku)variantIdMap[String(v.sku)]=String(vr.record_id);variantIdMap[vRef]=String(vr.record_id);
      await bindCreatedVariant(v.id,vr.record_id);
      if(syncStock&&vCat)stockPairs.push({attributeId:String(vr.record_id),quantity:vCat.stock});
     }catch(err){createErrors.push('var-'+i+': '+(err?.message||err));}
    }
   }else if(syncStock){
    stockPairs.push({attributeId:'0',quantity:base.stock??d.stock??0});
   }
   try{if(stockPairs.length)await applyStockChanges(invoke,job.external_request,remoteId,stockPairs,d,false);}catch(err){createErrors.push('stock: '+(err?.message||err));}
   const coverObj=Array.isArray(d.images)?(d.images.find(i=>i?.isCover)||d.images[0]):null;
   const coverImgId=coverObj?(createdImgsByUrl[coverObj.url]||coverObj.id||''):'';
   // IVA 21 % por defecto: si Central no trae grupo de impuestos, se busca en la tienda destino el grupo del 21 %.
    let createTaxGroupId=numericId(rel.tax_rules_group_id)?String(rel.tax_rules_group_id):'';
    if(!createTaxGroupId&&Number(d.taxBasisPoints??p.catalogue?.[0]?.tax_basis_points??2100)===2100){try{const tg=await invoke('prestashop_read',{resource:'tax_rule_groups',page:0,page_size:100,sort:'oldest'});const pick=(Array.isArray(tg?.rows)?tg.rows:[]).find(r=>numericId(r?.id)&&/21/.test(JSON.stringify(r?.name??'')));if(pick)createTaxGroupId=String(pick.id);}catch{}}
    const finishFields={active:active?'1':'0',available_for_order:d.availableForOrder!==false?'1':'0',visibility:String(d.visibility||'both'),...(numericId(coverImgId)?{id_default_image:String(coverImgId)}:{}),...(numericId(rel.brand_id)?{id_manufacturer:String(rel.brand_id)}:{}),...(numericId(rel.supplier_id)?{id_supplier:String(rel.supplier_id)}:{}),...(numericId(createTaxGroupId)?{id_tax_rules_group:String(createTaxGroupId)}:{}),id_category_default:categoryId};
   const extraCats=Array.isArray(d.categories)?d.categories.map(String).filter(numericId):[];
   const allCats=[...new Set([categoryId,...extraCats])];
   const createAccessories=Array.isArray(d.relatedProductIds)?d.relatedProductIds.map(String).filter(id=>numericId(id)&&id!==remoteId):[];
   const createFeatures=Array.isArray(d.features)?d.features.map(f=>({feature_id:String(f.feature_id||f.id||''),value_id:String(f.value_id||f.id_feature_value||'')})).filter(f=>numericId(f.feature_id)&&numericId(f.value_id)):[];
   const finishAssocs={categories:allCats,...(createFeatures.length?{product_features:createFeatures}:{})};
   if(active||Object.keys(rel).length||allCats.length>1||createAccessories.length||createFeatures.length||numericId(coverImgId)){
    try{
     const finBase={parent_request_id:job.external_request,product_id:remoteId,kind:'finish',step_key:'finish-1',fields:finishFields,associations:finishAssocs};
     const fp=await invoke('prestashop_product_step_prepare',finBase);
     if(!fp?.can_commit||!fp?.fingerprint)throw Error('No se pudo preparar la ficha y sus relaciones.');
     const saved=await invoke('prestashop_product_step_commit',{...finBase,expected_fingerprint:fp.fingerprint,confirmed:true});
     if(saved?.verified!==true)throw Error('No se pudo releer la ficha y sus relaciones.');
    }catch(err){createErrors.push('finish: '+(err?.message||err));}
   }
    // Asociados en un paso aparte: un producto relacionado ilegible en la web (p. ej. HTTP 500) no debe tumbar marca, proveedor, IVA ni activación.
    if(createAccessories.length){
     try{
      const okAcc=[];let lastPrep=null;
      for(const aid of createAccessories){
       try{
        const accTry={parent_request_id:job.external_request,product_id:remoteId,kind:'finish',step_key:'finish-2',fields:finishFields,associations:{categories:allCats,accessories:[...okAcc,aid]}};
        const ap=await invoke('prestashop_product_step_prepare',accTry);
        if(ap?.fingerprint){okAcc.push(aid);lastPrep=ap;}
       }catch(err){createErrors.push('asociado '+aid+' omitido: '+(err?.message||err));}
      }
      if(okAcc.length&&lastPrep?.fingerprint){
       const accBase={parent_request_id:job.external_request,product_id:remoteId,kind:'finish',step_key:'finish-2',fields:finishFields,associations:{categories:allCats,accessories:okAcc}};
       await invoke('prestashop_product_step_commit',{...accBase,expected_fingerprint:lastPrep.fingerprint,confirmed:true});
      }
     }catch(err){createErrors.push('asociados: '+(err?.message||err));}
    }
   if(Array.isArray(d.specificPrices)){
    for(let i=0;i<d.specificPrices.length;i++){
     const sp=d.specificPrices[i];if(!sp||(Number(sp.reduction||0)<=0&&(sp.price==null||Number(sp.price)<0)))continue;
     const redType=sp.reductionType==='amount'?'amount':'percentage';
     const redVal=redType==='percentage'?(Number(sp.reduction||0)>1?Number(sp.reduction)/100:Number(sp.reduction||0)):Number(sp.reduction||0);
     const rawAttr=String(sp.attributeId||'0');
     const resolvedAttr=rawAttr!=='0'?(variantIdMap[rawAttr]||(numericId(rawAttr)?rawAttr:'0')):'0';
     const spArgs={parent_request_id:job.external_request,product_id:remoteId,kind:'special_price',step_key:'sp-'+i,fields:{id_product_attribute:resolvedAttr,id_shop:String(sp.shopId||'0'),id_shop_group:String(sp.shopGroupId||'0'),id_currency:String(sp.currencyId||'0'),id_country:String(sp.countryId||'0'),id_group:String(sp.groupId||'0'),id_customer:String(sp.customerId||'0'),id_cart:'0',price:sp.price!=null&&Number(sp.price)>=0?Number(sp.price).toFixed(6):'-1',from_quantity:String(Math.max(1,Number(sp.fromQuantity||1))),reduction:redVal.toFixed(6),reduction_tax:sp.reductionTax===false?'0':'1',reduction_type:redType,from:sp.from||'0000-00-00 00:00:00',to:sp.to||'0000-00-00 00:00:00'}};
     try{const spp=await invoke('prestashop_product_step_prepare',spArgs);if(spp?.can_commit&&spp?.fingerprint)await invoke('prestashop_product_step_commit',{...spArgs,expected_fingerprint:spp.fingerprint,confirmed:true});}catch(err){createErrors.push('sp-'+i+': '+(err?.message||err));}
    }
   }
   if(Array.isArray(d.suppliers)){
    const currencyId=supplierCurrencyLookup(invoke,rel);
    for(let i=0;i<d.suppliers.length;i++){
     const sup=d.suppliers[i];if(!sup)continue;
     const supWebId=rel.suppliers?.[sup.supplierId]||(sup.supplierId===p.supplier_id||!sup.supplierId?rel.supplier_id:null);
     if(!numericId(supWebId)){createErrors.push('sup-'+i+': el proveedor no está vinculado a esta web.');continue;}
      // Con variaciones, PrestaShop muestra el precio/referencia del proveedor POR COMBINACIÓN: se guarda en el producto (0) y en cada combinación creada.
      const supplierVariants=variants.filter(v=>numericId(variantIdMap[v.id]));
      for(const variant of [null,...supplierVariants]){
       const supAttr=variant?variantIdMap[variant.id]:'0';
       const supplierTerms=combinationSupplierTerms(d,variant,sup);
       try{
        const supArgs={parent_request_id:job.external_request,product_id:remoteId,kind:'supplier_price',step_key:'sup-'+i+(supAttr==='0'?'':'-'+supAttr),fields:{id_product_attribute:supAttr,id_supplier:String(supWebId),id_currency:await currencyId(supplierTerms),product_supplier_reference:String(supplierTerms.reference||''),product_supplier_price_te:Number(supplierTerms.costNet||0).toFixed(6)}};
        const spp=await invoke('prestashop_product_step_prepare',supArgs);
        if(!spp?.can_commit||!spp?.fingerprint)throw Error('No se pudo preparar el precio del proveedor.');
        const supplierRecord=await invoke('prestashop_product_step_commit',{...supArgs,expected_fingerprint:spp.fingerprint,confirmed:true});
        if(supplierRecord?.verified!==true)throw Error('No se pudo releer el precio del proveedor.');
       }catch(err){createErrors.push('sup-'+i+(supAttr==='0'?'':'-'+supAttr)+': '+(err?.message||err));}
      }
    }
   }
   if(createErrors.length)console.error(JSON.stringify({level:'error',scope:'central-product-sync.create',product:p.id,remoteId,errors:createErrors,relationKeys:Object.keys(rel)}));
    if(createErrors.length)return finish('uncertain','Producto creado en la web (#'+remoteId+'), pero fallaron etapas: '+createErrors.join(' | '),{verified:false,recordId:remoteId});
   return finish('completed',[adoptedRemoteId?'Producto existente en la web (#'+remoteId+') completado y vinculado con Central.':'Producto creado en la web (#'+remoteId+') y vinculado con Central.',...imageWarnings].join(' '),{verified:true,recordId:remoteId,...(imageWarnings.length?{warnings:imageWarnings}:{})});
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
  }catch(error){return finish('uncertain','El borrado en la web está pendiente de comprobación. '+String(error?.message||error).slice(0,400));}
 }
 if(plan.kind==='extensions_only'){
  try{
   const ext=await applyExistingProductExtensions(invoke,job,job.before_snapshot,job.desired_snapshot,plan.record_id,{bindCreatedVariant});
   if(ext.conflict)return finish('conflict',ext.conflict);
   if(ext.applied===0&&!ext.warnings?.length)return finish('completed','La web ya contiene exactamente los cambios guardados.',{verified:true,unchanged:true});
   return complete('Cambios procesados en la web.',{verified:true,recordId:plan.record_id},ext.warnings);
  }catch(error){return finish('uncertain','No se ha podido confirmar el envío: '+String(error?.message||error));}
 }
 try{await alignRemotePrice(job,plan,invoke);}catch(error){return finish('conflict',error.message);}
 const args={resource:plan.resource,record_id:plan.record_id,...(plan.expected_product_id?{expected_product_id:plan.expected_product_id}:{}),changes:plan.changes};
 try{
  const preview=await invoke('prestashop_product_prepare',args);
  if(preview?.persisted!==false||preview.resource!==plan.resource||String(preview.record_id)!==plan.record_id||!Array.isArray(preview.changes)||preview.changes.length!==plan.expected.length)throw Error('La revisión de la web no corresponde a la solicitud guardada.');
  for(const expected of plan.expected){const actual=preview.changes.find(row=>row.field===expected.field&&String(row.language_id||'')===String(expected.language_id||''));
   if(!actual)throw Error('La revisión de la web está incompleta.');
   if(cfg.conflictPolicy!=='prefer_central'&&!equalCentralRemoteField(expected.field,actual.before,expected.before)&&!equalCentralRemoteField(expected.field,actual.before,expected.value))return finish('conflict','La web cambió '+expected.field+' desde la última copia. Revisa ambas versiones.');
  }
  const parentChanged=preview.changes.some(row=>row.changed!==false);
  if(parentChanged){
   if(preview.can_commit!==true)return finish('needs_configuration','La conexión permite consultar, pero aún no permite guardar productos.');
   const result=await invoke('prestashop_product_commit',{...args,request_id:job.external_request,expected_fingerprint:preview.fingerprint,confirmed:true,recover_unchanged:true});
   if(result?.resource!==plan.resource||String(result.record_id)!==plan.record_id||!(result.persisted===true&&result.verified===true||result.unchanged===true))throw Error('El envío no tiene una relectura confirmada.');
  }
  if(Array.isArray(job.changes)){
   const ext=await applyExistingProductExtensions(invoke,job,job.before_snapshot,job.desired_snapshot,String(job.desired_snapshot.source_id),{bindCreatedVariant});
   if(ext.conflict)return finish('conflict',ext.conflict);
   if(ext.warnings?.length)return complete('Cambios procesados en la web.',{verified:true,recordId:plan.record_id},ext.warnings);
   if(!parentChanged&&ext.applied===0)return finish('completed','La web ya contiene exactamente los cambios guardados.',{verified:true,unchanged:true});
  }else if(!parentChanged){
   return finish('completed','La web ya contiene exactamente los cambios guardados.',{verified:true,unchanged:true});
  }
  return finish('completed','Cambios guardados y comprobados en la web.',{verified:true,recordId:plan.record_id});
 }catch(error){return finish('uncertain','No se ha podido confirmar el envío: '+String(error?.message||error));}
}
