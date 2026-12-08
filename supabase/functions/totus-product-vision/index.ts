import {lookup} from 'node:dns/promises';
import ipaddr from 'npm:ipaddr.js@2.2.0';
import {buildConnector,Client} from 'npm:undici@6.27.0';
import {collectProductSourcePhotos} from '../totus-assistant/assistant-product-photos.js';
import {buildPrompt,parseGeminiText,PROMPT_VERSION,responseSchema,validateAiResponse} from './ai-contract.js';
import {buildPricePlan,canonValue,normalizeVariantGroups,num} from '../../../src/product-import-rules.js';
import {cleanName,sanitizeHtml,slugify,validateProductDraft,variantReference} from '../../../src/product-import-validate.js';

const garden='https://www.gardenseedstrading.com';
const vaperalia='https://vaperalia.es';
const sensitiveQuery=/^(?:token|access_token|authorization|password|secret|api[_-]?key|signature|sig|x-amz-.+)$/i;

const tool={
 name:'ver_foto_producto',
 description:'Abre una fotografía en una ficha pública HTTPS de un proveedor o una URL pública directa de foto y la entrega como imagen para inspección visual. Solo lectura. Usa índice 1 para la portada.',
 inputSchema:{type:'object',properties:{
  source_url:{type:'string',description:'URL pública de la ficha del proveedor o de la imagen.'},
  photo_index:{type:'integer',minimum:1,description:'Posición de la foto. Usa 1 si no se indica.'}
 },required:['source_url'],additionalProperties:false},
 annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:true},
 _meta:{'openai/toolInvocation/invoking':'Abriendo la foto original','openai/toolInvocation/invoked':'Foto original consultada'}
};

// Valida una URL de proveedor. Los fallos tienen un motivo concreto, y lo que se
// puede arreglar sin riesgo se arregla: http:// pasa a https:// (también en
// redirecciones) y los parámetros sensibles (token, signature...) se quitan en vez
// de rechazar la ficha entera, porque nunca deben salir hacia el proveedor.
export function checkedUrl(value:unknown,base?:string){
 if(typeof value!=='string'||!value.trim()||value.length>2000)throw Error('Indica una URL pública válida del proveedor.');
 let url:URL;
 try{url=new URL(value.trim(),base);}catch{throw Error('La URL del proveedor no tiene un formato válido.');}
 if(url.protocol==='http:')url.protocol='https:';
 if(url.protocol!=='https:')throw Error('La URL del proveedor debe empezar por https://.');
 if(url.username||url.password)throw Error('La URL no puede llevar usuario ni contraseña.');
 if(url.port&&url.port!=='443')throw Error('La URL no puede usar un puerto distinto del 443.');
 url.port='';
 const host=url.hostname.replace(/^\[|\]$/g,'');
 if(!host.includes('.')&&!host.includes(':')||/(?:^|\.)(?:localhost|local|internal|onion)$/i.test(host)||
  ipaddr.isValid(host)&&ipaddr.process(host).range()!=='unicast')
  throw Error('La URL debe ser de una web pública.');
 for(const key of [...url.searchParams.keys()])if(sensitiveQuery.test(key))url.searchParams.delete(key);
 url.hash='';
 return url;
}

export async function boundedBody(response:Request|Response,limit:number){
 const reader=response.body?.getReader();
 if(!reader)throw Error('No se recibió contenido.');
 const parts:Uint8Array[]=[];
 let bytes=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   bytes+=value.length;
   if(bytes>limit){await reader.cancel();throw Error('La respuesta supera el tamaño permitido.');}
   parts.push(value);
  }
 }finally{reader.releaseLock();}
 const merged=new Uint8Array(bytes);
 let offset=0;
 for(const part of parts){merged.set(part,offset);offset+=part.length;}
 return merged;
}

export async function publicAddress(hostname:string,resolve=lookup){
 const host=hostname.replace(/^\[|\]$/g,'');
 const addresses=ipaddr.isValid(host)?[{address:host,family:host.includes(':')?6:4}]:await resolve(host,{all:true});
 if(!addresses.length||addresses.some(({address})=>{
  if(!ipaddr.isValid(address))return true;
  const parsed=ipaddr.process(address);
  return parsed.range()!=='unicast'||parsed instanceof ipaddr.IPv6&&!parsed.match(ipaddr.IPv6.parse('2000::'),3);
 }))
  throw Error('El dominio debe resolver exclusivamente a direcciones públicas.');
 return addresses.find(row=>row.family===4)??addresses[0];
}

// Pin the verified address in the TLS request. The original host remains the
// certificate/SNI name and the HTTP host, including on each checked redirect.
async function pinnedFetch(href:string,options:RequestInit){
 const url=checkedUrl(href);
 const address=await publicAddress(url.hostname);
 const connect=buildConnector({allowH2:false});
 const host=url.hostname.replace(/^\[|\]$/g,'');
 const client=new Client(url.origin,{maxHeaderSize:16384,
  connect:(options,callback)=>connect({...options,hostname:address.address,servername:host},callback)});
 try{
  const reqHeaders=new Headers(options.headers);
  const bodyBuf=typeof options.body==='string'?new TextEncoder().encode(options.body):undefined;
  if(bodyBuf&&!reqHeaders.has('content-length'))reqHeaders.set('content-length',String(bodyBuf.byteLength));
  const {statusCode,headers,body}=await client.request({path:url.pathname+url.search,method:(options.method||'GET') as any,
   headers:Object.fromEntries(reqHeaders),body:bodyBuf,signal:options.signal??undefined});
  const responseHeaders=new Headers();
  for(const [name,value] of Object.entries(headers))if(value!==undefined){
   if(Array.isArray(value)){for(const item of value)responseHeaders.append(name,item);}
   else responseHeaders.set(name,value);
  }
  if([204,205,304].includes(statusCode)){
   await client.destroy();
   return new Response(null,{status:statusCode,headers:responseHeaders});
  }
  const chunks=body[Symbol.asyncIterator]();
  const stream=new ReadableStream<Uint8Array>({
   async pull(controller){
    try{
     const chunk=await chunks.next();
     if(chunk.done){controller.close();await client.close();}else controller.enqueue(chunk.value);
    }catch(error){controller.error(error);await client.destroy();}
   },
   async cancel(){await client.destroy();}
  });
  return new Response(stream,{status:statusCode,headers:responseHeaders});
 }catch(error){await client.destroy();throw error;}
}

type SupplierFetch=(url:string,options:RequestInit)=>Promise<Response>;
async function supplierGet(initial:URL,accept:string,request:SupplierFetch,cookieHeader=''){
 let url=initial;
 const signal=AbortSignal.timeout(15000);
 for(let i=0;i<6;i++){
  const hdrs:Record<string,string>={Accept:accept,'User-Agent':BROWSER_UA,'Accept-Language':'es-ES,es;q=0.9'};
  if(cookieHeader)hdrs['Cookie']=cookieHeader;
  const response=await request(url.href,{headers:hdrs,method:'GET',redirect:'manual',credentials:'omit',signal});
  if([301,302,303,307,308].includes(response.status)){
   const location=response.headers.get('location');
   await response.body?.cancel();
   url=checkedUrl(location,url.href);continue;
  }
  if(!response.ok){await response.body?.cancel();throw Error('El proveedor respondió HTTP '+response.status+'.');}
  return {response,url};
 }
 throw Error('El proveedor devolvió demasiadas redirecciones.');
}

function attribute(tag:string,name:string){return tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*["\']([^"\']+)["\']','i'))?.[1]??'';}
const normalize=(text:string)=>text.normalize('NFKC').replace(/&amp;/gi,'&').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();

const siteOf=(u:URL)=>'https://'+u.hostname.replace(/^www\./,'');
export function photoUrls(page:URL,html:string,limit=50){
 let candidates:string[]=[];
 const site=siteOf(page);
 if(site===siteOf(new URL(garden))){
  const title=normalize(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i)?.[1]?.replace(/<[^>]*>/g,'')??'');
  candidates=[...html.matchAll(/<img\b[^>]*>/gi)].map(match=>match[0])
   .filter(tag=>title&&normalize(attribute(tag,'alt'))===title)
   .map(tag=>attribute(tag,'data-src')||attribute(tag,'src')).filter(Boolean);
 }else if(site===vaperalia){
  const gallery=html.match(/<ul\b[^>]*\bid=["']thumbs_list_frame["'][^>]*>([\s\S]*?)<\/ul\s*>/i)?.[1]??'';
  candidates=[...gallery.matchAll(/<a\b[^>]*>/gi)].map(match=>attribute(match[0],'href')).filter(Boolean);
 }
 if(!candidates.length){
  for(const entry of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)){
   try{
    const data=JSON.parse(entry[1]);
    const top=Array.isArray(data)?data:Array.isArray(data?.['@graph'])?data['@graph']:[data];
    for(const node of top)if([node?.['@type']].flat().includes('Product')){
     for(const value of [node.image].flat()){
      const url=typeof value==='string'?value:value?.contentUrl??value?.url;
      if(typeof url==='string')candidates.push(url);
     }
    }
   }catch{/* A broken JSON-LD block does not prevent reading other metadata. */}
  }
  for(const tag of [...html.matchAll(/<(?:a|img)\b[^>]*>/gi)].map(m=>m[0])){
   const large=attribute(tag,'data-large_image')||attribute(tag,'data-zoom-image')||attribute(tag,'data-full-src')||attribute(tag,'data-image-large-src');
   if(large)candidates.push(large);
  }
  if(!candidates.length)candidates=[...html.matchAll(/<(?:meta|img)\b[^>]*>/gi)].map(match=>match[0])
   .filter(tag=>['og:image','og:image:url','og:image:secure_url'].includes(attribute(tag,'property'))||attribute(tag,'itemprop')==='image')
   .map(tag=>attribute(tag,'content')||attribute(tag,'data-src')||attribute(tag,'src')).filter(Boolean);
 }
 return [...new Set(candidates.map(value=>{
  try{return checkedUrl(value.replace(/&amp;/gi,'&'),page.href).href;}catch{return null;}
 }).filter((value):value is string=>value!==null))].slice(0,limit);
}

const signatures:Record<string,number[]>={'image/jpeg':[255,216,255],'image/png':[137,80,78,71,13,10,26,10],
 'image/webp':[82,73,70,70]};
const imageTypes=Object.keys(signatures).join(',');
const contentType=(response:Response)=>response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()??'';

export async function readSupplierGallery(sourceUrl:unknown,request:SupplierFetch=pinnedFetch,limit=50,cookieHeader=''){
 const source=await supplierGet(checkedUrl(sourceUrl),'text/html,application/xhtml+xml,'+imageTypes,request,cookieHeader);
 if(['text/html','application/xhtml+xml'].includes(contentType(source.response))){
  const html=new TextDecoder().decode(await boundedBody(source.response,8388608));
  return {url:source.url,photos:photoUrls(source.url,html,limit),direct:null,html};
 }
 return {url:source.url,photos:[source.url.href],direct:source,html:null};
}

const stripTags=(html:string)=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ')
 .replace(/<br\s*\/?>/gi,'\n').replace(/<\/(?:p|div|li|tr|h[1-6])>/gi,'\n').replace(/<[^>]+>/g,' ')
 .replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&quot;/gi,'"').replace(/&#39;/gi,"'")
 .replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();

export async function readSupplierProductPage(sourceUrl:unknown,request:SupplierFetch=pinnedFetch,cookieHeader='',b2bReason='',taxPct=21,preloaded:any=null){
 const gallery=preloaded??await readSupplierGallery(sourceUrl,request,50,cookieHeader);
 const taxFactor=1+(Number.isFinite(Number(taxPct))?Number(taxPct):21)/100;
 const html=gallery.html;
 if(!html)return {source_url:gallery.url.href,is_direct_image:true,photos:gallery.photos};
 const ldProducts:Record<string,unknown>[]=[];
 for(const entry of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)){
  try{
   const data=JSON.parse(entry[1]);
   const top=Array.isArray(data)?data:Array.isArray(data?.['@graph'])?data['@graph']:[data];
   for(const node of top)if([node?.['@type']].flat().includes('Product'))ldProducts.push(node);
  }catch{}
 }
 const meta=(name:string)=>{
  for(const m of html.matchAll(/<meta\b[^>]*>/gi)){
   const tag=m[0];
   if(attribute(tag,'property').toLowerCase()===name||attribute(tag,'name').toLowerCase()===name)return attribute(tag,'content');
  }
  return '';
 };
 const ld=ldProducts[0] as any;
 const h1=stripTags(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]??'');
 const title=String(ld?.name||meta('og:title')||h1||stripTags(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]??'')).trim();
 const shortBlock=html.match(/<div\b[^>]*id=["']short_description_content["'][^>]*>([\s\S]*?)<\/div>/i)?.[1]
  ??html.match(/<div\b[^>]*class=["'][^"']*woocommerce-product-details__short-description[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1]??'';
 const fullBlock=html.match(/<(?:div|section)\b[^>]*id=["'](?:description|tab-description|product-description|idTab1)["'][^>]*>([\s\S]*?)<\/(?:div|section)>/i)?.[1]
  ??html.match(/<div\b[^>]*class=["'][^"']*product-description[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1]??'';
 const offers=[ld?.offers].flat().filter(Boolean);
 const firstOffer=offers[0];
 const jsRef=html.match(/\bvar\s+productReference\s*=\s*['"]([^'"]+)['"]/i)?.[1]??'';
 const jsPrice=html.match(/\bvar\s+productPrice\s*=\s*([0-9]+(?:\.[0-9]+)?)/i)?.[1]??null;
 const jsPriceTaxExcl=html.match(/\bvar\s+productPriceTaxExcluded\s*=\s*([0-9]+(?:\.[0-9]+)?)/i)?.[1]??null;
 const jsPriceTaxExclNum=jsPriceTaxExcl!==null&&Number.isFinite(Number(jsPriceTaxExcl))?Number(jsPriceTaxExcl):0;
 const displayPriceText=stripTags(html.match(/<span\b[^>]*id=["']our_price_display["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]??'').replace(/[^\d.,]/g,'').replace(',','.');
 const displayPriceNum=displayPriceText&&Number.isFinite(Number(displayPriceText))?Number(displayPriceText):0;
 // Solo se mira el texto junto al precio, no toda la página (el pie suele decir "IVA incluido").
 const priceZone=html.match(/<span\b[^>]*id=["']our_price_display["'][^>]*>[\s\S]{0,600}/i)?.[0]??'';
 const displayPriceIsTaxIncl=/(?:impuestos?\s*incl|iva\s*incl|tax\s*incl)/i.test(priceZone);
 const isCatalogMode=/\bvar\s+PS_CATALOG_MODE\s*=\s*true\b/i.test(html);
 const loggedIn=Boolean(cookieHeader&&!isCatalogMode&&pageShowsLogin(html));
 const jsEan=html.match(/\bvar\s+ean13\s*=\s*['"](\d{8,14})['"]/i)?.[1]??'';
 const microSku=stripTags(html.match(/<span\b[^>]*itemprop=["']sku["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]??'');
 const microEan=stripTags(html.match(/<span\b[^>]*itemprop=["']ean13["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]??'');
 const microBrand=stripTags(html.match(/<span\b[^>]*itemprop=["']brand["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]??'')
  ||html.match(/<meta\b[^>]*itemprop=["']brand["'][^>]*content=["']([^"']+)["']/i)?.[1]||'';
 const specs:Record<string,string>={};
 for(const row of html.matchAll(/<tr\b[^>]*>[\s\S]*?<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>[\s\S]*?<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>[\s\S]*?<\/tr>/gi)){
  const k=stripTags(row[1]),v=stripTags(row[2]);
  if(k&&v&&k.length<=80&&v.length<=300)specs[k]=v;
 }
 for(const dl of html.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/gi)){
  const k=stripTags(dl[1]),v=stripTags(dl[2]);
  if(k&&v&&k.length<=80&&v.length<=300)specs[k]=v;
 }
 const variants_detected:Record<string,string[]>={};
 for(const fs of html.matchAll(/<fieldset\b[^>]*class=["'][^"']*attribute_fieldset[^"']*["'][^>]*>([\s\S]*?)<\/fieldset>/gi)){
  const block=fs[1];
  const label=stripTags(block.match(/<label\b[^>]*class=["'][^"']*attribute_label[^"']*["'][^>]*>([\s\S]*?)<\/label>/i)?.[1]??'').replace(/[:\s]+$/,'').trim();
  const radioOpts=[...block.matchAll(/<li\b[^>]*>[\s\S]*?<span\b[^>]*>([\s\S]*?)<\/span>[\s\S]*?<\/li>/gi)].map(m=>stripTags(m[1]));
  const selectOpts=[...block.matchAll(/<option\b[^>]*>([\s\S]*?)<\/option>/gi)].map(m=>stripTags(m[1]));
  const colorOpts=[...block.matchAll(/<a\b[^>]*title=["']([^"']+)["'][^>]*>/gi)].map(m=>stripTags(m[1]));
  const opts=[...radioOpts,...selectOpts,...colorOpts].filter(v=>v&&!/^(?:elige|selecciona|choose|select)\b/i.test(v));
  if(label&&opts.length>1)variants_detected[label]=[...new Set(opts)].slice(0,50);
 }
 for(const sel of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)){
  const attrs=sel[1],body=sel[2];
  const name=(attribute(attrs,'aria-label')||attribute(attrs,'data-attribute_name')||attribute(attrs,'name')||attribute(attrs,'id'))
   .replace(/^attribute_pa_|^attribute_|^group_/i,'').replace(/[_-]+/g,' ').trim();
  const opts=[...body.matchAll(/<option\b[^>]*>([\s\S]*?)<\/option>/gi)]
   .map(m=>stripTags(m[1])).filter(v=>v&&!/^(?:elige|selecciona|choose|select)\b/i.test(v));
  if(name&&opts.length>1&&!variants_detected[name])variants_detected[name]=[...new Set(opts)].slice(0,50);
 }
 const shortDesc=stripTags(shortBlock)||String(meta('description')||meta('og:description')||'').trim();
 const fullDesc=stripTags(fullBlock)||String(ld?.description||'').trim()||shortDesc;
 return {
  source_url:gallery.url.href,
  title:title||h1,
  brand:typeof ld?.brand==='string'?ld.brand:ld?.brand?.name??(meta('product:brand')||microBrand||''),
  reference:String(ld?.sku??ld?.mpn??(microSku||jsRef)).trim(),
  ean:String(ld?.gtin13??ld?.gtin??ld?.gtin12??ld?.ean??(microEan||jsEan)).trim(),
  mpn:String(ld?.mpn??jsRef).trim(),
  price:firstOffer?.price||(meta('product:price:amount')||null)||(jsPrice!==null?Number(jsPrice):null),
  ...(()=>{
   if(!(cookieHeader&&!isCatalogMode&&loggedIn))return {wholesale_price:null};
   const b2b=readLoggedInPrice(html,taxFactor,{jsPriceTaxExclNum,displayPriceNum,displayPriceIsTaxIncl});
   // Con sesión pero sin precio reconocido: se guarda un trozo de la zona de precio para poder ajustar el lector.
   const snippet=b2b.net===null?(()=>{const i=html.search(/class=["'][^"']*(?:price|precio)[^"']*["']/i);return i<0?null:html.slice(Math.max(0,i-80),i+420).replace(/\s+/g,' ');})():null;
   return {wholesale_price:b2b.net,wholesale_source:b2b.source,...(b2b.uncertain?{wholesale_uncertain:true}:{}),...(snippet?{wholesale_snippet:snippet}:{})};
  })(),
  b2b_logged_in:loggedIn,
  ...(b2bReason||(cookieHeader&&!loggedIn)?{b2b_reason:b2bReason||(isCatalogMode?'catalog_mode':'not_confirmed')}:{}),
  currency:firstOffer?.priceCurrency||(meta('product:price:currency')||null)||(jsPrice!==null?'EUR':null),
  short_description:shortDesc,
  description:fullDesc,
  weight:ld?.weight?.value??ld?.weight??specs['Peso']??specs['Weight']??null,
  width:ld?.width?.value??ld?.width??specs['Ancho']??specs['Anchura']??specs['Width']??null,
  height:ld?.height?.value??ld?.height??specs['Alto']??specs['Altura']??specs['Height']??null,
  depth:ld?.depth?.value??ld?.depth??specs['Profundidad']??specs['Fondo']??specs['Length']??specs['Depth']??null,
  specs,
  variants_detected,
  offers:offers.slice(0,50),
  text_excerpt:stripTags(html).slice(0,3500),
  photos:gallery.photos,
  photo_count:gallery.photos.length
 };
}

// ¿La página se ve con sesión iniciada? Solo marcas positivas: tener una cookie no
// basta (una web con captcha devuelve cookie de invitado y la tomábamos como B2B).
export function pageShowsLogin(html:string){
 if(/"is_logged"\s*:\s*false|\bisLogged\s*=\s*(?:false|0)\b/i.test(html))return false;
 return /[?&]mylogout\b|\bmylogout=|[?&]logout=|customer-logout|"is_logged"\s*:\s*true|\bisLogged\s*=\s*(?:true|1)\b|Cerrar\s+sesi[oó]n|Desconectar|Log\s*out|Sign\s*out|\blogged-in\b/i.test(html);
}


// Precio que ve el cliente B2B con la sesión iniciada, en neto sin IVA.
// Orden: PrestaShop 1.6 (productPriceTaxExcluded), PrestaShop 1.7/8 (data-product
// price_tax_exc), precio mostrado (1.6 our_price_display, 1.7 current-price, WooCommerce)
// con el IVA deducido del texto junto al precio.
export function readLoggedInPrice(html:string,taxFactor:number,legacy:{jsPriceTaxExclNum?:number,displayPriceNum?:number,displayPriceIsTaxIncl?:boolean}={}){
 const n=(v:unknown)=>{const x=Number(String(v??'').replace(/\s/g,'').replace(/\.(?=\d{3}(?:\D|$))/g,'').replace(',','.'));return Number.isFinite(x)&&x>0?x:0;};
 const r2=(x:number)=>Number(x.toFixed(4));
 if(Number(legacy.jsPriceTaxExclNum)>0)return {net:r2(Number(legacy.jsPriceTaxExclNum)),source:'ps16_tax_excluded'};
 const dp=html.match(/\bdata-product=(["'])([\s\S]*?)\1/i)?.[2];
 if(dp){
  try{
   const json=JSON.parse(dp.replace(/&quot;/g,'"').replace(/&#039;|&#39;/g,"'").replace(/&amp;/g,'&'));
   const exc=n(json?.price_tax_exc);
   if(exc)return {net:r2(exc),source:'ps17_price_tax_exc'};
   const amount=n(json?.price_amount),without=n(json?.price_without_reduction);
   if(amount&&json?.tax_name===undefined&&without)return {net:r2(amount/taxFactor),source:'ps17_price_amount',uncertain:true};
  }catch{/* data-product roto: se sigue con el precio mostrado */}
 }
 const zones:[RegExp,string][]=[
  [/<span\b[^>]*id=["']our_price_display["'][^>]*>[\s\S]{0,600}/i,'ps16_display'],
  [/<div\b[^>]*class=["'][^"']*product-prices[^"']*["'][^>]*>[\s\S]{0,1500}/i,'ps17_display'],
  [/<p\b[^>]*class=["'][^"']*\bprice\b[^"']*["'][^>]*>[\s\S]{0,800}/i,'woocommerce_display']
 ];
 for(const [re,source] of zones){
  const zone=html.match(re)?.[0];
  if(!zone)continue;
  const content=zone.match(/\bcontent=["']([\d.,]+)["']/i)?.[1];
  const text=stripTags(zone).match(/(\d{1,3}(?:[.\s]\d{3})*(?:,\d{1,2})|\d+(?:[.,]\d{1,2})?)\s*(?:€|EUR)/i)?.[1];
  const value=n(content)||n(text)||(source==='ps16_display'?Number(legacy.displayPriceNum)||0:0);
  if(!value)continue;
  const plain=stripTags(zone);
  if(/(?:sin\s+iva|iva\s+(?:no\s+incl|excl)|impuestos?\s+excl|tax\s+excl|\bexcl\.?\s*(?:iva|tax))/i.test(plain))return {net:r2(value),source};
  if(/(?:iva\s+incl|impuestos?\s+incl|tax\s+incl|con\s+iva)/i.test(plain))return {net:r2(value/taxFactor),source};
  return {net:r2(source==='ps16_display'&&legacy.displayPriceIsTaxIncl?value/taxFactor:value),source,uncertain:true};
 }
 return {net:null,source:null};
}

export function readSupplierPhoto(photoUrl:string,request:SupplierFetch=pinnedFetch){
 return supplierGet(checkedUrl(photoUrl),imageTypes,request);
}

export async function inspectSourcePhoto(args:unknown,request:SupplierFetch){
 if(!args||typeof args!=='object'||Array.isArray(args)||Object.keys(args).some(key=>!['source_url','photo_index'].includes(key)))
  throw Error('Indica únicamente la URL del producto y, si hace falta, el índice de la foto.');
 const {source_url,photo_index=1}=args as {source_url:string,photo_index?:number};
 if(!Number.isInteger(photo_index)||photo_index<1)throw Error('El índice de la foto debe ser mayor o igual a 1.');
 const source=await readSupplierGallery(source_url,request,Math.max(50,photo_index));
 const url=source.photos[photo_index-1];
 if(!url){
  await source.direct?.response.body?.cancel();
  throw Error('La ficha no contiene una foto original en esa posición.');
 }
 const photo=source.direct??await readSupplierPhoto(url,request);
 const response=photo.response;
 const mime=contentType(response);
 if(!Object.hasOwn(signatures,mime)){await response.body?.cancel();throw Error('Se requiere una foto JPEG, PNG o WebP.');}
 const bytes=await boundedBody(response,10485760);
 if(!signatures[mime].every((value,i)=>bytes[i]===value)||
  mime==='image/webp'&&new TextDecoder().decode(bytes.subarray(8,12))!=='WEBP')
  throw Error('El contenido de la foto no coincide con su formato.');
 let binary='';
 for(let offset=0;offset<bytes.length;offset+=8192)binary+=String.fromCharCode(...bytes.subarray(offset,offset+8192));
 return {content:[
  {type:'text',text:JSON.stringify({source_url:source.url.href,image_url:photo.url.href,photo_index,photo_count:source.photos.length})},
  {type:'image',mimeType:mime,data:btoa(binary)}
 ]};
}

const BROWSER_UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

// Elige, entre todos los formularios de la página, el de acceso (el que pide contraseña).
export function findLoginForm(html:string){
 const forms=[...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form\s*>/gi)].map(m=>m[0]);
 const withPassword=forms.filter(f=>/<input\b[^>]*type=["']?password/i.test(f));
 const score=(f:string)=>(/login|acceso|iniciar|autentic|signin|sign-in|account|cuenta/i.test(f.match(/<form\b[^>]*>/i)?.[0]||'')?2:0)+(/register|registro|create|crear/i.test(f.match(/<form\b[^>]*>/i)?.[0]||'')?-3:0);
 return withPassword.sort((a,b)=>score(b)-score(a))[0]||'';
}

// Campos que hay que enviar: ocultos, usuario, contraseña, casillas marcadas y el botón de envío.
export function loginParams(form:string,username:string,password:string){
 const params=new URLSearchParams();
 let userSet=false,passSet=false;
 for(const m of form.matchAll(/<input\b[^>]*>/gi)){
  const tag=m[0],name=attribute(tag,'name'),type=(attribute(tag,'type')||'text').toLowerCase(),val=attribute(tag,'value');
  if(!name)continue;
  if(type==='password'){if(!passSet){params.set(name,password);passSet=true;}continue;}
  if(type==='hidden'){params.set(name,val.replace(/&amp;/gi,'&'));continue;}
  if(type==='checkbox'||type==='radio'){if(/\bchecked\b/i.test(tag))params.set(name,val||'on');continue;}
  if(type==='submit'){if(!params.has(name))params.set(name,val||'1');continue;}
  if(['text','email','tel',''].includes(type)&&!userSet&&/mail|user|login|log|usuario|correo/i.test(name)){params.set(name,username);userSet=true;}
 }
 for(const m of form.matchAll(/<button\b[^>]*>/gi)){
  const name=attribute(m[0],'name');
  if(name&&!params.has(name)&&!/type=["']?(?:button|reset)/i.test(m[0]))params.set(name,attribute(m[0],'value')||'1');
 }
 return {params,userSet,passSet};
}

export function loginLinkCandidates(html:string,origin:string){
 const out:string[]=[];
 for(const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi)){
  const href=m[1].replace(/&amp;/g,'&'),text=stripTags(m[2]),tag=m[0];
  if(!/iniciar|acceso|entrar|login|mi cuenta|my account|identif|sign in/i.test(text+' '+(tag.match(/\b(?:class|title)=["'][^"']*["']/gi)||[]).join(' ')))continue;
  try{const u=new URL(href,origin);if(u.origin===origin&&!/logout|registro|register|create/i.test(u.href))out.push(u.href);}catch{/* enlace roto */}
 }
 return out.slice(0,3);
}

// Mensaje de error visible tras un acceso fallido (PrestaShop 1.6/1.7, WooCommerce).
export function loginErrorText(html:string){
 const blocks=[...html.matchAll(/<(div|ul|section)\b[^>]*class=["'][^"']*(?:alert-danger|woocommerce-error|help-block|alert alert-error)[^"']*["'][^>]*>([\s\S]*?)<\/\1>/gi)]
  .filter(m=>!/display\s*:\s*none/i.test(m[0].slice(0,300)));
 const text=blocks.map(m=>{
  const items=[...m[2].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(li=>stripTags(li[1])).filter(Boolean);
  return items.length?items.join(' · '):stripTags(m[2]);
 }).map(t=>t.replace(/\s+/g,' ').trim()).filter(Boolean).join(' · ');
 return text.slice(0,240)||null;
}

// Sesión B2B recordada por dominio, cifrada en Vault (solo la usa el servidor; caduca a los 14 días).
type SessionStore={get:(host:string)=>Promise<string>,set:(host:string,cookie:string)=>Promise<void>,clear:(host:string)=>Promise<void>};
function defaultSessionStore():SessionStore{
 const call=async(action:string,host:string,cookie:string|null=null)=>{
  const admin=await adminClient();
  if(!admin)return '';
  const {data,error}=await admin.rpc('totus_supplier_b2b_session',{p_action:action,p_domain:host,p_cookie:cookie});
  if(error)throw Error(error.message);
  return typeof data==='string'?data:'';
 };
 return {get:h=>call('get',h),set:async(h,c)=>{await call('set',h,c.slice(0,4000));},clear:async h=>{await call('clear',h);}};
}

const captchaPattern=/g-recaptcha|h-captcha|cf-turnstile|data-sitekey|recaptcha\/api\.js|hcaptcha\.com|challenges\.cloudflare\.com/i;

async function resolveSupplierB2BCookie(sourceUrl:string,request:SupplierFetch,manualCookie='',credentialLookup?:(host:string)=>Promise<any>):Promise<{cookie:string,debug:any}>{
 const debug:any={steps:[]};
 // Sesión aportada por el usuario (webs con captcha): se usa solo para esta petición.
 const manual=String(manualCookie||'').replace(/[\r\n]/g,'').trim().slice(0,4000);
 if(manual)return {cookie:manual,debug:{...debug,manual:true,account:true}};
 try{
  const targetHost=new URL(sourceUrl).hostname.replace(/^www\./,'').toLowerCase();
  debug.host=targetHost;
  let cred:any=null;
  if(credentialLookup)cred=await credentialLookup(targetHost);
  else{
   const admin=await adminClient();
   if(!admin)return {cookie:'',debug:{...debug,err:'no_env',account:false,reason:'no_account'}};
   const {data,error}=await admin.rpc('totus_get_supplier_b2b_credential',{p_domain:targetHost});
   if(error)debug.err=error.message;
   cred=data;
  }
  if(!cred?.login_url||!cred?.username||!cred?.password)return {cookie:'',debug:{...debug,account:false,reason:'no_account'}};
  debug.account=true;
  const jar=new Map<string,string>();
  const collect=(resp:Response)=>{
   const list=(resp.headers as any).getSetCookie?.()||[];
   if(!list.length){const one=resp.headers.get('set-cookie');if(one)list.push(one);}
   for(const raw of list){
    const pair=String(raw||'').split(';')[0];const eq=pair.indexOf('=');
    if(eq>0){const k=pair.slice(0,eq).trim(),v=pair.slice(eq+1).trim();if(/^deleted$/i.test(v)||v==='')jar.delete(k);else jar.set(k,v);}
   }
  };
  const cookieStr=()=>[...jar.entries()].map(([k,v])=>`${k}=${v}`).join('; ');
  const baseHeaders=()=>({Accept:'text/html,application/xhtml+xml','Accept-Language':'es-ES,es;q=0.9','User-Agent':BROWSER_UA,...(jar.size?{Cookie:cookieStr()}:{})});
  // GET/POST siguiendo redirecciones a mano para no perder cookies por el camino.
  const go=async(href:string,init:{method:string,body?:string,headers?:Record<string,string>},label:string)=>{
   let url=checkedUrl(href),method=init.method,body=init.body;
   for(let i=0;i<6;i++){
    const resp=await request(url.href,{method,headers:{...baseHeaders(),...(init.headers||{})},...(body!==undefined&&method==='POST'?{body}:{}),redirect:'manual',credentials:'omit',signal:AbortSignal.timeout(12000)});
    collect(resp);
    debug.steps.push({step:label,status:resp.status,path:url.pathname});
    if([301,302,303,307,308].includes(resp.status)){
     await resp.body?.cancel();
     const loc=resp.headers.get('location');
     if(!loc)return {url,html:'',status:resp.status};
     url=checkedUrl(loc,url.href);
     if(resp.status!==307&&resp.status!==308){method='GET';body=undefined;}
     continue;
    }
    const html=new TextDecoder().decode(await boundedBody(resp,2097152).catch(()=>new Uint8Array()));
    return {url,html,status:resp.status};
   }
   throw Error('demasiadas redirecciones');
  };
  let page=await go(cred.login_url,{method:'GET'},'login_get');
  if([403,429,503].includes(page.status)&&/cloudflare|cf-chl|just a moment|attention required/i.test(page.html))
   return {cookie:'',debug:{...debug,reason:'blocked'}};
  // Si la dirección guardada en APIs no tiene formulario (p. ej. 404), se buscan otras:
  // enlaces de la propia página ("Iniciar sesión", "Mi cuenta") y rutas típicas.
  if(!findLoginForm(page.html)&&!pageShowsLogin(page.html)){
   const origin=new URL(cred.login_url).origin;
   const candidates=[...loginLinkCandidates(page.html,origin),
    origin+'/mi-cuenta',origin+'/autenticacion',origin+'/entrar',origin+'/index.php?controller=authentication&back=my-account',origin+'/my-account',origin+'/login',origin+'/acceso']
    .filter((u,i,a)=>a.indexOf(u)===i&&u.replace(/\/$/,'')!==page.url.href.replace(/\/$/,'')).slice(0,8);
   for(const candidate of candidates){
    try{
     const next=await go(candidate,{method:'GET'},'login_discover');
     if(findLoginForm(next.html)){page=next;debug.discoveredLoginPath=next.url.pathname+next.url.search;break;}
     if(captchaPattern.test(next.html)&&/password|contraseña|login|acceso|iniciar/i.test(next.html))debug.captchaAt=next.url.pathname;
    }catch{/* se prueba la siguiente */}
   }
  }
  const form=findLoginForm(page.html);
  debug.hasForm=Boolean(form);
  if(!form){
   if(captchaPattern.test(page.html)||debug.captchaAt)return {cookie:'',debug:{...debug,reason:'captcha'}};
   if(pageShowsLogin(page.html))return {cookie:cookieStr(),debug:{...debug,reason:null}};
   // 403 en todas las rutas: la web bloquea peticiones desde servidores (antibots/WAF).
   if([403,429,503].includes(page.status))return {cookie:'',debug:{...debug,reason:'blocked',loginStatus:page.status}};
   return {cookie:'',debug:{...debug,reason:'no_login_form',loginStatus:page.status}};
  }
  if(captchaPattern.test(form)||/<script\b[^>]*(?:recaptcha|hcaptcha|turnstile)/i.test(page.html)&&/captcha/i.test(form))
   return {cookie:'',debug:{...debug,reason:'captcha'}};
  const actionRaw=(form.match(/<form\b[^>]*>/i)?.[0]||'').match(/\baction=["']([^"']*)["']/i)?.[1]||'';
  const postUrl=actionRaw?checkedUrl(actionRaw.replace(/&amp;/gi,'&'),page.url.href):page.url;
  const {params,userSet,passSet}=loginParams(form,cred.username,cred.password);
  if(!userSet){params.set('email',cred.username);}
  debug.form={path:postUrl.pathname,fields:[...params.keys()],userField:userSet,passField:passSet};
  const after=await go(postUrl.href,{method:'POST',body:params.toString(),headers:{'Content-Type':'application/x-www-form-urlencoded',Origin:postUrl.origin,Referer:page.url.href}},'login_post');
  debug.cookieNames=[...jar.keys()];
  if(pageShowsLogin(after.html))return {cookie:cookieStr(),debug:{...debug,reason:null}};
  const stillForm=Boolean(findLoginForm(after.html));
  if(stillForm){
   debug.errorText=loginErrorText(after.html);
   return {cookie:'',debug:{...debug,reason:captchaPattern.test(after.html)?'captcha':'auth_failed'}};
  }
  // Sin formulario y sin marcas claras: se confirma en la ficha del producto.
  return {cookie:cookieStr(),debug:{...debug,reason:'not_confirmed'}};
 }catch(e){return {cookie:'',debug:{...debug,err:e instanceof Error?e.message:String(e),reason:'error'}};}
}

async function resolveGeminiConfig(){
 const envKey=globalThis.Deno?.env?.get?.('GEMINI_API_KEY')?.trim()||'';
 const url=globalThis.Deno?.env?.get?.('SUPABASE_URL')||'';
 const secret=JSON.parse(globalThis.Deno?.env?.get?.('SUPABASE_SECRET_KEYS')||'{}').default||globalThis.Deno?.env?.get?.('SUPABASE_SERVICE_ROLE_KEY')||'';
 if(!url||!secret)return {apiKey:envKey,instructions:''};
 try{
  const {createClient}=await import('npm:@supabase/supabase-js@2.118.0');
  const admin=createClient(url,secret,{auth:{autoRefreshToken:false,persistSession:false}});
  const [keyRes,instRes]=await Promise.all([
   envKey?Promise.resolve({data:envKey,error:null}):admin.rpc('totus_get_gemini_products_key'),
   admin.rpc('totus_get_gemini_products_instructions')
  ]);
  const apiKey=envKey||(typeof keyRes?.data==='string'?keyRes.data.trim():'');
  const instructions=typeof instRes?.data==='string'?instRes.data.trim():'';
  return {apiKey,instructions};
 }catch{return {apiKey:envKey,instructions:''};}
}

async function fetchCatalogReferenceProducts(product:any,brands:any[],pinnedId:string|null=null,storeId:string|null=null){
 // Solo productos de la tienda de destino: el PVP sale del catálogo de esa tienda.
 const store=storeId&&/^[0-9a-f-]{36}$/i.test(storeId)?storeId:null;
 const inStore=(q:any)=>store?q.eq('store_id',store):q;
 const url=globalThis.Deno?.env?.get?.('SUPABASE_URL')||'';
 const secret=JSON.parse(globalThis.Deno?.env?.get?.('SUPABASE_SECRET_KEYS')||'{}').default||globalThis.Deno?.env?.get?.('SUPABASE_SERVICE_ROLE_KEY')||'';
 if(!url||!secret)return {matchedBrand:null,references:[]};
 try{
  const {createClient}=await import('npm:@supabase/supabase-js@2.118.0');
  const admin=createClient(url,secret,{auth:{autoRefreshToken:false,persistSession:false}});
  const title=String(product?.title||'').trim();
  const brandRaw=String(product?.brand||'').trim();
  const titleLow=(title+' '+brandRaw+' '+String(product?.source_url||'')).toLowerCase();
  const stopW=new Set(['by','de','del','the','and','con','sin','for','pro']);
  const scoreBrand=(name:string)=>{
   const bn=name.trim().toLowerCase();
   if(bn.length<3)return 0;
   if(brandRaw&&bn===brandRaw.toLowerCase())return 1000+bn.length;
   if(titleLow.includes(bn))return 500+bn.length;
   const words=bn.split(/[\s\-_./]+/).filter(w=>w.length>=3&&!stopW.has(w));
   if(words.length>=2&&words.every(w=>titleLow.includes(w)))return 200+words.length*50+bn.length;
   return 0;
  };
  const matchedBrand=[...(brands||[])].map(b=>({b,s:scoreBrand(String(b?.name||''))})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s)[0]?.b||null;
  const rawWords=title.split(/[\s\-–/|(),]+/).map(t=>t.trim()).filter(t=>t.length>=3&&!/^(?:10ml|30ml|50ml|60ml|100ml|120ml|10mg|20mg|para|con|sin|the|and|by|del|los|las|una|uno)$/i.test(t));
  const bigrams:string[]=[];
  for(let i=0;i+1<rawWords.length;i++)bigrams.push(rawWords[i]+' '+rawWords[i+1]);
  const tokens=[...(matchedBrand?.name?[String(matchedBrand.name)]:[]),brandRaw,...rawWords].filter(t=>t.length>=4);
  let rows:any[]=[];
  const cols='id,name,sku,current_pvp,brand_id,supplier_id,updated_at,details';
  if(pinnedId&&/^[0-9a-f-]{36}$/i.test(pinnedId)){
   const {data}=await inStore(admin.from('products').select(cols)).eq('id',pinnedId).limit(1);
   if(Array.isArray(data))rows=data.map(r=>({...r,_pinned:true}));
  }
  const eanRef=String(product?.ean||'').trim();
  if(/^\d{8,14}$/.test(eanRef)){
   const {data}=await inStore(admin.from('products').select(cols)).or(`details->>ean.eq.${eanRef},details->>productEan.eq.${eanRef}`).limit(5);
   if(Array.isArray(data))rows=[...rows,...data.map(r=>({...r,_ean:true}))];
  }
  const skuRef=String(product?.reference||product?.mpn||'').trim();
  if(skuRef.length>=3){
   const {data}=await inStore(admin.from('products').select('id,name,sku,current_pvp,brand_id,supplier_id,updated_at,details')).ilike('sku',skuRef.replace(/[%_]/g,'')).gt('current_pvp',0).limit(10);
   if(Array.isArray(data))rows=[...rows,...data];
  }
  if(matchedBrand?.id){
   const {data}=await inStore(admin.from('products').select('id,name,sku,current_pvp,brand_id,supplier_id,updated_at,details')).eq('brand_id',matchedBrand.id).gt('current_pvp',0).order('updated_at',{ascending:false}).limit(60);
   if(Array.isArray(data))rows=[...rows,...data];
  }
  for(const bg of bigrams.slice(0,3)){
   if(rows.length>=80)break;
   const kw=bg.replace(/[%_]/g,'');
   if(kw.length<6)continue;
   const {data}=await inStore(admin.from('products').select('id,name,current_pvp,brand_id,supplier_id,updated_at,details')).ilike('name',`%${kw}%`).gt('current_pvp',0).order('updated_at',{ascending:false}).limit(30);
   if(Array.isArray(data))rows=[...rows,...data];
  }
  if(rows.length<20&&tokens.length){
   for(const tok of tokens.slice(0,5)){
    if(rows.length>=80)break;
    const kw=tok.replace(/[%_]/g,'');
    if(kw.length<4)continue;
    const {data}=await inStore(admin.from('products').select('id,name,current_pvp,brand_id,supplier_id,updated_at,details')).ilike('name',`%${kw}%`).gt('current_pvp',0).order('updated_at',{ascending:false}).limit(30);
    if(Array.isArray(data))rows=[...rows,...data];
   }
  }
  const caps=(titleLow.match(/\b\d+\s*ml\b/gi)||[]).map(c=>c.replace(/\s+/g,''));
  const isLongfill=/\blongfill|aroma\b|\d+\s*ml\s*\/\s*\d+/i.test(titleLow);
  const targetPvp=!product?.b2b_logged_in?Number(product?.price||0):0;
  const seen=new Set<string>();
  const scoredWithScore=rows.filter(r=>{
   if(!r?.name||seen.has(r.id||r.name))return false;
   seen.add(r.id||r.name);
   if(r._pinned)return true;
   return Number(r.current_pvp||0)>0||Number(r.details?.wholesalePrice||0)>0;
  }).map((r,idx)=>{
   const rn=String(r.name||'').toLowerCase();
   let sc=matchedBrand?.id&&r.brand_id===matchedBrand.id?120:0;
   if(r._pinned)sc+=10000;
   if(r._ean)sc+=2000;
   if(skuRef.length>=3&&String(r.sku||'').trim().toLowerCase()===skuRef.toLowerCase())sc+=500;
   for(const bg of bigrams){if(bg.length>=6&&rn.includes(bg.toLowerCase()))sc+=180;}
   for(const tok of rawWords){if(tok.length>=4&&rn.includes(tok.toLowerCase()))sc+=45;}
   const rCaps=(rn.match(/\b\d+\s*ml\b/gi)||[]).map(c=>c.replace(/\s+/g,''));
   const rIsLongfill=/\blongfill|aroma\b|\d+\s*ml\s*\/\s*\d+/i.test(rn);
   if(caps.length){
    if(caps.some(c=>rCaps.includes(c)))sc+=200;
    else if(rCaps.length)sc-=180;
   }
   if(isLongfill&&rIsLongfill)sc+=150;
   else if(!isLongfill&&rIsLongfill)sc-=260;
   if(Number(r.details?.wholesalePrice||0)>0)sc+=25;
   if(r.details?.variantMeta&&Object.keys(r.details.variantMeta).length)sc+=25;
   const rpvp=Number(r.current_pvp||0);
   if(targetPvp>0&&rpvp>0){
    const diff=Math.abs(rpvp-targetPvp)/targetPvp;
    if(diff<=0.25)sc+=100;
    else if(diff<=0.5)sc+=50;
   }
   sc+=Math.max(0,30-idx);
   return {r,sc};
  }).sort((a,b)=>b.sc-a.sc).slice(0,12);
  const scored=scoredWithScore.map(x=>x.r);
  const topIds=scoredWithScore.filter(x=>x.sc>=160).map(x=>x.r.id).filter(Boolean);
  if(!topIds.length&&scored[0]?.id)topIds.push(scored[0].id);
  let variantsByProd:Record<string,any[]>={};
  const metaByProd:Record<string,any>=Object.fromEntries(scored.map(r=>[r.id,r.details?.variantMeta||{}]));
  const familyImpacts:Record<string,number>={};
  if(topIds.length){
   const {data:vars}=await admin.from('product_variants').select('id,product_id,sku,cost_net,pvp,attributes').in('product_id',topIds).limit(200);
   for(const v of (vars||[])){
    const impRaw=metaByProd[v.product_id]?.[v.id]?.priceImpact??metaByProd[v.product_id]?.[v.sku]?.priceImpact;
    const priceImpact=Number.isFinite(Number(impRaw))?Number(impRaw):0;
    (variantsByProd[v.product_id]??=[]).push({sku:v.sku,cost_net:v.cost_net,pvp:v.pvp,attributes:v.attributes,priceImpact});
    if(priceImpact!==0&&v.attributes&&typeof v.attributes==='object'){
     for(const val of Object.values(v.attributes)){
      const key=String(val||'').trim();
      if(key&&!(key in familyImpacts))familyImpacts[key]=priceImpact;
     }
    }
   }
  }
  return {
   matchedBrand,
   familyImpacts,
   references:scoredWithScore.map(({r,sc})=>{
    const varCosts=(variantsByProd[r.id]||[]).map(v=>Number(v.cost_net||0)).filter(n=>n>0);
    const wPrice=Number(r.details?.wholesalePrice||0)||(varCosts.length?Math.max(...varCosts):0);
    return {
     _score:sc,
     id:r.id,
     pinned:Boolean(r._pinned),
     name:r.name,
     current_pvp:r.current_pvp,
     base_price_net:r.details?.basePriceNet??null,
     wholesale_price:wPrice,
     weight:r.details?.weight??null,
     width:r.details?.width??null,
     height:r.details?.height??null,
     depth:r.details?.depth??null,
     defaultCategory:r.details?.defaultCategory??null,
     categories:Array.isArray(r.details?.categories)?r.details.categories.slice(0,10):[],
     brand_id:r.brand_id??null,
     supplier_id:r.supplier_id??null,
     variants:variantsByProd[r.id]?.slice(0,50)??[]
    };
   })
  };
 }catch{return {matchedBrand:null,familyImpacts:{},references:[]};}
}

const geminiModel=()=>globalThis.Deno?.env?.get?.('GEMINI_PRODUCTS_MODEL')?.trim()||'gemini-3.5-flash-lite';
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));

// Llamada a Gemini con salida estructurada. La clave va solo en cabecera (nunca en
// la URL, que acaba en registros). Reintenta en 429/5xx, en tiempo agotado y si el
// JSON no es válido; si Gemini rechaza el esquema (400), repite sin esquema.
export async function callGemini(apiKey:string,parts:any[],schema:any,fetcher:typeof fetch=fetch){
 const model=geminiModel();
 const endpoints=['https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent'];
 if(apiKey.startsWith('AQ.'))endpoints.push('https://aiplatform.googleapis.com/v1/publishers/google/models/'+model+':generateContent');
 let useSchema=true;
 let lastError='';
 for(let attempt=0;attempt<4;attempt++){
  if(attempt>0)await sleep(700*attempt);
  const generationConfig:any={responseMimeType:'application/json',temperature:0.1};
  if(useSchema)generationConfig.responseJsonSchema=schema;
  const body=JSON.stringify({contents:[{role:'user',parts}],generationConfig});
  for(const endpoint of endpoints){
   let resp:Response;
   try{
    resp=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},signal:AbortSignal.timeout(25000),body});
   }catch(err){lastError=err instanceof Error&&err.name==='TimeoutError'?'Gemini tardó más de 25 s':String(err instanceof Error?err.message:err);break;}
   if(resp.status===401||resp.status===403){lastError='Gemini rechazó la clave (HTTP '+resp.status+')';await resp.body?.cancel();continue;}
   if(resp.status===400){
    const text=await resp.text().catch(()=>'');
    if(useSchema&&/schema|INVALID_ARGUMENT/i.test(text)){useSchema=false;lastError='Gemini rechazó el esquema';break;}
    throw Error('Gemini respondió HTTP 400: '+text.slice(0,200));
   }
   if(!resp.ok){lastError='Gemini respondió HTTP '+resp.status;await resp.body?.cancel();break;}
   try{return {raw:parseGeminiText(await resp.json()),model,schema:useSchema};}
   catch(err){lastError='Respuesta de Gemini no válida: '+(err instanceof Error?err.message:String(err));break;}
  }
  if(/rechazó la clave/.test(lastError))break;
 }
 throw Error(lastError||'Gemini no respondió.');
}

function adminClientEnv(){
 const url=globalThis.Deno?.env?.get?.('SUPABASE_URL')||'';
 const secret=JSON.parse(globalThis.Deno?.env?.get?.('SUPABASE_SECRET_KEYS')||'{}').default||globalThis.Deno?.env?.get?.('SUPABASE_SERVICE_ROLE_KEY')||'';
 return {url,secret};
}
async function adminClient(){
 const {url,secret}=adminClientEnv();
 if(!url||!secret)return null;
 const {createClient}=await import('npm:@supabase/supabase-js@2.118.0');
 return createClient(url,secret,{auth:{autoRefreshToken:false,persistSession:false}});
}

// Referencias (SKU) que ya existen en el catálogo, para no duplicar.
async function existingReferences(admin:any,candidates:string[]){
 const list=[...new Set(candidates.map(c=>String(c||'').trim()).filter(c=>c.length>=2))].slice(0,120);
 if(!admin||!list.length)return [] as string[];
 const variants=[...new Set(list.flatMap(c=>[c,c.toUpperCase(),c.toLowerCase()]))];
 const [p,v]=await Promise.all([
  admin.from('products').select('sku').in('sku',variants).limit(200),
  admin.from('product_variants').select('sku').in('sku',variants).limit(200)
 ]);
 return [...new Set([...(p.data||[]),...(v.data||[])].map((r:any)=>String(r.sku||'')).filter(Boolean))];
}

async function logImport(admin:any,row:Record<string,unknown>){
 if(!admin)return null;
 try{
  const {data,error}=await admin.from('product_ai_imports').insert(row).select('id').single();
  return error?null:data?.id??null;
 }catch{return null;}
}

async function activeCaller(admin:any,request:Request):Promise<{ok:boolean,userId:string|null}>{
 if(!admin)return {ok:true,userId:null};
 const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
 if(!token)return {ok:false,userId:null};
 const {data}=await admin.auth.getUser(token);
 const email=String(data?.user?.email||'').toLowerCase();
 if(!email)return {ok:false,userId:null};
 const {data:member}=await admin.from('team_members').select('active').ilike('email',email.replace(/[%_\\]/g,(m:string)=>'\\'+m)).limit(1).maybeSingle();
 return {ok:Boolean(member&&member.active!==false),userId:data?.user?.id??null};
}

/**
 * Importación completa: ficha + fotos + IA (solo extracción y textos) + reglas de
 * precio deterministas + validaciones. Devuelve un plan que el navegador enseña
 * para revisar antes de aplicar.
 */
export async function importSupplierProduct(input:any,supplierFetch:SupplierFetch,deps:{fetcher?:typeof fetch,admin?:any,gemini?:{apiKey:string,instructions:string},references?:{matchedBrand:any,references:any[]},userId?:string|null,credentialLookup?:(host:string)=>Promise<any>,sessionStore?:SessionStore|null}={}){
 const started=Date.now();
 const hints=input.user_hints&&typeof input.user_hints==='object'?input.user_hints:{};
 const taxPct:any=hints.taxPct!==undefined&&hints.taxPct!==null&&hints.taxPct!==''&&Number.isFinite(Number(hints.taxPct))?Number(hints.taxPct):null;
 const mode=input.remove_background==='true'?true:input.remove_background==='false'?false:'auto';
 const sourceUrl=checkedUrl(input.source_url).href;
 // Sesión B2B: la pegada a mano; si no, la guardada (cifrada) de otra vez; si no, login con APIs.
 const host=new URL(sourceUrl).hostname.replace(/^www\./,'').toLowerCase();
 const store=deps.sessionStore===undefined?defaultSessionStore():deps.sessionStore;
 const manualCookie=typeof hints.b2bCookie==='string'?hints.b2bCookie:'';
 const readAll=async(b2b:{cookie:string,debug:any})=>{
  const gallery=await readSupplierGallery(sourceUrl,supplierFetch,50,b2b.cookie);
  const product:any=await readSupplierProductPage(sourceUrl,supplierFetch,b2b.cookie,b2b.debug?.reason||'',taxPct??21,gallery);
  return {gallery,product};
 };
 let b2b:{cookie:string,debug:any}|null=null,read:any=null,sessionNote:string|null=null;
 const saved=!manualCookie.trim()&&store?await store.get(host).catch(()=>''):'';
 if(saved){
  b2b={cookie:saved,debug:{steps:[],saved:true,account:true}};
  read=await readAll(b2b);
  if(!read.product?.b2b_logged_in){await store!.clear(host).catch(()=>{});sessionNote='expired';b2b=null;read=null;}
 }
 if(!b2b){
  b2b=await resolveSupplierB2BCookie(sourceUrl,supplierFetch,manualCookie,deps.credentialLookup);
  read=await readAll(b2b);
 }
 const {gallery,product}=read;
 if(product?.b2b_logged_in&&!b2b.debug?.saved&&b2b.cookie&&store){
  sessionNote=await store.set(host,b2b.cookie).then(()=>'stored').catch(()=>sessionNote);
 }
 const photos:any[]=await (collectProductSourcePhotos as any)(sourceUrl,{request:supplierFetch,removeBackground:mode,limit:6,gallery:b2b.cookie?null:gallery}).catch((e:unknown)=>[{error:e instanceof Error?e.message:String(e)}]);
 const catalogContext=input.catalog_context&&typeof input.catalog_context==='object'?input.catalog_context:{};
 const brands=Array.isArray(catalogContext.brands)?catalogContext.brands.slice(0,400):[];
 const suppliers=Array.isArray(catalogContext.suppliers)?catalogContext.suppliers.slice(0,200):[];
 const categories=Array.isArray(catalogContext.categories)?catalogContext.categories.slice(0,1500):[];
 const storeAttributes=(Array.isArray(catalogContext.attributes)?catalogContext.attributes:[])
  .filter((g:any)=>g&&typeof g.group==='string'&&Array.isArray(g.values)).slice(0,60)
  .map((g:any)=>({group:g.group,values:g.values.map(String).slice(0,200)}));
 const admin=deps.admin===undefined?await adminClient():deps.admin;
 const {matchedBrand,references}=deps.references??await fetchCatalogReferenceProducts(product,brands,hints.referenceProductId||null,typeof hints.storeId==='string'?hints.storeId:(typeof input.store_id==='string'?input.store_id:null));
 const bestRef:any=references.find((r:any)=>r.pinned)||references.find((r:any)=>Number(r?._score||0)>=180)||null;

 // IA: extracción y textos
 let ai:any=null,aiStatus='skipped',aiError='',aiModel='',aiProblems:string[]=[],usedSchema=false;
 const usablePhotos=(Array.isArray(photos)?photos:[]).filter((p:any)=>typeof p?.pngUrl==='string'&&p.pngUrl.includes(',')).slice(0,6);
 if(input.ai_enrich!==false){
  const config=deps.gemini??await resolveGeminiConfig();
  if(!config.apiKey){aiStatus='no_key';}
  else{
   const parts:any[]=[{text:buildPrompt({product,catalog:{brands,suppliers,categories},storeAttributes,references:references.slice(0,6),instructions:config.instructions,userNotes:String(hints.notes||'').slice(0,4000),photoNames:usablePhotos.map((p:any)=>p.name||p.url)})}];
   for(const p of usablePhotos){
    const comma=p.pngUrl.indexOf(',');
    const mimeType=p.pngUrl.slice(5,comma).split(';')[0];
    const data=p.pngUrl.slice(comma+1);
    if((mimeType==='image/png'||mimeType==='image/jpeg')&&data.length<2500000)parts.push({inlineData:{mimeType,data}});
   }
   try{
    const res=await callGemini(config.apiKey,parts,responseSchema(),deps.fetcher);
    const checked=validateAiResponse(res.raw,{brands,suppliers,categories,photoCount:usablePhotos.length});
    ai=checked.ai;aiProblems=checked.problems;aiModel=res.model;usedSchema=res.schema;aiStatus='ok';
   }catch(err){aiStatus='error';aiError=err instanceof Error?err.message:String(err);}
  }
 }

 // Decisiones de catálogo (marca, proveedor, categoría), con su origen
 const sourceHost=new URL(sourceUrl).hostname.replace(/^www\./,'').toLowerCase();
 const supplierByDomain=suppliers.find((s:any)=>{const w=String(s?.website||s?.url||'').toLowerCase();return w&&w.includes(sourceHost);})||null;
 const decide=(user:any,options:[any,string][])=>{
  if(user)return {value:String(user),source:'usuario'};
  for(const [v,src] of options)if(v)return {value:String(v),source:src};
  return {value:null,source:'sin dato'};
 };
 const brand=decide(hints.brandId,[[matchedBrand?.id,'ficha del proveedor'],[ai?.brandId,'IA'],[bestRef?.brand_id,'catálogo']]);
 const supplier=decide(hints.supplierId,[[supplierByDomain?.id,'dominio de la URL'],[ai?.supplierId,'IA'],[bestRef?.supplier_id,'catálogo']]);
 const validCats=new Set(categories.map((c:any)=>String(c?.id||'')));
 const refCat=bestRef?.defaultCategory&&String(bestRef.defaultCategory)!=='2'&&(!validCats.size||validCats.has(String(bestRef.defaultCategory)))?bestRef.defaultCategory:null;
 const category=decide(hints.defaultCategory,[[ai?.defaultCategory&&String(ai.defaultCategory)!=='2'?ai.defaultCategory:null,'IA'],[refCat,'catálogo']]);
 const dim=(key:string)=>{
  if(Number(hints[key])>0)return {value:Number(hints[key]),source:'usuario'};
  const scraped=num(product?.[key]);
  if(scraped&&scraped>0)return {value:scraped,source:'proveedor'};
  if(Number(bestRef?.[key])>0)return {value:Number(bestRef[key]),source:'catálogo'};
  if(Number(ai?.[key])>0)return {value:Number(ai[key]),source:'IA'};
  return {value:null,source:'sin dato'};
 };

 // Variaciones y precios: siempre por reglas
 const detected=product?.variants_detected&&Object.keys(product.variants_detected).length?product.variants_detected:(ai?.variantGroups||{});
 const familyValues=bestRef?new Set((bestRef.variants||[]).flatMap((v:any)=>Object.values(v?.attributes||{}).map(canonValue))):null;
 const groups=(normalizeVariantGroups as any)(detected,storeAttributes,{zeroNicotineSeparate:hints.zeroNicotineSeparate!==false,familyValues});
 const publicPrice=!product?.b2b_logged_in?num(product?.price):null;
 const b2bStatus={
  account:Boolean(b2b.debug?.account),
  loggedIn:Boolean(product?.b2b_logged_in),
  manual:Boolean(b2b.debug?.manual),
  saved:Boolean(b2b.debug?.saved),
  session:sessionNote,
  reason:product?.b2b_logged_in?null:(b2b.debug?.reason&&b2b.debug.reason!=='not_confirmed'?b2b.debug.reason:(product?.b2b_reason||(b2b.debug?.account?'not_confirmed':'no_account'))),
  priceSource:product?.wholesale_source||null,
  priceSnippet:product?.wholesale_snippet||null,
  priceUncertain:Boolean(product?.wholesale_uncertain),
  // Diagnóstico sin credenciales: pasos HTTP, campos del formulario y error que mostró la web.
  diagnostic:{steps:(b2b.debug?.steps||[]).slice(0,14),form:b2b.debug?.form||null,loginPath:b2b.debug?.discoveredLoginPath||null,captchaAt:b2b.debug?.captchaAt||null,errorText:b2b.debug?.errorText||null,cookieNames:b2b.debug?.cookieNames||[],err:b2b.debug?.err||null}
 };
 const plan:any=(buildPricePlan as any)({
  taxPct,groups:groups.groups,reference:bestRef,
  hints:{costNet:hints.costNet,priceGross:hints.priceGross,priceGrossMode:hints.priceGrossMode,variantImpacts:hints.variantImpacts,minMarginPct:hints.minMarginPct},
  supplier:{publicPriceGross:publicPrice,wholesaleNet:num(product?.wholesale_price),b2b:b2bStatus,host:new URL(sourceUrl).hostname.replace(/^www\./,'')}
 });
 plan.warnings=[...groups.warnings,...plan.warnings];

 const baseReference=String(hints.reference||ai?.reference||product?.reference||slugify(ai?.name||product?.title||'').toUpperCase()).slice(0,64);
 const taken=new Set<string>();
 const combos=plan.combinations.map((c:any)=>({...c,reference:variantReference(baseReference,c.attributes,taken)}));
 const existing=await existingReferences(admin,[baseReference,...combos.map((c:any)=>c.reference)]).catch(()=>[]);
 const draft={
  name:ai?.name||cleanName(product?.title),
  reference:baseReference,
  ean:ai?.ean||(/^\d{8,14}$/.test(String(product?.ean||''))?String(product.ean):''),
  metaTitle:ai?.metaTitle||'',metaDescription:ai?.metaDescription||'',slug:ai?.slug||slugify(product?.title||''),
  description:ai?.description||sanitizeHtml(product?.description||''),descriptionShort:ai?.descriptionShort||sanitizeHtml(product?.short_description||'')
 };
 const validation=validateProductDraft(draft,{variants:combos.map((c:any)=>({reference:c.reference,attributesText:Object.entries(c.attributes).map(([g,v])=>g+': '+v).join('; ')})),existingReferences:existing});
 const fields={
  name:{value:draft.name,source:ai?.name?'IA':'proveedor'},
  reference:{value:draft.reference,source:hints.reference?'usuario':ai?.reference?'IA (ficha)':product?.reference?'proveedor':'generada'},
  ean:{value:draft.ean||null,source:draft.ean?(ai?.ean?'IA (ficha)':'proveedor'):'sin dato'},
  brandId:brand,supplierId:supplier,defaultCategory:category,
  weight:dim('weight'),width:dim('width'),height:dim('height'),depth:dim('depth')
 };
 const result={
  ok:true,product,photos,b2b:b2bStatus,
  ai,ai_status:aiStatus,...(aiError?{ai_error:aiError}:{}),ai_model:aiModel,ai_problems:aiProblems,
  plan:{...plan,combinations:combos},
  fields,draft,validation,existing_references:existing,
  references:references.slice(0,5).map((r:any)=>({id:r.id,name:r.name,pvp:Number(r.current_pvp||0),cost:Number(r.wholesale_price||0),score:Number(r._score||0),pinned:Boolean(r.pinned),variants:(r.variants||[]).length})),
  ref_used:bestRef?{id:bestRef.id,name:bestRef.name,pvp:Number(bestRef.current_pvp||0),cost:Number(bestRef.wholesale_price||0),score:Number(bestRef._score||0)}:null,
  versions:{prompt:PROMPT_VERSION,rules:plan.rulesVersion,schema:usedSchema},
  elapsed_ms:Date.now()-started
 };
 const importId=await logImport(admin,{
  created_by:deps.userId||null,source_url:sourceUrl,source_host:sourceHost,store_id:(typeof hints.storeId==='string'&&/^[0-9a-f-]{36}$/i.test(hints.storeId)?hints.storeId:null)||input.store_id||null,
  prompt_version:PROMPT_VERSION,rules_version:plan.rulesVersion,ai_model:aiModel||null,ai_status:aiStatus,ai_error:aiError||null,
  user_hints:{...hints,b2bCookie:hints.b2bCookie?'[oculta]':undefined},b2b:b2bStatus,ai_output:ai,plan:result.plan,fields,validation,elapsed_ms:result.elapsed_ms,
  photo_count:usablePhotos.length,b2b_logged_in:Boolean(product?.b2b_logged_in)
 });
 return {...result,import_id:importId};
}

const corsHeaders={'Access-Control-Allow-Headers':'authorization,apikey,x-client-info,content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'};

export async function handle(request:Request,supplierFetch:SupplierFetch=pinnedFetch){
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:corsHeaders});
 if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST,OPTIONS'}});
 let input;
 try{input=JSON.parse(new TextDecoder().decode(await boundedBody(request,10485760)));}
 catch{return Response.json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Solicitud JSON inválida.'}},{status:400,headers:corsHeaders});}
 if(input&&typeof input==='object'&&!input.jsonrpc&&input.action==='gemini_status'){
  const {apiKey,instructions}=await resolveGeminiConfig();
  if(!apiKey)return Response.json({ok:true,configured:false,verified:false,model:geminiModel(),instructions},{headers:corsHeaders});
  if(input.test===true){
   try{
    const testBody=JSON.stringify({contents:[{role:'user',parts:[{text:'Responde OK'}]}],generationConfig:{maxOutputTokens:8}});
    const activeModel=geminiModel();
    let testResp:Response|null=null;
    for(let attempt=0;attempt<3;attempt++){
     if(attempt>0)await new Promise(r=>setTimeout(r,800*attempt));
     testResp=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+activeModel+':generateContent',{
      method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},signal:AbortSignal.timeout(12000),
      body:testBody
     });
     if(testResp.ok||![429,500,502,503,504].includes(testResp.status))break;
    }
    if((testResp!.status===401||testResp!.status===403)&&apiKey.startsWith('AQ.')){
     testResp=await fetch('https://aiplatform.googleapis.com/v1/publishers/google/models/'+activeModel+':generateContent',{
      method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},signal:AbortSignal.timeout(12000),
      body:testBody
     });
    }
    if(!testResp!.ok){
     const errBody=await testResp!.text().catch(()=>'');
     const hint=apiKey.startsWith('AQ.')&&(testResp!.status===401||testResp!.status===403)?' En Google Cloud Console → Credenciales habilita "Generative Language API" para esta clave (o usa una clave AIza... de Google AI Studio).':'';
     return Response.json({ok:true,configured:true,verified:false,error:'Gemini HTTP '+testResp!.status+hint+(errBody?': '+errBody.slice(0,180):''),model:activeModel,instructions},{headers:corsHeaders});
    }
    return Response.json({ok:true,configured:true,verified:true,model:activeModel,instructions},{headers:corsHeaders});
   }catch(err){
    return Response.json({ok:true,configured:true,verified:false,error:err instanceof Error?err.message:String(err),model:geminiModel(),instructions},{headers:corsHeaders});
   }
  }
  return Response.json({ok:true,configured:true,model:geminiModel(),instructions},{headers:corsHeaders});
 }
 if(input&&typeof input==='object'&&!input.jsonrpc&&input.action==='import_supplier_url'){
  try{
   const admin=await adminClient();
   const caller=await activeCaller(admin,request);
   if(!caller.ok)return Response.json({ok:false,error:'Tu usuario no tiene acceso activo a Totus Central.'},{status:403,headers:corsHeaders});
   return Response.json(await importSupplierProduct(input,supplierFetch,{admin,userId:caller.userId}),{headers:corsHeaders});
  }catch(error){
   return Response.json({ok:false,error:error instanceof Error?error.message:'No se pudo importar la ficha del proveedor.'},{status:400,headers:corsHeaders});
  }
 }
 if(!input||typeof input!=='object'||input.jsonrpc!=='2.0'||typeof input.method!=='string')
  return Response.json({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Solicitud MCP inválida.'}},{status:400});
 if(input.id===undefined)return new Response(null,{status:202});
 const send=(fields:Record<string,unknown>)=>Response.json({jsonrpc:'2.0',id:input.id,...fields},
  {headers:{'Cache-Control':'no-store'}});
 switch(input.method){
  case 'initialize':return send({result:{protocolVersion:['2025-03-26','2025-06-18','2025-11-25'].includes(input.params?.protocolVersion)
   ?input.params.protocolVersion:'2025-11-25',serverInfo:{name:'totus-product-vision',version:'1.0.0'},capabilities:{tools:{}}}});
  case 'ping':return send({result:{}});
  case 'tools/list':return send({result:{tools:[tool]}});
  case 'tools/call':{
   if(input.params?.name!==tool.name)return send({error:{code:-32602,message:'Herramienta desconocida.'}});
   try{return send({result:await inspectSourcePhoto(input.params.arguments,supplierFetch)});}
   catch(error){return send({result:{isError:true,content:[{type:'text',text:error instanceof Error?error.message:'No se pudo abrir la fotografía.'}]}});}
  }
  default:return send({error:{code:-32601,message:'Método no admitido.'}});
 }
}

if(import.meta.main){
 const {withApplicationCors}=await import('../../../src/application-cors.js');
 Deno.serve(withApplicationCors((request:Request)=>handle(request)));
}