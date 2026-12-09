import {PRESTASHOP_STORES} from './prestashop-readonly.js?v=90de8b8ba97b6cf1e51cf9070863cda14a0ce538';
import {WEBSITE_CHOICES} from './website-registry.js?v=90de8b8ba97b6cf1e51cf9070863cda14a0ce538';

// Back-office CSRF navigation tokens are not Webservice keys. The native API
// cannot generate them. Keep an explicitly supplied link in this tab's session,
// never in a product, profile, server configuration or exported draft.
const storageKey=(owner,store)=>'totus-backoffice-session:'+owner+':'+store;
const resolveStoreOrigin=store=>PRESTASHOP_STORES.find(item=>item.key===store)?.origin||WEBSITE_CHOICES.find(s=>s.key===store||s.business_id===store)?.origin||'';
export function normalizeBackofficeLink(value,store){
 const origin=resolveStoreOrigin(store);
 let url;try{url=new URL(value);}catch{throw Error('Pega un enlace completo del catálogo o de una ficha del administrador de esta tienda.');}
 if(!origin||url.origin!==origin||url.username||url.password)throw Error('El enlace no pertenece a la tienda seleccionada.');
 if(!/^\/[^/]+\/index\.php\/sell\/catalog\/products(?:\/[1-9]\d*)?\/?$/.test(url.pathname))throw Error('Abre Catálogo → Productos en PrestaShop y copia esa dirección, o la de una ficha. El enlace de Inicio no sirve para este acceso.');
 const token=url.searchParams.get('_token');if(!token||token.length>512)throw Error('El enlace debe conservar el parámetro _token de tu sesión de PrestaShop.');
 url.pathname=url.pathname.replace(/\/[1-9]\d*\/?$/,'').replace(/\/$/,'');url.search='';url.searchParams.set('_token',token);url.hash='';return url.href;
}
export function saveBackofficeLink(value,store,owner,storage=sessionStorage){
 const link=normalizeBackofficeLink(value,store);storage.setItem(storageKey(owner,store),link);return link;
}
export function productBackofficeUrl(record,store,owner,storage=sessionStorage){
 if(!/^[1-9]\d*$/.test(String(record?.id||'')))return '';
 try{const saved=storage.getItem(storageKey(owner,store));if(!saved)return '';const url=new URL(normalizeBackofficeLink(saved,store));url.pathname+='/'+record.id;return url.href;}catch{return '';}
}
const DEFAULT_ADMIN_PATH={'https://newoldsmok.com':'/admin777','https://hortimatic.com':'/admin420'};
export function saveAdminBasePath(value,store){
 const origin=resolveStoreOrigin(store);
 let url;try{url=new URL(String(value||'').trim());}catch{throw Error('Pega la URL de acceso al administrador de PrestaShop (ej. '+origin+'/admin123).');}
 if(!origin||url.origin!==origin)throw Error('La URL debe pertenecer a '+origin);
 const match=url.pathname.match(/^\/([^/]+)/);
 if(!match||!match[1])throw Error('No se detectó la carpeta del administrador en la URL.');
 const adminPath='/'+match[1];
 try{localStorage.setItem('totus-admin-path:'+origin,adminPath);}catch{}
 return adminPath;
}
export function directBackofficeProductUrl(remoteId,store,owner){
 if(!/^[1-9]\d*$/.test(String(remoteId||'')))return '';
 const withToken=productBackofficeUrl({id:remoteId},store,owner);
 if(withToken)return withToken;
 const origin=resolveStoreOrigin(store);
 if(!origin)return '';
 let adminPath='';
 try{adminPath=localStorage.getItem('totus-admin-path:'+origin)||'';}catch{}
 if(!adminPath)adminPath=DEFAULT_ADMIN_PATH[origin]||'';
 if(!adminPath)return '';
 return origin+adminPath+'/index.php/sell/catalog/products/'+encodeURIComponent(String(remoteId));
}
