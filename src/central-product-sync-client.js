// The browser wakes the server processor; it never reads queue payloads,
// credentials, or acknowledges completion itself.
export function createCentralProductSyncClient({invoke,actor,current,canEdit,onNotice=()=>{},online=()=>navigator.onLine!==false}){
 const running=new Map();let generation=0;
 function run(store){
  if(running.has(store))return running.get(store);
  const owner=actor(),version=generation;
  const valid=()=>owner&&actor()===owner&&current()&&canEdit()&&generation===version;
  if(!valid()||!online())return Promise.resolve({status:'offline',processed:0});
  const task=(async()=>{
   let count=0;const maxSteps=10;
   try{while(valid()&&online()&&count<maxSteps){
    const response=await invoke({action:'central_product_sync',store_id:store});
    if(!valid())return {status:'stale',processed:count};
    if(response?.ok!==true||response.storeId!==store||![0,1].includes(response.processed))throw Error('Respuesta de sincronización no válida.');
    if(response.processed===0){if(count)onNotice({store,status:'completed',processed:count,message:count+' cambios comprobados en la web.'});return {status:'idle',processed:count};}
    count++;const item=response.item;if(!item||item.storeId!==store||!['completed','conflict','needs_configuration','uncertain','pending'].includes(item.status))throw Error('Resultado de otra tienda.');
    if(item.status!=='completed'){onNotice({store,status:item.status,processed:count,message:item.notice||'Hay cambios pendientes de comprobar.'});return {status:item.status,processed:count};}
   }return {status:count>=maxSteps?'partial':'offline',processed:count};
   }catch{if(valid())onNotice({store,status:'uncertain',processed:count,message:'Los cambios siguen guardados en Central. No se ha podido confirmar la sincronización web.'});return {status:'uncertain',processed:count};}
  })();
  running.set(store,task);const cleanup=()=>{if(running.get(store)===task)running.delete(store);};task.then(cleanup,cleanup);return task;
 }
 return {run,dispose(){generation++;running.clear();}};
}
export function createSyncQueueGateway({rpc}){
 return {
  status:(storeId,productId=null)=>rpc('totus_central_product_sync_status',{p_store:storeId,p_product:productId}),
  control:(storeId,jobId,action,expectedUpdatedAt)=>rpc('totus_central_product_sync_control',{
   p_store:storeId,p_job:jobId,p_action:action,p_expected_updated:expectedUpdatedAt
  }),
  controlDirectory:(storeId,jobId,action,expectedUpdatedAt)=>rpc('totus_central_directory_sync_control',{
   p_store:storeId,p_job:jobId,p_action:action,p_expected_updated:expectedUpdatedAt
  }),
  async cleanup(storeId=null,{scope='stuck'}={}){
   try{
    return await rpc('totus_central_cleanup_sync_queues',{p_store:storeId||null,p_scope:scope});
   }catch(err){
    if(!/does not exist|no existe|unknown rpc|not implemented|42883|PGRST202/i.test(String(err?.message||err||'')))throw err;
    if(!storeId)throw Error('Selecciona una tienda para limpiar su cola.');
    const currentStatus=await rpc('totus_central_product_sync_status',{p_store:storeId,p_product:null});
    const items=Array.isArray(currentStatus?.items)?currentStatus.items:[];
    const activeStatuses=new Set(['pending','running','uncertain','conflict','needs_configuration']);
    const stuckStatuses=new Set(['running','uncertain','conflict','needs_configuration']);
    const seenPending=new Set();
    const toCancel=[];
    for(const item of items){
     if(!activeStatuses.has(item.status))continue;
     if(scope==='all'){toCancel.push(item);continue;}
     if(stuckStatuses.has(item.status)){toCancel.push(item);continue;}
     const key=(item.website||'')+'|'+String(item.productId||'');
     if(seenPending.has(key))toCancel.push(item);else seenPending.add(key);
    }
    let cancelled=0;
    for(let i=0;i<toCancel.length;i+=8){
     const batch=toCancel.slice(i,i+8);
     await Promise.all(batch.map(item=>rpc('totus_central_product_sync_control',{p_store:storeId,p_job:item.id,p_action:'cancel',p_expected_updated:item.updatedAt}).then(()=>{cancelled++;}).catch(()=>{})));
    }
    return {ok:true,scope,storeId,productsCancelled:cancelled,directoryCancelled:0,pullReset:0,fallback:true};
   }
  }
 };
}

