// All product editors and assistants submit the same product command.
// The backend owns authorization, revisions, relations and replay.
export function saveCentralProduct(rpc,{store,id=null,requestId,data,changes=[]}){
 if((store===null?data?.mode!=='pricing':typeof store!=='string'||!store)||typeof requestId!=='string'||!requestId||
  !data||typeof data!=='object'||Array.isArray(data)){
  throw Error('Se requiere una tienda, una solicitud y una ficha de producto válidas.');
 }
 return rpc('totus_central_product_save',{
  p_store:store,p_id:id,p_request:requestId,p_data:data,p_changes:changes
 });
}

export function savePricingProduct(rpc,{product,variants=[],provider=null}){
 return saveCentralProduct(rpc,{store:null,id:product.is_new?null:product.id,
  requestId:product.id,data:{mode:'pricing',product,variants,provider}});
}

export async function readSavedCentralProduct(rpc,store,result){
 if(!result?.id||result.saved!==true||result.storeId!==store)
  throw Error('Central no confirmó el producto guardado.');
 const record=await rpc('totus_central_product_detail',{p_store:store,p_product:result.id});
 if(record?.id!==result.id||record.store_id!==store)
  throw Error('La relectura no confirma el producto guardado.');
 return record;
}

export function resolveInitialProductStock(initialProduct,initDetails={}){
 const catalogue=Array.isArray(initialProduct?.catalogue)?initialProduct.catalogue:[];
 const baseEntry=catalogue.find(c=>c?.variant_id==null)||catalogue[0];
 if(baseEntry&&baseEntry.stock!==null&&baseEntry.stock!==undefined&&String(baseEntry.stock).trim()!==''){
  const parsed=Number(baseEntry.stock);
  if(Number.isFinite(parsed))return Math.round(parsed);
 }
 const detailStock=Number(String(initDetails?.stock??'').replace(',','.').trim());
 return Number.isFinite(detailStock)?Math.round(detailStock):0;
}

export function resolveVariantSaveCostNet(rawCostNet,fallbackCostNet=0){
 const text=rawCostNet===null||rawCostNet===undefined?'':String(rawCostNet).replace(',','.').trim();
 if(text!==''){
  const parsed=Number(text);
  if(Number.isFinite(parsed)&&parsed>=0)return String(parsed);
 }
 const fallback=Number(fallbackCostNet);
 return String(Number.isFinite(fallback)&&fallback>=0?fallback:0);
}

/**
 * Preserves an intentional 0 EUR parent price ONLY when verified native data
 * confirms a 0 EUR parent price AND variants carry independent positive prices/impacts.
 */
export function hasExplicitParentBaseNet(initialProduct,rawBaseNet){
 if(rawBaseNet===undefined||rawBaseNet===null||rawBaseNet==='')return false;
 const parsed=Number(rawBaseNet);
 if(!Number.isFinite(parsed)||parsed<0)return false;
 if(parsed>0)return true;
 const variants=Array.isArray(initialProduct?.variants)?initialProduct.variants:[];
 if(!variants.length)return false;
 const det=initialProduct?.details||{};
 const rawPrice=det?.sourceData?.price;
 const hasZeroSourcePrice=rawPrice!==undefined&&rawPrice!==null&&rawPrice!==''&&Number.isFinite(Number(rawPrice))&&Number(rawPrice)===0;
 if(!hasZeroSourcePrice)return false;
 const variantMeta=det?.variantMeta&&typeof det.variantMeta==='object'?det.variantMeta:{};
 const hasPositiveImpact=Object.values(variantMeta).some(m=>Number.isFinite(Number(m?.priceImpact))&&Number(m.priceImpact)>0);
 const catalogue=Array.isArray(initialProduct?.catalogue)?initialProduct.catalogue:[];
 const hasPositiveVariantPrice=catalogue.some(c=>c?.variant_id!=null&&Number.isFinite(Number(c?.price_cents))&&Number(c.price_cents)>0);
 return hasPositiveImpact||hasPositiveVariantPrice;
}

export function productReviewFields(input){
 const result={};
 for(const [field,limit] of Object.entries({name:255,reference:64,descriptionShort:1000,description:4000})){
  if(input?.[field]===undefined)continue;
  if(typeof input[field]!=='string'||input[field].length>limit)
   throw Error('Revisa el campo '+field+' de la ficha.');
  result[field]=input[field].trim();
 }
 for(const field of ['priceCents','taxBasisPoints']){
  if(input?.[field]===undefined)continue;
  const maximum=field==='priceCents'?999999999:10000;
  if(!Number.isSafeInteger(input[field])||input[field]<0||input[field]>maximum)
   throw Error('Revisa el importe o el IVA de la ficha.');
  result[field]=input[field];
 }
 return result;
}
