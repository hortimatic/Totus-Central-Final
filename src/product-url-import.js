import {readSavedCentralProduct,saveCentralProduct} from './central-product-save.js?v=0385b15dfa793150757f83921502aa8d067ac48b';

const browserSuppliers={'vaperalia.es':'vaperalia','gardenseedstrading.com':'garden-seeds','distribucioneslk.com':'lion-king'};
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
    !/^(?:este producto\s+(?:es una reserva|est[aá] (?:agotado|descatalogado|no disponible)|no est[aá] disponible)|(?:aviso|atenci[oó]n)(?:\s*[:!]|$)|(?:sin stock|agotado|reserva|just a moment|one moment,? please|acceso denegado)[.!…\s]*$)/i.test(value))||'';
}

export function ecigSelectedItem(html){
  const event=html.match(/\bgtag\(\s*['"]event['"]\s*,\s*['"]select_content['"][\s\S]{0,3000}?\)\s*;/i)?.[0];
  const items=event?.match(/"items"\s*:\s*(\[[\s\S]*?\])/i)?.[1];
  try{return (items&&JSON.parse(items)?.[0])||null;}catch{return null;}
}

export function ecigSelectedColor(item,title){
  const name=item?.name;
  if(!/\b(?:pod kit|kit pod)\b/i.test(title)||typeof name!=='string'||!name.toLowerCase().startsWith(title.toLowerCase()))return null;
  const suffix=name.slice(title.length).replace(/^[\s:–—-]+/,'');
  return /^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ\d /-]{2,59}$/.test(suffix)?suffix:null;
}

export function supplierChallengePage(html){
  return /<title\b[^>]*>\s*(?:one moment|just a moment|un momento|checking your browser|attention required)[^<]*<\/title>/i.test(html)||
    /(?:BOT_CHECK_DETECTED|\/cdn-cgi\/challenge-platform\/[^"'\s]*\/orchestrate\/)/i.test(html);
}

export function prestashopProductData(html){
  for(const [tag] of html.matchAll(/<[^<>]*\bdata-product\s*=\s*(?:"[^"]*"|'[^']*')[^<>]*>/gi)){
    if(!/\bid\s*=\s*['"]product-details['"]/i.test(tag))continue;
    const value=tag.match(/\bdata-product\s*=\s*(["'])(.*?)\1/is)?.[2];
    try{
      const data=JSON.parse(value.replace(/&quot;|&#34;/gi,'"').replace(/&apos;|&#0?39;/gi,"'").replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&amp;/gi,'&'));
      if(data&&typeof data==='object'&&Number(data.id_product)>0)return data;
    }catch{}
  }
  return null;
}

export function prestashopProductPhotos(data){
  return [data?.cover,...(Array.isArray(data?.images)?data.images:[])].flatMap(image=>{
    const url=image?.bySize?.large_default?.url||image?.large?.url||image?.bySize?.medium_default?.url;
    return typeof url==='string'?[url]:[];
  });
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
  const selected=ecigSelectedColor(ecigSelectedItem(html),title);
  if(selected)values.push(selected);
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
  const normalizePhotoUrl=raw=>{
    try{
      const url=new URL(raw);
      if(url.protocol!=='https:'||url.username||url.password)return null;
      if(ecig&&url.origin==='https://upload.eciglogistica.com'&&url.pathname.startsWith('/producto/'))return url.origin+url.pathname;
      if(!ecig&&url.hostname.replace(/^www\./,'')===expectedHost&&/\.(?:jpe?g|png|webp)(?:$|\?)/i.test(url.pathname))return url.origin+url.pathname;
    }catch{}
    return null;
  };
  const photos=[...new Set((Array.isArray(value.photos)?value.photos:[]).slice(0,50).flatMap(v=>{
    const normalized=normalizePhotoUrl(v);
    return normalized?[normalized]:[];
  }))];
  const variantPhotos={};
  if(value.variantPhotos&&typeof value.variantPhotos==='object'&&!Array.isArray(value.variantPhotos)){
    for(const [rawKey,rawUrl] of Object.entries(value.variantPhotos)){
      const k=clean(rawKey,80);
      const u=normalizePhotoUrl(rawUrl);
      if(k&&u){
        variantPhotos[k]=u;
        if(!photos.includes(u)&&photos.length<50)photos.push(u);
      }
    }
  }
  const observedCombinations=Array.isArray(value.observedCombinations)?value.observedCombinations.slice(0,50).flatMap(c=>{
    if(!c||typeof c!=='object'||!c.attributes||typeof c.attributes!=='object')return [];
    const attrs={};
    for(const [g,val] of Object.entries(c.attributes)){
      const gk=clean(g,60),vk=clean(val,80);
      if(gk&&vk)attrs[gk]=vk;
    }
    if(!Object.keys(attrs).length)return [];
    const img=c.imageUrl?normalizePhotoUrl(c.imageUrl):null;
    return [{attributes:attrs,...(c.reference?{reference:clean(c.reference,64)}:{}),...(img?{imageUrl:img}:{})}];
  }):[];
  const publicPrice=typeof value.publicPrice==='number'&&Number.isFinite(value.publicPrice)&&value.publicPrice>0?value.publicPrice:null;
  const supplierStock=Number.isSafeInteger(value.supplierStock)&&value.supplierStock>=0?value.supplierStock:null;
  const colors=[...new Set((Array.isArray(value.colors)?value.colors:[]).slice(0,50).map(v=>clean(v,80)).filter(Boolean))];
  return {sourceUrl:expected,title:supplierProductTitle(clean(value.title,180)),brand:clean(value.brand,100),
    description:clean(value.description,12000),reference:clean(value.reference,64),
    ean:/^\d{8,14}$/.test(value.ean||'')?String(value.ean):'',photos,colors,publicPrice,supplierStock,
    ...(Object.keys(variantPhotos).length?{variantPhotos}:{}),
    ...(observedCombinations.length?{observedCombinations}:{})};
}

async function readSupplierPublicPage(sourceUrl){
  const ecig=ecigProductUrl(sourceUrl),sup=supplierProductUrl(sourceUrl);
  const url=ecig||(sup?'https://'+sup.key:null);
  if(!url||typeof DOMParser!=='function')return null;
  const address=new URL(sourceUrl);
  address.search='';address.hash='';
  const response=await fetch(address,{credentials:'omit',signal:AbortSignal.timeout(10000)});
  const resEcig=ecigProductUrl(response.url),resSup=supplierProductUrl(response.url);
  const resNorm=resEcig||(resSup?'https://'+resSup.key:null);
  if(!response.ok||resNorm!==url)return null;
  const html=await response.text();
  if(supplierChallengePage(html))return null;
  const details=prestashopProductData(html);
  const event=ecig?ecigSelectedItem(html):null;
  const doc=new DOMParser().parseFromString(html,'text/html');
  const title=supplierProductTitle(details?.name,doc.querySelector('h1.product-title')?.textContent,
    ...[...doc.querySelectorAll('h1')].map(node=>node.textContent),doc.querySelector('meta[property="og:title"]')?.getAttribute('content'),doc.title);
  if(!title)return null;
  const text=selector=>doc.querySelector(selector)?.textContent?.trim()||'';
  const content=selector=>doc.querySelector(selector)?.getAttribute('content')||'';
  const description=text('#description, #product-description, .product-description')||content('meta[name="description"],meta[property="og:description"]');
  const brand=event?.brand||text('.product-title + a, .product-title ~ a')||
    doc.querySelector('h1.product-title')?.parentElement?.querySelector('a[href]')?.textContent?.trim()||'';
  const relatedSel='[class*="related"],[class*="relacionad"],[class*="recommend"],[class*="recomended"],[class*="recomiend"],[class*="accesori"],[class*="recambi"],[class*="cross-sell"],[class*="upsell"],[id*="related"],[id*="recommend"],[id*="accesori"],[id*="recambi"]';
  const variantPhotos={};
  const ambiguousColors=new Set();
  const carousel=ecig?doc.querySelector('#carousel-thumb'):null;
  const photos=[...prestashopProductPhotos(details),...[...doc.querySelectorAll('meta[property="og:image"],meta[property="og:image:url"],img')].flatMap(element=>{
    const type=element.tagName.toLowerCase();
    if(type==='meta')return carousel?[]:[element.getAttribute('content')];
    if(carousel&&!carousel.contains(element))return [];
    if(element.closest(relatedSel))return [];
    const src=element.getAttribute('data-src')||element.getAttribute('src');
    const vColor=(element.getAttribute('data-variant-color')||element.getAttribute('data-color')||'').trim();
    if(vColor&&src){
      if(variantPhotos[vColor]&&variantPhotos[vColor]!==src)ambiguousColors.add(vColor);
      else variantPhotos[vColor]=src;
    }
    if(vColor||element.getAttribute('alt')?.trim()===title||carousel||element.closest('.product-gallery'))return [src];
    return [];
  })];
  for(const c of ambiguousColors)delete variantPhotos[c];
  const colors=ecigProductColors(html,title);
  return publicSupplierBrowserReading({sourceUrl:url,title,brand,description,photos,colors,variantPhotos,
    reference:details?.reference||event?.id||doc.querySelector('input[name="article_id"]')?.value||content('meta[itemprop="sku"]')||text('[itemprop="sku"]'),
    publicPrice:Number(details?.price_amount??event?.price),supplierStock:Number(details?.quantity??doc.querySelector('#stock_ajax')?.value??NaN),
    ean:content('meta[itemprop="gtin13"]')||text('[itemprop="gtin13"]')},url);
}

function supplierProductUrl(value){
  const ecig=ecigProductUrl(value);
  if(ecig)return {supplier:'eciglogistica',key:ecig.slice('https://'.length)};
  try {
    const url=new URL(value);
    const host=url.hostname.replace(/^www\./,'');
    if(url.protocol!=='https:'||url.port||url.username||url.password||!Object.hasOwn(browserSuppliers,host))return null;
    if(host==='vaperalia.es'&&!/\/[^/]+-\d+\.html$/i.test(url.pathname))return null;
    if(host==='distribucioneslk.com'&&!/\/\d+-[^/]+\.html$/i.test(url.pathname))return null;
    if(host==='gardenseedstrading.com'&&!/^\/producto\/(?:\d+\/)?[\p{L}\d-]+\/?$/iu.test(decodeURIComponent(url.pathname)))return null;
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
    delegation = '',
    saveDraft = null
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
  let result=await invoke(body,headers);
  if(result?.public_read_unavailable){
    const observation=await readSupplierPublicPage(url).catch(()=>null);
    if(observation)result=await invoke({...body,public_browser_reading:observation},headers);
  }
  if(saveDraft&&result?.plan){
    const source=new URL(result.product?.source_url||url);
    source.username='';source.password='';source.search='';source.hash='';
    try{
      result.saved_draft=await saveImportedDraft(saveDraft,storeId,body.request_id,source.href,result);
    }catch(error){
      result.save_draft_error=error instanceof Error?error.message:String(error);
    }
  }
  return result;
}

async function saveImportedDraft(rpc,store,requestId,sourceUrl,result){
  const {draft,fields={},plan,variant_image_traces:traces={}}=result;
  const cents=value=>Math.min(999999999,Math.max(0,Math.round((Number(value)||0)*100)));
  const images=[];
  const imageUrls=new Map();
  let inlineLength=0;
  for(const photo of result.photos||[]){
    if(photo.error||(!photo.url&&!photo.pngUrl))continue;
    const inline=photo.pngUrl&&inlineLength+photo.pngUrl.length<=14000000?photo.pngUrl:'';
    if(inline)inlineLength+=inline.length;
    const url=inline||photo.url;
    if(!url)continue;
    if(!images.some(image=>image.url===url))images.push({url,name:photo.name||'imagen.png',isCover:images.length===0});
    if(photo.url)imageUrls.set(photo.url,url);
  }
  const observation=result.product;
  const supplierNotes=[
    observation?.public_price!=null?'Precio público del proveedor: '+observation.public_price+' '+(observation.currency||'EUR'):null,
    observation?.public_base_net!=null?'Precio base sin IVA informado por el proveedor: '+observation.public_base_net+' EUR':null,
    observation?.supplier_stock!=null?'Existencias observadas en el proveedor: '+observation.supplier_stock:null,
    observation?.supplier_combination_photos?.length?'Fotos del proveedor por ID de combinación: '+observation.supplier_combination_photos.length:null
  ].filter(Boolean);
  const variants=(plan.combinations||[]).map((variant,index)=>({
    reference:variant.reference,attributes:variant.attributes,priceCents:cents(variant.priceGross),
    stock:0,costNet:Number(variant.costNet)||0,priceImpact:Number(variant.impactNet)||0,isDefault:index===0
  }));
  const provenance={fields:Object.fromEntries(Object.entries(fields).map(([field,item])=>[field,item.source])),
    price:{pvp:plan.baseSource,cost:plan.costSource,variants:(plan.combinations||[]).map(v=>({reference:v.reference,cost:v.costSource,impacts:v.impactParts}))},
    combinations:result.combination_source||null,reference:result.ref_used?.name||null};
  const warnings=[...new Set([...(plan.warnings||[]),...(plan.errors||[]),...(result.validation?.errors||[])]
    .map(item=>item?.message).filter(Boolean))];
  const saved=await saveCentralProduct(rpc,{store,requestId,data:{
    ...draft,ean:variants.length?'':draft.ean,productEan:draft.ean,sourceUrl,importProvenance:provenance,importWarnings:warnings,
    notes:[...supplierNotes,...Object.entries(provenance.fields).filter(([,source])=>/^Deducido/i.test(source))
      .map(([field,source])=>field+' · '+source),...warnings].join('\n').slice(0,4000),
    supplierObservation:{reference:result.product?.reference||null,publicPrice:result.product?.public_price??null,
      priceSource:result.product?.public_price_source||null,baseNet:result.product?.public_base_net??null,stock:result.product?.supplier_stock??null,
      combinationPhotos:result.product?.supplier_combination_photos||[],variationCoverage:result.product?.variation_coverage||null},
    draftOnly:true,active:false,stock:0,unit:'unit',productType:variants.length?'variants':'simple',
    priceCents:cents(plan.baseGross),taxBasisPoints:cents(plan.taxPct??21),
    basePriceNet:Number(plan.baseNet)||0,wholesalePrice:Number(plan.costNet)||0,
    brandId:fields.brandId?.value||'',supplierId:fields.supplierId?.value||'',
    defaultCategory:fields.defaultCategory?.value||'',
    categories:fields.defaultCategory?.value?[fields.defaultCategory.value]:[],
    weight:fields.weight?.value||0,width:fields.width?.value||0,height:fields.height?.value||0,depth:fields.depth?.value||0,
    images,variants,variantMeta:Object.fromEntries(variants.map(v=>[v.reference,{priceImpact:v.priceImpact,isDefault:v.isDefault}])),
    variantImages:Object.fromEntries(variants.flatMap(v=>{
      const url=imageUrls.get(traces[v.reference]?.url);
      return url?[[v.reference,url]]:[];
    }))
  }});
  const record=await readSavedCentralProduct(rpc,store,saved);
  const inactive=Array.isArray(record.catalogue)&&record.catalogue.length?record.catalogue.every(item=>item.active===false):(record.active??record.details?.active)===false;
  if(!inactive||!(record.is_draft===true||record.details?.draftOnly===true)||saved.queued!==0)
    throw Error('Central no confirmó el borrador inactivo sin envíos.');
  return {id:record.id,storeId:store,warnings};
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
    saved_draft: data?.saved_draft||null,
    product: compact(data?.product || null),
    ai: compact(data?.ai || null),
    ai_status: data?.ai_status || null,
    ai_model: data?.ai_model || null,
    fields: compact(data?.fields || null),
    draft: compact(data?.draft || null),
    plan: compact(data?.plan || null),
    ref_used: compact(data?.ref_used || null),
    variant_images: compact(data?.variant_images || null),
    variant_image_traces: compact(data?.variant_image_traces || null),
    missing_variant_images: Array.isArray(data?.missing_variant_images) ? data.missing_variant_images : [],
    ambiguous_variant_images: Array.isArray(data?.ambiguous_variant_images) ? data.ambiguous_variant_images : [],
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
  const comboGross=(Array.isArray(plan?.combinations)?plan.combinations:[])
    .map(c=>c?.priceGross)
    .filter(v=>typeof v==='number'&&Number.isFinite(v));
  const hasImpact=comboGross.length>0&&(typeof plan?.baseGross!=='number'||comboGross.some(v=>Math.abs(v-plan.baseGross)>=0.005));
  const minCombo=comboGross.length?Math.min(...comboGross):null;
  const maxCombo=comboGross.length?Math.max(...comboGross):null;
  const money=[[hasImpact?'PVP base':'PVP',plan?.baseGross]];
  if(hasImpact&&minCombo!=null&&maxCombo!=null){
    money.push(['Variaciones',Math.abs(maxCombo-minCombo)<0.005?format.format(minCombo):`${format.format(minCombo)}–${format.format(maxCombo)}`]);
  }
  money.push(['Neto sin IVA',plan?.baseNet],['Coste neto',plan?.costNet]);
  const formatted=money
    .filter(([,value])=>typeof value==='number'&&Number.isFinite(value)||(typeof value==='string'&&value))
    .map(([label,value])=>label+' '+(typeof value==='string'?value:format.format(value)));
  if(typeof plan?.marginPct==='number'&&Number.isFinite(plan.marginPct)){
    formatted.push('Margen '+new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(plan.marginPct)+' %');
  }
  return [data?.saved_draft?'Borrador inactivo guardado en Catálogo.':'',formatted.join(' · ')].filter(Boolean).join(' ');
}
