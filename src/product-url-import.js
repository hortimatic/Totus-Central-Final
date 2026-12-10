const browserSuppliers={'vaperalia.es':'vaperalia','gardenseedstrading.com':'garden-seeds'};
const MAX_BROWSER_READING_AGE=15*60*1000;

function ecigProductUrl(value){
  try{
    const url=new URL(value);
    if(url.protocol!=='https:'||url.port||url.username||url.password||
       !['eciglogistica.com','nueva.eciglogistica.com'].includes(url.hostname.replace(/^www\./,''))||
       !/^\/[a-z\d][a-z\d-]+\/?$/i.test(url.pathname))return null;
    return 'https://nueva.eciglogistica.com'+url.pathname.replace(/\/$/,'');
  }catch{return null;}
}

export function supplierProductTitle(...titles){
  return titles.map(value=>String(value||'').trim()).find(value=>value &&
    !/^(?:este producto\s+(?:es una reserva|est[aá] (?:agotado|descatalogado|no disponible)|no est[aá] disponible)|(?:aviso|atenci[oó]n)(?:\s*[:!]|$)|(?:sin stock|agotado|reserva|just a moment|acceso denegado)[.!…\s]*$)/i.test(value))||'';
}

export function ecigProductColors(html,title){
  const values=[];
  const attr=(tag,name)=>tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(["\x27])(.*?)\\1','i'))?.[2]||'';
  for(const [,attrs,options] of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)){
    const labels=['name','id','aria-label','data-attribute_name'].map(key=>attr(attrs,key)).join(' ');
    if(/(?:^|[_\s-])colou?r(?:es|s)?(?:[_\s-]|$)/i.test(labels)){
      for(const [,option] of options.matchAll(/<option\b[^>]*>([\s\S]*?)<\/option>/gi))values.push(option);
    }
  }
  for(const [tag] of html.matchAll(/<(?:img|button|a|input|label)\b[^>]*\bdata-(?:variant-)?colou?r\s*=[^>]+>/gi)){
    if(/^<img\b/i.test(tag)&&!/^https:\/\/upload\.eciglogistica\.com\/producto\//i.test(attr(tag,'src')||attr(tag,'data-src')))continue;
    values.push(attr(tag,'data-variant-color')||attr(tag,'data-color')||attr(tag,'data-variant-colour')||attr(tag,'data-colour'));
  }
  for(const [,script] of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
    try{
      const json=JSON.parse(script);
      for(const node of [json?.['@graph']||json].flat()){
        if(![node?.['@type']].flat().includes('ProductGroup'))continue;
        for(const variant of [node.hasVariant].flat())if(typeof variant?.color==='string')values.push(variant.color);
      }
    }catch{}
  }
  // La ficha pública puede mostrar únicamente la combinación seleccionada.
  const event=html.match(/gtag\(\s*['"]event['"]\s*,\s*['"]select_content['"][\s\S]{0,1600}?\)\s*;/i)?.[0]||'';
  const selected=event.match(/"name"\s*:\s*("(?:\\.|[^"\\])*")/)?.[1];
  if(/\b(?:pod kit|kit pod)\b/i.test(title)&&selected){
    try{
      const name=JSON.parse(selected);
      if(name.toLowerCase().startsWith(title.toLowerCase())){
        const suffix=name.slice(title.length).replace(/^[\s:–—-]+/,'');
        if(/^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ\d /-]{2,59}$/.test(suffix))values.push(suffix);
      }
    }catch{}
  }
  return [...new Map(values.map(value=>value.replace(/<[^>]*>/g,'').replace(/&amp;/gi,'&').trim())
    .filter(value=>value&&!/^(?:elige|selecciona|choose|select|color)\b|^#[\da-f]{3,8}$/i.test(value))
    .map(value=>[value.toLowerCase(),value])).values()].slice(0,50);
}

export function publicSupplierBrowserReading(value,sourceUrl){
  const ecig=ecigProductUrl(sourceUrl),sup=supplierProductUrl(sourceUrl);
  const expected=ecig||(sup?'https://'+sup.key:null);
  const actualEcig=ecigProductUrl(value?.sourceUrl),actualSup=supplierProductUrl(value?.sourceUrl);
  const actual=actualEcig||(actualSup?'https://'+actualSup.key:null);
  if(!expected||expected!==actual||typeof value?.title!=='string'||!supplierProductTitle(value.title))return null;
  const clean=(text,max)=>typeof text==='string'?text.trim().slice(0,max):'';
  const expectedHost=new URL(expected).hostname.replace(/^www\./,'');
  const photos=[...new Set((Array.isArray(value.photos)?value.photos:[]).slice(0,50).flatMap(v=>{
    try{
      const url=new URL(v);
      if(url.protocol!=='https:'||url.username||url.password)return [];
      if(ecig&&url.origin==='https://upload.eciglogistica.com'&&url.pathname.startsWith('/producto/'))return [url.origin+url.pathname];
      if(!ecig&&url.hostname.replace(/^www\./,'')===expectedHost&&/\.(?:jpe?g|png|webp)(?:$|\?)/i.test(url.pathname))return [url.origin+url.pathname];
    }catch{}
    return [];
  }))];
  const colors=[...new Set((Array.isArray(value.colors)?value.colors:[]).slice(0,50).map(v=>clean(v,80)).filter(Boolean))];
  return {sourceUrl:expected,title:supplierProductTitle(clean(value.title,180)),brand:clean(value.brand,100),
    description:clean(value.description,12000),reference:clean(value.reference,64),
    ean:/^\d{8,14}$/.test(value.ean||'')?String(value.ean):'',photos,colors};
}

async function readEcigPublicPage(sourceUrl){
  const ecig=ecigProductUrl(sourceUrl),sup=supplierProductUrl(sourceUrl);
  const url=ecig||(sup?'https://'+sup.key:null);
  if(!url||typeof DOMParser!=='function')return null;
  const response=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(10000)});
  const resEcig=ecigProductUrl(response.url),resSup=supplierProductUrl(response.url);
  const resNorm=resEcig||(resSup?'https://'+resSup.key:null);
  if(!response.ok||resNorm!==url)return null;
  const html=await response.text();
  const doc=new DOMParser().parseFromString(html,'text/html');
  const title=supplierProductTitle(doc.querySelector('h1.product-title')?.textContent,
    doc.querySelector('meta[property="og:title"]')?.getAttribute('content'),doc.title);
  if(!title)return null;
  const text=selector=>doc.querySelector(selector)?.textContent?.trim()||'';
  const content=selector=>doc.querySelector(selector)?.getAttribute('content')||'';
  const description=text('#description, #product-description, .product-description')||content('meta[name="description"],meta[property="og:description"]');
  const brand=text('.product-title + a, .product-title ~ a')||
    doc.querySelector('h1.product-title')?.parentElement?.querySelector('a[href]')?.textContent?.trim()||'';
  const photos=[...doc.querySelectorAll('meta[property="og:image"],meta[property="og:image:url"],img')].flatMap(element=>{
    const type=element.tagName.toLowerCase();
    if(type==='meta')return [element.getAttribute('content')];
    if(element.getAttribute('alt')?.trim()===title||element.closest('.product-gallery'))return [element.getAttribute('data-src')||element.getAttribute('src')];
    return [];
  });
  const colors=ecigProductColors(html,title);
  return publicSupplierBrowserReading({sourceUrl:url,title,brand,description,photos,colors,
    reference:content('meta[itemprop="sku"]')||text('[itemprop="sku"]'),
    ean:content('meta[itemprop="gtin13"]')||text('[itemprop="gtin13"]')},url);
}

function supplierProductUrl(value){
  const ecig=ecigProductUrl(value);
  if(ecig)return {supplier:'eciglogistica',key:ecig.slice('https://'.length)};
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
  const result=await invoke(body,headers);
  if(result?.public_read_unavailable){
    const observation=await readEcigPublicPage(url).catch(()=>null);
    if(observation)return await invoke({...body,public_browser_reading:observation},headers);
  }
  return result;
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
