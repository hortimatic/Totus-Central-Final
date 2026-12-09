const browserSuppliers={'vaperalia.es':'vaperalia','gardenseedstrading.com':'garden-seeds'};
const MAX_BROWSER_READING_AGE=15*60*1000;

function supplierProductUrl(value){
  try {
    const url=new URL(value);
    const host=url.hostname.replace(/^www\./,'');
    if(url.protocol!=='https:'||url.port||url.username||url.password||!Object.hasOwn(browserSuppliers,host))return null;
    if(host==='vaperalia.es'&&!/\/[^/]+-\d+\.html$/i.test(url.pathname)||host==='gardenseedstrading.com'&&!/^\/producto\/[a-z\d-]+\/?$/i.test(url.pathname))return null;
    return {supplier:browserSuppliers[host],key:host+url.pathname.replace(/\/$/,'')};
  } catch { return null; }
}

export function supplierBrowserReading(value,sourceUrl=value?.sourceUrl,now=Date.now()){
  const expected=supplierProductUrl(sourceUrl),actual=supplierProductUrl(value?.sourceUrl);
  if(!expected||expected.key!==actual?.key||value?.loggedIn!==true||
     typeof value.costNet!=='number'||!Number.isFinite(value.costNet)||value.costNet<=0||value.costNet>100000||
     !Number.isSafeInteger(value.observedAt)||value.observedAt>now+30000||now-value.observedAt>MAX_BROWSER_READING_AGE)return null;
  const clean=text=>typeof text==='string'?text.trim().slice(0,200):'';
  return {sourceUrl:'https://'+actual.key,supplier:actual.supplier,loggedIn:true,costNet:value.costNet,
    title:clean(value.title),reference:clean(value.reference),observedAt:value.observedAt};
}

/**
 * Función compartida de importación/creación de producto desde URL.
 * Entrada: URL + tienda (storeId). Salida: borrador completo (plan con PVP,
 * coste neto, margen e impactos por combinación, fields, draft, b2b, photos).
 * Usada por Tarjeta (Crear producto > Importar IA / URL), Burbuja y Chat.
 * @template T
 * @param {(body: Record<string, unknown>, headers?: Record<string, string>) => Promise<T>} invoke
 * @param {{sourceUrl?: string, storeId?: string|null, removeBackground?: string,
 * catalogContext?: unknown, userHints?: unknown, browserReading?: unknown, requestId?: string|null,
 * delegatedActorId?: string|null, delegatedJobId?: string|null, delegation?: string}} [options]
 */
export async function importProductFromUrl(
  invoke,
  {
    sourceUrl,
    storeId = null,
    removeBackground = 'auto',
    catalogContext = null,
    userHints = null,
    browserReading = null,
    requestId = null,
    delegatedActorId = null,
    delegatedJobId = null,
    delegation = ''
  } = {}
) {
  const url = String(sourceUrl || '').trim();
  if (!/^https:\/\/\S+/i.test(url) || url.length > 1000) {
    throw Error('Indica una URL HTTPS válida del producto.');
  }
  const reading=supplierBrowserReading(browserReading,url);
  const body = {
    action: 'import_supplier_url',
    source_url: url,
    store_id: storeId || null,
    request_id: requestId || crypto.randomUUID(),
    remove_background: removeBackground,
    ...(catalogContext ? { catalog_context: catalogContext } : {}),
    user_hints: userHints || null,
    ...(reading?{browser_reading:reading}:{}),
    ...(delegation && delegatedActorId && delegatedJobId
      ? { delegated_actor_id: delegatedActorId, delegated_job_id: delegatedJobId }
      : {})
  };
  const headers = delegation ? { 'x-totus-ai-delegation': delegation } : undefined;
  return await invoke(body, headers);
}

/**
 * Compacta la respuesta de importProductFromUrl para respuestas de chat/burbuja
 * sin alterar ningún dato de negocio (PVP, coste, margen, impactos, borrador).
 */
export function compactProductImportResult(data) {
  const compact = v => {
    if (typeof v === 'string') return v.startsWith('data:') && v.length > 200 ? undefined : v;
    if (Array.isArray(v)) return v.map(compact).filter(x => x !== undefined);
    if (v && typeof v === 'object') {
      const out = {};
      for (const [k, val] of Object.entries(v)) {
        if (k === 'pngUrl') continue;
        const cleaned = compact(val);
        if (cleaned !== undefined) out[k] = cleaned;
      }
      return out;
    }
    return v;
  };
  return {
    product: compact(data?.product || null),
    ai: compact(data?.ai || null),
    ai_status: data?.ai_status || null,
    ai_model: data?.ai_model || null,
    fields: compact(data?.fields || null),
    draft: compact(data?.draft || null),
    plan: compact(data?.plan || null),
    ref_used: compact(data?.ref_used || null),
    validation: compact(data?.validation || null),
    b2b: data?.b2b || null,
    photos: (data?.photos || []).slice(0, 5).map(p => ({
      name: p?.name || null,
      url: p?.url || null,
      backgroundRemoved: Boolean(p?.backgroundRemoved),
      width: p?.width || null,
      height: p?.height || null
    }))
  };
}

export function formatProductImportPrice(data){
  const plan=data?.plan,format=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'});
  const money=[['PVP',plan?.baseGross],['Neto sin IVA',plan?.baseNet],['Coste neto',plan?.costNet]]
    .filter(([,value])=>typeof value==='number'&&Number.isFinite(value))
    .map(([label,value])=>label+' '+format.format(value));
  if(typeof plan?.marginPct==='number'&&Number.isFinite(plan.marginPct)){
    money.push('Margen '+new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(plan.marginPct)+' %');
  }
  return money.length?'Borrador de importación preparado para revisar. '+money.join(' · ')+'.':'';
}
