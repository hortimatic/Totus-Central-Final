import {budgetDraft} from '../budget-contract.js?v=1cdf4bdc17a44afaa7a77b5965c25cb164768093';
import {saleNoteHash} from '../sale-note.js?v=1cdf4bdc17a44afaa7a77b5965c25cb164768093';
import {nativeQuoteFingerprint} from './quote-contract.js?v=1cdf4bdc17a44afaa7a77b5965c25cb164768093';
import {commercialFromNativeQuote} from './commercial-quote-contract.js?v=1cdf4bdc17a44afaa7a77b5965c25cb164768093';
import {createNativeRequestService,nativeStepId} from './native-request-service.js?v=1cdf4bdc17a44afaa7a77b5965c25cb164768093';
const need=(ok,code)=>{if(!ok)throw Error(code);};
const uuid=value=>typeof value==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value);
const cleanText=(value,fallback='')=>{
 const normalized=String(value??fallback).replace(/[\r\n\t]+/g,' ').replace(/[\u0000-\u001f\u007f\uD800-\uDFFF]/gu,'').trim();
 return Array.from(normalized).slice(0,512).join('');
};
const list=(value,key)=>Array.isArray(value)&&value.length===0?[]:value?.[key];
async function legacyCommercialContext({transport,scope,nativeProfile,lines,customerId,invoiceAddressId,deliveryAddressId}){
 const catalogueNames=new Map();let allowOutOfStock=false;
 const productIds=[...new Set(lines.map(line=>line.productId))];
 for(const productId of productIds){
  for(let page=0;page<20;page++){
   const res=await transport.readNativeCatalogue({productId,page,pageSize:50});
   need(Array.isArray(res?.items),'TPV_NATIVE_COMMERCIAL_QUOTE_UNAVAILABLE');
   for(const item of res.items){
    const key=`${item.product_id}:${item.attribute_id??0}`;
    const label=cleanText(item.name+(item.variant_name?` (${item.variant_name})`:''),`Artículo #${item.product_id}`);
    catalogueNames.set(key,label||`Artículo #${item.product_id}`);
    const requested=lines.find(line=>line.productId===item.product_id&&line.attributeId===(item.attribute_id??0));
    if(requested&&Number.isSafeInteger(item.stock)&&item.stock<requested.qty)allowOutOfStock=true;
   }
   if(!res.has_more)break;
  }
 }
 for(const line of lines){
  const key=`${line.productId}:${line.attributeId}`;
  if(!catalogueNames.has(key))catalogueNames.set(key,`Artículo #${line.productId}`);
 }
 const merchantKeys={PS_SHOP_NAME:'name',PS_SHOP_ADDR1:'address',PS_SHOP_ADDR2:'address2',PS_SHOP_CODE:'postcode',PS_SHOP_CITY:'city',PS_SHOP_PHONE:'phone',PS_SHOP_EMAIL:'email',PS_SHOP_REGISTRATION_NUMBER:'registration'};
 const merchant={name:'',address:'',address2:'',postcode:'',city:'',phone:'',email:'',registration:''};
 try{
  const confRes=await transport.read('configurations',{display:'[id,name,value,id_shop,id_shop_group]','filter[name]':'['+Object.keys(merchantKeys).join('|')+']',limit:'0,500'});
  const rows=list(confRes,'configurations')||[];
  for(const [psName,field] of Object.entries(merchantKeys)){
   const matches=rows.filter(row=>row.name===psName&&([null,'',0,'0',scope.shopId,String(scope.shopId)].includes(row.id_shop)));
   matches.sort((a,b)=>(Number(b.id_shop)===scope.shopId?1:0)-(Number(a.id_shop)===scope.shopId?1:0));
   const raw=matches[0]?.value;
   if(typeof raw==='string'&&raw.trim())merchant[field]=cleanText(raw);
  }
 }catch{}
 if(!merchant.name)merchant.name='Establecimiento';
 const emptyParty=()=>({name:'',email:'',taxId:'',company:'',address:'',address2:'',postcode:'',city:'',phone:'',country:''});
 let customer=emptyParty(),delivery=emptyParty();
 if(customerId!==nativeProfile.counter_customer_id){
  try{
   const directory=await transport.readNativeCustomers({customerId});
   const client=Array.isArray(directory?.items)?directory.items.find(row=>Number(row.id)===customerId):null;
   const addresses=Array.isArray(directory?.addresses)?directory.addresses:[];
   const toParty=addressId=>{
    const addr=addresses.find(row=>Number(row.id)===addressId)||{};
    return {
     name:cleanText([addr.firstname||client?.firstname||'',addr.lastname||client?.lastname||''].filter(Boolean).join(' ')),
     email:cleanText(client?.email||''),
     taxId:cleanText(addr.vat_number||addr.dni||''),
     company:cleanText(addr.company||''),
     address:cleanText(addr.address1||''),
     address2:cleanText(addr.address2||''),
     postcode:cleanText(addr.postcode||''),
     city:cleanText(addr.city||''),
     phone:cleanText(addr.phone||addr.phone_mobile||''),
     country:cleanText(addr.country||'')
    };
   };
   customer=toParty(invoiceAddressId);
   delivery=deliveryAddressId===invoiceAddressId?{...customer}:toParty(deliveryAddressId);
  }catch{}
 }
 return {catalogueNames,allowOutOfStock,documentParties:{merchant,customer,delivery}};
}
export async function budgetQuoteRefreshId(operationId,now=Date.now()){
 need(uuid(operationId)&&Number.isSafeInteger(now)&&now>=0,'TPV_BUDGET_REQUEST_INVALID');
 const hash=await nativeQuoteFingerprint({purpose:'TotusTPV:budget:quote-refresh:1',operationId:operationId.toLowerCase(),window:Math.floor(now/120000)});
 const hex=hash.slice(0,12)+'8'+hash.slice(13,16)+'a'+hash.slice(17,32);
 return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}
/** Non-financial commercial workflow. Quotation identities are separate from
 * cash sessions; conversion will always prepare an ordinary payable cart. */
export function createCommercialBudgetService({rpc,scope,transport,nativeProfile,authorizeCustomer=async()=>{throw Error('TPV_CUSTOMER_CONTEXT_INVALID');}}){
 need(typeof rpc==='function'&&scope?.actorId,'TPV_BUDGET_STORAGE_UNAVAILABLE');scope=structuredClone(scope);nativeProfile=structuredClone(nativeProfile);
 async function result(name,args){const response=await rpc(name,args);if(response?.error)throw Error(/^TPV_[A-Z0-9_]{1,90}$/.test(response.error.message||'')?response.error.message:'TPV_BUDGET_STORAGE_UNAVAILABLE');need(response&&Object.hasOwn(response,'data'),'TPV_BUDGET_STORAGE_UNAVAILABLE');return response.data;}
 const stored=(action,id,data={},selected=scope)=>result('totus_tpv_budgets',{p_action:action,p_scope:selected,p_id:id,p_data:data});
 const transition=(action,id,version)=>{need(uuid(id)&&Number.isSafeInteger(version)&&version>0,'TPV_BUDGET_REQUEST_INVALID');return result('totus_tpv_budget_checkout',{p_action:action,p_scope:scope,p_id:id,p_version:version});};
 return Object.freeze({list:query=>stored('list',null,query||{}),get:id=>{need(uuid(id),'TPV_BUDGET_REQUEST_INVALID');return stored('get',id);},
  open:(id,version)=>transition('open',id,version),cancel:(id,version)=>transition('cancel',id,version),
  async create(operationId,input){
   need(uuid(operationId),'TPV_BUDGET_REQUEST_INVALID');operationId=operationId.toLowerCase();const draft=budgetDraft(input),baseScope={...scope,sessionId:operationId},intentHash=await nativeQuoteFingerprint(draft);
   const prior=await stored('recover',operationId,{intentHash},baseScope);if(prior)return prior;
   need(transport&&nativeProfile?.verified===true&&nativeProfile.configured===true&&/^8\.\d+\.\d+$/.test(String(nativeProfile.native_version||''))&&nativeProfile.shop_id===scope.shopId,'TPV_WORKSTATION_NOT_CONFIGURED');
   const options=await result('totus_tpv_commercial_options',{p_scope:baseScope}),priceLines=draft.lines.filter(line=>line.discount?.kind==='price'),named=draft.lines.filter(line=>line.displayName!==undefined);
   need(!priceLines.length||options?.allowPriceChanges===true,'TPV_PRICE_CHANGE_FORBIDDEN');need(!named.length||options?.allowNameChanges===true,'TPV_LINE_NAME_FORBIDDEN');
   let supportsCommercial=true;
   const products=[...new Set(draft.lines.map(line=>line.productId))];for(let i=0;i<products.length;i+=4)await Promise.all(products.slice(i,i+4).map(async productId=>{
    const c=await transport.readNativeProductCapabilities(productId);need(c?.source==='native-product-capabilities'&&c.product_id===productId&&c.shop_id===scope.shopId,'TPV_NATIVE_COMMERCIAL_QUOTE_UNAVAILABLE');
    if(!(c.commercial_quotes===true&&c.commercial_scope===true&&c.commercial_document_data===true))supportsCommercial=false;
    need(!priceLines.some(line=>productId===line.productId)||c.unit_price_override===true,'TPV_NATIVE_PRICE_CHANGE_UNAVAILABLE');need(!named.some(line=>productId===line.productId)||c.temporary_line_names===true,'TPV_NATIVE_LINE_NAME_UNAVAILABLE');
   }));
   const customerId=draft.customerId??nativeProfile.counter_customer_id,invoiceAddressId=draft.invoiceAddressId??nativeProfile.counter_address_id,deliveryAddressId=draft.deliveryAddressId??invoiceAddressId;
   if(customerId!==nativeProfile.counter_customer_id)await authorizeCustomer();
   const commercialScope=supportsCommercial?baseScope:{...baseScope,commercialBudget:true};
   const legacyContext=supportsCommercial?null:await legacyCommercialContext({transport,scope,nativeProfile,lines:draft.lines,customerId,invoiceAddressId,deliveryAddressId});
   const native=createNativeRequestService({rpc,transport,scope:commercialScope}),cartOperationId=await nativeStepId(operationId,'cart','budget');let quoteOperationId=await nativeStepId(operationId,'quote','budget');
   const verified=record=>{need(record?.status==='verified'&&record.result?.verified===true,'TPV_NATIVE_RESULT_UNCERTAIN');return record.result;};
   const cart=verified(await native.execute({operationId:cartOperationId,command:'cart.prepare',payload:{session_id:commercialScope.sessionId,drawer_id:scope.drawerId,customer_id:customerId,invoice_address_id:invoiceAddressId,delivery_address_id:deliveryAddressId,...(supportsCommercial?{commercial_only:true}:legacyContext.allowOutOfStock?{allow_out_of_stock:true}:{}),
    lines:draft.lines.map(line=>({product_id:line.productId,attribute_id:line.attributeId,quantity:line.qty,...(line.discount?{discount:line.discount}:{}),...(line.displayName?{display_name:line.displayName}:{})})),...(draft.adjustment?{adjustment:draft.adjustment}:{}),...(draft.coupon?{coupon:draft.coupon}:{}),...(draft.note?{sale_note:draft.note}:{})}}));
   if(supportsCommercial)need(cart.commercial_only===true,'TPV_NATIVE_COMMERCIAL_QUOTE_UNAVAILABLE');
   const quote=()=>native.execute({operationId:quoteOperationId,command:'cart.quote',payload:{cart_id:cart.cart_id,...(supportsCommercial?{commercial_only:true}:{})}});
   let quoted=verified(await quote());
   // A prepared quote may outlive the failed Central save. Renew only this
   // non-financial calculation, keeping the commercial cart and budget ID.
   // Concurrent retries in the same window share one durable quote command.
   if(Number.isSafeInteger(quoted.quoted_at)&&quoted.quoted_at+120000<=Date.now()){
    quoteOperationId=await budgetQuoteRefreshId(operationId);quoted=verified(await quote());
   }
   need((quoted.quote?.sale_note_hash??undefined)===await saleNoteHash(draft.note),'TPV_NATIVE_SALE_NOTE_MISMATCH');
   const commercial=await commercialFromNativeQuote({scope:commercialScope,ownedCart:{...commercialScope,commercialOnly:supportsCommercial,cartId:cart.cart_id,customerId,counterCustomerId:nativeProfile.counter_customer_id,invoiceAddressId,deliveryAddressId,currencyId:nativeProfile.currency_id,languageId:nativeProfile.language_id,carrierId:nativeProfile.carrier_id},profile:{...commercialScope,verified:true,nativeVersion:nativeProfile.native_version,quoteLifetimeMs:120000},response:quoted,...(supportsCommercial?{}:{legacyFallback:legacyContext})});
   need(commercial.snapshot.merchant,'TPV_BUDGET_DOCUMENT_INVALID');
   const payload={lines:draft.lines.map(line=>{const item=commercial.snapshot.lines.find(item=>item.productId===line.productId&&item.attributeId===line.attributeId);need(item,'TPV_BUDGET_SNAPSHOT_INVALID');return {...line,label:item.name,originalLabel:item.catalogueName};}),customerId,invoiceAddressId,deliveryAddressId,...(draft.adjustment?{adjustment:draft.adjustment}:{}),...(draft.coupon?{coupon:draft.coupon}:{}),...(draft.note?{note:draft.note}:{})};
   try{return await stored('create',operationId,{intentHash,payload,snapshot:commercial.snapshot,cartOperationId,quoteOperationId,calculationExpiresAt:commercial.calculationExpiresAt,title:draft.title,publicNote:draft.publicNote,validDays:draft.validDays},commercialScope);}
   catch(error){
    // A concurrent retry crossing a renewal window can win with a different
    // valid quote. Return only the original document bound to this same intent.
    if(error.message==='TPV_BUDGET_ALREADY_BOUND'){const saved=await stored('recover',operationId,{intentHash},commercialScope);if(saved)return saved;}
    throw error;
   }
  }
 });
}
