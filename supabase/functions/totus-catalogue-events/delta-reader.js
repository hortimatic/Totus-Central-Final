import {safeEndpoint,connectionHeaders,boundedJson} from '../totus-connections/transport.js';
import {importBatchRows,safeImportedRecord} from '../../../src/website-import-contract.js';
import {localizeWebsiteSourceRecord,validateWebsiteLanguageContext} from '../../../src/website-localization.js';
import {officialPriceBatch} from '../totus-web-sync/native-catalogue.js';

export function catalogueSingleRecord(payload,resource,singular,id){
 const options=payload?.[resource], direct=payload?.[singular];
 if(direct!==undefined&&options!==undefined)throw Error('La respuesta de '+resource+' es ambigua.');
 const item=direct??(Array.isArray(options)&&options.length===1?options[0]:null);
 if(!item||String(item.id)!==String(id))throw Error('La lectura de '+resource+' pertenece a otra ficha.');
 return item;
}

export async function readCataloguePricingContext(connection,scope,{request=fetch,resolve}={}){
 async function read(resource,fields){const url=new URL(connection.endpoint.replace(/\/$/,'')+'/'+resource);url.searchParams.set('output_format','JSON');url.searchParams.set('id_shop',String(scope.shop));if(fields)url.searchParams.set('display','['+fields.join(',')+']');const target=await safeEndpoint(url.href,resolve),response=await request(target.href,{method:'GET',headers:connectionHeaders(connection),redirect:'error',credentials:'omit',signal:AbortSignal.timeout(25000)});if(!response.ok||/text\/html/i.test(response.headers.get('content-type')||'')){await response.body?.cancel();throw Error('No se pudo verificar el contexto de precios de la web.');}return safeImportedRecord(await boundedJson(response,1048576));}
 const profile=await read('totus_tpv_profile');
 if(profile.verified!==true||profile.configured!==true||profile.shop_id!==scope.shop||profile.installation_id!==scope.profile.installation_id||profile.currency!==scope.profile.currency||profile.currency_id!==scope.profile.currency_id||String(profile.language_id)!==String(scope.languageContext.primaryLanguageId))throw Error('El perfil de la web ha cambiado; revisa su configuración antes de actualizar precios.');
 if(!Number.isSafeInteger(profile.counter_customer_id)||profile.counter_customer_id<1||!Number.isSafeInteger(profile.counter_address_id)||profile.counter_address_id<1)throw Error('Falta el contexto de mostrador de la web.');
 const [customers,addresses]=await Promise.all([read('customers/'+profile.counter_customer_id,['id','id_default_group']),read('addresses/'+profile.counter_address_id,['id','id_country','id_state','postcode'])]);
 const customer=catalogueSingleRecord(customers,'customers','customer',profile.counter_customer_id);
 const address=catalogueSingleRecord(addresses,'addresses','address',profile.counter_address_id);
 return {profile,pricing:{currencyId:profile.currency_id,countryId:Number(address.id_country),stateId:Number(address.id_state||0),postcode:address.postcode||'',groupId:Number(customer.id_default_group)}};
}

export async function readCatalogueDelta(connection,scope,{request=fetch,resolve}={}){
 const id=scope.product,shop=scope.shop;
 if(!Number.isSafeInteger(id)||id<1||!Number.isSafeInteger(shop)||shop<1||new URL(connection.endpoint).origin!==scope.origin)throw Error('Producto o web de actualización no válidos.');
 const language=validateWebsiteLanguageContext(scope.languageContext);
 async function get(resource,{single=false,filter=null,localized=false}={}){
  const rows=[];let cursor=0;
  do{
   const url=new URL(connection.endpoint.replace(/\/$/,'')+'/'+resource+(single?'/'+id:''));
   url.searchParams.set('output_format','JSON');url.searchParams.set('id_shop',String(shop));url.searchParams.set('display','full');
   if(localized)url.searchParams.set('language','['+language.languages.map(x=>x.id).join('|')+']');
   if(!single){url.searchParams.set('limit','0,100');url.searchParams.set('sort','[id_ASC]');if(filter)url.searchParams.set('filter[id_product]','['+id+']');if(cursor)url.searchParams.set('filter[id]','>['+cursor+']');}
   const target=await safeEndpoint(url.href,resolve),response=await request(target.href,{method:'GET',headers:connectionHeaders(connection),redirect:'error',credentials:'omit',signal:AbortSignal.timeout(25000)});
   if(single&&response.status===404){
    await response.body?.cancel();
    const checkUrl=new URL(url);
    checkUrl.pathname=checkUrl.pathname.replace(/\/\d+$/,'');
    checkUrl.searchParams.set('display','[id]');
    checkUrl.searchParams.set('filter[id]','['+id+']');
    checkUrl.searchParams.set('limit','0,1');
    const checkTarget=await safeEndpoint(checkUrl.href,resolve);
    const check=await request(checkTarget.href,{method:'GET',headers:connectionHeaders(connection),redirect:'error',credentials:'omit',signal:AbortSignal.timeout(25000)});
    if(!check.ok||!/application\/json/i.test(check.headers.get('content-type')||'')){await check.body?.cancel();throw Error('La web no confirmó la ausencia del producto.');}
    if(importBatchRows(await boundedJson(check,65536),'products','0',1).length)throw Error('El producto sigue presente en la web.');
    return null;
   }
   if(!response.ok||/text\/html|application\/xhtml/i.test(response.headers.get('content-type')||'')){await response.body?.cancel();throw Error('No se pudo releer el cambio de '+resource+'.');}
   const body=safeImportedRecord(await boundedJson(response,6291456));
   if(single){const value=catalogueSingleRecord(body,'products','product',id);return localizeWebsiteSourceRecord({...value,id:String(value.id)},resource,language);}
   const page=importBatchRows(body,resource,String(cursor),100);
   for(const row of page){const next=Number(row.id);if(!Number.isSafeInteger(next)||next<=cursor||filter&&Number(row.id_product)!==id)throw Error('La web devolvió una relación de otro producto.');cursor=next;rows.push({...row,id:String(row.id)});}
   if(page.length<100)return rows;
   if(rows.length>10000)throw Error('El producto supera el límite de relaciones por actualización.');
  }while(true);
 }
 const product=await get('products',{single:true,localized:true});
 if(!product)return {deleted:true,productId:id};
 const context=await readCataloguePricingContext(connection,scope,{request,resolve});
 const [combinations,stock]=await Promise.all([get('combinations',{filter:true}),get('stock_availables',{filter:true})]);
 const stockOf=attribute=>{const matches=stock.filter(x=>Number(x.id_product_attribute)===attribute);matches.sort((a,b)=>Number(Number(b.id_shop)===shop)-Number(Number(a.id_shop)===shop));const value=matches[0]?.quantity;if(value===undefined||!Number.isFinite(Number(value)))throw Error('Faltan las existencias verificadas del producto.');return Number(value);};
 const targets=combinations.length?combinations.map(v=>({id:Number(v.id),productId:id,attributeId:Number(v.id),product,variant:v,stock:stockOf(Number(v.id))})):[{id,productId:id,attributeId:0,product,variant:product,stock:stockOf(0)}],items=[];
 for(let start=0;start<targets.length;start+=25){const data=await officialPriceBatch(connection,{job:{phase:combinations.length?'variants':'remaining',shop_id:shop,page:0,profile:context.profile},pricing:context.pricing,targets:targets.slice(start,start+25)},{request,resolve});items.push(...data.items);}
 // Price reads and associations must belong to the same stable source view.
 // A concurrent edit is retried from the durable hint, never acknowledged as saved.
 const [after,afterCombinations,afterStock]=await Promise.all([get('products',{single:true,localized:true}),get('combinations',{filter:true}),get('stock_availables',{filter:true})]);
 if(JSON.stringify([product,combinations,stock])!==JSON.stringify([after,afterCombinations,afterStock]))throw Error('El producto cambió durante la lectura; se volverá a comprobar.');
 return {deleted:false,product,combinations,stock,items,profile:{...context.profile,pricing_context:context.pricing}};
}
