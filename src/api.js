import {readAccountDocumentPage} from './account-document-page.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {moduleReads} from './module-navigation.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {readProfileDirectory} from './profile-directory.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {documentMimeType} from './file-utils.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {SUPABASE_URL,SUPABASE_KEY} from './config.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {state} from './state.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {timedStartup} from './startup-timing.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {setRolePermissions,canUser} from './permissions.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {combineAuditEvents,mergeAuditRows} from './audit-register.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {assertService,matchesSavedFields,verifiedWrite} from './write-safety.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
export const sb=typeof window!=='undefined'&&window.supabase?.createClient?window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
const assert=assertService;
export const accountDocumentPage=(target,options)=>readAccountDocumentPage(sb,target,options);
export async function login(email,password){const r=await sb.auth.signInWithPassword({email,password});assert(r,'Acceso');return r.data.session}
export async function logout(){invalidateCoreCache();await sb.auth.signOut()}
export async function recover(email){const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});assert(r,'Recuperación')}
// Always sort by a unique key before paginating. This prevents missing
// or duplicated rows when a date/other display sort contains ties.
const TABLE_KEYS={
 ops_roles:['code'],ops_role_permissions:['role','module'],
 ops_user_permissions:['email','module'],team_members:['email']
};
export async function select(table,{order,ascending=false,limit=100000,filter,allowTruncated=false,columns='*'}={}){
 if(!Number.isSafeInteger(limit)||limit<1)throw new Error('Límite de consulta no válido.');
 const keys=TABLE_KEYS[table]||['id'];
 const sorts=[...new Set([...(order?[order]:[]),...keys])];
 const rows=[],pageSize=1000;let from=0;
 while(from<limit){
  let q=sb.from(table).select(columns);
  if(filter)q=filter(q);
  for(let i=0;i<sorts.length;i++)q=q.order(sorts[i],{ascending:i===0&&order?ascending:true});
  const size=Math.min(pageSize,limit-from);
  q=q.range(from,from+size-1);
  if(typeof q.abortSignal==='function')q=q.abortSignal(AbortSignal.timeout(20000));
  const r=await q;assert(r,table);
  const batch=r.data||[];
  if(!Array.isArray(batch))throw new Error(table+': respuesta de datos no válida.');
  rows.push(...batch);
  if(batch.length<size)break;
  from+=size;
 }
 if(rows.length===limit&&!allowTruncated)
  throw new Error(table+': se alcanzó el límite de '+limit+' filas. No se mostrarán datos incompletos.');
 return rows;
}
const UUID_INSERT_TABLES=new Set(['brands','families','providers','consultations','ops_documents','ops_tax_payments','ops_customers','ops_document_templates','ops_invoice_series','ops_suppliers','ops_expense_categories','ops_stores','ops_cash_drawers','ops_fiscal_adjustments','ops_income_adjustments','price_history','product_variants','product_provider_prices','product_competitor_prices']);
async function readWriteRecord(table,id){
 if(id===undefined||id===null)return null;
 const result=await sb.from(table).select().eq('id',id).maybeSingle();assert(result,`Comprobar ${table}`);return result.data;
}
const READONLY_RPCS=/^(?:totus_record_activity|totus_pending_document_removals|totus_storage_usage|totus_home_|totus_sync_health|totus_admin_queues_overview|totus_header_online_orders|totus_online_order_watch|totus_chat_notification_context|totus_ai_zone_get|totus_central_product_catalogue_fast|totus_central_product_images|totus_central_product_workspace_meta|totus_central_product_resources|totus_central_product_detail|totus_central_product_variant_detail|totus_central_attribute_catalogue|totus_central_product_sync_status|totus_central_sales_activity|totus_products_context|totus_products_table_layout|totus_products_creation_metadata|totus_store_products_lookup|totus_store_product_links_list|totus_central_sales_fast|totus_prestashop_context|totus_prestashop_mirror_lookup|totus_sales_context|totus_local_store_read_page|totus_tpv_local_cash_report|totus_tpv_central_cash_|totus_tpv_general_setup_context|totus_tpv_cash_setup_context|totus_tpv_target_policy|totus_tpv_last_drawer_closing|totus_tpv_operator_choices|totus_orders_table_layout|totus_directory_context|totus_directory_table|totus_directory_views|totus_shared_interface_styles|totus_my_access|totus_chat_ai_accounts|totus_chat_inbox|totus_tasks_list|totus_ai_usage_summary)/;
const KEEP_CORE_CACHE_RPCS=/^(?:totus_central_product_sync_control|totus_central_directory_sync_control|totus_central_cleanup_sync_queues|totus_admin_queue_item_action|totus_admin_cancel_query|totus_central_product_save|totus_central_product_delete|totus_tpv_workspace_preferences|totus_tpv_operator_settings)$/;
export async function insert(table,row){
 const candidate={...row};if(UUID_INSERT_TABLES.has(table)&&candidate.id==null)candidate.id=crypto.randomUUID();
 const savedRow=await verifiedWrite(async()=>{const r=await sb.from(table).insert(candidate).select().single();assert(r,`Crear ${table}`);return r.data},()=>readWriteRecord(table,candidate.id),saved=>matchesSavedFields(saved,candidate));
 invalidateCoreCache([table]);return savedRow;
}
export async function update(table,id,row,{expected={}}={}){
 const savedRow=await verifiedWrite(async()=>{
  let query=sb.from(table).update(row).eq('id',id);
  for(const [key,value] of Object.entries(expected))query=value===null?query.is(key,null):query.eq(key,value);
  const r=await query.select().single();
  if((!r.error&&!r.data)||(Object.keys(expected).length&&r.error?.code==='PGRST116'))
   assert({error:{code:'PGRST116',message:'El registro ha cambiado o ya no tienes permiso. Actualiza la ficha antes de repetir la operación.'}},`Actualizar ${table}`);
  assert(r,`Actualizar ${table}`);return r.data;
 },()=>readWriteRecord(table,id),saved=>matchesSavedFields(saved,row));
 invalidateCoreCache([table]);return savedRow;
}
export async function remove(table,id){
 if(id===undefined||id===null||id==='')throw new Error('Falta el identificador del registro que deseas eliminar.');
 const r=await sb.from(table).delete().eq('id',id).select('id');assert(r,`Eliminar ${table}`);
 if(!Array.isArray(r.data)||r.data.length!==1)throw new Error(`No se eliminó el registro de ${table}. Puede faltar permiso, estar ya borrado o tener referencias protegidas. Actualiza y comprueba su estado.`);
 invalidateCoreCache([table]);
 return r.data[0];
}
export async function rpc(name,args={}){
 const isRead=(READONLY_RPCS.test(name)&&!(name==='totus_home_dashboard'&&args?.p_action&&args.p_action!=='read'))||(name==='totus_ai_my_mascot'&&!args?.p_config)||(name==='totus_local_store_workspace'&&(!args?.p_action||args.p_action==='list'))||(name==='totus_websites'&&['list','manage'].includes(args?.p_action))||(name==='totus_go_live'&&args?.p_action==='status')||(name==='totus_api_manager'&&(!args?.p_action||args.p_action==='list'));
 let r;
 for(let attempt=0;;attempt++){
  try{
   r=await sb.rpc(name,args);
   if(r?.error&&attempt===0&&(r.error.code==='42501'||/permission denied|jwt expired|invalid jwt/i.test(String(r.error.message||'')))&&typeof sb.auth?.refreshSession==='function'){
    const refreshed=await sb.auth.refreshSession().catch(()=>null);
    if(refreshed?.data?.session?.access_token)continue;
   }
   if(r?.error&&isRead&&attempt<2&&/failed to fetch|networkerror|load failed|fetch failed/i.test(String(r.error.message||''))){
    await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
    continue;
   }
   break;
  }catch(err){
   if(isRead&&attempt<2&&/failed to fetch|networkerror|load failed|fetch failed/i.test(String(err?.message||err||''))){
    await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
    continue;
   }
   throw err;
  }
 }
 assert(r,name);
 if(!isRead&&!KEEP_CORE_CACHE_RPCS.test(name))invalidateCoreCache();
 return r.data;
}
export async function invokeTeam(payload){const s=(await sb.auth.getSession()).data.session;if(!s)throw new Error('Sesión no válida');const res=await fetch(`${SUPABASE_URL}/functions/v1/team-admin`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${s.access_token}`,apikey:SUPABASE_KEY},body:JSON.stringify(payload)});const body=await res.json().catch(()=>({}));if(!res.ok)throw new Error(body.error||`Error ${res.status}`);return body}
export async function invokeRecovery(jobId,action='process',values={}){
 const session=(await sb.auth.getSession()).data.session;
 if(!session)throw new Error('Sesión no válida');
 const response=await fetch(`${SUPABASE_URL}/functions/v1/totus-recovery`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${session.access_token}`,apikey:SUPABASE_KEY},body:JSON.stringify({...values,job_id:jobId,action})});
 const body=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(body.error||'No se pudo completar la recuperación. Consulta su estado antes de reintentar.');
 return body;
}
export async function upload(bucket,path,file){const owner=dataOwner(),epoch=storageSessionGeneration,r=await sb.storage.from(bucket).upload(path,file,{contentType:bucket==='business-documents'?documentMimeType(file):file.type,upsert:false});assert(r,'Subida');if(sameStorageSession(owner,epoch))invalidateStorageUsage();return r.data}
export async function completeDocumentRemoval(document){
 const owner=dataOwner(),epoch=storageSessionGeneration;
 const {data,error}=await sb.functions.invoke('totus-onedrive',{body:{action:'complete-document-removal',id:document.id,path:document.storage_path||'',sha256:document.sha256||''}});
 if(error){let message='La retirada no se ha podido confirmar. Su solicitud se conserva para reintentar.';try{message=(await error.context.json()).error||message;}catch{}throw new Error(message);}
 if(data?.error)throw new Error(data.error);
 if(sameStorageSession(owner,epoch))invalidateStorageUsage();
 return data;
}
async function documentLocation(path){
 const session=(await sb.auth.getSession()).data.session;
 if(!session)throw new Error('Sesión no válida.');
 const response=await fetch(SUPABASE_URL+'/functions/v1/totus-onedrive',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token,apikey:SUPABASE_KEY},body:JSON.stringify({action:'document-file-url',path}),signal:AbortSignal.timeout(30000)});
 const result=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(result.error||'No se pudo localizar el documento.');
 if(result.provider==='supabase')return null;
 if(result.provider!=='onedrive'||typeof result.url!=='string'||new URL(result.url).protocol!=='https:')throw new Error('La ubicación del documento no es válida.');
 return result.url;
}
export async function signedUrl(bucket,path,seconds=120){
 if(bucket==='business-documents'){const remote=await documentLocation(path);if(remote)return remote;}
 const r=await sb.storage.from(bucket).createSignedUrl(path,seconds);
 if(r.error&&(/not found|no encontrado/i.test(r.error.message||'')||Number(r.error.status)===404))throw new Error('Archivo no encontrado. Comprueba su ubicación o restaura el adjunto.');
 assert(r,'Vista previa');return r.data.signedUrl;
}
export async function downloadFile(bucket,path,metadata={}){
 const address=await signedUrl(bucket,path,300);
 const response=await fetch(address,{signal:AbortSignal.timeout(60000)});
 if(!response.ok)throw new Error('No se pudo leer el archivo (HTTP '+response.status+').');
 const blob=await response.blob();
 if(metadata.size_bytes!=null&&Number(metadata.size_bytes)!==blob.size)throw new Error('El tamaño del archivo no coincide con el documento.');
 if(metadata.sha256){
  const actual=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
  if(actual!==metadata.sha256)throw new Error('El archivo no coincide con su original. No se ha mostrado otro documento.');
 }
 return blob;
}
export async function removeFile(bucket,path){
 const owner=dataOwner(),epoch=storageSessionGeneration;
 const files=sb.storage.from(bucket),r=await files.remove([path]);assert(r,'Eliminar archivo');
 // HEAD can reuse a cached successful GET after removal. Listing uses POST and
 // checks the current object index instead of the browser's download cache.
 const slash=path.lastIndexOf('/'),folder=slash<0?'':path.slice(0,slash),name=path.slice(slash+1);
 const check=await files.list(folder,{search:name,limit:100,offset:0});
 assert(check,'Comprobar eliminación');
 if(!Array.isArray(check.data)||check.data.length>=100||check.data.some(file=>file.name===name))
  throw new Error('No se ha podido retirar el archivo. Se conserva su ficha para poder revisarlo o reintentar.');
 if(sameStorageSession(owner,epoch))invalidateStorageUsage();
}
// Independent refresh: reports errors without fabricating an empty Supabase bucket.
const dataOwner=()=>JSON.stringify([state.session?.user?.id||'',state.user?.email||'',state.user?.role||'']);
let coreReadGeneration=0,auditReadGeneration=0,storageReadGeneration=0,storageSessionGeneration=0;
// No cached measurement can authorize an upload or be presented as current after a file change.
const CORE_CACHE_TTL_MS=180000;
const REMOVAL_ROUTES=new Set(['administracion','documentos','gastos','facturacion','cotejos']);
const coreTableCache=new Map();
let coreCacheOwner='',pendingRemovalsCache=null;
export function invalidateCoreCache(tables=null){
 if(!tables){coreTableCache.clear();pendingRemovalsCache=null;return;}
 for(const table of tables)coreTableCache.delete(table);
 pendingRemovalsCache=null;
}
export function invalidateStorageUsage(){
 ++storageReadGeneration;
 invalidateCoreCache(['ops_documents']);
 state.data.storageUsage={status:'stale'};
}
export function resetStorageUsageSession(){++storageSessionGeneration;invalidateStorageUsage();}
const sameStorageSession=(owner,epoch)=>dataOwner()===owner&&storageSessionGeneration===epoch;
export async function reloadStorageUsage(){
 const owner=dataOwner(),generation=++storageReadGeneration;
 const current=()=>dataOwner()===owner&&generation===storageReadGeneration;
 state.data.storageUsage={status:'pending'};
 try{
  const data=await rpc('totus_storage_usage');
  if(!data||data.status!=='ok'||data.source!=='supabase_storage_objects')throw new Error('Respuesta de Storage no verificable.');
  if(!current())return {status:'stale'};
  state.data.storageUsage={...data,status:'ok',fetched_at:new Date().toISOString()};
  return state.data.storageUsage;
 }catch(e){
  if(!current())return {status:'stale'};
  state.data.storageUsage={status:'error',message:String(e?.message||e),fetched_at:new Date().toISOString()};
  return state.data.storageUsage;
 }
}
export async function loadCore({route=null,initialProfile=null,reuseFresh=false}={}){
 const owner=dataOwner(),generation=++coreReadGeneration,current=()=>dataOwner()===owner&&generation===coreReadGeneration;
 if(coreCacheOwner!==owner){coreTableCache.clear();pendingRemovalsCache=null;coreCacheOwner=owner;}
 const now=Date.now();
 const tasks=moduleReads([
 ['settings','ops_business_settings'],['backupConfig','ops_backup_config'],['backupRuns','ops_backup_runs','started_at','id,mode,period_key,status,started_at,finished_at,storage_path,size_bytes,rows_count,files_count,error_message,snapshot_revision,archive_sha256,storage_provider,supabase_parts_retired_at,archive_version:archive_manifest->version,archive_bundle_version:archive_manifest->bundle_version'],['recoveryJobs','ops_recovery_jobs','created_at'],['roles','ops_roles','sort_order'],['rolePermissions','ops_role_permissions'],['userPermissions','ops_user_permissions'],['team','team_members'],['profiles','profiles'],['stores','ops_stores'],['drawers','ops_cash_drawers'],['categories','ops_expense_categories'],['suppliers','ops_suppliers'],
 ['closings','ops_daily_closings','business_date'],['closingDrawers','ops_daily_closing_drawers'],['expenses','ops_expenses','expense_date'],['expenseLines','ops_expense_lines'],
 ['customers','ops_customers','name'],['series','ops_invoice_series','year'],['invoices','ops_sales_invoices','issue_date'],['invoiceLines','ops_sales_invoice_lines'],['documents','ops_documents','created_at'],
 ['taxPayments','ops_tax_payments','created_at'],['fiscalAdjustments','ops_fiscal_adjustments','adjustment_date'],['incomeAdjustments','ops_income_adjustments','income_date'],
 ['templates','ops_document_templates','name'],['brands','brands','name'],['families','families','name'],['products','products','updated_at'],['variants','product_variants','created_at'],
 ['providers','providers','name'],['providerPrices','product_provider_prices','created_at'],['competitors','product_competitor_prices','created_at'],['consultations','consultations','updated_at']
 ],route);
 // A single sign-in must not occupy dozens of database connections while a
 // maintenance lock is pending. Wait for the bounded in-flight reads to finish
 // and publish state only when every required table has loaded successfully.
 const needsRemovals=!route||REMOVAL_ROUTES.has(route);
 const readCount=tasks.length+(needsRemovals?1:0),results=new Array(tasks.length+1),missing=[];let next=0,failure=null;
 for(let i=0;i<tasks.length;i++){
  const [,table]=tasks[i],cached=reuseFresh?coreTableCache.get(table):null;
  if(cached&&now-cached.at<CORE_CACHE_TTL_MS)results[i]=cached.rows;
  else missing.push(i);
 }
 if(!needsRemovals)results[tasks.length]=pendingRemovalsCache?.rows||[];
 else if(reuseFresh&&pendingRemovalsCache&&now-pendingRemovalsCache.at<CORE_CACHE_TTL_MS)results[tasks.length]=pendingRemovalsCache.rows;
 else missing.push(tasks.length);
 if(missing.length){
  const worker=async()=>{
   while(current()&&!failure&&next<missing.length){
    const index=missing[next++];
    try{
     if(index===tasks.length){
      const rows=await timedStartup('retiradas_documentales',()=>rpc('totus_pending_document_removals'));
      results[index]=rows;
      if(current()&&Array.isArray(rows))pendingRemovalsCache={rows,at:Date.now()};
     }else{
      const [,table,order,columns]=tasks[index];
      const rows=await timedStartup('core:'+table,()=>table==='profiles'?readProfileDirectory(select,state.user?.id,initialProfile):select(table,{order,ascending:false,columns}));
      results[index]=rows;
      if(current()&&Array.isArray(rows))coreTableCache.set(table,{rows,at:Date.now()});
     }
    }
    catch(error){failure||=error}
   }
  };
  await Promise.all(Array.from({length:Math.min(8,missing.length)},worker));
 }
 if(!current())return false;
 if(failure)throw failure;
 const documentRemovals=results[tasks.length];
 if(!current())return false;
 if(!Array.isArray(documentRemovals))throw new Error('No se pudo comprobar el estado de las retiradas documentales.');
 tasks.forEach(([key],i)=>state.data[key]=results[i]);
 // Bootstrap needs only the archive format, never multi-megabyte file manifests.
 // Original manifests remain in Supabase; restore reads the verified cloud set.
 if(tasks.some(([key])=>key==='backupRuns'))state.data.backupRuns=state.data.backupRuns.map(({archive_version,archive_bundle_version,...run})=>({...run,archive_manifest:archive_version==null&&archive_bundle_version==null?null:{version:archive_version,bundle_version:archive_bundle_version}}));
 state.data.documentRemovals=documentRemovals;
 setRolePermissions(state.data.rolePermissions);
 state.data.settings=state.data.settings[0]||null;
 if(tasks.some(([key])=>key==='backupConfig'))state.data.backupConfig=state.data.backupConfig[0]||null;
 // Storage is measured after the first render; file writes still validate afresh.
 if(!current())return false;
 // Audit history is loaded on demand when Administration > Log is visible.
 return current();
}
let auditHistoryCache=null;
export function invalidateAuditReads(){++auditReadGeneration;auditHistoryCache=null;}
export async function reloadAudit({full=false}={}){
 if(!canUser(state.user,'administracion','view',state.data.userPermissions||[]))return;
 const owner=dataOwner(),generation=++auditReadGeneration;
 let cache=!full&&auditHistoryCache?.owner===owner?auditHistoryCache:null;
 const since=rows=>rows?.reduce((last,r)=>String(r.created_at||'')>last?String(r.created_at):last,'')||'';
 const history=(table,rows)=>timedStartup('audit:'+table,()=>select(table,{order:'created_at',ascending:false,limit:full?undefined:500,allowTruncated:!full,filter:since(rows)?q=>q.gte('created_at',since(rows)):undefined}));
 let [newEvents,newUsers,chat,tasks,stock,cleanup]=await Promise.all([
  history('ops_audit_log',cache?.events),
  state.user.role==='admin'?history('team_user_audit_log',cache?.users):Promise.resolve([]),
  timedStartup('audit:ops_chat_events',()=>select('ops_chat_events',{order:'created_at',ascending:false,limit:full?undefined:500,allowTruncated:!full})),
  timedStartup('audit:ops_task_events',()=>select('ops_task_events',{order:'created_at',ascending:false,limit:full?undefined:500,allowTruncated:!full})),
  // Historical snapshots can contain whole receipts; the log only needs their
  // immutable event reference. Re-read under current RLS on every refresh.
  timedStartup('audit:ops_stock_revisions',()=>select('ops_stock_revisions',{order:'created_at',ascending:false,limit:full?undefined:500,allowTruncated:!full,columns:'id,receipt_id,revision,action,actor_email,created_at'})),
  select('ops_audit_log',{order:'id',columns:'id',filter:q=>q.eq('action','limpiar_historial'),limit:1,allowTruncated:true})
 ]);
 if(dataOwner()!==owner||generation!==auditReadGeneration)return;
 const cleanupId=String(cleanup[0]?.id||'');
 if(cache&&cache.cleanupId!==cleanupId){
  cache=null;
  [newEvents,newUsers]=await Promise.all([history('ops_audit_log',null),state.user.role==='admin'?history('team_user_audit_log',null):Promise.resolve([])]);
  if(dataOwner()!==owner||generation!==auditReadGeneration)return;
 }
 const backups=state.user.role==='admin'?await timedStartup('audit:ops_backup_runs',()=>select('ops_backup_runs',{order:'started_at',ascending:false,columns:'id,mode,status,started_at,finished_at,files_count,rows_count,error_message'})):[];
 if(dataOwner()!==owner||generation!==auditReadGeneration)return;
 const events=mergeAuditRows(cache?.events,newEvents),users=mergeAuditRows(cache?.users,newUsers);
 auditHistoryCache={owner,events,users,cleanupId};
 state.data.audit=combineAuditEvents({events,users,chat,tasks,stock,backups,people:[...(state.data.team||[]),...(state.data.profiles||[])]});
 state.data.auditError='';state.data.auditUpdatedAt=new Date().toISOString();
}
