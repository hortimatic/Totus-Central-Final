import {safeEndpoint,connectionHeaders,boundedJson} from '../totus-connections/transport.js';
import {importBatchRows,safeImportedRecord} from '../../../src/website-import-contract.js';
import {localizeWebsiteSourceRecord,validateWebsiteLanguageContext} from '../../../src/website-localization.js';

export const sharedResources=mask=>[...new Set([
 ...(mask&1?['categories']:[]),
 ...(mask&2?['product_options','product_option_values','product_features','product_feature_values','tags']:[]),
 ...(mask&4?['manufacturers','suppliers']:[]),
 ...(mask&8?['taxes','tax_rules','tax_rule_groups','groups','currencies','specific_price_rules']:[]),
 'languages'
])];
export async function readSharedCatalogue(connection,scope,{request=fetch,resolve}={}){
 if(scope.product!==0||!Number.isInteger(scope.mask)||scope.mask<1||scope.mask>31||new URL(connection.endpoint).origin!==scope.origin)throw Error('Aviso compartido no válido.');
 async function get(resource,language){
  let cursor=0;const rows=[];
  for(let page=0;page<=100;page++){
   const url=new URL(connection.endpoint.replace(/\/$/,'')+'/'+resource);
   url.searchParams.set('output_format','JSON');url.searchParams.set('id_shop',String(scope.shop));
   if(resource!=='totus_tpv_profile'){
    url.searchParams.set('display','full');url.searchParams.set('limit','0,100');url.searchParams.set('sort','[id_ASC]');
    if(cursor)url.searchParams.set('filter[id]','>['+cursor+']');
    if(language)url.searchParams.set('language','['+language.languages.map(x=>x.id).join('|')+']');
   }
   const target=await safeEndpoint(url.href,resolve),response=await request(target.href,{method:'GET',headers:connectionHeaders(connection),redirect:'error',credentials:'omit',signal:AbortSignal.timeout(25000)});
   if(!response.ok||/text\/html|application\/xhtml/i.test(response.headers.get('content-type')||'')){await response.body?.cancel();throw Error('No se pudo comprobar '+resource+'.');}
   const body=await boundedJson(response,6291456);if(resource==='totus_tpv_profile')return safeImportedRecord(body);
   const batch=importBatchRows(body,resource,cursor,100);rows.push(...batch);
   if(batch.length<100)return rows;
   cursor=Number(batch.at(-1).id);if(rows.length>=10000)throw Error('El recurso compartido supera el límite de actualización.');
  }throw Error('Lectura compartida incompleta.');
 }
 const profile=await get('totus_tpv_profile');
 if(profile.verified!==true||profile.configured!==true||profile.shop_id!==scope.shop||profile.installation_id!==scope.profile.installation_id)throw Error('La instalación de la web ha cambiado.');
 const languages=await get('languages');
 const languageContext=validateWebsiteLanguageContext({primaryLanguageId:String(profile.language_id),languages:languages.map(l=>({id:String(l.id),name:l.name,isoCode:l.iso_code,active:String(l.active)==='1'}))});
 const resources={languages};
 for(const resource of sharedResources(scope.mask).filter(x=>x!=='languages')){
  const before=await get(resource,languageContext),after=await get(resource,languageContext);
  if(JSON.stringify(before)!==JSON.stringify(after))throw Error('El catálogo compartido cambió durante su lectura.');
  if(resource==='categories'){
   const byId=new Map(before.map(row=>[String(row.id),row]));
   for(const row of before){let parent=String(row.id_parent),seen=new Set([String(row.id)]);while(parent!=='0'){if(seen.size>100||seen.has(parent)||!byId.has(parent))throw Error('Jerarquía de categorías incompleta o circular.');seen.add(parent);parent=String(byId.get(parent).id_parent);}}
  }
  resources[resource]=resource==='categories'?before:before.map(row=>localizeWebsiteSourceRecord(row,resource,languageContext));
 }
 if(JSON.stringify(languages)!==JSON.stringify(await get('languages'))||JSON.stringify(profile)!==JSON.stringify(await get('totus_tpv_profile')))throw Error('El contexto de la web cambió durante su lectura.');
 return {shared:true,mask:scope.mask,resources,languageContext,profile};
}
