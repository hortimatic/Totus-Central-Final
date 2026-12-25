export const supplierNames={
 'garden-seeds':'Garden Seeds','lion-king':'Distribuciones Lion King',eciglogistica:'Eciglogistica',
 vaperalia:'Vaperalia','la-capsula':'La Cápsula',shishalogic:'Shishalogic',coldsmoke:'Coldsmoke'
};
const names={'garden-seeds':'garden seeds','lion-king':'(?:distribuciones )?lion king',
 eciglogistica:'eciglogistica',vaperalia:'vaperalia','la-capsula':'la capsula',shishalogic:'shisha ?logic',coldsmoke:'cold ?smoke'};
const topics={offers:'oferta[s]?|promoci(?:on|ones)|descuento[s]?',news:'novedad(?:es)?|lanzamientos',
 prices:'precios?|tarifas?|costes?',stock:'stock|agotados?|roturas?',summary:'estudio|resumen'};

export function supplierIntent(prompt){
 const text=String(prompt||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 if(/https?:\/\//i.test(text))return null;
 const found=Object.entries(names).filter(([,name])=>new RegExp('\\b'+name+'\\b').test(text));
 const picked=Object.entries(topics).filter(([,pattern])=>new RegExp('\\b(?:'+pattern+')\\b').test(text));
 if(found.length!==1||!picked.length||/\b(?:compra|comprar|crea|crear|guarda|guardar|borra|borrar|publica|publicar|añade|anade)\b/.test(text))return null;
 return {supplier:found[0][0],topic:picked.length===1?picked[0][0]:'summary',
  refresh:/\b(?:en vivo|en directo|consulta la web|actualiza|actualizar|ahora|reintenta|vuelve a consultar)\b/.test(text)};
}

export function accessRecovery(reason,{supplier,domain,mode}={}){
 const label=Object.hasOwn(supplierNames,supplier||'')?supplierNames[supplier]:(typeof domain==='string'&&/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(domain)?domain:'la proveedora');
 const web=typeof domain==='string'&&/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(domain)?'https://'+domain:label;
 const useBrowser=['vaperalia','garden-seeds'].includes(supplier)||typeof domain==='string'&&['vaperalia.es','gardenseedstrading.com'].includes(domain.replace(/^www\./,''));
 const session=useBrowser
  ?'Abre la ficha en '+web+', inicia sesión en tu navegador y pulsa «Leer la ficha» en el lector de Totus. Vuelve a Totus para revisar el coste.'
  :mode==='import'
   ?'Abre '+web+' e inicia sesión en tu navegador. Si puedes ver la tarifa, indica el coste neto al importar la ficha.'
   :'Abre '+web+' e inicia sesión en tu navegador. Luego vuelve al estudio y comprueba la conexión existente.';
 const rows={
  auth_failed:['La web de '+label+' rechazó el login B2B.','Revisa la contraseña de '+label+' en Zona IA. Cuando la corrijas, puedo volver a comprobarlo.',true,'zona_ia'],
  captcha:[label+' pide resolver un CAPTCHA.','Resuelve el CAPTCHA en tu navegador. '+session,true,'zona_ia'],
  blocked:[label+' bloqueó esta consulta.',useBrowser?session:'Abre '+web+' y comprueba si puedes entrar con tu cuenta. Si sigue bloqueada, pide acceso al proveedor.',true,'zona_ia'],
  session_expired:['La sesión B2B de '+label+' caducó o ya no es válida.',session,true,'zona_ia'],
  not_confirmed:['La web de '+label+' no confirmó que el acceso fuera B2B.',session,true,'zona_ia'],
  no_credential:['Falta una credencial B2B utilizable para '+label+'.','Revisa el vínculo y guarda la contraseña en Zona IA. Después puedo reintentar.',true,'zona_ia'],
  configuration_changed:['La configuración de '+label+' cambió durante la comprobación.','Comprueba el dominio de la cuenta en Zona IA y vuelve a intentarlo.',true,'zona_ia'],
  policy_mismatch:['La URL de acceso de '+label+' difiere de la aprobada para esta tarea.','Revisa con administración la URL guardada en Zona IA y el perfil B2B. Después puedo reintentar.',true,'zona_ia'],
  login_form_missing:[label+' cambió su formulario de login o lo carga con JavaScript.',session,true,'zona_ia'],
  rate_limited:[label+' está limitando las peticiones.','Espera al menos 15 minutos o revisa el aviso en la web. Después puedo reintentar.',true],
  study_profile_pending:['Falta aprobar las fuentes del estudio de '+label+'.',useBrowser?session:'Pide a administración que complete el perfil con la ficha de la proveedora. Después puedo consultarlo.',useBrowser,'zona_ia'],
  study_format:['La web de '+label+' cambió el formato o la cobertura supera el perfil aprobado.','Pide a administración que revise las páginas y el formato de evidencia. Luego puedo volver a estudiar la proveedora.',false,'zona_ia'],
  catalogue_unavailable:['No pude leer el catálogo de Totus para cotejar el estudio.','Comprueba el acceso a Productos y la vinculación de la proveedora. Cuando esté disponible, puedo reintentar.',true,'productos'],
  supplier_unavailable:['La web de '+label+' no respondió a tiempo o dejó de servir el catálogo.','Comprueba que puedes abrir '+web+'. Cuando vuelva a responder, puedo reintentar.',true],
  access_unavailable:['Totus no pudo validar el acceso o recuperar el estudio.','Vuelve a abrir Zona IA para comprobar el estado de la conexión. Cuando responda, puedo reintentar.',true,'zona_ia'],
  permission:['Tu cuenta no tiene permiso para esta consulta.','Pide a administración que revise los permisos de Configuración y de la operación. Cuando tengas acceso, puedo reintentar.',false],
  private_channel:['Los estudios B2B incluyen tarifas privadas.','Abre la Burbuja o el Chat privado de Zona IA con tu cuenta autorizada. Pídeme allí la misma consulta.',false,'zona_ia'],
  totus_session:['Tu sesión de Totus ha caducado o no es válida.','Vuelve a iniciar sesión en Totus. Luego puedo retomar la consulta.',false],
  budget_exceeded:['Totus IA ha alcanzado su cuota configurada.','Revisa «Uso y gasto» en Zona IA o espera al siguiente periodo. Cuando haya saldo, puedo retomar la consulta.',false,'zona_ia'],
  budget_unavailable:['Totus IA no puede comprobar el presupuesto o la tarifa del modelo.','Revisa el presupuesto y la conexión elegida en Zona IA. Luego puedo volver a intentarlo.',false,'zona_ia'],
  zone_connection_unavailable:['La conexión del modelo está desactivada, sin verificar o sin autorización.','Revisa la conexión activa en Sistema > APIs, verifícala y autoriza el uso de datos. Después puedo reintentar.',false,'apis'],
  zone_config_unavailable:['Totus IA no puede leer la configuración de Zona IA.','Abre Zona IA y revisa que cargue con tu cuenta. Cuando vuelva a estar disponible, puedo retomar la consulta.',false,'zona_ia'],
  model_quota:['El proveedor del modelo ha limitado esta petición por cuota.','Revisa el límite o la facturación de la clave en Sistema > APIs, o espera a que se restablezca. Luego puedo volver a intentarlo.',false,'apis'],
  model_credentials:['El proveedor del modelo rechazó su clave o permisos.','Revisa y prueba la conexión del modelo en Sistema > APIs. Luego puedo volver a intentarlo.',false,'apis'],
  agent_deadline:['Se agotó el tiempo disponible para responder.','Comprueba primero si Totus confirmó algún cambio y vuelve a pedir la parte que falte.',false],
  in_progress:['Ya hay un estudio B2B en marcha para '+label+'.','Espera a que termine y vuelve a pedirme el resumen.',true],
  cooldown:['Hay una comprobación reciente de '+label+' y Totus está espaciando el acceso.','Espera a que se libere el acceso. Tras un rechazo, CAPTCHA o límite, espera al menos 15 minutos antes de volver a probar con contraseña.',true],
  interrupted:['Totus no pudo confirmar el final del estudio de '+label+'.','Relee la fecha del último estudio en Zona IA. Si sigue pendiente, espera tres minutos y vuelve a intentarlo.',true,'zona_ia'],
  unknown_supplier:['No encontré esa proveedora en el registro de Totus.','Indícame uno de los nombres de Estudio de proveedoras y vuelvo a consultarlo.',false,'zona_ia'],
  invalid_request:['La solicitud de estudio no tiene un identificador válido.','Vuelve a abrir Zona IA y solicita el estudio desde su ficha.',false,'zona_ia']
 };
 const row=Object.hasOwn(rows,reason)?rows[reason]:null;
 if(!row)return null;
 const [message,action,retry,route]=row;
 return {reason,message,action,retry:retry===true,route:route||null};
}

export const recoveryText=value=>value?value.message+' '+value.action:'';

function supplierB2BRequest(action,supplier,request_id,options={}){
 return {action,supplier,request_id,...options};
}

export function createSupplierB2BGateway({rpc,probe,study}){
 return {
  accounts:()=>rpc('totus_list_supplier_b2b_accounts',{}),
  getAccount:domain=>rpc('totus_get_supplier_b2b_account',{p_domain:domain}),
  saveAccount:args=>rpc('totus_set_supplier_b2b_account',args),
  removeAccount:domain=>rpc('totus_delete_supplier_b2b_account',{p_domain:domain}),
  listProbes:()=>rpc('totus_supplier_b2b_probe_list',{}),
  listStudies:()=>rpc('totus_supplier_study_list',{p_supplier:null}),
  probe:(supplier,requestId)=>probe(supplierB2BRequest('supplier_b2b_probe',supplier,requestId)),
  study:(supplier,requestId,manual)=>study(supplierB2BRequest('supplier_study',supplier,requestId,{
   refresh:true,...(manual?{manual_session:manual}:{})
  }))
 };
}

export function knownAccessFailure(error){
 const status=Number(error?.status), code=error?.code, message=String(error?.message||'');
 const direct=accessRecovery(error?.reason||code);
 if(direct)return direct;
 if(code==='42501'||status===403&&!/HTTP 403/i.test(message)||/permiso denegado|permission denied|no tienes permiso/i.test(message))return accessRecovery('permission');
 if(/HTTP (?:401|403)\b/i.test(message))return accessRecovery('model_credentials');
 if(status===401)return accessRecovery('totus_session');
 if(status===429||/\b429\b|ha limitado temporalmente|l[ií]mite temporal/i.test(message))return accessRecovery('model_quota');
 if([502,503,504].includes(status))return accessRecovery('access_unavailable');
 return null;
}

export async function consultSupplier({url,key,bearer,request,input,root,enabled=true}){
 const supplier=input?.supplier;
 if(!enabled)return {reply:'Productos y búsqueda inteligente están desactivados en Zona IA. Pide a administración que active esa capacidad y vuelve a consultarme.',recovery:null};
 if(!Object.hasOwn(supplierNames,supplier||''))return {reply:recoveryText(accessRecovery('unknown_supplier')),recovery:null};
 let response;
 try {
  const edge=await request(new URL('/functions/v1/totus-product-vision',url),{
   method:'POST',redirect:'error',headers:{Authorization:'Bearer '+bearer,apikey:key,'Content-Type':'application/json'},
   body:JSON.stringify(supplierB2BRequest('supplier_study',supplier,root,{trigger:'assistant',refresh:input.refresh===true})),
   signal:AbortSignal.timeout(42000)
  });
  const result=await edge.json().catch(()=>null);
  const known=result&&['cached','completed'].includes(result.reason)||accessRecovery(result?.reason,{supplier});
  response=known?result:{reason:edge.status===401?'totus_session':edge.status===403?'permission':'access_unavailable'};
 }catch {response={reason:'access_unavailable'};}
 return renderStudyResponse(response,input);
}

export function renderStudyResponse(response,input){
 const recovery=accessRecovery(response.reason,{supplier:input.supplier,domain:response.domain});
 const study=response.study, summary=study?.summary, label=supplierNames[input.supplier];
 const topic=Object.hasOwn(topics,input.topic||'')?input.topic:'summary';
 const fmt=new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'});
 const groups=[
  ['offers','Ofertas vigentes observadas',study?.offers],
  ['news','Novedades anunciadas',summary?.news],
  ['prices','Cambios de tarifa neta en nuestro catálogo',summary?.price_changes],
  ['stock','Roturas de stock observadas',summary?.out_of_stock]
 ];
 const list=[];
 if(summary){
  const prefix=recovery?'Último estudio guardado':'Estudio';
  list.push(prefix+' de '+label+' · '+fmt.format(new Date(study.study_at))+' (Madrid).');
  list.push('Catálogo de Totus cotejado primero: '+response.catalogue_count+' referencias vinculadas. Cobertura: '+summary.coverage.length+' páginas revisadas.');
  for(const [key,title,items=[]] of groups){
   if(topic!=='summary'&&key!==topic)continue;
   list.push('\n'+title+' ('+items.length+')');
   if(!items.length)list.push('No se encontraron en las páginas revisadas.');
   for(const item of items.slice(0,8)){
    const value=item.price_net_eur==null?'':' · '+item.price_net_eur.toFixed(2)+' € netos';
    const old=item.previous_net_eur==null?'':' · antes '+item.previous_net_eur.toFixed(2)+' €';
    list.push('• '+item.name+(item.sku?' · '+item.sku:'')+value+old+(item.expires?' · hasta '+item.expires:'')+
     (item.catalogue?' · en catálogo Totus: '+item.catalogue:''));
   }
   if(items.length>8)list.push('Consulta el estudio de Zona IA para ver el resto del resumen.');
  }
 }
 if(recovery)list.push('\n'+recoveryText(recovery));
 if(!list.length)list.push(recoveryText(accessRecovery('access_unavailable')));
 const phrase={offers:'las ofertas',news:'las novedades',prices:'los cambios de precio',stock:'las roturas de stock',summary:'el estudio'}[topic];
 const reuseSaved=['captcha','session_expired','login_form_missing','not_confirmed','blocked','cooldown','in_progress'].includes(recovery?.reason);
 const retryPrompt=recovery?.retry?'Consulta de nuevo '+phrase+' de '+label+
  (reuseSaved?'':' en vivo'):null;
 return {reply:list.join('\n').trim(),recovery:recovery?{...recovery,retryPrompt}:null};
}
