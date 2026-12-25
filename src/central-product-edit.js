import {PRODUCT_WRITE_FIELDS,LOCALIZED_PRODUCT_FIELDS,validateProductFieldValue} from './productos-write-contract.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {centralDefaultCatalogue,centralProductRecord,centralCombinationRecord,centralParentEan} from './central-product-adapter.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {savedWebsiteTranslations} from './website-localization.js?v=757f64b8ac611b2880445f544a03de7defa8576e';

const clone=value=>structuredClone(value);
const uuid=value=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
const aliases={meta_title:'metaTitle',meta_description:'metaDescription',meta_keywords:'metaKeywords',link_rewrite:'slug',description:'description',description_short:'descriptionShort'};
const translations=value=>Array.isArray(value)?value:Array.isArray(value?.language)?value.language:null;
const micros=value=>{if(!/^-?\d+(?:\.\d{1,6})?$/.test(String(value)))throw Error('El importe debe tener como máximo seis decimales.');const negative=String(value).startsWith('-'),parts=String(value).replace(/^-/,'').split('.');const result=BigInt(parts[0])*1000000n+BigInt((parts[1]||'').padEnd(6,'0'));return negative?-result:result;};
const net=c=>(BigInt(c.price_cents)*100000000n+(10000n+BigInt(c.tax_basis_points))/2n)/(10000n+BigInt(c.tax_basis_points));
const gross=(value,tax)=>{const cents=(value*(10000n+BigInt(tax))+50000000n)/100000000n;if(value<0n||cents<0n||cents>999999999n)throw Error('El precio final de una combinación no es válido.');return Number(cents);};
const primary=p=>String(p.details?.primaryLanguageId||p.details?.sourceData?.__i18n?.primaryLanguageId||translations(p.details?.sourceData?.name)?.[0]?.id||'1');
// The intake editor receives a retail price in cents; Products stores a net
// price for the base product and a net price difference for a combination.
export function centralIntakeChanges(product,variantId,edits,expected){
 const base=centralDefaultCatalogue(product);
 const item=variantId?product.catalogue.find(row=>row.variant_id===variantId):base;
 if(!item||!base)throw Error('El artículo no pertenece a esta tienda.');
 const baseCost=product.details?.sourceData?.wholesale_price??product.details?.costNet;
 const actualCost=(variantId?product.variants.find(row=>row.id===variantId)?.cost_net:null)??baseCost;
 const numericCost=actualCost==null||String(actualCost).trim()===''?NaN:Number(actualCost);
 const costCents=Number.isFinite(numericCost)&&numericCost>=0?Math.round(numericCost*100):null;
 const actualRef=(variantId?product.variants.find(row=>row.id===variantId)?.sku:null)??product.sku??'';
 const actual={ean13:item.ean||'',wholesale_price:costCents,price:item.price_cents,reference:actualRef};
 const asDecimal=value=>{const sign=value<0n?'-':'';const n=value<0n?-value:value;return sign+(n/1000000n)+'.'+String(n%1000000n).padStart(6,'0');};
 return Object.entries(edits).flatMap(([field,value])=>{
  if(!Object.hasOwn(actual,field))throw Error('Campo de mercancía no admitido.');
  if(value===actual[field])return [];
  if(actual[field]!==expected[field])throw Error('Los datos del artículo han cambiado. Vuelve a añadirlo para revisarlos.');
  if(field==='ean13'||field==='reference')return [{field,value}];
  if(!Number.isSafeInteger(value)||value<0||value>999999999)throw Error('Introduce un importe válido.');
  if(field==='wholesale_price')return [{field,value:(value/100).toFixed(2)}];
  const tax=10000n+BigInt(item.tax_basis_points);
  const desired=(BigInt(value)*100000000n+tax/2n)/tax;
  return [{field,value:asDecimal(variantId?desired-net(base):desired)}];
 });
}
export function centralProductChanges(product,resource,id,changes){
 if(!['products','combinations'].includes(resource)||!uuid(product.id)||!uuid(product.store_id)||!uuid(id)||!Array.isArray(changes)||!changes.length||changes.length>100)throw Error('Revisión de producto no válida.');
 const variant=resource==='combinations'?product.variants.find(v=>v.id===id):null;
 if(resource==='products'?product.id!==id:!variant)throw Error('La ficha no pertenece al producto de esta tienda.');
 const seen=new Set(),languageIds=new Set([primary(product),...(centralProductRecord(product).__language_ids||[])]);
 const normalized=changes.map(row=>{
  if(!row||Object.keys(row).some(key=>!['field','value','language_id'].includes(key))||!PRODUCT_WRITE_FIELDS[resource].includes(row.field))throw Error('Campo de producto no admitido.');
  const localized=resource==='products'&&LOCALIZED_PRODUCT_FIELDS.includes(row.field),lang=localized?String(row.language_id||''):null;
  if(localized?!languageIds.has(lang):Object.hasOwn(row,'language_id'))throw Error('Selecciona un idioma de esta ficha.');
  const token=row.field+'|'+(lang||'');if(seen.has(token))throw Error('Campo o idioma repetido.');seen.add(token);
  const value=validateProductFieldValue(row.field,row.value,resource);
  const isVariable=(Array.isArray(product.variants)&&product.variants.length>0)||product.product_type==='variants';
  if(resource==='products'&&isVariable&&row.field==='ean13'&&String(value??'').trim()!==''){
   throw Error('Los productos con variaciones no tienen EAN en el padre; edita el EAN de cada variante.');
  }
  return {field:row.field,value,...(localized?{language_id:lang}:{})};
 });
 return {variant,changes:normalized};
}
// The mature Products editor keeps its existing prepare/commit controls. This
// maps their selected fields onto one complete native save with both product
// and catalogue revisions; unrelated variants, languages and metadata survive.
export function centralProductEditPayload(product,resource,id,requested){
 const {variant,changes}=centralProductChanges(product,resource,id,requested),base=centralDefaultCatalogue(product);
 if(!base)throw Error('El producto no tiene un precio de catálogo verificable.');
 const payload={...clone(product.details||{}),name:product.name,reference:product.sku||'',notes:product.notes||'',
  brandId:product.brand_id||'',supplierId:product.supplier_id||'',unit:base.quantity_unit||'unit',
  priceCents:base.price_cents,taxBasisPoints:base.tax_basis_points,stock:Number(base.stock),
  active:product.catalogue.some(c=>c.active),ean:centralParentEan(product),...(((Array.isArray(product.variants)&&product.variants.length>0)||product.product_type==='variants')?{productEan:''}:{}),
  expectedRevision:product.updated_at,catalogueRevisions:Object.fromEntries(product.catalogue.map(c=>[c.id,c.revision])),
  variants:product.variants.map(v=>{const c=product.catalogue.find(c=>c.variant_id===v.id);if(!c)throw Error('Falta el precio o stock de una combinación.');return {id:v.id,reference:v.sku||'',attributes:clone(v.attributes),priceCents:c.price_cents,taxBasisPoints:c.tax_basis_points,stock:Number(c.stock),ean:c.ean||'',active:v.active!==false&&c.active!==false,...(v.cost_net==null?{}:{costNet:String(v.cost_net)})};})};
 payload.sourceData=clone(product.details?.sourceData||{});
 const primaryId=primary(product),review=[];
 let desiredBase=net(base);
 const beforeRecord=variant?centralCombinationRecord(product,variant,product.details?.copyVariantMetadata?.[variant.id]||{}):centralProductRecord(product);
 for(const change of changes){
  const {field,value}=change;
  let before=beforeRecord[field]??'';
  if(resource==='products'){
   if(LOCALIZED_PRODUCT_FIELDS.includes(field)){
   const values=clone(savedWebsiteTranslations(payload.sourceData,field))||[...new Set([primaryId,...languageIds(product)])].map(languageId=>({id:languageId,value:languageId===primaryId?(field==='name'?product.name:product.details?.[aliases[field]]??payload.sourceData[field]??''):''}));
    const index=values.findIndex(row=>String(row.id??row.language_id)===change.language_id);
    if(index<0)throw Error('Falta el idioma seleccionado en el contenido guardado.');
    before=values[index].value??'';values[index]={...values[index],value};payload.sourceData[field]=values;
    if(change.language_id===primaryId){if(field==='name')payload.name=value;else if(aliases[field])payload[aliases[field]]=value;}
   }else{
    payload.sourceData[field]=value;
    if(field==='reference')payload.reference=value;
    if(field==='ean13'){payload.ean=value;payload.productEan=value;}
    if(field==='active'){payload.active=value==='1';for(const item of payload.variants)item.active=payload.active;}
    if(field==='price')desiredBase=micros(value);
   }
  }else{
   const item=payload.variants.find(v=>v.id===variant.id);
   payload.copyVariantMetadata??={};payload.copyVariantMetadata[variant.id]={...clone(payload.copyVariantMetadata[variant.id]||{}),[field]:value};
   if(field==='reference')item.reference=value;
   if(field==='ean13')item.ean=value;
   if(field==='wholesale_price')item.costNet=value;
   if(field==='price')item.priceCents=gross(net(base)+micros(value),item.taxBasisPoints);
  }
  review.push({...change,before,after:value,changed:String(before)!==value});
 }
 if(resource==='products'&&changes.some(row=>row.field==='price')){
  const delta=desiredBase-net(base);payload.priceCents=gross(desiredBase,base.tax_basis_points);
  for(const item of payload.variants){const original=product.catalogue.find(c=>c.variant_id===item.id);item.priceCents=gross(net(original)+delta,item.taxBasisPoints);}
 }
 if(variant){const changedDefault=payload.variants.find(v=>v.id===base.variant_id);if(changedDefault)payload.priceCents=changedDefault.priceCents;}
 return {payload,review,changes};
}
const languageIds=product=>(centralProductRecord(product).__language_ids||[]);

export function verifyCentralProductEdit(actual,payload,resource,id,changes){
 const base=centralDefaultCatalogue(actual),variant=actual.variants.find(v=>v.id===id),item=actual.catalogue.find(c=>c.variant_id===id);
 const fail=field=>{throw Error('El guardado está registrado, pero la relectura de '+field+' no coincide. No repitas la operación como un guardado nuevo.');};
 for(const {field,value,language_id}of changes){
  if(resource==='products'){
   if(LOCALIZED_PRODUCT_FIELDS.includes(field)){
    const saved=translations(actual.details?.sourceData?.[field])?.find(row=>String(row.id??row.language_id)===language_id)?.value;
    if(saved!==value)fail(field);
    if(field==='name'&&language_id===primary(actual)&&actual.name!==payload.name)fail(field);
   }else{
    if(actual.details?.sourceData?.[field]!==value)fail(field);
    if(field==='reference'&&actual.sku!==value)fail(field);
    if(field==='ean13'&&centralParentEan(actual)!==value)fail(field);
    if(field==='price'){
     if(base?.price_cents!==payload.priceCents)fail(field);
     for(const expected of payload.variants)if(actual.catalogue.find(c=>c.variant_id===expected.id)?.price_cents!==expected.priceCents)fail(field);
    }
    if(field==='active'&&actual.catalogue.some(c=>c.active!==payload.active))fail(field);
   }
  }else{
   if(!variant||!item||actual.details?.copyVariantMetadata?.[id]?.[field]!==value)fail(field);
   const expected=payload.variants.find(v=>v.id===id);
   if(field==='reference'&&variant.sku!==value)fail(field);
   if(field==='ean13'&&item.ean!==value)fail(field);
   if(field==='price'&&item.price_cents!==expected.priceCents)fail(field);
   if(field==='wholesale_price'&&(variant.cost_net==null||micros(String(variant.cost_net))!==micros(value)))fail(field);
  }
 }
 return true;
}
