import {readCatalogueDelta} from './delta-reader.js';
import {readSharedCatalogue} from './shared-reader.js';
const result=r=>{if(r.error)throw Error(r.error.message);return r.data;};
export async function processCatalogueEvents(admin,binding,{request=fetch,maxItems=5,now=()=>Date.now(),readDelta=readCatalogueDelta,readShared=readSharedCatalogue}={}){
 const started=now();let processed=0;
 while(processed<maxItems&&now()-started<45000){
  const scope=result(await admin.rpc('totus_catalogue_delta_claim',{p_binding:binding}));
  if(!scope)break;if(scope.expanded)continue;
  let call=null;
  try{
   const connection=result(await admin.rpc('totus_api_server',{p_id:scope.connectionId,p_revision:scope.connectionRevision}));
   if(connection.protocol!=='prestashop'||new URL(connection.endpoint).origin!==scope.origin)throw Error('La conexión ya no pertenece a esta web.');
   call={p_id:scope.connectionId,p_revision:scope.connectionRevision,p_call:crypto.randomUUID()};result(await admin.rpc('totus_api_call',call));
   const snapshot=await (scope.product===0?readShared:readDelta)(connection,scope,{request});
   result(await admin.rpc(scope.product===0?'totus_catalogue_shared_commit':'totus_catalogue_delta_commit',{p_binding:binding,...(scope.product===0?{}:{p_product:scope.product}),p_lease:scope.lease,p_revision:scope.revision,p_data:snapshot}));
   result(await admin.rpc('totus_api_call',{...call,p_result:{ok:true,resource:'catalogue-delta',rows_count:1}}));call=null;
  }catch{
   if(call)try{await admin.rpc('totus_api_call',{...call,p_result:{ok:false,resource:'catalogue-delta'}});}catch{}
   result(await admin.rpc('totus_catalogue_delta_failure',{p_binding:binding,p_product:scope.product,p_lease:scope.lease,p_revision:scope.revision}));
  }
  processed++;
 }
 return {processed};
}
