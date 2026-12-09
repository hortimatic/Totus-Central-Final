const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function catalogueEvent(body,now=Date.now()){
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).sort().join(',')!=='installation,mask,product,revision,shop,subscription,timestamp'||!UUID.test(body.subscription)||!UUID.test(body.installation)||!Number.isSafeInteger(body.shop)||body.shop<1||!Number.isSafeInteger(body.product)||body.product<0||body.product>2147483647||!Number.isInteger(body.mask)||body.mask<0||body.mask>31||(body.product===0?body.mask===0:body.mask!==0)||!/^[a-f0-9]{32}$/.test(body.revision)||!Number.isSafeInteger(body.timestamp)||Math.abs(now/1000-body.timestamp)>300)throw Error('Aviso de catálogo no válido.');
 return Object.freeze({...body});
}
export async function verifyCatalogueEvent(raw,signature,secret,cryptoApi=crypto){
 if(typeof raw!=='string'||raw.length>2048||!/^[a-f0-9]{64}$/.test(signature||'')||!/^[a-f0-9]{64}$/.test(secret||''))return false;
 const encoder=new TextEncoder(),key=await cryptoApi.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const bytes=Uint8Array.from(signature.match(/../g),part=>parseInt(part,16));
 return cryptoApi.subtle.verify('HMAC',key,bytes,encoder.encode(raw));
}

// A website callback is a hint. Only authenticated reads from that website's
// stored connection may provide product data to the catalogue writer.
export function catalogueEventScope(event,binding){
 if(!binding||binding.enabled!==true||binding.subscription!==event.subscription||binding.installation!==event.installation||binding.shop!==event.shop||!UUID.test(binding.storeId)||typeof binding.website!=='string'||!binding.website||!Number.isSafeInteger(binding.connectionRevision))throw Error('El aviso pertenece a otra conexión.');
 return Object.freeze({...binding});
}
