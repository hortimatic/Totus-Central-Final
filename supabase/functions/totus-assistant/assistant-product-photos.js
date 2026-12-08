import {inspectTransparentProductPng} from '../../../src/productos-png.js';

const pngPrefix='data:image/png;base64,';
const jpegPrefix='data:image/jpeg;base64,';
const maxPhotos=50;
const maxPreparedDimension=800;
const crcTable=Uint32Array.from({length:256},(_,value)=>{
 let crc=value;
 for(let bit=0;bit<8;bit++)crc=crc&1?0xedb88320^(crc>>>1):crc>>>1;
 return crc>>>0;
});

function removeUniformBackground({data,width,height},strict=false){
 if(data.some((value,offset)=>offset%4===3&&value===0))return true;
 const corners=[0,width-1,(height-1)*width,width*height-1];
 const background=data.slice(0,3);
 const matches=p=>background.every((value,channel)=>Math.abs(value-data[p+channel])<=24);
 if(!corners.every(i=>matches(i*4))){
  if(strict)throw Error('El fondo no es uniforme; no se puede eliminar con seguridad.');
  return false;
 }
 const seen=new Uint8Array(width*height),queue=new Int32Array(width*height);
 let head=0,tail=0;
 const add=i=>{if(!seen[i]){seen[i]=1;queue[tail++]=i;}};
 for(let x=0;x<width;x++){add(x);add((height-1)*width+x);}
 for(let y=0;y<height;y++){add(y*width);add(y*width+width-1);}
 while(head<tail){
  const i=queue[head++],pixel=i*4;
  if(!matches(pixel))continue;
  data.fill(0,pixel,pixel+4);
  const x=i%width,y=Math.floor(i/width);
  if(x)add(i-1);
  if(x+1<width)add(i+1);
  if(y)add(i-width);
  if(y+1<height)add(i+width);
 }
 return true;
}

function resizeSource({data,width,height}){
 const longest=Math.max(width,height);
 if(longest<=maxPreparedDimension)return {data,width,height};
 const targetWidth=Math.max(1,Math.round(width*maxPreparedDimension/longest));
 const targetHeight=Math.max(1,Math.round(height*maxPreparedDimension/longest));
 const resized=new Uint8Array(targetWidth*targetHeight*4);
 for(let y=0;y<targetHeight;y++){
  const row=Math.min(height-1,Math.floor((y+0.5)*height/targetHeight))*width;
  for(let x=0;x<targetWidth;x++){
   const source=(row+Math.min(width-1,Math.floor((x+0.5)*width/targetWidth)))*4;
   const target=(y*targetWidth+x)*4;
   resized[target]=data[source];
   resized[target+1]=data[source+1];
   resized[target+2]=data[source+2];
   resized[target+3]=data[source+3];
  }
 }
 return {data:resized,width:targetWidth,height:targetHeight};
}

function pngChunk(name,data){
 const bytes=new Uint8Array(data.length+12),view=new DataView(bytes.buffer);
 view.setUint32(0,data.length);
 bytes.set(new TextEncoder().encode(name),4);
 bytes.set(data,8);
 let crc=0xffffffff;
 for(const byte of bytes.subarray(4,8+data.length))crc=crcTable[(crc^byte)&255]^(crc>>>8);
 view.setUint32(8+data.length,(crc^0xffffffff)>>>0);
 return bytes;
}

async function encodePng({data,width,height}){
 const stride=width*4,rows=new Uint8Array(height*(stride+1));
 for(let y=0;y<height;y++){
  const start=y*(stride+1),input=y*stride;
  rows[start]=1;
  for(let x=0;x<stride;x++)rows[start+x+1]=data[input+x]-(x>=4?data[input+x-4]:0);
 }
 const header=new Uint8Array(13),view=new DataView(header.buffer);
 view.setUint32(0,width);view.setUint32(4,height);header[8]=8;header[9]=6;
 const zipped=new Uint8Array(await new Response(new Blob([rows]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
 const png=new Uint8Array(await new Blob([
  Uint8Array.of(137,80,78,71,13,10,26,10),pngChunk('IHDR',header),pngChunk('IDAT',zipped),pngChunk('IEND',new Uint8Array())
 ]).arrayBuffer());
 let binary='';
 for(let offset=0;offset<png.length;offset+=8192)binary+=String.fromCharCode(...png.subarray(offset,offset+8192));
 return btoa(binary);
}

function bytesToBase64(bytes){
 let binary='';
 for(let offset=0;offset<bytes.length;offset+=8192)binary+=String.fromCharCode(...bytes.subarray(offset,offset+8192));
 return btoa(binary);
}

// Límite de píxeles por foto. Decodificar fotos de 25 MP dentro de la Edge Function
// agotaba la memoria del trabajador (respuestas 546 WORKER_LIMIT).
export const maxDecodePixels=12000000;

// Lee el tamaño de un JPEG en su cabecera SOF sin decodificarlo.
export function jpegSize(bytes){
 let p=2;
 while(p+9<bytes.length){
  if(bytes[p]!==255){p++;continue;}
  const marker=bytes[p+1];
  if(marker===216||marker===1||(marker>=208&&marker<=215)){p+=2;continue;}
  const length=(bytes[p+2]<<8)|bytes[p+3];
  if(marker>=192&&marker<=207&&![196,200,204].includes(marker))return {height:(bytes[p+5]<<8)|bytes[p+6],width:(bytes[p+7]<<8)|bytes[p+8]};
  p+=2+length;
 }
 return null;
}

async function decodeSource(bytes,mime,decode){
 if(mime==='image/jpeg'&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255){
  const size=jpegSize(bytes);
  if(size&&size.width*size.height>maxDecodePixels)throw Error('La foto es demasiado grande ('+size.width+'×'+size.height+'); se omite.');
  const decoder=decode??(await import('npm:jpeg-js@0.4.4')).default.decode;
  return decoder(bytes,{useTArray:true,maxResolutionInMP:12,maxMemoryUsageInMB:128,tolerantDecoding:true});
 }
 if(mime==='image/png'&&bytes.length>=24&&[137,80,78,71,13,10,26,10].every((value,i)=>value===bytes[i])){
  const header=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const width=header.getUint32(16),height=header.getUint32(20);
  if(!width||!height||width*height>maxDecodePixels)throw Error('La foto PNG supera la resolución permitida.');
  const {PNG}=await import('npm:pngjs@7.0.0');
  const {Buffer}=await import('node:buffer');
  return PNG.sync.read(Buffer.from(bytes));
 }
 throw Error('Para preparar el alta hace falta una foto original JPEG o PNG válida.');
}

function photoFileName(url,index,ext='.png'){
 const parsed=new URL(url);
 const coverId=parsed.origin==='https://vaperalia.es'&&parsed.pathname.match(/^\/(\d+)-thickbox_default\//)?.[1];
 if(coverId)return 'vaperalia-'+coverId+ext;
 const base=parsed.pathname.split('/').at(-1)?.replace(/\.[a-z0-9]+$/i,'').replace(/[^a-z0-9_-]/gi,'-').slice(0,90);
 return (base||'producto-'+(index+1))+ext;
}

function visualSignature({data,width,height}){
 const sig=new Uint8Array(64);
 for(let gy=0;gy<8;gy++){
  const y=Math.min(height-1,Math.floor((gy+0.5)*height/8));
  for(let gx=0;gx<8;gx++){
   const x=Math.min(width-1,Math.floor((gx+0.5)*width/8));
   const p=(y*width+x)*4;
   sig[gy*8+gx]=Math.round((data[p]+data[p+1]+data[p+2])/3);
  }
 }
 return sig;
}

function isVisualDuplicate(sig,seenSigs){
 return seenSigs.some(prev=>{
  let diff=0;
  for(let i=0;i<64;i++)diff+=Math.abs(prev[i]-sig[i]);
  return diff/64<6;
 });
}

export async function collectProductSourcePhotos(sourceUrl,{request,decode,removeBackground='auto',limit=maxPhotos,gallery:preloaded=null}={}){
 const {readSupplierGallery,readSupplierPhoto,boundedBody}=await import('../totus-product-vision/index.ts');
 const max=Math.min(maxPhotos,Math.max(1,Number(limit)||maxPhotos));
 // Si ya se descargó la ficha, se reutiliza en vez de pedirla otra vez al proveedor.
 const gallery=preloaded&&!preloaded.direct?{...preloaded,photos:preloaded.photos.slice(0,max)}:await readSupplierGallery(sourceUrl,request,max);
 if(!gallery.photos.length)throw Error('La ficha no anuncia fotos del producto. Prueba con la URL directa de una foto original.');
 const photos=[];
 const seenSigs=[];
 for(const [index,url] of gallery.photos.entries()){
  try{
   const {response}=gallery.direct??await readSupplierPhoto(url,request);
   const mime=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
   const original=await boundedBody(response,10485760);
   const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',original)),b=>b.toString(16).padStart(2,'0')).join('');
   const image=resizeSource(await decodeSource(original,mime,decode));
   const sig=visualSignature(image);
   if(isVisualDuplicate(sig,seenSigs))continue;
   seenSigs.push(sig);
   const transparent=removeBackground!==false&&removeUniformBackground(image,removeBackground===true);
   if(transparent){
    const base64=await encodePng(image);
    await inspectTransparentProductPng(base64);
    const name=photoFileName(url,index,'.png');
    photos.push({url,sha256,name,isCover:index===0,width:image.width,height:image.height,backgroundRemoved:true,pngUrl:pngPrefix+base64});
   }else if(mime==='image/jpeg'){
    const name=photoFileName(url,index,'.jpg');
    photos.push({url,sha256,name,isCover:index===0,width:image.width,height:image.height,backgroundRemoved:false,pngUrl:jpegPrefix+bytesToBase64(original)});
   }else{
    const jpeg=(await import('npm:jpeg-js@0.4.4')).default.encode({data:image.data,width:image.width,height:image.height},90);
    const name=photoFileName(url,index,'.jpg');
    photos.push({url,sha256,name,isCover:index===0,width:image.width,height:image.height,backgroundRemoved:false,pngUrl:jpegPrefix+bytesToBase64(jpeg.data)});
   }
  }catch(error){photos.push({url,isCover:index===0,error:String(error.message||error)});}
 }
 return photos;
}

export function bindReviewedSourcePhotos(data,photos){
 if(!Array.isArray(data.images)||!data.images.length||data.images.length>maxPhotos)
  throw Error('Incluye las fotos elegidas en la vista previa del proveedor.');
 const byUrl=new Map(photos.map(photo=>[photo.url,photo]));
 const resolved=new Map();
 const images=data.images.map(image=>{
  if(image?.url?.startsWith(pngPrefix)||image?.url?.startsWith(jpegPrefix))return image;
  const photo=byUrl.get(image?.url);
  if(!photo?.pngUrl||(image.sha256&&photo.sha256!==image.sha256))
   throw Error('La foto seleccionada no coincide con la vista previa; vuelve a revisar la galería.');
  resolved.set(image.url,photo.pngUrl);
  const {sha256,...selected}=image;
  return {...selected,name:photo.name,url:photo.pngUrl};
 });
 const variantImages=data.variantImages&&typeof data.variantImages==='object'&&!Array.isArray(data.variantImages)
  ?Object.fromEntries(Object.entries(data.variantImages).map(([ref,url])=>[ref,resolved.get(url)??url])):data.variantImages;
 return {...data,images,variantImages};
}