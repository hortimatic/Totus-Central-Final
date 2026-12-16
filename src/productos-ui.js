import {tablePagination} from './table-pagination.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {money as formatEuro,moneyCents} from './utils.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {productDisplayId} from './record-identifiers.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {openProductCreateModal,mountProductOdooInline} from './product-create-modal.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {saveCentralProduct} from './central-product-save.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {centralProductRecord} from './central-product-adapter.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {WEBSITE_CHOICES} from './website-registry.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createCentralProductEditorSession} from './central-product-editor-session.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createCentralProductSyncClient} from './central-product-sync-client.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createCentralProductSyncHistory} from './central-product-sync-history.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createCentralProductCopyUI} from './central-product-copy-ui.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createCategoriesWorkspace} from './product-categories-ui.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createDirectorySession} from './contact-directory-session.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createCentralAttributeSession} from './central-attribute-session.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {chooseCentralStore,rememberCentralStore} from './central-store-data.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createCatalogOfferBatch} from './catalog-offer-batch.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {openAttributeRecord} from './productos-attribute-editor.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createProductMovementsUI} from './productos-movements-ui.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {normalizeProductImage} from './productos-image-editor.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {productCategoryPicker,featureValueSelectors,attributeGroupSelectors} from './productos-relations-ui.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {openTableViewProfiles} from './table-view-profiles.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createAttributesWorkspace} from './productos-attributes-workspace.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {openProductMasters} from './productos-masters-ui.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {openProductQuickEdit} from './productos-quick-edit-ui.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {productBackofficeUrl,saveBackofficeLink,directBackofficeProductUrl,saveAdminBasePath} from './productos-backoffice.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {attachProductTableLayout} from './productos-table-layout.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {adaptProductTexts} from './productos-copy-text.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {showProductDialog} from './productos-dialogs.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {attachProductPhotoPreviews} from './productos-photo-preview.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {enhanceProductSelects} from './productos-controls.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createProductTableEditor} from './productos-table-editor.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {openCatalogPriceBatch} from './catalog-price-batch.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {productGallery,moveProductPhoto,productGalleryDescription} from './productos-gallery.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {productDraftFacts,productHasUnpublishedChanges} from './productos-drafts.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {productCountryTaxRate,productDisplayAmounts,productPriceForMargin,productPurchaseAmounts} from './productos-tax.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {stitchHeader,stitchCatalog,stitchFiche,stitchCopy,stitchSaved,ensureStitchProductFonts} from './productos-stitch-view.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {PRODUCT_COLUMNS,DEFAULT_PRODUCT_COLUMNS,productColumns,productColumnWidths,moveProductColumn,catalogProductKey,productPhoto,filterProductCatalog,sortProductCatalog,productCatalogCsv} from './productos-catalog.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {productStockSummary} from './product-stock-summary.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {readPool} from './read-pool.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {PRODUCT_STORES as REMOTE_PRODUCT_STORES,PRODUCT_SECTIONS,VARIANT_FIELDS,textValue,productInputValue,associationIds,normalizedProduct,matchExactReference,buildProductPlan,bulkVariantSelection,productCopyRedirect,matchVariantInStore} from './productos-core.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {storeConnection} from './prestashop-readonly.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {PRODUCT_WRITE_FIELDS,LOCALIZED_PRODUCT_FIELDS} from './productos-write-contract.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {createProductWizard} from './productos-create-ui.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {esc,pct} from './utils.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {fieldHelp} from './components.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {productDraftStore} from './productos-draft-store.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';
import {productPriceStudy} from './pricing-core.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15';

export const productosWorkspacePage=(workspace='products')=>'<div class="page productos-page"><section id="productosRoot" data-pr-workspace="'+workspace+'" aria-label="'+(workspace==='pricing'?'Precios y ofertas':'Gestión de productos')+'"><p role="status">Cargando Productos…</p></section></div>';
const h=x=>esc(String(x??''));
const btn=(label,action,extra='',disabled=false)=>'<button type="button" class="btn secondary" data-pr-action="'+action+'" '+extra+(disabled?' disabled':'')+'>'+h(label)+'</button>';
const metadata={name:'Nombre',reference:'Referencia',description_short:'Descripción breve',description:'Descripción completa',meta_title:'Título SEO',meta_description:'Descripción SEO',meta_keywords:'Palabras clave',link_rewrite:'URL amigable',price:'Precio',wholesale_price:'Coste',ean13:'EAN',weight:'Peso',id_tax_rules_group:'Regla de impuestos',active:'Activo',visibility:'Visibilidad',isbn:'ISBN',upc:'UPC',mpn:'Referencia del fabricante',condition:'Estado del producto',available_for_order:'Disponible para pedidos',show_price:'Mostrar precio',online_only:'Solo venta online',unit_price_ratio:'Relación precio base / precio unitario',unity:'Unidad de medida',on_sale:'En oferta',ecotax:'Ecotasa',redirect_type:'Tipo de redirección',id_type_redirected:'Destino de redirección',width:'Anchura',height:'Altura',depth:'Profundidad',additional_shipping_cost:'Suplemento de envío',minimal_quantity:'Cantidad mínima',available_date:'Fecha de disponibilidad',location:'Ubicación',low_stock_threshold:'Umbral de pocas existencias',low_stock_alert:'Aviso de pocas existencias',out_of_stock:'Pedidos sin existencias',show_condition:'Mostrar condición',additional_delivery_times:'Tipo de plazo de entrega',delivery_in_stock:'Plazo con existencias',delivery_out_stock:'Plazo sin existencias',available_now:'Etiqueta con existencias',available_later:'Etiqueta sin existencias'};
const text=(v,max=140)=>{const s=textValue(v);return s.length>max?s.slice(0,max)+'…':s;};
const keyFor=(item)=>String(item?.id||item?.draft_key||'');
const validReference=s=>typeof s==='string'&&s.trim().length>0;
export function createProductosUI({rpc,invoke,importSupplierUrl=null,readRemoteImage=null,actor,allowed,canEdit=()=>false,canCreate=canEdit,canDelete=canEdit,canExport=canEdit,tableLayout=null,centralData=null,openCentralEditor=null}){
 let PRODUCT_STORES=centralData?[]:REMOTE_PRODUCT_STORES;
 async function productContext({fresh=false}={}){if(!centralData){const response=await rpc('totus_products_context',{});PRODUCT_STORES=REMOTE_PRODUCT_STORES;return response;}const context=await centralData.context({fresh});PRODUCT_STORES.splice(0,PRODUCT_STORES.length,...context.stores);if(!PRODUCT_STORES.some(s=>s.key===store)){store=chooseCentralStore(actor(),PRODUCT_STORES);catalogScope=store;}return {connections:context.stores.map(s=>({id:s.id,store_key:s.id,revision:1}))};}

 const pricingMode=()=>root?.dataset.prWorkspace==='pricing';
 const draftStorageKey=()=>pricingMode()?'pricing:'+owner:owner;
 const layoutPrefix=()=>pricingMode()?'totus-prices-':'totus-products-';
 const defaultColumns=()=>pricingMode()?['name','reference','store','costTotal','price','gross','marginTotal','margin']:[...DEFAULT_PRODUCT_COLUMNS];
 let standaloneAttributeEditor=null,attributeEditorState={dirty:false,publishing:false},priceBatchBusy=false;
 async function editAttribute(resource,recordId=null,parentId=null,trigger=null){try{const shop=store,generation=epoch,webKey=centralData?storeWebsiteKey(shop):null;
  const canAttr=action=>action==='view'?allowed():action==='create'?canCreate():action==='edit'?canEdit():action==='delete'?canDelete():false;
  const makeSession=()=>{
   if(!centralData)return null;
   const central=createCentralAttributeSession({data:centralData,rpc,actor,can:canAttr});
   if(!webKey)return central;
   const web=createDirectorySession({kind:'atributos',actor,can:canAttr,rpc,invoke});
   let centralEntered=false;
   return {
    async enter(){await web.enter(webKey);try{await central.enter(shop);centralEntered=true;}catch{centralEntered=false;}},
    async read(res,opts){const r=await web.read(res,opts);if(centralEntered)try{await central.read(res,opts);}catch{}return r;},
    async publish(res,id,fields,op='update'){
     const result=await web.publish(res,id,fields,op);
     if(centralEntered&&id&&op!=='create'){try{await central.publish(res,id,fields,op);}catch{}}
     centralData.invalidate(shop);
     return result;
    },
    dispose(){web.dispose();central.dispose();},
    get publishing(){return web.publishing||central.publishing;}
   };
  };
  standaloneAttributeEditor=await openAttributeRecord({root,store:shop,native:!!centralData&&!webKey,storeName:shop=>PRODUCT_STORES.find(s=>s.key===shop)?.name||shop,sessionFactory:makeSession,resource,recordId,parentId,actor,rpc,invoke,trigger,can:canAttr,current:()=>current()&&store===shop&&epoch===generation,onState:next=>{attributeEditorState=next;},onNotice:message=>{if(current()){status=message;render();}},onChanged:async resource=>{catalogCache.delete(shop);centralData?.invalidate(shop);attributeGroups.delete(shop);for(const map of [attributeNames,attributeValues])for(const key of map.keys())if(key.startsWith(shop+'|'))map.delete(key);for(const catalog of ['product_options','product_option_values','product_features','product_feature_values'])createWizard.invalidateCatalog(shop,catalog);organization=null;attributesUI.invalidate();if(mode==='atributos')await attributesUI.refresh();}});}catch(error){if(current()){status=error.message;render();}}}

 const draftsByShop=new Map(),draftsByProduct=new Map(),attributeNames=new Map(),attributeValues=new Map(),attributeGroups=new Map(),productLanguages=new Map();
 let draftPhotos=[],publicationScope='all',requestedProduct=null,requestedCopy=null,requestedPriceQuery=null,openPrices=false;
 let organization=null,galleryDraft={},inlineStage=false,directLanguage='',operationHistory=[];
 let copyQueue=[],catalogViews=[],catalogViewName='';
 let storageReady=false,storageQueue=Promise.resolve(),storageError=null;
 let priceOptions={vat:'21',re:'5.2',discount:'0'};
 let catalogScope='',catalogMore=new Map(),catalogMeta=new Map();
 let catalogTaxContext={countries:[],rules:[],taxes:[]};
 const catalogKey=p=>catalogProductKey(p,store);
 let loadedCatalogScope='',catalogSort={field:'date_add',direction:'desc'};
 let catalogColumns=[...DEFAULT_PRODUCT_COLUMNS],catalogSelected=new Set(),catalogFilters={category:'',brand:'',active:''},catalogCategories=[],catalogBrands=[],catalogStock=new Map(),editorSection='general';
 let productPickerQuery='',productPickerPage=0,productPickerCollapsed=true,productPickerRenderCap=250,productPickerSort={field:'date_add',direction:'desc'},productPickerFilters={category:'',brand:'',active:'',store:''};
 let copyTargetStore='',localCopyStock=false,destSearchQuery='',destCatalogByStore=new Map(),destLinksByStore=new Map(),destLoading=new Set(),webConnections=null,localCopyResults=new Map(),destCategoryByStore=new Map();
 let listSize=20,listPage=0,parallelSection='general',bulkField='price',bulkValue='',bulkItems=[],bulkConfirm='';
 let layoutLoadedKey='';
 let photoCleanup=()=>{},controlsCleanup=()=>{},layoutCleanup=()=>{};let columnWidths={},layoutSaveState='',layoutQueue=Promise.resolve(),layoutVersion=0,replacingDOM=false,renderAfterResize=false;
 let root=null,owner=null,epoch=0,mode='catalogo',store='',pending=false,status='Selecciona una tienda y consulta su catálogo.',connections=[],rows=[],hasMore=false,page=0,query='',record=null,variants=[],fields=new Set(),overrides={},variantFields=new Map(),variantOverrides=new Map(),targets=new Set(),comparison=new Map(),preview=[],selection=new Set(),targetOverrides=new Map(),preflight=new Map(),targetRaw=new Map(),targetLanguages=new Map(),targetIds=new Map(),variantPreflight=new Map();
 const storeWebsiteKey=shop=>{if(!centralData)return shop;const site=WEBSITE_CHOICES.find(w=>(w.business_id===shop||w.key===shop)&&w.status==='active');return site?site.key:null;};
 const isLocalCopyTarget=shop=>!!centralData&&(!storeWebsiteKey(shop)||shop===store);
 const resolveCopyTarget=()=>{if(copyTargetStore&&PRODUCT_STORES.some(s=>s.key===copyTargetStore)&&(centralData||copyTargetStore!==store))return copyTargetStore;const other=PRODUCT_STORES.find(s=>s.key!==store)?.key||store||'';copyTargetStore=other;return other;};
 const connection=shop=>storeConnection(connections,shop);
 const catalogCache=new Map();let cacheOwner=null;
 const creationMetadata=new Map();
 const shopRecords=new Map(),editRequests=new Map(),editConfirm=new Map();
 const ready=shop=>{if(centralData)return PRODUCT_STORES.some(s=>s.key===shop);const c=connection(shop);return !!c&&c.enabled&&c.configured&&c.verified_revision===c.revision&&c.real_data_authorized===true;};
 const current=()=>!!root?.isConnected&&owner===actor()&&allowed()&&root.dataset.prEpoch===String(epoch);
 const inlineDrafts=new Map();
 let inlineCard=null;
 function captureInlineDraft(){
  if(!inlineCard)return;
  const {card,key}=inlineCard;
  const draft=card.getProductDraft();
  if(draft)inlineDrafts.set(key,draft);else inlineDrafts.delete(key);
 }
 const stateSnapshot=()=>({store,mode,record:record?.id||null});
 const movementsUI=createProductMovementsUI({invoke:(...args)=>invokeShop(...args),rpc,actor,canExport:()=>canExport()});
 const tableEditor=createProductTableEditor({invoke:(shop,action,args)=>invokeShop(shop,action,args),canEdit,onSaved:(shop,item)=>{operationHistory.push({shop,kind:'Edición rápida',id:String(item.id),parent_id:String(item.id),at:new Date().toISOString(),request:tableEditor.rows.get(shop+'|'+item.id)?.request?.request_id||'',changes:tableEditor.rows.get(shop+'|'+item.id)?.prepared?.review||[]});const i=rows.findIndex(p=>catalogKey(p)===shop+'|'+item.id);if(i>=0)rows[i]={...item,__store:shop};if(store===shop&&String(record?.id)===String(item.id)){record=item;shopRecords.set(shop,item);}}});
 const createWizard=createProductWizard({readCreationCategories:centralData?async(shop,args)=>{
  if(!storeWebsiteKey(shop))throw Error('La tienda no tiene una web conectada.');
  const categories=await centralData.auxiliary(shop,'categories');
  const start=args.page*args.page_size;
  return {resource:'categories',rows:categories.slice(start,start+args.page_size),possibly_more:start+args.page_size<categories.length};
 }:null,invoke:(shop,action,args)=>(centralData&&storeWebsiteKey(shop)?invokeWebBridge(shop,action,args):invokeShop(shop,action,args)),canEdit:()=>canEdit()||canCreate()||canDelete(),onProgress:async message=>{status=message;persistDraft();await storageQueue;if(storageError)throw storageError;if(current())render();}});
 const offerBatch=createCatalogOfferBatch({invoke:(...args)=>invokeShop(...args),canEdit,current,persist:async()=>{persistDraft();await storageQueue;if(storageError)throw storageError;}});
 const snapshotDraft=()=>({savedAt:Date.now(),offerBatch:offerBatch.snapshot(),draftPhotos,publicationScope,operationHistory,inlineStage,directLanguage,tableEdits:tableEditor.snapshot(),organization,galleryDraft,copyQueue,editorSection,catalogScope,store,mode,parallelSection,bulkField,bulkValue,bulkItems,bulkConfirm,record,variants,fields,overrides,variantFields,variantOverrides,targets,comparison,preview,targetOverrides,preflight,targetRaw,targetLanguages,targetIds,variantPreflight,shops:shopRecords,editRequests,editConfirm,wizard:createWizard.snapshot()});
 const persistDraft=()=>{if(!storageReady||!owner)return;const key=draftStorageKey(),value=record||tableEditor.rows.size||offerBatch.snapshot().length||draftsByShop.size||draftsByProduct.size||copyQueue.length?structuredClone({...snapshotDraft(),shopDrafts:[...draftsByShop],productDrafts:[...draftsByProduct]}):null;storageError=null;storageQueue=storageQueue.catch(()=>{}).then(()=>productDraftStore(key,value)).catch(error=>{storageError=error||Error('Borrador local no disponible');if(current())status='No se ha podido conservar el borrador local. No cierres esta pestaña hasta comprobar las operaciones pendientes.';});};
 function restoreDraft(d,{restoreTable=false}={}){
  if(!d||!PRODUCT_STORES.some(s=>s.key===d.store)||!d.record&&!d.tableEdits?.length&&!d.offerBatch?.length&&!d.shopDrafts?.length&&!d.productDrafts?.length&&!d.copyQueue?.length)return false;
  if(Array.isArray(d.productDrafts)){draftsByProduct.clear();for(const [key,value]of d.productDrafts)draftsByProduct.set(key,value);}
  copyQueue=Array.isArray(d.copyQueue)?d.copyQueue:copyQueue;
  if(Array.isArray(d.shopDrafts)){draftsByShop.clear();for(const [shop,value]of d.shopDrafts)if(PRODUCT_STORES.some(s=>s.key===shop))draftsByShop.set(shop,value);}
  editorSection=d.editorSection||'general';catalogScope=d.catalogScope==='both'||PRODUCT_STORES.some(s=>s.key===d.catalogScope)?d.catalogScope:d.store;
  operationHistory=Array.isArray(d.operationHistory)?d.operationHistory:[];inlineStage=d.inlineStage===true;directLanguage=d.directLanguage||'';
  if(restoreTable){tableEditor.restore(d.tableEdits||[]);offerBatch.restore(d.offerBatch||[]);}organization=d.organization||null;galleryDraft=d.galleryDraft||{};
  draftPhotos=d.draftPhotos||[];publicationScope=d.publicationScope||'all';
  ({store,mode,parallelSection,bulkField,bulkValue,bulkItems,bulkConfirm,record,variants,fields,overrides,variantFields,variantOverrides,targets,comparison,preview,targetOverrides,preflight,targetRaw,targetLanguages,targetIds,variantPreflight}=d);
  for(const [map,values] of [[shopRecords,d.shops],[editRequests,d.editRequests],[editConfirm,d.editConfirm]]){map.clear();for(const [key,value] of values||[])map.set(key,value);}
  if(mode==='encargo')mode='catalogo';
  createWizard.restore(d.wizard);return true;
 }
 const invalidate=()=>{for(const [shop,item]of targetRaw)if(item.__copyCompleted){delete item.__copyCompleted;createWizard.forgetCompleted(shop);comparison.delete(shop);}const retained=new Set([...comparison.keys()].filter(shop=>createWizard.hasAttempted(shop)||createWizard.result(shop)));preview=preview.filter(plan=>retained.has(plan.store));for(const shop of comparison.keys())if(!retained.has(shop))comparison.delete(shop);preflight.clear();variantPreflight.clear();createWizard.invalidate();};
 function syncWizardTextControls(el){
  const scope=el.closest('.prd-creation');if(!scope)return;
  const shop=el.dataset.prCreateStore||el.dataset.prCreateConfirm||el.dataset.prCreateRetryConfirm||scope.querySelector('[data-pr-dest]')?.dataset.prDest,plan=comparison.get(shop);if(!plan)return;
  const key=button=>JSON.stringify(['prAction','prDest','prStageRow','prStageTab','prStageKind'].map(name=>button.dataset[name]||''));
  const template=document.createElement('template');template.innerHTML=createWizard.render(plan,{...record,__sourceStore:store});
  const controls=new Map([...template.content.querySelectorAll('button[data-pr-action]')].map(button=>[key(button),button]));
  for(const button of scope.querySelectorAll('button[data-pr-action]')){const next=controls.get(key(button));button.disabled=pending||!next||next.disabled;}
  if(!el.matches('[data-pr-create-confirm],[data-pr-create-retry-confirm],[data-pr-stage-remove-confirm]')){
   scope.querySelectorAll('.prd-api-ok').forEach(note=>note.remove());
   if(!template.content.querySelector('.prd-create-confirm'))scope.querySelector('.prd-create-confirm')?.setAttribute('hidden','');
  }
  persistDraft();
 }
 function resetDraft(){
  movementsUI.dispose();
  organization=null;galleryDraft={};draftPhotos=[];publicationScope='all';inlineStage=false;directLanguage='';operationHistory=[];shopRecords.clear();editRequests.clear();editConfirm.clear();bulkItems=[];bulkConfirm='';record=null;variants=[];fields=new Set();overrides={};variantFields.clear();variantOverrides.clear();selection.clear();targetOverrides.clear();targetRaw.clear();targetLanguages.clear();targetIds.clear();localCopyResults.clear();destCategoryByStore.clear();destSearchQuery='';createWizard.reset();invalidate();
 }
 function sectionTitle(section){return ({general:'Información y descripción',precios:'Precios e impuestos',seo:'SEO',transporte:'Transporte',inventario:'Disponibilidad',organizacion:'Organización'})[section]||section;}
 function fieldControl(field,value,attrs,disabled=false){
  const enums={redirect_type:[['404','Sin redirección (404)'],['301-product','Producto · permanente (301)'],['302-product','Producto · temporal (302)'],['301-category','Categoría · permanente (301)'],['302-category','Categoría · temporal (302)']],active:[['0','Inactivo'],['1','Activo']],available_for_order:[['0','No permitir compra'],['1','Permitir compra']],show_price:[['0','Ocultar precio'],['1','Mostrar precio']],online_only:[['0','No'],['1','Sí']],on_sale:[['0','No'],['1','Sí']],show_condition:[['0','No'],['1','Sí']],low_stock_alert:[['0','No'],['1','Sí']],visibility:[['both','Catálogo y búsqueda'],['catalog','Solo catálogo'],['search','Solo búsqueda'],['none','Oculto']],condition:[['new','Nuevo'],['used','Usado'],['refurbished','Reacondicionado']],additional_delivery_times:[['0','Sin plazo'],['1','Plazo general'],['2','Plazo específico']],out_of_stock:[['0','Denegar pedidos'],['1','Permitir pedidos'],['2','Preferencia de la tienda']]};
  const locked=disabled?' disabled':'';
  if(enums[field])return '<select '+attrs+locked+'><option value="">Sin indicar</option>'+enums[field].map(([id,label])=>'<option value="'+id+'" '+(String(value)===id?'selected':'')+'>'+label+'</option>').join('')+'</select>';
  return ['description','description_short','meta_description'].includes(field)?'<textarea '+attrs+' rows="4"'+locked+'>'+h(value)+'</textarea>':'<input '+attrs+' value="'+h(value)+'"'+locked+'>';
 }
 function showField(field,selectable=true){
  const value=Object.prototype.hasOwnProperty.call(overrides,field)?overrides[field]:textValue(record?.[field]);
  return '<label class="prd-field" data-pr-selected="'+(fields.has(field)?'1':'0')+'"><span>'+(selectable?'<input type="checkbox" data-pr-field="'+h(field)+'" '+(fields.has(field)?'checked':'')+'>':'')+'<b>'+h(metadata[field]||field)+'</b>'+fieldHelp(metadata[field]||field,'Selecciona este campo para incluirlo en la propuesta. Precio y coste se expresan sin impuestos; las categorías y relaciones se verifican en la tienda de destino.')+'</span>'+fieldControl(field,value,'data-pr-value="'+h(field)+'"',selectable&&!fields.has(field))+'</label>';
 }

 function priceHelp(){return '<p class="prd-note">PrestaShop utiliza precio base de producto sin impuestos y, en cada combinación, un impacto de precio. No es necesariamente el PVP final. No se cambia el stock desde esta pantalla.</p>';}
 function priceStudy(){
  const value=field=>Object.prototype.hasOwnProperty.call(overrides,field)?overrides[field]:textValue(record?.[field]);
  const study=productPriceStudy({saleNet:value('price'),costNet:value('wholesale_price'),...priceOptions});
  const euro=value=>formatEuro(value),pct=value=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(value)+' %';
  return '<section class="card card-pad prd-price-study"><h3>Estudio de precio</h3><p>Cálculo compartido con Precio. Estos porcentajes son de simulación: no sustituyen el grupo de impuestos elegido en PrestaShop. El coste recuperado de la tienda es orientativo.</p><div class="prd-fields-grid">'+[['vat','IVA de compra y venta (%)'],['re','Recargo de equivalencia de compra (%)'],['discount','Descuento simulado (%)']].map(([key,label])=>'<label class="prd-field"><b>'+label+'</b><input inputmode="decimal" data-pr-price-option="'+key+'" value="'+h(priceOptions[key])+'"></label>').join('')+'</div>'+(study?'<dl class="prd-price-results"><div><dt>Venta sin impuestos</dt><dd>'+euro(study.saleNet)+'</dd></div><div><dt>Venta con impuestos</dt><dd>'+euro(study.finalSale)+'</dd></div><div><dt>Coste de compra con IVA y recargo</dt><dd>'+euro(study.costReal)+'</dd></div><div><dt>Margen sin impuestos</dt><dd>'+euro(study.netMargin)+' · '+pct(study.netMarginPct)+'</dd></div><div><dt>Margen con recargo de equivalencia</dt><dd>'+euro(study.margin)+' · '+pct(study.marginPct)+'</dd></div></dl>':'<p role="status">Completa precio de venta sin impuestos, coste y porcentajes válidos para calcular el margen.</p>')+'</section>';
 }
 function variantsPanel(){
  if(!record)return empty('Selecciona un producto','Puedes gestionar y comparar cada variación de forma independiente.');
  const add=btn('Añadir variación de borrador','new-variant','','');
  return '<section class="card card-pad"><div class="prd-heading"><div><h3>Variaciones</h3><p>Cada combinación mantiene su ID o identificador temporal, referencia y atributos propios.</p></div>'+add+'</div>'+priceHelp()+(!variants.length?empty('Sin combinaciones cargadas','Si el producto tiene combinaciones, ábrelo desde el catálogo para leerlas.'):variants.map(v=>{
   const id=keyFor(v),chosen=variantFields.get(id)||new Set(),override=variantOverrides.get(id)||{};
   return '<details class="prd-variant" data-pr-variant="'+h(id)+'"><summary><b>'+h(text(v.reference)||'Sin referencia')+'</b><small>ID '+h(v.id||'borrador')+' · atributos '+h(associationIds(v,'product_option_values').join(', ')||'sin verificar')+'</small><span>'+chosen.size+' campos seleccionados</span></summary><div class="prd-variant-fields">'+VARIANT_FIELDS.map(field=>'<label><span><input type="checkbox" data-pr-vfield="'+h(field)+'" data-pr-vid="'+h(id)+'" '+(chosen.has(field)?'checked':'')+'> '+h(metadata[field]||field)+'</span><input data-pr-vvalue="'+h(field)+'" data-pr-vid="'+h(id)+'" value="'+h(Object.prototype.hasOwnProperty.call(override,field)?override[field]:textValue(v[field]))+'" '+(!chosen.has(field)?'disabled':'')+'></label>').join('')+'</div></details>';
  }).join(''))+'</section>';
 }
 function empty(title,description){return '<div class="prd-empty"><h3>'+h(title)+'</h3><p>'+h(description)+'</p></div>';}

 function displayStatus(value){return String(value||'').replace(/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}/gi,id=>{
  const shop=PRODUCT_STORES.find(s=>s.key===id);if(shop)return shop.label;
  const product=record?.id===id?record:rows.find(p=>p.id===id);return product?productDisplayId(product):id;
 });}
 const lookupCache=new WeakMap();
 const nameMapFor=list=>{if(!Array.isArray(list)||!list.length)return null;let m=lookupCache.get(list);if(!m){m=new Map(list.map(x=>[String(x.id),textValue(x.name)]));lookupCache.set(list,m);}return m;};
 function catalogValue(p,key){
  if(key==='id')return productDisplayId(p);
  if(p.__central&&key==='gross')return p.__grossCents===null?'Sin precio':moneyCents(p.__grossCents);
  if(p.__central&&key==='price')return formatEuro(p.price);
  if(p.__central&&key==='variants')return p.__native.variants.length;

  const money=v=>v===undefined||v===null||v===''?'—':formatEuro(v);
  if(key==='creator')return creationMetadata.has(catalogKey(p))?creationMetadata.get(catalogKey(p))||'No registrado':'Sin consultar';
  if(key==='date_add'||key==='date_upd'){const v=textValue(p[key]),m=v.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}:\d{2}:\d{2})/);return m?m[3]+'/'+m[2]+'/'+m[1]+' '+m[4]:'No registrada';}
  if(key==='brand'){const m=nameMapFor(catalogMeta.get(p.__store||store)?.brands||catalogBrands);return (m&&m.get(String(p.id_manufacturer)))||(p.id_manufacturer&&p.id_manufacturer!=='0'?'Marca #'+p.id_manufacturer:'—');}
  if(key==='supplier'){const m=nameMapFor(catalogMeta.get(p.__store||store)?.suppliers||[]);return (m&&m.get(String(p.id_supplier)))||(p.id_supplier&&p.id_supplier!=='0'?'Proveedor #'+p.id_supplier:'—');}
  if(key==='category'){const m=nameMapFor(catalogMeta.get(p.__store||store)?.categories||catalogCategories);return (m&&m.get(String(p.id_category_default)))||(p.id_category_default?'Categoría #'+p.id_category_default:'—');}
  if(key==='store')return PRODUCT_STORES.find(s=>s.key===(p.__store||store)).label;
  if(key==='gross'||key==='margin'){const a=productDisplayAmounts(p,(p.__central&&Number.isInteger(p.__taxBasisPoints)?p.__taxBasisPoints/100:productCountryTaxRate(p.id_tax_rules_group,catalogMeta.get(p.__store||store)?.tax||catalogTaxContext)));return key==='gross'?(a.gross===null?'Sin verificar':money(a.gross)):(a.marginPct===null?'—':pct(a.marginPct));}
  if(key==='marginTotal'){const rate=(p.__central&&Number.isInteger(p.__taxBasisPoints)?p.__taxBasisPoints/100:productCountryTaxRate(p.id_tax_rules_group,catalogMeta.get(p.__store||store)?.tax||catalogTaxContext)),purchase=productPurchaseAmounts(p.wholesale_price,rate,priceOptions.re),sale=productDisplayAmounts(p,rate);return purchase.total===null||sale.gross===null?'Sin verificar':money(sale.gross-purchase.total);}
  if(key==='costVat'||key==='costTotal'){const rate=(p.__central&&Number.isInteger(p.__taxBasisPoints)?p.__taxBasisPoints/100:productCountryTaxRate(p.id_tax_rules_group,catalogMeta.get(p.__store||store)?.tax||catalogTaxContext)),a=productPurchaseAmounts(p.wholesale_price,rate,priceOptions.re);return a[key==='costVat'?'withVat':'total']===null?'Sin verificar':money(a[key==='costVat'?'withVat':'total']);}
  if(key==='cost')return money(p.wholesale_price);if(key==='price')return money(p.price);
  if(key==='variants')return associationIds(p,'combinations').length;
  if(key==='stock')return catalogStock.has(catalogKey(p))?catalogStock.get(catalogKey(p)):'Sin consultar';
  if(key==='active'){
   if(p.__native?.is_draft===true||p.__native?.details?.draftOnly===true)return 'Borrador';
   const hasWeb=/^[1-9]\d{0,14}$/.test(String(p.__sourceProductId||p.__native?.source_id||''));
   const isActive=String(p.active)==='1';
   if(hasWeb)return isActive?'Publicado en web · Activo':'Publicado en web · Inactivo';
   return isActive?'Activado (sin web)':'Borrador (sin web)';
  }
  return textValue(p[key])||'—';
 }
 function visibleCatalog(){if(!query.trim()&&!catalogFilters.category&&!catalogFilters.brand&&catalogFilters.active==='')return sortedCatalogRows();return filterProductCatalog(sortedCatalogRows(),{query,...catalogFilters});}
 async function changeCatalogSort(field,direction){if(!PRODUCT_COLUMNS.some(([key])=>key===field)||field==='image')return;catalogSort={field,direction:direction==='asc'?'asc':'desc'};listPage=0;if(hasMore){++prefetchVersion;let reads=0;while(hasMore){if(++reads>1000)throw Error('No se ha podido completar el catálogo para ordenar todos los resultados.');await loadCatalog(true,{stock:false});}}await loadCatalogStock();}
 function saveCatalogPreferences(){++layoutVersion;const key=owner,snapshot={columns:[...catalogColumns],widths:{...columnWidths},views:structuredClone(catalogViews),viewName:catalogViewName};try{localStorage.setItem(layoutPrefix()+'columns:'+key,JSON.stringify(catalogColumns));localStorage.setItem(layoutPrefix()+'widths:'+key,JSON.stringify(columnWidths));localStorage.setItem(layoutPrefix()+'views:'+key,JSON.stringify(catalogViews));layoutSaveState='Guardado en este equipo.';}catch{layoutSaveState='No se pudo guardar en este equipo.';}if(tableLayout&&!pricingMode()){layoutSaveState='Guardando en tu cuenta…';layoutQueue=layoutQueue.catch(()=>{}).then(async()=>{if(actor()!==key)return;await tableLayout.save(snapshot,key);if(actor()===key){layoutSaveState='Guardado automáticamente en tu cuenta.';const label=root?.querySelector('[data-pr-layout-status]');if(label)label.textContent=layoutSaveState;}}).catch(()=>{if(actor()===key){layoutSaveState='Guardado local. Sincronización pendiente: pulsa Guardar distribución.';const label=root?.querySelector('[data-pr-layout-status]');if(label)label.textContent=layoutSaveState;}});}}
 function moveCatalogColumn(key,index){catalogColumns=moveProductColumn(catalogColumns,key,index);saveCatalogPreferences();render();}

 function savedDraftCards(){const saved=new Map(draftsByProduct);if(record)saved.set(store+'|'+(record.id||record.draft_key||'new'),snapshotDraft());return [...saved].map(([key,d])=>({key,shop:PRODUCT_STORES.find(s=>s.key===d.store)?.label||d.store,id:d.record?.id||'',displayId:d.record?productDisplayId(d.record):'',name:textValue(d.overrides?.name??d.record?.name),reference:textValue(d.overrides?.reference??d.record?.reference),changes:d.fields?.size||0,...productDraftFacts(d)}));}
 let sortedCacheKey='',sortedCacheRows=[];
 function sortedCatalogRows(){const key=JSON.stringify([rows.length,catalogSort.field,catalogSort.direction,catalogScope,priceOptions.re]);if(sortedCacheRows.length===rows.length&&sortedCacheKey===key&&rows[0]===sortedCacheRows[0]&&rows[rows.length-1]===sortedCacheRows[sortedCacheRows.length-1])return sortedCacheRows;sortedCacheKey=key;sortedCacheRows=sortProductCatalog(rows,catalogSort,catalogValue);return sortedCacheRows;}
 function catalog(){
  const filtered=visibleCatalog(),pages=Math.max(1,Math.ceil(filtered.length/listSize));listPage=Math.min(listPage,pages-1);
  const metaOptions=kind=>catalogScope==='both'?PRODUCT_STORES.flatMap(shop=>(catalogMeta.get(shop.key)?.[kind]||[]).map(r=>[shop.key+'|'+r.id,shop.label+' · '+textValue(r.name)])):(()=>{const list=(kind==='brands'?catalogBrands:catalogCategories).map(r=>[r.id,textValue(r.name)]);if(kind==='categories'&&!list.some(([,name])=>/^inicio$/i.test(String(name).trim())))list.unshift(['2','Inicio']);return list;})();
  const sorted=sortedCatalogRows();
  return stitchCatalog({stores:centralData?PRODUCT_STORES:undefined,central:!!centralData,pricingMode:pricingMode(),backendLink:p=>productBackofficeUrl(p,p.__store||store,owner),canDelete:canDelete(),canCreate:canCreate(),canExport:canExport(),canEdit:canEdit(),activeKey:record?.id?store+'|'+record.id:'',tableEdits:tableEditor.rows,purchaseSurcharge:priceOptions.re,offerPending:offerBatch.pending(),views:catalogViews,viewName:catalogViewName,columnWidths,layoutStatus:layoutSaveState,store:catalogScope,sort:catalogSort,rows:filtered,totalRows:sorted.length,columns:catalogColumns,selected:catalogSelected,query,filters:catalogFilters,brands:metaOptions('brands'),categories:metaOptions('categories'),page:listPage,size:listSize,hasMore,pending,ready:catalogScope==='both'?PRODUCT_STORES.length>0&&PRODUCT_STORES.every(s=>ready(s.key)):ready(store),value:catalogValue,photo:p=>photo(p,p.__store||store),rowKey:catalogKey});
 }

 function photo(p,shop,cls='prd-thumb'){
  const url=productPhoto(p,shop),label=text(p?.name)||'Producto';
  const isPicker=cls==='prd-picker-thumb';
  if(!url?.startsWith('data:image/')&&(p?.__hasLocalImage||p?.__native?.has_local_image)&&p?.id&&shop&&typeof centralData?.productImages==='function')return '<span class="'+cls+' prd-photo-loading" data-pr-local-photo="'+h(p.id)+'" data-pr-local-shop="'+h(shop)+'" data-pr-local-cls="'+h(cls)+'" data-pr-local-alt="'+h(label)+'" data-pr-local-fallback="'+h(url||'')+'" aria-label="Cargando imagen">…</span>';
  if(url)return '<img class="'+cls+'" src="'+h(url)+'" alt="'+h(label)+'" loading="lazy" onerror="this.outerHTML=\'<span class=&quot;'+cls+' prd-no-photo&quot; aria-label=&quot;Sin imagen&quot;>Sin imagen</span>\'">';
  return isPicker?'<span class="prd-picker-no-photo">Sin foto</span>':'<span class="'+cls+' prd-no-photo" aria-label="Sin imagen">Sin imagen</span>';
 }
 function hydrateLocalProductPhotos(host){
  if(!host||typeof centralData?.productImages!=='function')return;
  const nodes=[...host.querySelectorAll('[data-pr-local-photo]')];
  if(!nodes.length)return;
  const generation=epoch,byShop=new Map();
  for(const node of nodes){
   const shop=node.dataset.prLocalShop,id=node.dataset.prLocalPhoto;
   if(!shop||!id)continue;
   if(!byShop.has(shop))byShop.set(shop,new Set());
   byShop.get(shop).add(id);
  }
  const replaceWithEmpty=node=>{
   if(!node.isConnected)return;
   const cls=node.dataset.prLocalCls||'prd-thumb',isPicker=cls==='prd-picker-thumb';
   const empty=document.createElement('span');
   empty.className=isPicker?'prd-picker-no-photo':cls+' prd-no-photo';
   empty.setAttribute('aria-label','Sin imagen');
   empty.textContent=isPicker?'Sin foto':'Sin imagen';
   node.replaceWith(empty);
  };
  const replaceWithImage=(node,url,fallBackOnError=true)=>{
   const img=document.createElement('img'),cls=node.dataset.prLocalCls||'prd-thumb';
   img.className=cls;img.src=url;img.alt=node.dataset.prLocalAlt||'Producto';img.loading='lazy';
   img.addEventListener('error',()=>{
    const empty=document.createElement('span'),isPicker=cls==='prd-picker-thumb';
    empty.className=isPicker?'prd-picker-no-photo':cls+' prd-no-photo';
    empty.setAttribute('aria-label','Sin imagen');
    empty.textContent=isPicker?'Sin foto':'Sin imagen';
    const fallback=node.dataset.prLocalFallback;
    if(fallBackOnError&&fallback&&fallback!==url){img.src=fallback;img.addEventListener('error',()=>img.replaceWith(empty),{once:true});}
    else img.replaceWith(empty);
   },{once:true});
   node.replaceWith(img);
  };
  const refreshPreviews=()=>{photoCleanup();photoCleanup=attachProductPhotoPreviews(root);};
  for(const [shop,idSet]of byShop){
   const ids=[...idSet];
   void centralData.productImages(shop,ids).then(map=>{
    if(!current()||epoch!==generation)return;
    for(const r of rows){
     if((r.__store||store)!==shop||!idSet.has(String(r.id)))continue;
     const url=map?.[r.id];
     if(url){r.image_url=url;r.__hasLocalImage=false;if(r.__native){r.__native.image_url=url;r.__native.has_local_image=false;}}
     else{r.__hasLocalImage=false;if(r.__native)r.__native.has_local_image=false;}
    }
    if(root!==host)return;
    let hydrated=false;
    for(const node of host.querySelectorAll('[data-pr-local-photo]')){
     if(node.dataset.prLocalShop!==shop)continue;
     const id=node.dataset.prLocalPhoto;
     if(!idSet.has(id))continue;
     const url=map?.[id]||node.dataset.prLocalFallback;
     if(url){
      replaceWithImage(node,url);
      hydrated=true;
     }else replaceWithEmpty(node);
    }
    if(hydrated&&current()&&root===host)refreshPreviews();
   }).catch(()=>{
    if(!current()||epoch!==generation||root!==host)return;
    let hydrated=false;
    for(const node of host.querySelectorAll('[data-pr-local-photo]')){
     if(node.dataset.prLocalShop!==shop||!idSet.has(node.dataset.prLocalPhoto))continue;
     if(node.dataset.prLocalFallback){replaceWithImage(node,node.dataset.prLocalFallback,false);hydrated=true;}
     else replaceWithEmpty(node);
    }
    if(hydrated)refreshPreviews();
   });
  }
 }

 function rawPanel(){
  if(!organization?.catalog?.product_features||organization.store!==store||organization.id!==String(record.id))return '<button type="button" data-pr-action="organization-load" class="px-space-md py-space-sm rounded bg-primary-container text-on-primary font-label-md text-label-md">Editar categorías, marca, proveedor e impuestos</button>';
  const c=organization.catalog;
  const select=(key,title,rows)=>'<label class="flex flex-col gap-space-xs"><span class="font-label-md text-label-md">'+h(title)+fieldHelp(title,'Selecciona el registro real de esta tienda y guarda los cambios de organización para sincronizarlo.')+'</span><select data-pr-org="'+key+'"><option value="0">Sin asignar</option>'+rows.map(row=>'<option value="'+h(row.id)+'" '+(String(row.id)===organization.fields[key]?'selected':'')+'>'+h(textValue(row.name))+'</option>').join('')+'</select></label>';
  const multiple=(kind,title,rows,selected)=>'<label class="flex flex-col gap-space-xs"><span class="font-label-md text-label-md">'+h(title)+'</span><select multiple size="5" data-pr-org-list="'+kind+'">'+rows.map(row=>'<option value="'+h(row.id)+'" '+(selected.includes(String(row.id))?'selected':'')+'>'+h(textValue(row.name))+'</option>').join('')+'</select></label>';
  return '<div class="prd-relation-actions"><button type="button" data-pr-action="masters" data-pr-resource="manufacturers">Gestionar marcas</button><button type="button" data-pr-action="masters" data-pr-resource="suppliers">Gestionar proveedores</button></div><div class="prd-fields-grid">'+select('id_manufacturer','Marca',c.manufacturers)+select('id_supplier','Proveedor principal',c.suppliers)+select('id_tax_rules_group','Grupo de impuestos',c.tax_rule_groups)+'</div>'+productCategoryPicker(organization)+featureValueSelectors(organization,{canCreate:canCreate(),pending})+'<div class="prd-fields-grid">'+multiple('tags','Etiquetas',c.tags,organization.tags)+multiple('related','Productos relacionados',c.related_products,organization.related)+'<label class="prd-field"><b>Añadir relacionado por referencia exacta</b><input data-pr-org-related value="'+h(organization.relatedReference||'')+'"><button type="button" data-pr-action="organization-related">Buscar y añadir relacionado</button></label></div><button type="button" data-pr-action="organization-review" class="btn primary">Revisar y sincronizar organización</button>';
 }
 async function loadOrganization(){
  if(!record)throw Error('Crea o selecciona un producto.');const catalog={};
  for(const resource of ['manufacturers','suppliers','tax_rule_groups','categories','tags','product_features','product_feature_values']){const all=[],seen=new Set();for(let page=0;;page++){const data=await invokeShop(store,'prestashop_read',{resource,page,page_size:100});if(!Array.isArray(data.rows))throw Error('No se pudo consultar '+resource+'.');for(const row of data.rows){if(seen.has(String(row.id)))throw Error('El catálogo contiene duplicados.');seen.add(String(row.id));all.push(row);}if(!data.possibly_more)break;if(!data.rows.length||page>=1000)throw Error('Catálogo auxiliar incompleto.');}catalog[resource]=all;}
  organization={store,id:String(record.id),catalog,fields:Object.fromEntries(['id_manufacturer','id_supplier','id_tax_rules_group','id_category_default'].map(k=>[k,String(overrides[k]??record[k]??'0')])),categories:associationIds(record,'categories'),tags:associationIds(record,'tags'),related:associationIds(record,'accessories'),features:(Array.isArray(record.associations?.product_features)?record.associations.product_features:[]).map(f=>({feature_id:String(f.id),value_id:String(f.id_feature_value)})),relatedReference:''};catalog.related_products=[];for(let offset=0;offset<organization.related.length;offset+=100){const response=await invokeShop(store,'prestashop_read',{resource:'products',product_ids:organization.related.slice(offset,offset+100),page:0,page_size:100});if(response.possibly_more)throw Error('Relacionados incompletos.');catalog.related_products.push(...response.rows);}status='Organización consultada. Selecciona los cambios y revisa antes de guardar.';
 }
 let catalogSearchTimer=null,searchRenderTimer=null,pickerSearchTimer=null,catalogSearchTerm='',prefetchVersion=0,productPickerSize=20;
 function queueCatalogSearch(term){
  clearTimeout(catalogSearchTimer);const version=++prefetchVersion;
  const run=()=>{if(!current()||version!==prefetchVersion)return;if(pending||document.querySelector('dialog[open],.prd-select-dialog')){catalogSearchTimer=setTimeout(run,100);return;}catalogSearchTerm=term.trim();query=term;productPickerQuery=term;void work(()=>loadCatalog(false));};
  catalogSearchTimer=setTimeout(run,350);
 }
 function cacheCatalogue({fresh=false}={}){if(catalogSearchTerm||hasMore)return;for(const shop of catalogScope==='both'?PRODUCT_STORES.map(s=>s.key):[catalogScope]){const c=connection(shop),prior=catalogCache.get(shop);if(!fresh&&(!prior||prior.id!==c?.id||prior.revision!==c?.revision))continue;catalogCache.set(shop,{readAt:fresh?Date.now():prior.readAt,updatedAt:Date.now(),revision:c?.revision,id:c?.id,rows:rows.filter(p=>(p.__store||store)===shop),meta:catalogMeta.get(shop)});}}
 async function prefetchCatalog(version,scope,{refresh=false}={}){
  const repaint=()=>{const active=document.activeElement,editing=root?.contains(active)&&active.matches('input,select,textarea,[data-pr-resize-column]');if(!editing&&!document.querySelector('dialog[open],.prd-select-dialog')&&!root?.querySelector('details[open]'))render();};
  const valid=()=>current()&&prefetchVersion===version&&catalogScope===scope&&!catalogSearchTerm;
  try{for(const shop of scope==='both'?PRODUCT_STORES.map(s=>s.key):[scope]){const seen=new Set();for(let cursor=0;valid();cursor++){
   while(pending&&valid())await new Promise(resolve=>setTimeout(resolve,100));if(!valid())return;
   const data=await invokeShop(shop,'prestashop_read',{resource:'products',page:cursor,page_size:100,sort:'newest'});
   while(pending&&valid())await new Promise(resolve=>setTimeout(resolve,100));if(!valid())return;
   if(data.resource!=='products'||data.page!==cursor||!Array.isArray(data.rows))throw Error('Catálogo incompleto.');
   const existing=new Set(rows.map(catalogKey));for(const item of data.rows){const key=shop+'|'+item.id;if(seen.has(key))throw Error('La tienda repitió una página.');seen.add(key);if(!existing.has(key))rows.push({...item,__store:shop});else if(refresh){const index=rows.findIndex(p=>catalogKey(p)===key);rows[index]={...item,__store:shop};}}
   repaint();if(!data.possibly_more){if(refresh)rows=rows.filter(p=>(p.__store||store)!==shop||seen.has(catalogKey(p)));break;}if(!data.rows.length)throw Error('La tienda devolvió una página vacía incompleta.');
  }}if(valid()){hasMore=false;cacheCatalogue({fresh:true});repaint();}}
  catch(error){if(valid()){status='Carga en segundo plano pendiente: '+error.message;repaint();}}
 }
 function productPicker(){
  const scopeFilter=productPickerFilters.store||(catalogScope==='both'?'both':store);
  const storePool=rows.filter(p=>scopeFilter==='both'||(p.__store||store)===scopeFilter);
  const tokens=productPickerQuery.trim().toLocaleLowerCase('es').split(/\s+/).filter(Boolean);
  const catFilter=productPickerFilters.category,brandFilter=productPickerFilters.brand,activeFilter=productPickerFilters.active;
  const matchRelation=(row,key,current,ids=[])=>{if(!current)return true;const [shopId,id]=current.includes('|')?current.split('|'):[null,current];return (!shopId||(row.__store||store)===shopId)&&(String(row[key])===id||ids.includes(id));};
  const filtered=storePool.filter(p=>{
   if(!matchRelation(p,'id_category_default',catFilter,associationIds(p,'categories')))return false;
   if(!matchRelation(p,'id_manufacturer',brandFilter))return false;
   if(activeFilter!==''&&String(p.active)!==activeFilter)return false;
   if(!tokens.length)return true;
   const variantBlob=Array.isArray(p.__native?.catalogue)?p.__native.catalogue.map(c=>(c.reference||'')+' '+(c.ean||'')).join(' '):'';
   const haystack=([productDisplayId(p),'#'+productDisplayId(p),p.id,textValue(p.name),textValue(p.reference),textValue(p.ean13),variantBlob].join(' ')).toLocaleLowerCase('es');
   return tokens.every(t=>haystack.includes(t));
  });
  const items=sortProductCatalog(filtered,productPickerSort,catalogValue);
  const size=productPickerSize,pages=Math.max(1,Math.ceil(items.length/size));
  productPickerPage=Math.min(productPickerPage,pages-1);
  const pageSlice=items.slice(productPickerPage*size,(productPickerPage+1)*size);
  const visible=size===Number.MAX_SAFE_INTEGER?pageSlice.slice(0,productPickerRenderCap):pageSlice;
  const remainingAll=size===Number.MAX_SAFE_INTEGER?Math.max(0,pageSlice.length-visible.length):0;
  const metaList=kind=>scopeFilter==='both'?PRODUCT_STORES.flatMap(shop=>(catalogMeta.get(shop.key)?.[kind]||[]).map(r=>[shop.key+'|'+r.id,shop.label+' · '+textValue(r.name)])):((catalogMeta.get(scopeFilter)?.[kind])||(kind==='brands'?catalogBrands:catalogCategories)||[]).map(r=>[String(r.id),textValue(r.name)]);
  const sortChoices=[['date_add:desc','Creación · más recientes'],['date_add:asc','Creación · más antiguos'],['date_upd:desc','Actualizados recientemente'],['name:asc','Alfabético · A–Z'],['name:desc','Alfabético · Z–A'],['reference:asc','Referencia · A–Z'],['reference:desc','Referencia · Z–A'],['id:desc','ID · mayor a menor'],['id:asc','ID · menor a mayor'],['gross:asc','PVP · menor a mayor'],['gross:desc','PVP · mayor a menor'],['stock:desc','Stock · mayor a menor'],['stock:asc','Stock · menor a mayor']];
  const currentSortKey=productPickerSort.field+':'+productPickerSort.direction;
  if(!sortChoices.some(([k])=>k===currentSortKey))sortChoices.push([currentSortKey,currentSortKey]);
  const sortCol=(field,label,alignRight=false)=>{const active=productPickerSort.field===field;return '<th'+(alignRight?' class="prd-picker-num"':'')+'><button type="button" class="tc-sort-button" data-pr-action="picker-sort-col" data-pr-sort-field="'+h(field)+'" title="Ordenar por '+h(label)+'"><span>'+h(label)+'</span><span class="tc-sort-arrow" aria-hidden="true">'+(active?(productPickerSort.direction==='asc'?'↑':'↓'):'↕')+'</span></button></th>';};
  const activeThumb=record?productPhoto(record,store):null;
  const activeChip=record?'<div class="prd-picker-active-chip" title="Producto de trabajo activo">'+(activeThumb?'<img src="'+h(activeThumb)+'" alt="'+h(textValue(record.name))+'" loading="lazy" onerror="this.outerHTML=\'<span class=&quot;prd-picker-no-photo&quot;>Sin foto</span>\'">':'<span class="prd-picker-no-photo">Sin foto</span>')+'<span><b>'+h(textValue(overrides.name??record.name)||'Nuevo borrador')+'</b> · '+(record.id?'#'+h(productDisplayId(record)):'Borrador')+' · '+h(textValue(overrides.reference??record.reference)||'Sin ref.')+' · '+h(PRODUCT_STORES.find(s=>s.key===store)?.label||store)+'</span></div>':'';
  const collapsed=!!record&&productPickerCollapsed;
  const fromIdx=visible.length?productPickerPage*size+1:0,toIdx=productPickerPage*size+visible.length;
  const shortDate=p=>{const v=catalogValue(p,'date_add');return v==='No registrada'?'—':v.split(' ')[0];};
  return '<section class="prd-product-picker" data-pr-has-record="'+Boolean(record)+'" aria-label="Cambiar producto de trabajo">'
   +'<div class="prd-picker-header"><div class="prd-picker-title-group"><b>Producto de trabajo</b>'+activeChip+'</div>'
   +'<div class="prd-picker-header-actions">'+(record?'<button type="button" class="btn secondary" data-pr-action="picker-toggle" aria-expanded="'+(!collapsed)+'">'+(collapsed?'Cambiar producto de trabajo ('+storePool.length+') ▾':'Ocultar tabla de selección ▴')+'</button>':'')+'<button type="button" class="btn link tc-back-btn" data-pr-action="picker-catalog">Ver catálogo</button></div></div>'
   +(collapsed?'':
    '<div class="prd-product-picker-tools">'
    +'<label>Buscar en catálogo ('+storePool.length+' productos)<input type="search" data-pr-picker-search value="'+h(productPickerQuery)+'" placeholder="Nombre, referencia, código EAN o #ID…" aria-label="Buscar otro producto"></label>'
    +(PRODUCT_STORES.length>1?'<label>Tienda origen<select data-pr-picker-store data-preserve-option-order aria-label="Filtrar tienda en selector">'+PRODUCT_STORES.map(s=>'<option value="'+h(s.key)+'" '+(scopeFilter===s.key?'selected':'')+'>'+h(s.label||s.name)+'</option>').join('')+'<option value="both" '+(scopeFilter==='both'?'selected':'')+'>Todas las tiendas</option></select></label>':'')
    +'<label>Categoría<select data-pr-picker-filter="category" aria-label="Filtrar categoría en selector"><option value="">Todas las categorías</option>'+metaList('categories').map(([id,txt])=>'<option value="'+h(id)+'" '+(catFilter===String(id)?'selected':'')+'>'+h(txt)+'</option>').join('')+'</select></label>'
    +'<label>Marca<select data-pr-picker-filter="brand" aria-label="Filtrar marca en selector"><option value="">Todas las marcas</option>'+metaList('brands').map(([id,txt])=>'<option value="'+h(id)+'" '+(brandFilter===String(id)?'selected':'')+'>'+h(txt)+'</option>').join('')+'</select></label>'
    +'<label>Estado<select data-pr-picker-filter="active" data-preserve-option-order aria-label="Filtrar estado en selector"><option value="">Todos</option><option value="1" '+(activeFilter==='1'?'selected':'')+'>Activos</option><option value="0" '+(activeFilter==='0'?'selected':'')+'>Inactivos</option></select></label>'
    +'<label>Ordenar por<select data-pr-picker-sort data-preserve-option-order aria-label="Ordenar productos del selector">'+sortChoices.map(([k,txt])=>'<option value="'+h(k)+'" '+(currentSortKey===k?'selected':'')+'>'+h(txt)+'</option>').join('')+'</select></label>'
    +'<button type="button" class="btn secondary" data-pr-action="picker-clear">Limpiar búsqueda</button>'
    +'</div>'
    +'<div class="prd-picker-table-viewport">'
    +(visible.length?'<table class="prd-picker-table"><colgroup><col style="width:52px"><col style="width:30%"><col style="width:16%"><col style="width:94px"><col style="width:16%"><col style="width:96px"><col style="width:88px"><col style="width:76px"><col style="width:78px"></colgroup>'
     +'<thead><tr><th>Foto</th>'+sortCol('name','Producto')+sortCol('reference','Referencia')+sortCol('id','ID')+sortCol('category','Categoría / Marca')+sortCol('date_add','Creado')+sortCol('gross','PVP',true)+sortCol('stock','Stock',true)+sortCol('active','Estado')+'</tr></thead>'
     +'<tbody>'+visible.map(p=>{
      const pShop=p.__store||store,isActive=String(record?.id)===String(p.id)&&pShop===store,catTxt=catalogValue(p,'category'),brandTxt=catalogValue(p,'brand'),varCount=Number(catalogValue(p,'variants'))||0,stockVal=catalogValue(p,'stock');
      return '<tr data-pr-picker-row="true" data-pr-active-product="'+isActive+'">'
       +'<td>'+photo(p,pShop,'prd-picker-thumb')+'</td>'
       +'<td title="'+h(textValue(p.name))+'"><button type="button" class="prd-picker-open-btn" data-pr-action="picker-open" data-id="'+h(p.id)+'" data-pr-shop="'+h(pShop)+'" aria-pressed="'+isActive+'"><strong>'+h(textValue(p.name))+'</strong>'+(scopeFilter==='both'?'<small>'+h(PRODUCT_STORES.find(s=>s.key===pShop)?.label||pShop)+'</small>':'')+'</button></td>'
       +'<td title="'+h(textValue(p.reference)||'')+'">'+h(textValue(p.reference)||'Sin referencia')+'</td>'
       +'<td>#'+h(productDisplayId(p))+'</td>'
       +'<td title="'+h((catTxt!=='—'?catTxt:'')+(brandTxt!=='—'?' · '+brandTxt:''))+'">'+h(catTxt!=='—'?catTxt:(brandTxt!=='—'?brandTxt:'—'))+'</td>'
       +'<td>'+h(shortDate(p))+'</td>'
       +'<td class="prd-picker-num">'+h(catalogValue(p,'gross'))+'</td>'
       +'<td class="prd-picker-num">'+h(stockVal)+(varCount?' <small>('+(varCount)+' var.)</small>':'')+'</td>'
       +'<td><span class="prd-picker-status-pill" data-active="'+(String(p.active)==='1'?'1':'0')+'">'+(String(p.active)==='1'?'Activo':'Inactivo')+'</span></td>'
       +'</tr>';
     }).join('')+(remainingAll?'<tr><td colspan="9" style="text-align:center;padding:8px"><button type="button" class="btn secondary" data-pr-action="picker-more">Mostrar '+Math.min(500,remainingAll)+' más (mostrando '+visible.length+' de '+items.length+' productos)</button></td></tr>':'')+'</tbody></table>'
     :'<p class="prd-picker-empty">No hay productos que coincidan con la búsqueda o los filtros actuales. Pulsa «Limpiar búsqueda» para ver los '+storePool.length+' productos.</p>')
    +'</div>'
    +tablePagination({
     label:'Paginación del producto de trabajo',classes:'prd-product-picker-pages',compact:true,
     controls:'<small>Mostrando '+fromIdx+'–'+toIdx+' de '+items.length+' productos'+(items.length!==storePool.length?' (de '+storePool.length+' en tienda)':'')+(hasMore?' · carga parcial':'')+' · Página '+(productPickerPage+1)+' de '+pages+'</small>'+'<label>Mostrar <select data-pr-picker-size data-preserve-option-order>'+[10,20,50,100,Number.MAX_SAFE_INTEGER].map(n=>'<option value="'+n+'" '+(size===n?'selected':'')+'>'+(n===Number.MAX_SAFE_INTEGER?'Todos':n)+'</option>').join('')+'</select></label>',
     position:'<label>Página <input type="number" min="1" max="'+pages+'" value="'+(productPickerPage+1)+'" data-pr-picker-page aria-label="Número de página de productos"> de '+pages+'</label>',
     previous:{attributes:'data-pr-action="picker-page" data-direction="-1"',disabled:productPickerPage===0,ariaLabel:'Productos anteriores'},
     next:{attributes:'data-pr-action="picker-page" data-direction="1"',disabled:productPickerPage+1>=pages&&!hasMore,ariaLabel:'Productos siguientes'}
    })
   )
   +'</section>';
 }
 function activateCatalogProduct(id,shop){
  void work(async()=>{if(String(record?.id)!==String(id)||store!==shop)await openProduct(id,shop,{keepCatalog:true});mode='catalogo';status='Producto de trabajo: '+textValue(record.name)+' (#'+record.id+'). Disponible en Producto, Copiar y Cambios. Seleccionar varios sirve para operaciones por lote.';});
 }
 function activateSingleSelection(){
  if(catalogSelected.size===1){const [shop,id]=[...catalogSelected][0].split('|');activateCatalogProduct(id,shop);}else render();
 }
 async function openQuickEditor(shop,id,trigger,focusField,archive=false){
  let product;await work(async()=>{product=await loadItem(shop,'products',id);tableEditor.open(shop,id,product.__language_ids||[]);if(archive){for(const [field,value]of [['active','0'],['visibility','none'],['available_for_order','0']])tableEditor.change(shop,id,field,value);await tableEditor.prepare(shop,id);}});if(!product||!current())return;
  openProductQuickEdit({root,trigger,editor:tableEditor,product,shop,id,focusField,native:!!centralData,storeName:PRODUCT_STORES.find(s=>s.key===shop)?.label||shop,onChange:persistDraft,onSaved:result=>{if(result?.queued)void centralSync?.run(shop);status='Producto guardado y releído en '+(PRODUCT_STORES.find(s=>s.key===shop)?.label||shop)+'.'+(result?.queued?' Sincronización web pendiente.':'');persistDraft();render();}});
 }
 function openQuickCell(cell){void openQuickEditor(cell.dataset.prShop,cell.dataset.prId,cell,cell.dataset.prQuickField);}

 function directLanguages(){const ids=record?.__language_ids||productLanguages.get(store)||[];return [...new Set([...ids,...LOCALIZED_PRODUCT_FIELDS.flatMap(field=>{const v=record?.[field];return (Array.isArray(v)?v:Array.isArray(v?.language)?v.language:[]).map(t=>String(t.id??t.language_id??t.id_lang??''));})].filter(id=>/^[1-9]\d*$/.test(id)))];}
 function localizedValue(value){const entries=Array.isArray(value)?value:Array.isArray(value?.language)?value.language:null;return entries?textValue(entries.find(t=>String(t.id??t.language_id??t.id_lang)===directLanguage)?.value):textValue(value);}
 function historyPanel(){
  const entries=[...operationHistory,...createWizard.history()].sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  const printable=value=>typeof value==='object'?JSON.stringify(value):String(value??'');
  if(centralData){
   const localEdits=entries.filter(e=>!record?.id||String(e.parent_id||e.id)===String(record.id)||String(e.id)===String(record.__sourceProductId||''));
   const localHtml=localEdits.length?'<section class="prd-operation-history" style="margin-top:12px"><h4>Modificaciones recientes en esta sesión</h4><ul>'+localEdits.map(e=>'<li><b>'+h(e.shop)+' · '+h(e.kind)+' #'+h(e.id)+'</b> <span>'+h(e.at)+'</span>'+(e.changes?.length?'<details><summary>Ver campos modificados ('+e.changes.length+')</summary><dl>'+e.changes.map(c=>'<dt>'+h(c.field)+'</dt><dd>'+(Object.hasOwn(c,'before')?h(printable(c.before))+' → ':'')+h(printable(c.after??c.value))+'</dd>').join('')+'</dl></details>':'')+'</li>').join('')+'</ul></section>':'';
   return '<div class="record-toolbar"><div><button type="button" class="btn link tc-back-btn" data-pr-action="mode" data-mode="ficha">← Volver al producto</button></div></div>'+(record?'<div data-pr-movements-host></div>':empty('Elige un producto para ver su historial','Selecciona un producto en Catálogo o Producto para consultar sus unidades vendidas, entradas de mercancía, pedidos asociados y modificaciones.'))+localHtml+centralHistory.render(store,{busy:pending,productId:record?.id||null});
  }
  return '<section class="prd-operation-history"><div class="record-toolbar"><div><button type="button" class="btn link tc-back-btn" data-pr-action="mode" data-mode="ficha">← Volver al producto</button></div></div><h3>Historial de sincronización</h3><p>Operaciones verificadas y sus diferencias. Para rectificar, abre la ficha y guarda una nueva revisión; el historial anterior se conserva.</p>'+(!entries.length?'<p>Sin sincronizaciones guardadas en este borrador.</p>':'<ul>'+entries.map(e=>'<li><b>'+h(e.shop)+' · '+h(e.kind)+' #'+h(e.id)+'</b><span>'+h(e.at)+' · guardado y verificado</span>'+(e.changes?.length?'<details><summary>Consultar diferencias</summary><dl>'+e.changes.map(c=>'<dt>'+h(c.field)+'</dt><dd>'+(Object.hasOwn(c,'before')?h(printable(c.before))+' → ':'')+h(printable(c.after??c.value))+'</dd>').join('')+'</dl></details>':'')+(e.parent_id?btn('Abrir ficha para rectificar','picker-open','data-id="'+h(e.parent_id)+'" data-pr-shop="'+h(e.shop)+'"'):'')+'<small>Solicitud '+h(e.request||'')+'</small></li>').join('')+'</ul>')+'</section>';
 }
 function directReview(){
  const prepared=preflight.get(store),sent=editRequests.get(store),review=prepared?.review||[],valid=prepared?.can_commit;
  return '<section class="prd-direct-save" aria-label="Sincronizar producto"><div><strong>'+h(PRODUCT_STORES.find(s=>s.key===store).label)+' · '+(record.id?'producto #'+h(productDisplayId(record)):'producto nuevo')+'</strong><p>Los cambios se guardan aquí. Historial conserva las operaciones y sus diferencias.</p></div>'+(directLanguages().length>1?'<label>Idioma del texto<select data-pr-fiche-language '+(Object.keys(overrides).some(k=>LOCALIZED_PRODUCT_FIELDS.includes(k))?'disabled':'')+'>'+directLanguages().map(id=>'<option value="'+id+'" '+(id===directLanguage?'selected':'')+'>'+h(record.__language_names?.[id]||'Idioma #'+id)+'</option>').join('')+'</select></label>':'')+(prepared?'<ul class="prd-direct-differences">'+review.filter(c=>c.changed!==false).map(c=>'<li><b>'+h(metadata[c.field]||c.field)+'</b><span>'+h(text(c.before,90))+' → '+h(text(c.after??c.value,90))+'</span></li>').join('')+'</ul>':'')+'<div class="inline-actions">'+btn('Cambiar producto','picker-focus')+btn(record.id?(centralData?'Revisar cambios en Central':'Guardar cambios en PrestaShop'):'Crear en PrestaShop','fiche-validate','',pending||!canEdit())+'<label>Al publicar<select data-pr-publication-scope><option value="all" '+(publicationScope==='all'?'selected':'')+'>Producto, variaciones e imágenes</option><option value="base" '+(publicationScope==='base'?'selected':'')+'>Solo producto</option></select></label>'+btn(centralData&&!record.id?'Crear en Central y PrestaShop':'Publicar en PrestaShop','publish-direct','',pending||!(record.id?canEdit():canCreate()))+(!sent&&Object.keys(overrides).length?btn('Descartar cambios de ficha','fiche-discard','',pending):'')+(valid||sent?btn(sent?'Comprobar sincronización':(centralData?'Aceptar y guardar en ':'Aceptar y sincronizar en ')+PRODUCT_STORES.find(s=>s.key===store).label,'fiche-sync','',pending||!canEdit()):'')+(sent?btn('Revisar recuperación','edit-recovery','data-pr-dest="'+store+'"',pending):'')+'</div></section>';
 }
 function editor(){
  if(!record)return productPicker()+empty('Elige un producto','Selecciona una ficha del selector o del catálogo. Será el producto de trabajo de todas las pestañas.');
  return '<section id="tab-ficha" class="totus-odoo-inline-host" data-pr-odoo-host="'+h(record.id||record.draft_key||'draft')+'"></section>'+productPicker();
 }
 async function reviewDirectProduct(){
  if(!record?.id){targets=new Set([store]);await prepare();inlineStage=true;mode='ficha';return;}
  if(editRequests.has(store))throw Error('Comprueba la sincronización enviada antes de preparar otra.');
  const changes=Object.entries(overrides).map(([field,value])=>({field,value:productInputValue(field,value),...(LOCALIZED_PRODUCT_FIELDS.includes(field)?{language_id:directLanguage}:{})}));
  if(!changes.length)throw Error('Modifica al menos un dato de la ficha.');
  const result=await invokeShop(store,'prestashop_product_prepare',{resource:'products',record_id:String(record.id),changes});
  if(result.persisted!==false||String(result.record_id)!==String(record.id)||!Array.isArray(result.changes)||!/^[a-f0-9]{64}$/.test(result.fingerprint||''))throw Error('No se ha podido verificar la revisión de esta ficha.');
  preflight.set(store,{...result,record_id:String(record.id),changes,review:result.changes,request_id:crypto.randomUUID()});status='Revisa las diferencias y acepta la sincronización en '+(PRODUCT_STORES.find(s=>s.key===store)?.label||store)+'.';mode='ficha';
 }
 async function reviewDirectVariant(id){
  const variant=variants.find(v=>String(v.id)===String(id));if(!record?.id||!variant)throw Error('Guarda primero el producto y su combinación.');
  const changes=Object.entries(variantOverrides.get(String(id))||{}).map(([field,value])=>({field,value:productInputValue(field,value)}));if(!changes.length)throw Error('Modifica al menos un dato de esta combinación.');
  const result=await invokeShop(store,'prestashop_product_prepare',{resource:'combinations',record_id:String(id),expected_product_id:String(record.id),changes});
  if(result.persisted!==false||String(result.record_id)!==String(id)||!Array.isArray(result.changes)||!/^[a-f0-9]{64}$/.test(result.fingerprint||''))throw Error('Revisión de combinación no verificable.');
  comparison.set(store,{operation:'update',store,target_id:String(record.id),changes:[],variants:[],warnings:[]});variantPreflight.set(store+'|'+id,{...result,changes,review:result.changes,request_id:crypto.randomUUID()});status='Combinación #'+id+' revisada. Acepta para sincronizarla.';
 }

 function targetLanguageIds(dest,field){
  const value=targetRaw.get(dest)?.[field];
  const langs=Array.isArray(value)?value:Array.isArray(value?.language)?value.language:value?.language?[value.language]:[];
  return [...new Set([...(targetRaw.get(dest)?.__language_ids||[]),...langs.map(x=>String(x?.id??x?.id_lang??''))].filter(id=>/^[1-9]\d{0,14}$/.test(id)))];
 }
 function languagePicker(dest,field){
  if(!LOCALIZED_PRODUCT_FIELDS.includes(field)||!targetRaw.get(dest))return '';
  const ids=targetLanguageIds(dest,field),selected=targetLanguages.get(dest)?.[field]||(ids.length===1?ids[0]:''),raw=targetRaw.get(dest)?.[field],entries=Array.isArray(raw)?raw:Array.isArray(raw?.language)?raw.language:raw?.language?[raw.language]:[];
  return '<span class="prd-lang-label">Idioma de destino</span><select data-pr-lang-store="'+h(dest)+'" data-pr-lang-field="'+h(field)+'"><option value="">Seleccionar idioma</option>'+ids.map(id=>'<option value="'+h(id)+'" '+(selected===id?'selected':'')+'>Idioma #'+h(id)+(entries.find(x=>String(x.id??x.id_lang)===id)?' · '+h(text(entries.find(x=>String(x.id??x.id_lang)===id)?.value,30)):'')+'</option>').join('')+'</select>'+(ids.length?'':'<small>No se han detectado idiomas en esta ficha; revisión necesaria.</small>');
 }
 function variantSaveControls(shop,id){
  if(!id)return '';
  const key=shop+'|'+id,prepared=variantPreflight.get(key),sent=editRequests.get(key);
  return '<label>Confirmar combinación<input data-pr-edit-confirm="'+key+'" placeholder="GUARDAR" value="'+h(editConfirm.get(key)||'')+'"></label>'+btn(sent?.recover_unchanged?'Reintentar combinación revisada':sent?'Comprobar combinación enviada':'Guardar combinación','variant-edit-commit','data-pr-dest="'+shop+'" data-pr-variation="'+id+'"',pending||!canEdit()||!sent&&!prepared?.can_commit)+(sent?btn('Revisar recuperación','variant-edit-recovery','data-pr-dest="'+shop+'" data-pr-variation="'+id+'"',pending||!canEdit()):'');
 }
 async function commitVariant(shop,id){
  const key=shop+'|'+id,plan=comparison.get(shop);if(!canEdit()||!plan?.target_id||editConfirm.get(key)!=='GUARDAR')throw Error('Revisa la combinación y escribe GUARDAR.');
  let args=editRequests.get(key);
  if(!args){const prepared=variantPreflight.get(key);if(!prepared?.can_commit)throw Error('Valida primero la combinación.');args={resource:'combinations',record_id:id,expected_product_id:plan.target_id,changes:prepared.changes,expected_fingerprint:prepared.fingerprint,request_id:prepared.request_id,confirmed:true};editRequests.set(key,args);}
  const response=await invokeShop(shop,'prestashop_product_commit',args);if(response.persisted!==true||response.verified!==true||String(response.record_id)!==String(id))throw Error('Combinación no verificada; conserva la solicitud para comprobarla.');
  operationHistory.push({shop,kind:'Combinación',id:String(id),at:new Date().toISOString(),request:args.request_id,changes:variantPreflight.get(key)?.review||args.changes,parent_id:String(plan.target_id)});
  const actual=await loadItem(shop,'combinations',id);if(String(actual.id_product)!==String(plan.target_id))throw Error('Relectura de otro producto.');
  if(shop===store){const index=variants.findIndex(v=>String(v.id)===String(id));if(index>=0)variants[index]={...variants[index],...actual};variantOverrides.delete(String(id));variantFields.delete(String(id));}variantPreflight.delete(key);editRequests.delete(key);editConfirm.delete(key);status='Combinación #'+id+' guardada y releída en '+(PRODUCT_STORES.find(s=>s.key===shop)?.label||shop)+'.';
 }
 function editControls(plan){
  const prepared=preflight.get(plan.store),sent=editRequests.get(plan.store),storeLabel=PRODUCT_STORES.find(s=>s.key===plan.store)?.label||plan.store;
  return '<div class="prd-edit-actions"><label>Para guardar los campos seleccionados escribe GUARDAR<input data-pr-edit-confirm="'+plan.store+'" value="'+h(editConfirm.get(plan.store)||'')+'"></label>'+btn(sent?.recover_unchanged?'Reintentar solicitud revisada':sent?'Comprobar actualización enviada':'Guardar cambios en '+storeLabel,'edit-commit','data-pr-dest="'+plan.store+'"',pending||!canEdit()||!sent&&!prepared?.can_commit)+(sent?btn('Revisar recuperación','edit-recovery','data-pr-dest="'+plan.store+'"',pending||!canEdit()):'')+'</div>';
 }
 async function reviewEditRecovery(shop,key=shop){
  if(!canEdit())throw Error('No tienes permiso para editar.');const args=editRequests.get(key);if(!args)throw Error('No hay una solicitud enviada para recuperar.');const prepared=await invokeShop(shop,'prestashop_product_prepare',{resource:args.resource,record_id:args.record_id,changes:args.changes,...(args.expected_product_id?{expected_product_id:args.expected_product_id}:{})});if(!prepared.can_commit||String(prepared.record_id)!==String(args.record_id)||!prepared.fingerprint)throw Error('No se pudo revisar la misma solicitud.');args.expected_fingerprint=prepared.fingerprint;args.recover_unchanged=true;if(key===shop)preflight.set(shop,{...prepared,changes:args.changes,request_id:args.request_id});else variantPreflight.set(key,{...prepared,changes:args.changes,request_id:args.request_id});editConfirm.delete(key);status='Recuperación revisada para la misma solicitud '+args.request_id+'. Comprueba las diferencias y escribe GUARDAR antes de reintentar.';
 }
 async function commitEdit(shop){
  if(!canEdit()||editConfirm.get(shop)!=='GUARDAR')throw Error('Revisa los cambios y escribe GUARDAR.');
  let args=editRequests.get(shop);
  if(!args){const prepared=preflight.get(shop);if(!prepared?.can_commit)throw Error('Valida primero la ficha real.');args={resource:'products',record_id:prepared.record_id,changes:prepared.changes,expected_fingerprint:prepared.fingerprint,request_id:prepared.request_id,confirmed:true};editRequests.set(shop,args);}
  const result=await invokeShop(shop,'prestashop_product_commit',args);
  if(result.persisted!==true||result.verified!==true||String(result.record_id)!==String(args.record_id))throw Error('Guardado no verificado. Conserva la solicitud y comprueba de nuevo.');
  operationHistory.push({shop,kind:'Producto',id:String(args.record_id),at:new Date().toISOString(),request:args.request_id,changes:preflight.get(shop)?.review||args.changes,parent_id:String(args.record_id)});
  const saved=await loadItem(shop,'products',args.record_id);shopRecords.set(shop,saved);targetRaw.set(shop,saved);preflight.delete(shop);editRequests.delete(shop);editConfirm.delete(shop);
  if(shop===store&&String(record?.id)===String(saved.id)){record=saved;for(const change of args.changes){delete overrides[change.field];fields.delete(change.field);}const index=rows.findIndex(p=>catalogKey(p)===shop+'|'+saved.id);if(index>=0)rows[index]={...saved,__store:shop};cacheCatalogue();}
  if(result.queued)void centralSync?.run(shop);
  status='Actualización guardada y releída en '+(PRODUCT_STORES.find(s=>s.key===shop)?.label||shop)+' · #'+args.record_id+'.'+(result.queued?' Sincronización web pendiente.':'');
 }
 function copyVariationChoices(){
  if(!variants.length)return '<section class="prd-copy-variant-options" aria-label="Variaciones para copiar"><h3>Variaciones</h3><p>Este producto no tiene combinaciones.</p></section>';
  const selected=variants.filter(v=>variantFields.get(keyFor(v))?.size).length;
  return '<section class="prd-copy-variant-options" aria-label="Variaciones para copiar"><div class="inline-actions"><h3>Variaciones · '+selected+' de '+variants.length+' seleccionadas</h3>'+fieldHelp('Variaciones de la copia','Selecciona las combinaciones que deseas trasladar. Se conservan los campos y se asignan los atributos propios de destino; el stock se revisa aparte.')+btn('Seleccionar todas las variaciones','copy-variants-all')+btn('Limpiar variaciones','copy-variants-none')+'</div><div class="flex flex-col gap-space-sm">'+variants.map(v=>'<label><input type="checkbox" data-pr-copy-variant="'+h(keyFor(v))+'" '+(variantFields.get(keyFor(v))?.size?'checked':'')+'>'+photo({id_default_image:associationIds(v,'images')[0]||record.id_default_image,name:v.reference},store)+'<span><b>'+h((v.__attributeNames||[]).join(' · ')||v.reference||'Combinación')+'</b><small>'+h(v.reference||'')+' · EAN '+h(v.ean13||'sin indicar')+'</small><small>Coste '+h(v.wholesale_price||'—')+' · impacto '+h(v.price||'0')+' · peso '+h(v.weight||'0')+' kg</small></span></label>').join('')+'</div><small>Se copian los campos de las combinaciones elegidas. Las fotos se preparan y revisan en la etapa Imágenes del destino.</small></section>';
 }
 function ensureDestContext(dest){
  if(!dest||!current()||destLoading.has(dest))return;
  if(!centralData){
   if(!destCatalogByStore.has(dest)&&catalogCache.has(dest))destCatalogByStore.set(dest,catalogCache.get(dest).rows);
   return;
  }
  const needCatalog=!destCatalogByStore.has(dest)&&!rows.some(p=>(p.__store||store)===dest);
  const needLinks=!destLinksByStore.has(store);
  const needCats=!!storeWebsiteKey(dest)&&!(catalogMeta.get(dest)?.categories?.length);
  if(!needCatalog&&!needLinks&&!needCats)return;
  const gen=epoch,activeStore=store;
  destLoading.add(dest);
  void (async()=>{
   try{
    if(needCatalog){
     const lookup=await rpc('totus_store_products_lookup',{p_store:dest}).catch(()=>null);
     if(current()&&epoch===gen&&Array.isArray(lookup?.items)){
      destCatalogByStore.set(dest,lookup.items.map(item=>({...item,__store:dest})));
     }else if(typeof centralData.catalogue==='function'){
      const [{centralProductRecord},list]=await Promise.all([import('./central-product-adapter.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15'),centralData.catalogue(dest)]);
      if(current()&&epoch===gen)destCatalogByStore.set(dest,list.map(p=>({...centralProductRecord(p),__store:dest})));
     }
    }
    if(needLinks){
     const links=await rpc('totus_store_product_links_list',{p_store:activeStore}).catch(()=>[]);
     if(current()&&epoch===gen&&Array.isArray(links))destLinksByStore.set(activeStore,links);
    }
    if(needCats&&typeof centralData.auxiliary==='function'){
     const cats=await centralData.auxiliary(dest,'categories').catch(()=>[]);
     if(current()&&epoch===gen&&Array.isArray(cats)&&cats.length){
      const existing=catalogMeta.get(dest)||{brands:[],suppliers:[],directoryWarnings:[],categories:[],taxGroups:[],tax:{countries:[],rules:[],taxes:[]}};
      existing.categories=cats;
      catalogMeta.set(dest,existing);
     }
    }
   }catch{}
   finally{
    if(epoch===gen){
     try{
      if(current()&&mode==='comparar'){
       const active=document.activeElement,typing=root?.contains(active)&&active.matches('input,textarea');
       if(!typing&&!pending)render();
      }
     }finally{
      // A render caused by this read must not start the same read again.
      destLoading.delete(dest);
     }
    }
   }
  })();
 }
 function getDestCatalogRows(dest){
  const fromMain=rows.filter(p=>(p.__store||store)===dest);
  if(fromMain.length)return fromMain;
  if(destCatalogByStore.has(dest))return destCatalogByStore.get(dest);
  if(catalogCache.has(dest))return catalogCache.get(dest).rows||[];
  return [];
 }
 function findLinkedTargetId(sourceShop,sourceId,destShop){
  const links=destLinksByStore.get(sourceShop)||[];
  for(const l of links){
   if(l.sourceStoreId===sourceShop&&String(l.sourceProductId)===String(sourceId)&&l.targetStoreId===destShop)return l.targetProductId;
   if(l.targetStoreId===sourceShop&&String(l.targetProductId)===String(sourceId)&&l.sourceStoreId===destShop)return l.sourceProductId;
  }
  return null;
 }
 function copyDestinationInfo(dest,copyLocked=false){
  if(!record?.id||!dest)return {destStatusHtml:'',destMatcherHtml:''};
  const destLabel=PRODUCT_STORES.find(s=>s.key===dest)?.label||PRODUCT_STORES.find(s=>s.key===dest)?.name||dest;
  const localDest=isLocalCopyTarget(dest);
  const destRows=getDestCatalogRows(dest);
  const explicit=String(targetIds.get(dest)||'').trim().replace(/^#/,'');
  const adaptedRef=String(targetOverrides.get(dest)?.reference??overrides.reference??textValue(record.reference)??'').trim();
  const linkedUuid=dest!==store?findLinkedTargetId(store,record.id,dest):null;
  let statusHtml='';
  if(dest===store){
   const sameRef=adaptedRef&&adaptedRef.toLocaleLowerCase('es')===textValue(record.reference).trim().toLocaleLowerCase('es');
   statusHtml='<div class="prd-dest-status-banner" data-state="'+(sameRef?'linked':'new')+'"><span><b>Duplicado en '+h(destLabel)+':</b> '+(sameRef?'cambia la referencia en Destino (ej. '+h(adaptedRef+'-COPIA')+') para crear una copia independiente.':'se creará una ficha independiente con referencia <b>'+h(adaptedRef)+'</b>.')+'</span>'+(sameRef?'<button type="button" class="btn secondary" data-pr-action="dest-suggest-copy-ref" data-pr-dest="'+h(dest)+'">Sugerir referencia de copia</button>':'')+'</div>';
  }else if(explicit){
   const found=destRows.find(p=>String(p.id)===explicit||productDisplayId(p).toUpperCase()===explicit.toUpperCase());
   statusHtml='<div class="prd-dest-status-banner" data-state="linked"><span><b>Destino fijado manualmente:</b> '+(found?'#'+h(productDisplayId(found))+' · '+h(textValue(found.name)):'ID '+h(explicit))+' — se actualizará esta ficha existente.</span>'+(!copyLocked?'<button type="button" class="btn secondary" data-pr-action="dest-clear-id" data-pr-dest="'+h(dest)+'">Quitar selección manual</button>':'')+'</div>';
  }else if(linkedUuid){
   const found=destRows.find(p=>String(p.id)===String(linkedUuid));
   statusHtml='<div class="prd-dest-status-banner" data-state="linked"><span><b>⚠ Este producto YA EXISTE en '+h(destLabel)+':</b> '+(found?'#'+h(productDisplayId(found))+' · '+h(textValue(found.name))+' (Ref: '+h(textValue(found.reference)||'—')+')':'UUID '+h(linkedUuid))+' — si copias, se actualizará ese producto existente (no se creará uno nuevo).</span></div>';
  }else if(adaptedRef&&destRows.length){
   const matches=destRows.filter(p=>textValue(p.reference).trim().toLocaleLowerCase('es')===adaptedRef.toLocaleLowerCase('es'));
   if(matches.length===1){
    const m=matches[0];
    statusHtml='<div class="prd-dest-status-banner" data-state="matched"><span><b>⚠ Este producto YA EXISTE en '+h(destLabel)+' (misma referencia):</b> #'+h(productDisplayId(m))+' · '+h(textValue(m.name))+' — si copias, se actualizará este producto existente sin duplicarlo.</span></div>';
   }else if(matches.length>1){
    statusHtml='<div class="prd-dest-status-banner" data-state="linked"><span><b>⚠ Referencia repetida en '+h(destLabel)+':</b> hay '+matches.length+' fichas con «'+h(adaptedRef)+'». Elige abajo cuál actualizar.</span></div>';
   }else{
    statusHtml='<div class="prd-dest-status-banner" data-state="new"><span><b>✦ Este producto NO existe en '+h(destLabel)+(localDest?' (Tienda local Central)':'')+':</b> la referencia «'+h(adaptedRef)+'» no está en destino — al copiar se creará como producto nuevo.</span></div>';
   }
  }else if(localDest){
   statusHtml='<div class="prd-dest-status-banner" data-state="new"><span><b>Tienda local ('+h(destLabel)+'):</b> se guardará directamente en Central para este establecimiento y su TPV.</span></div>';
  }
  let matcherHtml='';
  if(centralData&&!localDest&&dest!==store){
   const destCats=catalogMeta.get(dest)?.categories||[];
   if(destCats.length){
    let chosenCat=destCategoryByStore.get(dest)||'';
    if(!chosenCat&&!storeWebsiteKey(store)){
     const home=destCats.find(c=>textValue(c.name).trim().toLocaleLowerCase('es')==='inicio'||String(c.id)==='2');
     if(home){chosenCat=String(home.id);destCategoryByStore.set(dest,chosenCat);createWizard.setPreferredCategory(dest,chosenCat);}
    }
    statusHtml+='<div class="prd-dest-category-row"><label class="prd-field"><span>Categoría principal en '+h(destLabel)+' (si es alta nueva)</span><select data-pr-dest-category="'+h(dest)+'" '+(copyLocked?'disabled':'')+'><option value="">Detectar por nombre de origen</option>'+destCats.map(c=>'<option value="'+h(c.id)+'" '+(chosenCat===String(c.id)?'selected':'')+'>'+h(textValue(c.name))+' · #'+h(c.id)+'</option>').join('')+'</select></label></div>';
   }
  }
  if(dest!==store&&!copyLocked){
   const qTokens=destSearchQuery.trim().toLocaleLowerCase('es').split(/\s+/).filter(Boolean);
   const firstHint=textValue(record.name).trim().split(/\s+/).find(w=>w.length>=3)?.toLocaleLowerCase('es')||'';
   const pool=(qTokens.length?destRows.filter(p=>{
    const blob=([productDisplayId(p),'#'+productDisplayId(p),p.id,textValue(p.name),textValue(p.reference),textValue(p.ean13)].join(' ')).toLocaleLowerCase('es');
    return qTokens.every(t=>blob.includes(t));
   }):firstHint?[...destRows.filter(p=>textValue(p.name).toLocaleLowerCase('es').includes(firstHint)),...destRows.filter(p=>!textValue(p.name).toLocaleLowerCase('es').includes(firstHint)).slice(0,25)]:destRows).slice(0,25);
   matcherHtml='<details class="prd-dest-matcher" data-pr-copy-details="dest-matcher"><summary>Buscar o vincular con otro producto existente en '+h(destLabel)+(destRows.length?' ('+destRows.length+' disponibles)':'')+'</summary>'
    +'<div class="prd-dest-matcher-body"><div class="prd-dest-matcher-search"><input type="search" data-pr-dest-search value="'+h(destSearchQuery)+'" placeholder="Escribe nombre, referencia, EAN o #ID en '+h(destLabel)+'…" aria-label="Buscar producto equivalente en destino"><button type="button" class="btn secondary" data-pr-action="dest-load-catalog" data-pr-dest="'+h(dest)+'">Actualizar lista</button></div>'
    +(destRows.length?(pool.length?'<div class="prd-dest-matcher-list">'+pool.map(cand=>{
     const cImg=productPhoto(cand,dest),dispId=productDisplayId(cand),pickVal=centralData?(dispId!=='Sin numeración'?dispId:cand.id):cand.id;
     return '<div class="prd-dest-matcher-item">'+(cImg?'<img src="'+h(cImg)+'" alt="" loading="lazy" onerror="this.outerHTML=\'<span class=&quot;prd-picker-no-photo&quot;>—</span>\'">':'<span class="prd-picker-no-photo">—</span>')
      +'<div><strong>'+h(textValue(cand.name))+'</strong><small>#'+h(dispId)+' · Ref: '+h(textValue(cand.reference)||'Sin ref.')+' · '+h(catalogValue(cand,'gross'))+'</small></div>'
      +'<div class="prd-dest-matcher-actions"><button type="button" class="btn secondary" data-pr-action="dest-pick" data-pr-dest="'+h(dest)+'" data-pr-target-id="'+h(pickVal)+'" data-pr-target-uuid="'+h(cand.id)+'">Elegir destino</button>'
      +(centralData?'<button type="button" class="btn secondary" data-pr-action="dest-link" data-pr-dest="'+h(dest)+'" data-pr-target-uuid="'+h(cand.id)+'" title="Guarda vínculo permanente entre tiendas e iguala la referencia">Vincular ref.</button>':'')
      +'</div></div>';
    }).join('')+'</div>':'<p class="small">Sin coincidencias para «'+h(destSearchQuery)+'» en '+h(destLabel)+'.</p>')
    :'<p class="small">Pulsa «Actualizar lista» para consultar el catálogo de '+h(destLabel)+'.</p>')
    +'</div></details>';
  }
  return {destStatusHtml:statusHtml,destMatcherHtml:matcherHtml};
 }
 function parallelEditors(){
  const activeDest=resolveCopyTarget();
  const stores=mode==='comparar'&&record?.id?[store,activeDest]:[store,...PRODUCT_STORES.map(s=>s.key).filter(s=>s!==store)];
  const sections={general:PRODUCT_SECTIONS.general.filter(f=>!['description','description_short'].includes(f)),contenido:['description_short','description'],...Object.fromEntries(Object.entries(PRODUCT_SECTIONS).filter(([key])=>key!=='general'))};
  sections.variaciones=[];if(!sections[parallelSection])parallelSection='general';
  const tabTitle=key=>{
   if(key==='variaciones'){const selV=variants.filter(v=>variantFields.get(keyFor(v))?.size).length;return 'Variaciones ('+(selV?selV+'/':'')+variants.length+')';}
   const base=key==='contenido'?'Contenido':key==='general'?'Datos':sectionTitle(key);
   const count=sections[key].filter(f=>fields.has(f)).length;
   return count?base+' ('+count+'/'+sections[key].length+')':base;
  };
  return '<div class="prd-field-selection">'+btn('Seleccionar todos los campos','fields-all')+btn('Ninguno','fields-none')+'<span>'+fields.size+' campos seleccionados para copiar</span></div><nav class="prd-parallel-tabs" aria-label="Apartados de ambas fichas">'+Object.keys(sections).map(key=>btn(tabTitle(key),'parallel-section','data-pr-section="'+key+'"'+(parallelSection===key?' aria-current="page"':''),pending)).join('')+'</nav><div class="prd-parallel-editors">'+stores.map((shop,idx)=>{
   const source=idx===0,target=targetRaw.get(shop),values=targetOverrides.get(shop)||{};
   return '<fieldset><legend>'+h(PRODUCT_STORES.find(s=>s.key===shop)?.label||shop)+(source?' · origen':' · destino')+'</legend><div class="prd-parallel-identity">'+photo(source?record:target,shop)+'<strong>'+h(text((source?record:target)?.name)||'Nueva ficha')+'</strong></div><p class="small">'+(source?'Marca los campos que deseas copiar.':'Completa o adapta los campos del destino. Nada se envía hasta validar y confirmar.')+'</p>'+(parallelSection==='variaciones'?(source?copyVariationChoices():'<section class="prd-copy-variant-destination"><h3>Variaciones de destino</h3><p>'+variants.filter(v=>variantFields.get(keyFor(v))?.size).length+' seleccionadas para copiar. Sus atributos e imágenes se relacionan con los ID de esta tienda al preparar la copia.</p></section>'):'')+(!source?'<label class="prd-field"><b>ID de destino existente (opcional)</b><input data-pr-existing-id="'+shop+'" value="'+h(targetIds.get(shop)||'')+'" placeholder="Vacío = detectar por referencia o crear nuevo"></label>':'<label class="prd-field"><b>ID de origen</b><input value="'+h(/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(String(record.id||''))?productDisplayId(record):(record.id||'Borrador nuevo'))+'" disabled></label>')+(!source&&createWizard.hasAttempted(shop)?'<p class="prd-note">Esta copia conserva los datos validados de su alta. Completa o recupera la operación; los cambios posteriores se editan desde la ficha creada.</p>':'')+'<div class="prd-fields-grid">'+sections[parallelSection].map(field=>{
    if(source)return showField(field);
    const value=Object.prototype.hasOwnProperty.call(values,field)?values[field]:fields.has(field)?Object.prototype.hasOwnProperty.call(overrides,field)?overrides[field]:textValue(record[field]):textValue(target?.[field]);
    const attrs='data-pr-target-field="'+h(field)+'" data-pr-target-store="'+shop+'" placeholder="'+(fields.has(field)?'':'Marca la casilla o escribe aquí para incluir este campo')+'"';
    return '<label class="prd-field" data-pr-selected="'+(fields.has(field)?'1':'0')+'"><b>'+h(metadata[field]||field)+'</b>'+fieldControl(field,value,attrs,createWizard.hasAttempted(shop))+languagePicker(shop,field)+'</label>';
   }).join('')+'</div></fieldset>';
  }).join('')+'</div>';
 }
 function comparisonPanel(){
  if(!record)return empty('Selecciona una ficha','Elige primero un producto en la tabla superior «Producto de trabajo» o desde el Catálogo General.');
  const destKey=resolveCopyTarget(),destName=PRODUCT_STORES.find(s=>s.key===destKey)?.label||destKey,localDest=isLocalCopyTarget(destKey);
  return '<section class="card card-pad"><h3>Tiendas de destino</h3><p>Selecciona una o varias tiendas. Cada establecimiento conserva sus propios ID, categorías, imágenes y atributos.</p><div class="prd-targets">'+PRODUCT_STORES.map(s=>'<label><input type="checkbox" data-pr-target="'+s.key+'" '+(targets.has(s.key)?'checked':'')+'> '+h(s.label)+' '+(ready(s.key)?'':'· sin conexión verificada')+'</label>').join('')+'</div>'+parallelEditors()+'<div class="inline-actions">'+btn('Buscar coincidencias y preparar cambios','compare','',pending||!targets.size)+btn('Descartar propuesta','clear-preview','',pending)+'</div><div class="prd-preview">'+(preview.length?preview.map(plan=>{
   const planLocal=isLocalCopyTarget(plan.store),planStoreLabel=PRODUCT_STORES.find(s=>s.key===plan.store)?.label||plan.store;
   return '<section class="prd-plan"><h4>'+h(planStoreLabel)+' · '+(plan.operation==='update'?'Actualizar #'+(centralData&&targetRaw.get(plan.store)?h(productDisplayId(targetRaw.get(plan.store))):h(plan.target_id)):(planLocal?'Crear ficha nueva en tienda local (Central)':'Crear producto nuevo'))+'</h4><p>'+plan.changes.filter(x=>x.changed).length+' campos preparados · '+plan.variants.length+' variaciones seleccionadas</p><ul>'+plan.changes.filter(x=>x.changed).map(change=>'<li><b>'+h(metadata[change.field]||change.field)+'</b>: '+h(text(change.before))+' → '+h(text(change.after))+'</li>').join('')+'</ul>'+((preflight.get(plan.store)?.record_id===plan.target_id)?'<p class="prd-api-ok">'+(centralData?'Revisión de Central verificada, lista para guardar.':'XML real consultado y campos seleccionados verificados, sin escribir.')+'</p>':'')+(planLocal&&plan.operation==='create'?'<p class="prd-api-ok">Propuesta local lista. Pulsa «Copiar y publicar en '+h(planStoreLabel)+'» arriba para crear la ficha en Central y su catálogo TPV.</p>':btn('Validar contra el XML de la tienda','api-preview','data-pr-dest="'+h(plan.store)+'"',pending||!plan.target_id||!plan.changes.some(c=>c.changed)))+plan.variants.filter(v=>v.changes.some(c=>c.changed)).map(v=>'<div class="prd-variant-review"><span>Variación #'+h(v.target_id||'nueva')+' · '+h(v.changes.filter(c=>c.changed).length)+' campos</span>'+((variantPreflight.has(plan.store+'|'+v.target_id))?'<small>XML comprobado</small>':'')+btn('Validar variación','variant-api-preview','data-pr-dest="'+h(plan.store)+'" data-pr-variation="'+h(v.target_id||'')+'"',pending||!v.target_id)+variantSaveControls(plan.store,v.target_id)+'</div>').join('')+plan.warnings.map(w=>'<p class="prd-warning">'+h(w)+'</p>').join('')+(planLocal&&plan.operation==='create'?'':plan.operation==='create'?createWizard.render(plan,{...record,__sourceStore:store}):(plan.changes.some(c=>c.changed)?editControls(plan):'')+(!planLocal?createWizard.render(plan,{...record,__sourceStore:store}):''))+'</section>';
  }).join(''):'<div class="prd-copy-guide"><strong>Cómo copiar o sincronizar este producto hacia '+h(destName)+':</strong><ol><li>Elige arriba la <b>Tienda de destino</b> (otra web PrestaShop o una tienda local como Tienda Central) y pulsa <b>Seleccionar Todo</b> o un ajuste rápido (<i>Ficha comercial</i>, <i>Textos y SEO</i>, <i>Solo precios</i>).</li><li>Adapta en la columna derecha cualquier texto, referencia o precio si quieres que sea distinto en '+h(destName)+' (o despliega el buscador si quieres vincularlo a un producto ya existente con otro nombre).</li><li>Pulsa <b>Preparar copia</b> para revisar las diferencias sin escribir nada, o directamente <b>Copiar y publicar en '+h(destName)+'</b>.</li></ol></div>')+'</div><p class="prd-note"><b>El alta base tiene su propia confirmación por tienda.</b> Tras el alta base, completa combinaciones, existencias, precios e imágenes en sus etapas. Las actualizaciones de productos anteriores y los lotes se mantienen separados.</p></section>';
 }
 async function prepareBulk(){
  bulkItems=[];bulkConfirm='';bulkVariantSelection(variants,[...selection],[bulkField]);
  if(!selection.size||!bulkValue.trim())throw Error('Selecciona combinaciones y un valor nuevo.');
  const saved={fields,overrides,variantFields,variantOverrides};
  try{fields=new Set();overrides={};variantFields=new Map();variantOverrides=new Map();
   for(const id of selection){variantFields.set(id,new Set([bulkField]));variantOverrides.set(id,{[bulkField]:productInputValue(bulkField,bulkValue)});}
   await prepare();
   const items=preview.flatMap(plan=>plan.variants.filter(v=>v.changes.some(c=>c.changed)).map(v=>({shop:plan.store,id:v.target_id,parent:plan.target_id,source:v.source_id,changes:v.changes,done:false})));
   if(!items.length)throw Error('No hay diferencias que guardar.');
   if(items.some(item=>!item.id||!item.parent))throw Error('El lote incluye combinaciones inexistentes en destino. Créales primero sus atributos desde el alta individual; no se ha escrito nada.');
   bulkItems=items;bulkConfirm='';
   for(const item of items)await previewVariant(item.shop,item.id);
   status='Lote validado sin escribir: '+items.length+' combinaciones. Revisa cada cambio y confirma.';
  }finally{({fields,overrides,variantFields,variantOverrides}=saved);mode='bulk';}
 }
 async function commitBulk(){
  if(!canEdit()||bulkConfirm!=='GUARDAR LOTE'||!bulkItems.length)throw Error('Valida el lote y escribe GUARDAR LOTE.');
  for(const item of bulkItems){if(item.done)continue;editConfirm.set(item.shop+'|'+item.id,'GUARDAR');await commitVariant(item.shop,item.id);item.done=true;status='Lote: '+bulkItems.filter(row=>row.done).length+' de '+bulkItems.length+' combinaciones verificadas.';render();}
  status='Lote terminado: '+bulkItems.length+' combinaciones guardadas y releídas. No se han modificado las demás.';
 }
 function bulk(){
  return '<section class="card card-pad"><h3>Selección masiva por variación</h3><p>Las combinaciones no se mezclan con el producto principal. Selecciona exactamente las referencias que quieras tratar.</p>'+(!variants.length?empty('Abre un producto con variaciones','Selecciona sus combinaciones y prepara los cambios del lote.'):variants.map(v=>'<label class="prd-bulk-row"><input type="checkbox" data-pr-bulk="'+h(keyFor(v))+'" '+(selection.has(keyFor(v))?'checked':'')+'><span>'+h(text(v.reference)||'Sin referencia')+'</span><small>ID '+h(v.id||'borrador')+'</small></label>').join(''))+'<div class="inline-actions">'+btn('Revisar selección','bulk-preview','',!selection.size)+'</div>'+bulkForm()+'</section>';
 }
 function bulkForm(){
  const options=['price','wholesale_price','weight','minimal_quantity','low_stock_threshold','low_stock_alert'];
  return '<div class="prd-fields-grid"><label class="prd-field"><b>Campo común del lote</b><select data-pr-bulk-field>'+options.map(field=>'<option value="'+field+'" '+(bulkField===field?'selected':'')+'>'+h(metadata[field]||field)+'</option>').join('')+'</select></label><label class="prd-field"><b>Valor nuevo (precios e impactos sin impuestos)</b><input data-pr-bulk-value value="'+h(bulkValue)+'"></label></div>'+btn('Preparar y validar el lote','bulk-prepare','',pending||!selection.size)+'<div class="prd-bulk-results">'+bulkItems.map(item=>'<p><b>'+h(item.shop)+' · combinación #'+h(item.id)+'</b>: '+item.changes.filter(c=>c.changed).map(c=>h(metadata[c.field]||c.field)+': '+h(text(c.before))+' → '+h(text(c.after))).join('; ')+(item.done?' · guardada y verificada':' · pendiente')+'</p>').join('')+'</div>'+(bulkItems.length?'<label class="prd-field">Para guardar escribe GUARDAR LOTE<input data-pr-bulk-confirm value="'+h(bulkConfirm)+'"></label>'+btn('Guardar lote seleccionado','bulk-commit','',pending||!canEdit()||bulkItems.some(item=>!item.done&&!variantPreflight.get(item.shop+'|'+item.id)?.can_commit)):'')+'<p class="prd-note">Cada combinación tiene su solicitud y comprobación. Ante un fallo el lote se detiene, conserva las completadas y permite comprobar la pendiente sin repetirla. No es una transacción única entre tiendas.</p>';
 }
 function openMasters(resource,trigger,initialRecordId=null){openProductMasters({root,store,owner,trigger,initialRecordId,initialResource:resource,allowedResources:resource==='product_options'?['product_options','product_option_values']:[resource||'manufacturers'],invoke:invokeShop,canEdit:canEdit(),canCreate:canCreate(),hasProduct:!!record?.id,onChanged:(resource,items)=>{catalogCache.delete(store);const meta=catalogMeta.get(store);if(resource==='manufacturers'){catalogBrands=items;if(meta)meta.brands=items;}if(resource==='suppliers'&&meta)meta.suppliers=items;if(resource==='product_options')attributeGroups.set(store,new Map(items.map(row=>[String(row.id),textValue(row.name)])));if(resource==='product_option_values')for(const row of items){attributeNames.set(store+'|'+row.id,textValue(row.name));attributeValues.set(store+'|'+row.id,row);}organization=null;attributesUI.invalidate();if(mode==='atributos')void attributesUI.refresh();},onCreate:resource=>{const next={manufacturers:'manufacturer-create',suppliers:'supplier-create',product_options:'attribute-group',product_option_values:'attribute-value',product_features:'feature-create',product_feature_values:'feature-value-create'}[resource];const action=document.createElement('button');action.dataset.prAction=next;action.hidden=true;root.append(action);action.click();action.remove();}});}
 const attributesUI=createAttributesWorkspace({invoke:invokeShop,actor,native:!!centralData,readAssociations:centralData?shop=>centralData.associations(shop):null,storeName:shop=>PRODUCT_STORES.find(s=>s.key===shop)?.name||'Tienda',contextKey:shop=>{const c=connection(shop);return shop+'|'+c?.id+'|'+c?.revision;},canEdit,canCreate,hasProduct:()=>!!record?.id,onEdit:(resource,id,trigger)=>void editAttribute(resource,id,null,trigger),onCreate:(resource,parentId)=>void editAttribute(resource,null,parentId),onProduct:id=>{void work(()=>openProduct(id,store));}});
 const centralHistory=centralData?createCentralProductSyncHistory({rpc,current,actor,canEdit}):null;
 const categoriesUI=createCategoriesWorkspace({rpc,invoke,actor,can:action=>action==='view'?allowed():action==='create'?canCreate():action==='edit'?canEdit():action==='delete'?canDelete():false,storeName:shop=>PRODUCT_STORES.find(s=>s.key===shop)?.name||'Tienda',onState:next=>{attributeEditorState=next;},onChanged:async shop=>{centralData?.invalidate(shop);catalogCache.delete(shop);catalogMeta.delete(shop);catalogCategories=[];organization=null;for(const resource of ['categories'])createWizard.invalidateCatalog(shop,resource);}});
 const centralSync=centralData?createCentralProductSyncClient({invoke,actor,canEdit,current,onNotice:notice=>{if(current()&&store===notice.store&&!pending){status=notice.message;if(mode==='guardado')void work(()=>centralHistory.load(store));else render();}}}):null;
 const wakeProductSync=()=>{if(centralSync&&current()&&canEdit())for(const shop of PRODUCT_STORES)void centralSync.run(shop.key);};
 const nativeEditor=centralData?createCentralProductEditorSession({data:centralData,rpc,actor,canEdit,current}):null;
 const centralCopy=centralData?createCentralProductCopyUI({data:centralData,rpc,actor,canCreate,current,onState:()=>render(),onSaved:async result=>{catalogCache.delete(result.storeId);centralData.invalidate(result.storeId);attributesUI.invalidate();await loadCatalog(false);},onOpen:(shop,id)=>void work(async()=>{const product=await rpc('totus_central_product_detail',{p_store:shop,p_product:id});if(product?.id!==id||product.store_id!==shop)throw Error('La ficha no pertenece a la tienda seleccionada.');await openSuperProductModal({storeKey:shop,initialProduct:product});})}):null;
 const openNativeCopy=async(id,shop,duplicate=false)=>{if(!canCreate())throw Error('No tienes permiso para crear productos.');mode='comparar';await centralCopy.open({id,store:shop,duplicate});};
 const openShopPublic=(sid,remoteId)=>{const origin=WEBSITE_CHOICES.find(w=>w.key===sid||w.business_id===sid)?.origin||PRESTASHOP_STORES.find(s=>s.key===sid)?.origin;if(origin&&remoteId)window.open(origin.replace(/\/$/,'')+'/index.php?controller=product&id_product='+encodeURIComponent(remoteId),'_blank','noopener');};
 const openShopBackoffice=(sid,remoteId)=>{const direct=directBackofficeProductUrl(remoteId,sid,owner);if(direct){window.open(direct,'_blank','noopener');return;}const origin=WEBSITE_CHOICES.find(w=>w.key===sid||w.business_id===sid)?.origin||'';const raw=window.prompt('Indica una sola vez la URL del panel admin de esta tienda (ej. '+(origin||'https://tienda.com')+'/admin123):',origin?origin+'/':'');if(!raw)return;try{saveAdminBasePath(raw,sid);const url=directBackofficeProductUrl(remoteId,sid,owner);if(url)window.open(url,'_blank','noopener');}catch(err){window.alert(err?.message||'URL de administrador no válida.');}};
 function scopeStorePicker(){return '<label class="prd-field"><b>Tienda de la pestaña</b><select data-pr-store><option value="both">Selecciona una tienda</option>'+PRODUCT_STORES.map(shop=>'<option value="'+h(shop.key)+'">'+h(shop.label||shop.name)+'</option>').join('')+'</select></label>';}
 function render(){
  if(!current())return;
  if(!PRODUCT_STORES.some(s=>s.key===store))store=PRODUCT_STORES[0]?.key||'';
  if(!catalogScope)catalogScope=store;
  if(root.querySelector('.prd-quick-edit[open]'))return;
  if(root.classList.contains('prd-column-resizing')){renderAfterResize=true;return;}renderAfterResize=false;
  const active=document.activeElement,focus=root.contains(active)&&active.matches('input,select,textarea,button,summary')?{selector:active.id?'#'+CSS.escape(active.id):[...active.attributes].filter(a=>a.name.startsWith('data-pr-')).map(a=>'['+a.name+'="'+CSS.escape(a.value)+'"]').join(''),start:active.selectionStart,end:active.selectionEnd}:null;
  const opened=[...root.querySelectorAll('.prd-variant[open]')].map(el=>el.dataset.prVariant);
  const openCopyDetails=[...root.querySelectorAll('details[data-pr-copy-details][open]')].map(el=>el.dataset.prCopyDetails);
  const columnsOpen=!!root.querySelector('.prd-columns[open]'),columnSearch=root.querySelector('[data-pr-columns-search]')?.value||'';
  const tableOffset=root.querySelector('.prd-catalog-table')?.scrollLeft||0,columnMenuOffset=root.querySelector('.prd-columns>div')?.scrollTop||0,pickerScrollTop=root.querySelector('.prd-picker-table-viewport')?.scrollTop||0;
  const activeCopyDest=mode==='comparar'&&record?resolveCopyTarget():'';
  if(activeCopyDest)ensureDestContext(activeCopyDest);
  const copyLocked=activeCopyDest?createWizard.hasAttempted(activeCopyDest):false;
  const {destStatusHtml,destMatcherHtml}=activeCopyDest?copyDestinationInfo(activeCopyDest,copyLocked):{destStatusHtml:'',destMatcherHtml:''};
  const content=mode==='categorias'?(catalogScope==='both'?scopeStorePicker():'<div data-pr-categories-host></div>'):mode==='atributos'?(catalogScope==='both'?scopeStorePicker():'<div data-pr-attributes-host></div>'):mode==='catalogo'?catalog():mode==='ficha'?editor():mode==='variantes'?variantsPanel():mode==='comparar'?productPicker()+(record?stitchCopy({store,targetKey:activeCopyDest,isLocalTarget:isLocalCopyTarget(activeCopyDest),localCopyStock,central:!!centralData,stores:PRODUCT_STORES,record,destStatusHtml,destMatcherHtml,canUpload:isLocalCopyTarget(activeCopyDest)||createWizard.canCommit(activeCopyDest)||preflight.get(activeCopyDest)?.can_commit===true,copyCreated:!!localCopyResults.get(activeCopyDest)||!!createWizard.result(activeCopyDest)&&!createWizard.result(activeCopyDest)?.existing_product,copyPublished:!!targetRaw.get(activeCopyDest)?.__copyCompleted,copyImages:createWizard.copyImagesSelected(activeCopyDest),copyLocked,targetRecord:targetRaw.get(activeCopyDest),legacyHtml:comparisonPanel()}):comparisonPanel()):mode==='guardado'?(centralData?historyPanel():stitchSaved({record,legacyHtml:record?historyPanel():'',queue:copyQueue,drafts:savedDraftCards()})):bulk();
  captureInlineDraft();inlineCard=null;
  categoriesUI.unmount();attributesUI.dispose();controlsCleanup();photoCleanup();layoutCleanup();
  replacingDOM=true;try{root.innerHTML='<div class="prd-shell prd-stitch prd-professional">'+stitchHeader({stores:centralData?PRODUCT_STORES:undefined,central:!!centralData,pricingMode:pricingMode(),store:catalogScope,mode,status:displayStatus(status),count:rows.length,product:text(record?.name),draftCount:savedDraftCards().length,pending,connected:catalogScope==='both'?PRODUCT_STORES.every(s=>ready(s.key)):ready(store)})+'<div class="prd-body">'+content+'</div></div>';}finally{replacingDOM=false;}

  const categoriesHost=root.querySelector('[data-pr-categories-host]');if(categoriesHost)categoriesUI.mount(categoriesHost,store);
  const attributesHost=root.querySelector('[data-pr-attributes-host]');if(attributesHost)attributesUI.mount(attributesHost,store);
  const odooHost=root.querySelector('[data-pr-odoo-host]');if(odooHost&&record){const list=PRODUCT_STORES.length?PRODUCT_STORES:REMOTE_PRODUCT_STORES,key=store+'|'+record.id;const card=mountProductOdooInline(odooHost,{stores:list,defaultStore:store,initialProduct:record.__native||record,inlineDraft:inlineDrafts.get(key),startPrices:openPrices,rpc,importSupplierUrl,readRemoteImage,catalogLookup:async sid=>centralData?centralData.catalogue(sid):[],metaLookup:async sid=>centralData?.workspaceMeta?centralData.workspaceMeta(sid):null,onSaved:handleCentralProductSaved,onPublish:publishOdooProductToPrestashop,onOpenShop:openShopPublic,onOpenPrestashop:openShopBackoffice,onPullNow:pullOdooProductFromPrestashop,onBack:()=>{mode='catalogo';render();}});inlineCard={card,key};}
  const movementProduct=record?{...record,id:/^[1-9]\d{0,14}$/.test(String(record.id||''))?String(record.id):(record.__sourceProductId||record.__native?.source_id||record.__native?.details?.sourceData?.id||record.id),name:textValue(record.name),reference:record.reference||''}:null;
  const movementVariants=(variants||[]).map(v=>({...v,id:/^[1-9]\d{0,14}$/.test(String(v.id||''))?String(v.id):(v.__sourceVariantId||v.source_id||v.id)}));
  movementsUI.mount(root.querySelector('[data-pr-movements-host]'),{store,product:movementProduct,variants:movementVariants});
  for(const detail of root.querySelectorAll('.prd-variant'))if(opened.includes(detail.dataset.prVariant))detail.open=true;
  for(const detail of root.querySelectorAll('details[data-pr-copy-details]'))if(openCopyDetails.includes(detail.dataset.prCopyDetails))detail.open=true;
  if(columnsOpen&&root.querySelector('.prd-columns'))root.querySelector('.prd-columns').open=true;const columnSearchInput=root.querySelector('[data-pr-columns-search]');if(columnSearchInput){columnSearchInput.value=columnSearch;for(const label of root.querySelectorAll('[data-pr-column-option]'))label.hidden=!label.textContent.toLocaleLowerCase('es').includes(columnSearch.toLocaleLowerCase('es'));}
  layoutCleanup=attachProductTableLayout(root,{onWidth:(key,width)=>{if(width===null)delete columnWidths[key];else columnWidths[key]=width;saveCatalogPreferences();},onFinish:()=>{if(renderAfterResize)render();},onMove:moveCatalogColumn});if(columnsOpen&&root.querySelector('.prd-columns>div'))root.querySelector('.prd-columns>div').scrollTop=columnMenuOffset;root.querySelectorAll('[data-pr-category-branch]').forEach(node=>{node.ontoggle=()=>{if(organization){organization.categoryExpanded||={};organization.categoryExpanded[node.dataset.prCategoryBranch]=node.open;}};});controlsCleanup=enhanceProductSelects(root);photoCleanup=attachProductPhotoPreviews(root);hydrateLocalProductPhotos(root);const pickerViewport=root.querySelector('.prd-picker-table-viewport');if(pickerViewport){pickerViewport.scrollTop=pickerScrollTop;if(productPickerSize===Number.MAX_SAFE_INTEGER)pickerViewport.addEventListener('scroll',()=>{if(pickerViewport.scrollTop+pickerViewport.clientHeight>=pickerViewport.scrollHeight-80&&root.querySelector('[data-pr-action="picker-more"]')){productPickerRenderCap+=500;render();}},{passive:true});}const catalogTable=root.querySelector('.prd-catalog-table');if(catalogTable){catalogTable.scrollLeft=tableOffset;const position=root.querySelector('[data-pr-table-position]');if(position){const sync=()=>{const max=catalogTable.scrollWidth-catalogTable.clientWidth;position.disabled=max<=0;position.value=String(max>0?Math.round(catalogTable.scrollLeft/max*1000):0);};catalogTable.addEventListener('scroll',sync,{passive:true});sync();}}
  for(const cell of root.querySelectorAll('.prd-table-viewport td,.prd-table-viewport th'))cell.tabIndex=0;
  if(pending)for(const el of root.querySelectorAll('button,input,select,textarea'))el.disabled=true;
  if(focus?.selector){const target=root.querySelector(focus.selector);if(target&&!target.disabled){target.focus({preventScroll:true});if(focus.start!==null&&['text','search','url'].includes(target.type))target.setSelectionRange(focus.start,focus.end);}}
  if(mode==='comparar'&&centralCopy&&centralCopy.hasSource)centralCopy.bind(root);
  persistDraft();
 }
 async function invokeWebBridge(shop,action,args){
  const webKey=storeWebsiteKey(shop);
  if(!webKey)throw Error('Esta tienda es local de Central y no tiene una web PrestaShop conectada.');
  const permission=action.includes('_create_')&&action!=='prestashop_product_create_profile'?'create':action.includes('_step_')?(String(args.kind).startsWith('remove_')?'delete':args.existing_product!==true||['variation','attribute_group','attribute_value','feature','feature_value','manufacturer','supplier'].includes(args.kind)?'create':'edit'):['prestashop_product_prepare','prestashop_product_commit'].includes(action)?'edit':'view';
  if(permission==='edit'&&!canEdit()||permission==='create'&&!canCreate()||permission==='delete'&&!canDelete())throw Error('No tienes permiso de '+permission+' en Productos.');
  const generation=epoch;
  const site=WEBSITE_CHOICES.find(w=>w.key===webKey&&w.status==='active');
  if(!site)throw Error('La web de esta tienda no está activa.');
  if(!webConnections){
   const ctx=await rpc('totus_products_context',{p_action:'view'});
   if(!current()||epoch!==generation)throw Error('La sesión ha cambiado.');
   webConnections=Array.isArray(ctx?.connections)?ctx.connections:[];
  }
  const conn=webConnections.find(c=>c.id===site.connection_id&&c.enabled&&c.configured&&c.verified_revision===c.revision&&c.real_data_authorized===true);
  if(!conn)throw Error('Comprueba y autoriza la conexión PrestaShop de '+(PRODUCT_STORES.find(s=>s.key===shop)?.label||site.name)+' en Configuración → APIs.');
  if(action.endsWith('_commit')){catalogCache.delete(shop);destCatalogByStore.delete(shop);centralData?.invalidate(shop);++prefetchVersion;persistDraft();await storageQueue;if(storageError)throw Error('No se ha podido conservar la solicitud local. No se ha enviado a la tienda.');if(!current()||epoch!==generation)throw Error('La sesión ha cambiado.');}
  const r=await invoke({action,store:webKey,id:conn.id,revision:conn.revision,call_id:crypto.randomUUID(),...args});
  if(!current()||epoch!==generation)throw Error('La sesión ha cambiado.');
  if(r?.ok!==true||r.store!==webKey)throw Error('Respuesta de tienda no verificada.');
  return {...r,store:shop};
 }
 async function invokeShop(shop,action,args){
  if(centralData){
   if(!current())throw Error('La sesión ha cambiado.');
   const uuidId=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
   if(['prestashop_product_prepare','prestashop_product_commit'].includes(action)){
    if(uuidId.test(String(args.record_id||'')))return nativeEditor.invoke(shop,action,args);
    return invokeWebBridge(shop,action,args);
   }
   if(['prestashop_product_create_profile','prestashop_product_create_prepare','prestashop_product_create_commit','prestashop_product_step_prepare','prestashop_product_step_commit'].includes(action)){
    return invokeWebBridge(shop,action,args);
   }
   if(action==='prestashop_read'){
    const attrResources=['product_options','product_option_values','product_features','product_feature_values'];
    const bridgeResources=['currencies','image_types','product_suppliers','specific_prices','stock_movements','stock_movement_reasons','orders','order_details','order_histories','order_states','employees'];
    if((bridgeResources.includes(args.resource)||attrResources.includes(args.resource))&&storeWebsiteKey(shop)){const res=await invokeWebBridge(shop,action,args);return res&&typeof res==='object'?{...res,store:shop}:res;}
    if(args.resource==='stock_availables'&&Array.isArray(args.product_ids)&&args.product_ids.some(id=>!uuidId.test(String(id)))&&storeWebsiteKey(shop))return invokeWebBridge(shop,action,args);
    const r=await centralData.read(shop,args.resource,{id:args.record_id||null,search:args.search||'',page:args.page||0,size:args.page_size||100,product_ids:args.product_ids??null,display_ids:args.display_ids??null,references:args.references??null,search_field:args.search_field??null});
    return {ok:true,store:shop,resource:args.resource,page:args.page||0,...r};
   }
   if(action==='prestashop_item_read'){
    if(args.resource==='images')return invokeWebBridge(shop,action,args);
    if(!uuidId.test(String(args.record_id||''))&&args.resource==='products'){
     const byDisplay=await centralData.read(shop,'products',{display_ids:[String(args.record_id)]});
     if(byDisplay.rows.length===1)return {ok:true,store:shop,resource:args.resource,record_id:String(args.record_id),item:byDisplay.rows[0]};
     if(storeWebsiteKey(shop)){
      const webItem=await invokeWebBridge(shop,action,args);
      if(webItem.item&&!Array.isArray(webItem.item.__language_ids))webItem.item.__language_ids=['1'];
      return webItem;
     }
    }
    const r=await centralData.read(shop,args.resource,{id:args.record_id});
    if(r.rows.length!==1)throw Error('El registro ya no existe.');
    return {ok:true,store:shop,resource:args.resource,record_id:args.record_id,item:r.rows[0]};
   }
   throw Error('Esta operación requiere el editor de Central.');
  }

  if(!current())throw Error('La sesión ha cambiado.');
  const permission=action.includes('_create_')&&action!=='prestashop_product_create_profile'?'create':action.includes('_step_')?(String(args.kind).startsWith('remove_')?'delete':args.existing_product!==true||['variation','attribute_group','attribute_value','feature','feature_value','manufacturer','supplier'].includes(args.kind)?'create':'edit'):['prestashop_product_prepare','prestashop_product_commit'].includes(action)?'edit':'view';
  if(permission==='edit'&&!canEdit()||permission==='create'&&!canCreate()||permission==='delete'&&!canDelete())throw Error('No tienes permiso de '+permission+' en Productos.');
  const generation=epoch;
  const c=connection(shop);if(!ready(shop))throw Error('Comprueba la conexión de '+shop+' antes de consultar.');
  if(action.endsWith('_commit')){catalogCache.delete(shop);++prefetchVersion;persistDraft();await storageQueue;if(storageError)throw Error('No se ha podido conservar la solicitud local. No se ha enviado a la tienda.');if(!current()||epoch!==generation)throw Error('La sesión ha cambiado.');}
  const r=await invoke({action,store:shop,id:c.id,revision:c.revision,call_id:crypto.randomUUID(),...args});
  if(!current()||epoch!==generation)throw Error('La sesión ha cambiado.');
  if(r?.ok!==true||r.store!==shop)throw Error('Respuesta de tienda no verificada.');
  return r;
 }
 async function switchStore(next){
  if(!['both',...PRODUCT_STORES.map(s=>s.key)].includes(next)||next===catalogScope)return;
  if(centralData&&next!=='both')rememberCentralStore(actor(),next);
  const requestedMode=mode;
  rememberProductDraft();if(record)draftsByShop.set(store,structuredClone(snapshotDraft()));
  resetDraft();catalogScope=next;if(next!=='both')store=next;
  const nextStatus='Cargando catálogo de '+(PRODUCT_STORES.find(s=>s.key===next)?.name||'las tiendas')+'…';
  let loadingTimer=null;
  if(centralData){loadingTimer=setTimeout(()=>{if(current()&&catalogScope===next&&!rows.length){status=nextStatus;render();}},120);}
  else{rows=[];status=nextStatus;render();}
  page=0;hasMore=false;query='';catalogSearchTerm='';catalogStock.clear();catalogSelected.clear();catalogFilters={category:'',brand:'',active:''};
  const saved=next==='both'?null:draftsByShop.get(next);if(saved){const edits=tableEditor.snapshot();restoreDraft(saved);store=next;catalogScope=next;tableEditor.restore(edits);if(record?.id&&ready(next)){try{await refreshStoredProduct();}catch{resetDraft();draftsByShop.delete(next);mode='catalogo';}}}else mode='catalogo';
  mode=['catalogo','comparar','guardado','atributos','categorias'].includes(requestedMode)?requestedMode:record?requestedMode:'catalogo';
  try{if(next==='both'||ready(next))await loadCatalog(false);else{rows=[];status='Revisa la conexión de '+next+'.';}}
  finally{if(loadingTimer)clearTimeout(loadingTimer);}
 }

 async function loadItem(shop,resource,id){
  const r=await invokeShop(shop,'prestashop_item_read',{resource,record_id:String(id)});
  if(r.resource!==resource||String(r.record_id)!==String(id))throw Error('Detalle ajeno a la selección.');
  if(centralData&&resource==='products'){if(!Array.isArray(r.item.__language_ids)||!r.item.__language_ids.length)throw Error('La ficha guardada no contiene un idioma editable.');return r.item;}
  if(resource==='products'){if(!productLanguages.has(shop)){const profile=await invokeShop(shop,'prestashop_product_create_profile',{});if(!Array.isArray(profile.language_ids)||!profile.language_ids.length)throw Error('No se han podido verificar los idiomas del producto.');productLanguages.set(shop,profile.language_ids.map(String));}r.item.__language_ids=productLanguages.get(shop);}
  return r.item;
 }
 async function combinations(shop,product){
  catalogStock.delete(shop+'|'+product.id);
  const ids=associationIds(product,'combinations');
  const readEpoch=epoch;
  const list=await readPool(ids,async id=>{const item=await loadItem(shop,'combinations',id);
   if(String(item.id_product)!==String(product.id))throw Error('Combinación asociada a otro producto.');
   return item;
  },{current:()=>current()&&epoch===readEpoch});let productStockRows=[];
  const wanted=new Set(list.flatMap(v=>associationIds(v,'product_option_values')));
  try{for(let page=0;[...wanted].some(id=>!attributeNames.has(shop+'|'+id));page++){const data=await invokeShop(shop,'prestashop_read',{resource:'product_option_values',page,page_size:100});for(const value of data.rows||[]){attributeNames.set(shop+'|'+value.id,textValue(value.name));attributeValues.set(shop+'|'+value.id,value);}if(!data.possibly_more)break;if(!data.rows.length||page>=1000)throw Error('Valores de atributos incompletos.');}}catch{/* Missing names are explicit; no substitutions. */}
  try{if(!attributeGroups.has(shop)){const groups=new Map();for(let page=0;;page++){const data=await invokeShop(shop,'prestashop_read',{resource:'product_options',page,page_size:100});for(const group of data.rows||[])groups.set(String(group.id),textValue(group.name));if(!data.possibly_more)break;if(!data.rows.length||page>=1000)throw Error('Grupos incompletos.');}attributeGroups.set(shop,groups);}}catch{/* Unknown groups do not authorize a match by attribute. */}
  for(const variant of list){
   if(!variant.__attributes?.length){
    variant.__attributes=associationIds(variant,'product_option_values').map(id=>{const value=attributeValues.get(shop+'|'+id);return {group:attributeGroups.get(shop)?.get(String(value?.id_attribute_group))||'',value:attributeNames.get(shop+'|'+id)||''};});
   }
   const optionNames=associationIds(variant,'product_option_values').map(id=>attributeNames.get(shop+'|'+id)||'Atributo #'+id);
   variant.__attributeNames=optionNames.length?optionNames:(variant.__attributes||[]).map(a=>(a.group?a.group+': ':'')+a.value).filter(Boolean);
  }
  if(centralData&&!storeWebsiteKey(shop)){
   const nativeCat=Array.isArray(product.__native?.catalogue)?product.__native.catalogue:[];
   for(const variant of list){
    const entry=nativeCat.find(c=>String(c.variant_id)===String(variant.id));
    if(entry&&Number.isFinite(Number(entry.stock)))variant.__stock={id:entry.id,id_product:String(product.id),id_product_attribute:String(variant.id),id_shop:'0',quantity:String(entry.stock),out_of_stock:'0',depends_on_stock:'0',location:''};
   }
  }else{
   try{const stock=productStockRows;for(let page=0;;page++){const data=await invokeShop(shop,'prestashop_read',{resource:'stock_availables',product_ids:[String(product.id)],page,page_size:100});if(data.rows.some(row=>String(row.id_product)!==String(product.id)))throw Error('Existencias ajenas.');stock.push(...data.rows);if(!data.possibly_more)break;if(!data.rows.length||page>=1000)throw Error('Existencias incompletas.');}for(const variant of list){const matches=stock.filter(row=>String(row.id_product_attribute)===String(variant.id)&&(!product.id_shop_default||['0',String(product.id_shop_default)].includes(String(row.id_shop))));if(matches.length===1&&String(matches[0].quantity).trim()!==''&&Number.isFinite(Number(matches[0].quantity)))variant.__stock=matches[0];}}catch{productStockRows=[];for(const variant of list)delete variant.__stock;/* A failed read is never zero. */}
  }
  const summary=productStockSummary(product,list,list.length?list.filter(v=>v.__stock).map(v=>v.__stock):productStockRows);
  if(summary.total!==null)catalogStock.set(shop+'|'+product.id,summary.total);
  return list;
 }
 async function work(fn,{deferRender=false}={}){
  if(pending||!current())return;
  const generation=epoch;
  pending=true;
  try{if(!deferRender)render();await fn();}catch(e){if(current()&&epoch===generation)status=e?.message||String(e);}
  finally{if(epoch===generation){pending=false;if(current()){try{render();}catch(error){console.error(error);mode='catalogo';status='No se pudo mostrar la ficha. El borrador se conserva; puedes volver a abrirla desde el catálogo.';render();}}}}
 }
 async function loadCreationMetadata(){
  if(centralData)return;
  if(!catalogColumns.includes('creator'))return;
  const visible=visibleCatalog().slice(listPage*listSize,(listPage+1)*listSize);
  for(const shop of PRODUCT_STORES.map(s=>s.key)){const ids=visible.filter(p=>(p.__store||store)===shop).map(p=>String(p.id)).filter(id=>!creationMetadata.has(shop+'|'+id));for(let n=0;n<ids.length;n+=100){const batch=ids.slice(n,n+100),data=await rpc('totus_products_creation_metadata',{p_store:shop,p_product_ids:batch});if(!Array.isArray(data))throw Error('Autoría no verificable.');for(const id of batch)creationMetadata.set(shop+'|'+id,'');for(const item of data)if(batch.includes(String(item.product_id)))creationMetadata.set(shop+'|'+item.product_id,item.creator||'Usuario retirado');}}
 }
 async function loadCatalogStock(){
  if(centralData)return;
  await loadCreationMetadata();
  const visible=visibleCatalog().slice(listPage*listSize,(listPage+1)*listSize);
  for(const shop of [...new Set(visible.map(p=>p.__store||store))]){
   const products=visible.filter(p=>(p.__store||store)===shop),ids=products.map(p=>String(p.id)),totals=new Map();if(!ids.length)continue;
   for(let page=0;page<=1000;page++){
    const response=await invokeShop(shop,'prestashop_read',{resource:'stock_availables',product_ids:ids,page,page_size:100});
    for(const row of response.rows){
     if(!ids.includes(String(row.id_product)))throw Error('Existencias de otro producto.');
     const product=products.find(p=>String(p.id)===String(row.id_product)),variants=associationIds(product,'combinations').length>0;
     if(product?.id_shop_default&&String(row.id_shop)!=='0'&&String(row.id_shop)!==String(product.id_shop_default))continue;
     if(!Number.isFinite(Number(row.quantity)))throw Error('Existencias no verificables.');
     if(variants?String(row.id_product_attribute)!=='0':String(row.id_product_attribute)==='0')totals.set(shop+'|'+row.id_product,(totals.get(shop+'|'+row.id_product)||0)+Number(row.quantity));
    }
    if(!response.possibly_more){for(const [id,quantity]of totals)catalogStock.set(id,quantity);break;}
    if(page===1000)throw Error('Consulta de existencias incompleta.');
   }
  }
 }
 const projectedByNative=new WeakMap(),projectedRecordByProduct=new WeakMap();
 const projectCentralItem=(shop,p,centralProductRecord)=>{
  let base=projectedRecordByProduct.get(p);
  if(!base){base=centralProductRecord(p);projectedRecordByProduct.set(p,base);}
  return {...base,__store:shop};
 };
 let prewarmTimer=null;
 function scheduleCentralPrewarm(generation){
  if(!centralData||PRODUCT_STORES.length<2)return;
  if(prewarmTimer)clearTimeout(prewarmTimer);
  prewarmTimer=setTimeout(()=>{
   prewarmTimer=null;
   if(!current()||epoch!==generation)return;
   const activeShops=new Set(catalogScope==='both'?PRODUCT_STORES.map(s=>s.key):[catalogScope]);
   const others=PRODUCT_STORES.map(s=>s.key).filter(k=>k&&!activeShops.has(k));
   if(!others.length)return;
   void (async()=>{
    const {centralProductRecord}=await import('./central-product-adapter.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15');
    for(const shop of others){
     if(!current()||epoch!==generation)return;
     try{
      const [native]=await Promise.all([
       centralData.catalogue(shop),
       typeof centralData.workspaceMeta==='function'?centralData.workspaceMeta(shop):Promise.resolve(null)
      ]);
      if(Array.isArray(native)&&!projectedByNative.has(native)){
       projectedByNative.set(native,native.map(p=>projectCentralItem(shop,p,centralProductRecord)));
      }
     }catch{}
    }
   })();
  },1500);
 }
 async function loadCatalog(more,{stock=true}={}){
  if(centralData){
   const generation=epoch,shops=catalogScope==='both'?PRODUCT_STORES.map(s=>s.key).filter(Boolean):[catalogScope].filter(Boolean),nextRows=[],nextMeta=new Map(),nextStock=new Map();
   const auxiliaryKeys=[['categories','categories'],['tax_rule_groups','taxGroups'],['countries','countries'],['tax_rules','rules'],['taxes','taxes']];
   const [{centralProductRecord},...shopResults]=await Promise.all([
    import('./central-product-adapter.js?v=c3125981043cf00cb257fc3a2432954dee0a5e15'),
    ...shops.map(async shop=>{
     if(typeof centralData.workspaceMeta==='function'){
      const [native,metaRes]=await Promise.allSettled([centralData.catalogue(shop),centralData.workspaceMeta(shop)]);
      if(native.status==='rejected')throw native.reason;
      return {shop,native:native.value,bundleMeta:metaRes.status==='fulfilled'?metaRes.value:{brands:[],suppliers:[],directoryWarnings:[metaRes.reason?.message||'Metadatos pendientes'],categories:[],taxGroups:[],tax:{countries:[],rules:[],taxes:[]}}};
     }
     const [native,brandsRes,suppliersRes,...auxResults]=await Promise.allSettled([
      centralData.catalogue(shop),
      centralData.directory(shop,'brands'),
      centralData.directory(shop,'suppliers'),
      ...auxiliaryKeys.map(([resource])=>centralData.auxiliary(shop,resource))
     ]);
     if(native.status==='rejected')throw native.reason;
     return {shop,native:native.value,brandsRes,suppliersRes,auxResults};
    })
   ]);
   if(!current()||epoch!==generation)throw Error('La sesión ha cambiado.');
   for(const entry of shopResults){
    const {shop,native}=entry;
    let projected=projectedByNative.get(native);
    if(!projected){projected=native.map(p=>projectCentralItem(shop,p,centralProductRecord));projectedByNative.set(native,projected);}
    nextRows.push(...projected);
    if(entry.bundleMeta)nextMeta.set(shop,entry.bundleMeta);
    else{
     const {brandsRes,suppliersRes,auxResults}=entry;
     const brands=brandsRes.status==='fulfilled'?brandsRes.value:[],suppliers=suppliersRes.status==='fulfilled'?suppliersRes.value:[];
     const auxiliaryValues=Object.fromEntries(auxiliaryKeys.map(([,key],i)=>[key,auxResults[i].status==='fulfilled'?auxResults[i].value:[]]));
     nextMeta.set(shop,{brands,suppliers,directoryWarnings:[brandsRes,suppliersRes,...auxResults].filter(r=>r.status==='rejected').map(r=>r.reason.message),categories:auxiliaryValues.categories,taxGroups:auxiliaryValues.taxGroups,tax:{countries:auxiliaryValues.countries,rules:auxiliaryValues.rules,taxes:auxiliaryValues.taxes}});
    }
    for(const p of native)nextStock.set(shop+'|'+p.id,p.catalogue.reduce((sum,c)=>sum+Number(c.stock),0));
   }
   rows=nextRows;loadedCatalogScope=catalogScope;catalogMeta=nextMeta;catalogStock=nextStock;catalogSelected.clear();listPage=0;
   const meta=catalogMeta.get(store);catalogBrands=meta?.brands||[];catalogCategories=meta?.categories||[];catalogTaxContext=meta?.tax||{countries:[],rules:[],taxes:[]};hasMore=false;
   const warnings=[...new Set([...catalogMeta.values()].flatMap(m=>m.directoryWarnings||[]))];status=rows.length+' productos guardados en Central. La conexión web no es necesaria para consultarlos.'+(warnings.length?' Directorios auxiliares sin consultar: '+warnings.join(' · '):'');scheduleCentralPrewarm(generation);return;
  }

  if(!more){++prefetchVersion;rows=[];page=0;hasMore=false;listPage=0;catalogMore.clear();catalogSelected.clear();catalogStock.clear();}
  const shops=catalogScope==='both'?PRODUCT_STORES.map(s=>s.key):[catalogScope];
  if(!more&&!catalogSearchTerm&&shops.every(shop=>catalogCache.has(shop))){const generation=epoch,context=await productContext();if(!current()||epoch!==generation)throw Error('La sesión ha cambiado.');connections=context?.connections||[];
   if(shops.every(shop=>{const saved=catalogCache.get(shop),c=connection(shop);return ready(shop)&&saved.id===c.id&&saved.revision===c.revision;})){for(const shop of shops){const saved=catalogCache.get(shop);rows.push(...saved.rows);if(saved.meta)catalogMeta.set(shop,saved.meta);}const meta=catalogMeta.get(store);catalogCategories=meta?.categories||[];catalogBrands=meta?.brands||[];catalogTaxContext=meta?.tax||{countries:[],rules:[],taxes:[]};hasMore=false;status='Catálogo en caché de sesión: '+rows.length+' productos. Actualizar consulta de nuevo la tienda.';if(stock)await loadCatalogStock();const version=prefetchVersion,scope=catalogScope;queueMicrotask(()=>{void prefetchCatalog(version,scope,{refresh:true});});return;}}
  for(const shop of shops){
   if(more&&catalogMore.get(shop)===false)continue;
   const channels=catalogSearchTerm?['name','reference','ean13',...(/^\d+$/.test(catalogSearchTerm)?['id']:[])]:['all'];
   const responses=[];for(const channel of channels){const key=shop+'|'+channel;if(more&&catalogMore.get(key)===false)continue;const readPage=more&&!catalogSearchTerm?Math.floor(rows.filter(p=>(p.__store||store)===shop).length/Math.min(100,listSize)):page;const data=await invokeShop(shop,'prestashop_read',{resource:'products',page:readPage,page_size:Math.min(100,listSize),sort:'newest',...(channel==='all'?{}:channel==='id'?{product_ids:[catalogSearchTerm]}:{search:catalogSearchTerm,search_field:channel})});if(data.resource!=='products'||data.page!==readPage||!Array.isArray(data.rows))throw Error('Listado no verificable.');catalogMore.set(key,!!data.possibly_more);responses.push(data);}
   const response={resource:'products',page,rows:responses.flatMap(r=>r.rows),possibly_more:channels.some(channel=>catalogMore.get(shop+'|'+channel))};
   if(response.resource!=='products'||response.page!==page||!Array.isArray(response.rows))throw Error('Listado no verificable.');
   const keys=new Set(rows.map(catalogKey)),pageKeys=new Set();
   for(const product of response.rows){const row={...product,__store:shop},key=catalogKey(row);if(pageKeys.has(key)&&!catalogSearchTerm)throw Error('Producto repetido en una misma página.');pageKeys.add(key);if(keys.has(key))continue;keys.add(key);rows.push(row);}
   catalogMore.set(shop,!!response.possibly_more);
   if(!more&&(!catalogMeta.has(shop)||catalogMeta.get(shop).warnings?.length)){
    const meta={categories:[],brands:[],suppliers:[],taxGroups:[],warnings:[],tax:{countries:[],rules:[],taxes:[]}};
    const auxiliaryRead=async args=>{try{return await invokeShop(shop,'prestashop_read',args);}catch(error){if(!/connection closed|network|fetch failed|timed? ?out|timeout|HTTP (502|503|504)/i.test(String(error.message)))throw error;return invokeShop(shop,'prestashop_read',args);}};
    for(const [resource,key]of [['categories','categories'],['manufacturers','brands'],['suppliers','suppliers'],['tax_rule_groups','taxGroups'],['countries','countries'],['tax_rules','rules']]){
     try{const all=[];for(let p=0;p<=1000;p++){
      const data=await auxiliaryRead({resource,page:p,page_size:100});if(!Array.isArray(data.rows))throw Error('Respuesta incompleta');all.push(...data.rows);
      if(!data.possibly_more){if(['categories','brands','suppliers','taxGroups'].includes(key))meta[key]=all;else meta.tax[key]=all;break;}
      if(!data.rows.length||p===1000)throw Error('Catálogo auxiliar incompleto');
     }}catch{meta.warnings.push(resource);}
    }
    const country=meta.tax.countries.find(c=>String(c.iso_code).toUpperCase()==='ES'&&String(c.active)==='1');
    const taxIds=[...new Set(meta.tax.rules.filter(r=>country&&String(r.id_country)===String(country.id)).map(r=>String(r.id_tax)).filter(id=>/^[1-9]\d{0,14}$/.test(id)))];
    for(const record_id of taxIds){try{const data=await auxiliaryRead({resource:'taxes',record_id,page:0,page_size:100});if(!Array.isArray(data.rows))throw Error('Respuesta incompleta');meta.tax.taxes.push(...data.rows);}catch{meta.warnings.push('taxes');}}
    catalogMeta.set(shop,meta);
   }
  }
  const selected=catalogMeta.get(store);catalogCategories=selected?.categories||[];catalogBrands=selected?.brands||[];catalogTaxContext=selected?.tax||{countries:[],rules:[],taxes:[]};
  hasMore=shops.some(shop=>catalogMore.get(shop));page++;
  if(stock)try{await loadCatalogStock();}catch{/* A failed read is not zero stock. */}
  status='Catálogo de '+(catalogScope==='both'?'ambas tiendas':catalogScope)+': '+rows.length+' productos consultados'+(hasMore?' (parcial).':'.');
  if(!catalogSearchTerm&&!hasMore)cacheCatalogue({fresh:true});
  if(!more&&!catalogSearchTerm&&hasMore){const version=prefetchVersion,scope=catalogScope;setTimeout(()=>{void prefetchCatalog(version,scope);},0);}
  const missing=[...new Set(shops.flatMap(shop=>catalogMeta.get(shop)?.warnings||[]))];if(missing.length)status+=' Lecturas auxiliares pendientes: '+missing.map(key=>({categories:'categorías',manufacturers:'marcas',suppliers:'proveedores',tax_rule_groups:'grupos de impuestos',countries:'países',tax_rules:'reglas de impuestos',taxes:'tipos de IVA'}[key]||key)).join(', ')+'. Los datos no comprobados figuran como Sin verificar; pulsa Actualizar para repetir la lectura.';
 }

 function rememberProductDraft(){
  if(record)draftsByProduct.set(store+'|'+(record.id||record.draft_key||textValue(record.reference)||'new'),structuredClone(snapshotDraft()));
 }
 async function refreshStoredProduct(){
  if(!record?.id)return true;
  const activeStore=store,activeId=String(record.id),activeEpoch=epoch;
  const fresh=normalizedProduct(await loadItem(activeStore,'products',activeId)).raw;
  const freshVariants=await combinations(activeStore,fresh);
  if(!current()||epoch!==activeEpoch||store!==activeStore||String(record?.id)!==activeId)return false;
  record=fresh;variants=freshVariants;shopRecords.set(activeStore,record);return true;
 }
 async function openProduct(id,shop=store,{keepCatalog=false,prices=false}={}){
  openPrices=prices;

  rememberProductDraft();
  if(shop!==store||catalogScope==='both'){store=shop;if(!keepCatalog){catalogScope=shop;await loadCatalog(false);}else{const meta=catalogMeta.get(shop);catalogCategories=meta?.categories||[];catalogBrands=meta?.brands||[];catalogTaxContext=meta?.tax||{countries:[],rules:[],taxes:[]};}}
  const saved=draftsByProduct.get(store+'|'+id),queue=copyQueue;
  if(saved){restoreDraft(saved);copyQueue=queue;if(!await refreshStoredProduct())return;mode='ficha';status='Borrador del producto #'+id+' recuperado; ficha y '+variants.length+' combinaciones releídas.';return;}
  resetDraft();record=normalizedProduct(await loadItem(store,'products',id)).raw;
  shopRecords.clear();shopRecords.set(store,record);
  variants=await combinations(store,record);
  mode='ficha';targets=new Set(PRODUCT_STORES.map(s=>s.key).filter(s=>s!==store));status='Ficha #'+id+' y '+variants.length+' combinaciones leídas de '+store+'. Selecciona campos para preparar cambios.';
 }
 async function handleCentralProductSaved(saved){
  const list=saved||[];
  await Promise.all(list.map(async item=>{
   catalogCache.delete(item.storeId);
   if(item.id)draftsByProduct.delete(item.storeId+'|'+item.id);
   if(typeof centralData?.upsertProduct==='function'&&item.id){
    let fresh=(!item.published&&item.product?.id===item.id&&item.product.store_id===item.storeId)?item.product:null;
    if(!fresh){
     try{fresh=await rpc('totus_central_product_detail',{p_store:item.storeId,p_product:item.id});}catch{}
    }
    if(fresh?.id===item.id&&fresh.store_id===item.storeId)await centralData.upsertProduct(item.storeId,fresh);
    else centralData.invalidate(item.storeId);
   }else{
    centralData?.invalidate(item.storeId);
   }
  }));
  const currentSaved=list.find(x=>x.storeId===store&&x.id)||list[0];
  if(currentSaved?.id&&record?.id===currentSaved.id){
   const fresh=await loadItem(currentSaved.storeId,'products',currentSaved.id);
   record=fresh;shopRecords.set(currentSaved.storeId,fresh);variants=await combinations(currentSaved.storeId,fresh);
  }
  await work(()=>loadCatalog(false));
  for(const item of list){
   if(!item.published&&Number(item.res?.queued)>0&&item.storeId)void centralSync?.run(item.storeId);
  }
 }
 async function pullOdooProductFromPrestashop(storeId,productId){
  await invoke({action:'central_product_pull',store_id:storeId,product_id:productId});
  const fresh=await rpc('totus_central_product_detail',{p_store:storeId,p_product:productId});
  if(fresh?.id!==productId||fresh?.store_id!==storeId)throw Error('Central no confirmó la ficha traída de PrestaShop.');
  if(typeof centralData?.upsertProduct==='function')await centralData.upsertProduct(storeId,fresh);
  else centralData?.invalidate(storeId);
  catalogCache.delete(storeId);
  if(current()&&store===storeId&&record?.id===productId){
   record=centralProductRecord(fresh);
   shopRecords.set(storeId,record);
  }
  return fresh;
 }
 async function publishOdooProductToPrestashop(saved,modalState){
  // Un único recorrido: "Guardar en Central" ya deja el envío en cola (alta o edición) con los datos completos de cada tienda
  // (IVA, marca, proveedor, categorías, combinaciones, imágenes). Publicar solo ejecuta esa cola; no crea ni reescribe nada aparte.
  const failures=[];
  for(const item of saved||[]){
   const sid=item.storeId;
   const storeLabel=PRODUCT_STORES.find(s=>s.key===sid)?.label||sid;
   if(!item.id||!storeWebsiteKey(sid)){
    failures.push(storeLabel+': la ficha está en Central y la tienda requiere una conexión web.');
    continue;
   }
   if(item.res?.synchronization==='local'||item.res?.synchronization==='choose_destination'){
    failures.push(storeLabel+': la ficha está en Central y sigue pendiente de envío a la web.');
    continue;
   }
   item.published=true;
   try{
    if(!item.res){
     const preDetail=await rpc('totus_central_product_detail',{p_store:sid,p_product:item.id}).catch(()=>null);
     if(preDetail?.sync?.status!=='pending')return {needsQueue:true};
    }
    const syncRes=await centralSync?.run(sid);
    if(syncRes?.status&&!['completed','idle'].includes(syncRes.status)){
     let ownSynced=false;
     try{
      let detail=await rpc('totus_central_product_detail',{p_store:sid,p_product:item.id});
      for(let attempt=0;attempt<5&&detail?.sync?.status==='pending';attempt++){
       const nextRes=await centralSync?.run(sid);
       if(nextRes?.status&&['completed','idle'].includes(nextRes.status)){ownSynced=true;break;}
       detail=await rpc('totus_central_product_detail',{p_store:sid,p_product:item.id});
       if(!nextRes?.processed)break;
      }
      const ownStatus=detail?.sync?.status;
      if(!ownSynced&&detail?.source_id&&(!ownStatus||ownStatus==='completed'))ownSynced=true;
     }catch{}
     if(!ownSynced)failures.push((PRODUCT_STORES.find(s=>s.key===sid)?.label||sid)+': '+(syncRes.message||'No se pudo sincronizar con PrestaShop.'));
    }
   }catch(error){failures.push((PRODUCT_STORES.find(s=>s.key===sid)?.label||sid)+': '+(error?.message||error));}
  }
  if(failures.length){
   await handleCentralProductSaved(saved);
   throw Error(failures.join(' | '));
  }
 }
 async function openSuperProductModal({storeKey=store,initialProduct=null,initialDraft=null,trigger=null,startImport=false,initialImportUrl='',onImportReview=null}={}){
  if(!PRODUCT_STORES.length&&centralData){try{await productContext();}catch{}}
  const list=PRODUCT_STORES.length?PRODUCT_STORES:REMOTE_PRODUCT_STORES;
  let resolvedProduct=initialProduct;
  if(initialProduct?.id){
   try{
    const fresh=await rpc('totus_central_product_detail',{p_store:storeKey||store,p_product:initialProduct.id});
    if(fresh?.id)resolvedProduct=fresh;
   }catch{}
  }
  return openProductCreateModal({
   stores:list,
   defaultStore:storeKey||list[0]?.key||'',
   initialProduct:resolvedProduct,
   initialDraft,
   startImport,
   initialImportUrl:startImport?initialImportUrl:"",
   onImportReview,
   importSupplierUrl,
   readRemoteImage,
   rpc,
   onOpenShop:openShopPublic,
   onOpenPrestashop:openShopBackoffice,
   onPullNow:pullOdooProductFromPrestashop,
   trigger,
   catalogLookup:async sid=>centralData?centralData.catalogue(sid):[],
   metaLookup:async sid=>centralData?.workspaceMeta?centralData.workspaceMeta(sid):null,
   onSaved:handleCentralProductSaved,
   onPublish:publishOdooProductToPrestashop
  });
 }
 if(typeof window!=='undefined'){
  window.totusOpenProductCreateModal=openSuperProductModal;
  window.totusOpenProductCopyModal=async({storeKey,productId,targetStoreKey}={})=>{
   if(!canCreate())throw Error('No tienes permiso para crear productos.');
   if(pending||!storageReady||!PRODUCT_STORES.length){
    requestedCopy={storeKey,productId,targetStoreKey,owner:actor()};
    return;
   }
   requestedCopy=null;
   if(storeKey&&PRODUCT_STORES.some(s=>s.key===storeKey)){store=storeKey;if(catalogScope!==storeKey)await switchStore(storeKey);}
   await openProduct(productId,storeKey||store,{keepCatalog:true,prices:openPrices});
   if(targetStoreKey&&PRODUCT_STORES.some(s=>s.key===targetStoreKey))copyTargetStore=targetStoreKey;
   mode='comparar';
   if(record&&!fields.size){
    const dest=resolveCopyTarget();
    for(const shop of new Set([...targets,dest].filter(Boolean)))if(shop!==store)createWizard.selectCopyImages(shop,true);
    fields=new Set(Object.values(PRODUCT_SECTIONS).flat().filter(f=>record[f]!==undefined&&record[f]!==null));
    for(const v of variants)variantFields.set(keyFor(v),new Set(VARIANT_FIELDS.filter(f=>v[f]!==undefined&&v[f]!==null)));
   }
   if(current())render();
  };
 }
 function freshProduct(){
  rememberProductDraft();
  if(catalogScope==='both'){catalogScope=store;rows=[];page=0;hasMore=false;}
  resetDraft();editorSection='general';record={draft_key:'draft-'+crypto.randomUUID(),...Object.fromEntries(Object.values(PRODUCT_SECTIONS).flat().map(field=>[field,''])),id:null,redirect_type:'404',id_type_redirected:'0',active:'0',minimal_quantity:'1',available_for_order:'0',show_price:'1',online_only:'0',on_sale:'0',visibility:'both',condition:'new'};
  fields=new Set(['name','reference','price','description','meta_title','link_rewrite']);
  targets=new Set([store]);mode='ficha';status='Borrador nuevo. Prepara los campos y después selecciona la tienda de destino.';
 }
 async function readRemoteWebProduct(shop,remoteId){
  const res=await invokeWebBridge(shop,'prestashop_item_read',{resource:'products',record_id:String(remoteId)});
  if(res.resource!=='products'||!res.item)throw Error('No se pudo leer la ficha real de '+shop+'.');
  if(!productLanguages.has(shop)){
   const profile=await invokeWebBridge(shop,'prestashop_product_create_profile',{});
   if(Array.isArray(profile.language_ids)&&profile.language_ids.length)productLanguages.set(shop,profile.language_ids.map(String));
  }
  if(productLanguages.has(shop))res.item.__language_ids=productLanguages.get(shop);
  return res.item;
 }
 async function readRemoteWebCombinations(shop,remoteProduct){
  const ids=associationIds(remoteProduct,'combinations');
  if(!ids.length)return [];
  const list=[],readEpoch=epoch;
  const loaded=await readPool(ids,async id=>{
   const itemRes=await invokeWebBridge(shop,'prestashop_item_read',{resource:'combinations',record_id:String(id)});
   return itemRes.item;
  },{current:()=>current()&&epoch===readEpoch});
  list.push(...loaded.filter(Boolean));
  const wanted=new Set(list.flatMap(v=>associationIds(v,'product_option_values')));
  const valMap=new Map(),grpMap=new Map();
  if(wanted.size){
   try{for(let page=0;;page++){const data=await invokeWebBridge(shop,'prestashop_read',{resource:'product_option_values',page,page_size:100});for(const v of data.rows||[])valMap.set(String(v.id),v);if(!data.possibly_more||!data.rows?.length||page>=200)break;}}catch{}
   try{for(let page=0;;page++){const data=await invokeWebBridge(shop,'prestashop_read',{resource:'product_options',page,page_size:100});for(const g of data.rows||[])grpMap.set(String(g.id),textValue(g.name));if(!data.possibly_more||!data.rows?.length||page>=200)break;}}catch{}
  }
  for(const variant of list){
   variant.__attributes=associationIds(variant,'product_option_values').map(id=>{const val=valMap.get(String(id));return {group:grpMap.get(String(val?.id_attribute_group))||'',value:textValue(val?.name)};});
   variant.__attributeNames=associationIds(variant,'product_option_values').map(id=>textValue(valMap.get(String(id))?.name)||'Atributo #'+id);
  }
  return list;
 }
 async function resolveWebCopySource(dest){
  const preferredCat=destCategoryByStore.get(dest)||((!storeWebsiteKey(store))?(catalogMeta.get(dest)?.categories?.find(c=>textValue(c.name).trim().toLocaleLowerCase('es')==='inicio'||String(c.id)==='2')?.id||''):'');
  if(!centralData)return {...record,__sourceStore:store,__copyCatalog:organization?.store===store?organization.catalog:null};
  if(!storeWebsiteKey(store)){
   const baseCat=Array.isArray(record.__native?.catalogue)?record.__native.catalogue.find(c=>!c.variant_id):null;
   return {...record,__sourceStore:store,__sourceIsLocal:true,__preferredDestCategory:preferredCat?String(preferredCat):'',__localBaseStock:baseCat&&Number.isFinite(Number(baseCat.stock))?{quantity:String(baseCat.stock),out_of_stock:'0',depends_on_stock:'0',location:''}:null};
  }
  const srcRemoteId=String(record.__sourceProductId||'');
  if(/^[1-9]\d{0,14}$/.test(srcRemoteId)){
   try{
    const remoteSrc=await readRemoteWebProduct(store,srcRemoteId);
    return {...remoteSrc,...overrides,__sourceStore:store,__sourceProductId:String(remoteSrc.id),__preferredDestCategory:preferredCat?String(preferredCat):'',__copyCatalog:organization?.store===store?organization.catalog:null};
   }catch{}
  }
  return {...record,__sourceStore:store,__preferredDestCategory:preferredCat?String(preferredCat):'',__copyCatalog:organization?.store===store?organization.catalog:null};
 }
 async function syncRemoteProductToCentral(dest,remoteId,{sourceStore=null,sourceProductUuid=null}={}){
  const remoteSaved=await readRemoteWebProduct(dest,remoteId);
  const remoteVariants=await readRemoteWebCombinations(dest,remoteSaved);
  const syncRes=await rpc('totus_central_sync_copied_web_product',{p_store:dest,p_remote_id:Number(remoteId),p_item:remoteSaved,p_variants:remoteVariants,p_source_store:sourceStore||null,p_source_product:sourceProductUuid||null});
  centralData?.invalidate(dest);catalogCache.delete(dest);destCatalogByStore.delete(dest);destLinksByStore.delete(store);
  return {remoteSaved,centralUuid:syncRes?.productId||null};
 }
 async function prepare(){
  if(mode==='comparar'&&record?.id)targets=new Set([resolveCopyTarget()]);
  if(!record)throw Error('Abre una ficha o prepara un producto nuevo.');
  if(!targets.size)throw Error('Selecciona alguna tienda de destino.');
  const uuidRe=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const plans=[],readTargets=new Map(),copyNotices=[];
  for(const dest of targets){
   if(createWizard.hasAttempted(dest)&&comparison.has(dest)){plans.push(comparison.get(dest));if(targetRaw.has(dest))readTargets.set(dest,targetRaw.get(dest));copyNotices.push(dest+': se conserva la copia ya iniciada');continue;}
   const adapted={...(targetOverrides.get(dest)||{})};
   const catMap={};
   const srcCats=catalogMeta.get(store)?.categories||[],dstCats=catalogMeta.get(dest)?.categories||[];
   if(srcCats.length&&dstCats.length){const norm=s=>String(s||'').trim().toLocaleLowerCase('es');const byName=new Map(dstCats.map(c=>[norm(textValue(c.name)),String(c.id)]));for(const sc of srcCats){const match=byName.get(norm(textValue(sc.name)));if(match)catMap[String(sc.id)]=match;}}
   if(dest!==store){for(const change of adaptProductTexts({...record,...overrides},store,dest,{categoryMap:catMap}).changes)if(fields.has(change.field)&&!Object.prototype.hasOwnProperty.call(adapted,change.field))adapted[change.field]=textValue(change.after);if(Object.keys(adapted).length)targetOverrides.set(dest,adapted);}

   const redirect=productCopyRedirect({fields,source:record,overrides,adapted,crossStore:dest!==store});if(redirect.notice)copyNotices.push(dest+': '+redirect.notice);
   const sourceRef=String(Object.prototype.hasOwnProperty.call(adapted,'reference')?adapted.reference:Object.prototype.hasOwnProperty.call(overrides,'reference')?overrides.reference:textValue(record.reference)).trim();
   const localDest=isLocalCopyTarget(dest);
   let target=null,related=[];
   const explicit=String(targetIds.get(dest)||'').trim().replace(/^#/,'');
   if(explicit){
    if(centralData&&!localDest){
     if(uuidRe.test(explicit)){
      const centralTarget=await loadItem(dest,'products',explicit);
      const remoteDestId=String(centralTarget.__sourceProductId||'');
      if(/^[1-9]\d{0,14}$/.test(remoteDestId)){target=await readRemoteWebProduct(dest,remoteDestId);related=await readRemoteWebCombinations(dest,target);}
      else{target=centralTarget;related=await combinations(dest,centralTarget);}
     }else if(/^P-\d+$/i.test(explicit)){
      const byDisp=await invokeShop(dest,'prestashop_read',{resource:'products',page:0,page_size:10,display_ids:[explicit.toUpperCase()]});
      if(byDisp.rows.length!==1)throw Error('No se encontró un producto único con ID #'+explicit+' en '+(PRODUCT_STORES.find(s=>s.key===dest)?.label||dest)+'.');
      const centralTarget=await loadItem(dest,'products',byDisp.rows[0].id);
      const remoteDestId=String(centralTarget.__sourceProductId||'');
      if(/^[1-9]\d{0,14}$/.test(remoteDestId)){target=await readRemoteWebProduct(dest,remoteDestId);related=await readRemoteWebCombinations(dest,target);}
      else{target=centralTarget;related=await combinations(dest,centralTarget);}
     }else if(/^[1-9]\d{0,14}$/.test(explicit)){
      target=await readRemoteWebProduct(dest,explicit);
      related=await readRemoteWebCombinations(dest,target);
     }else throw Error('ID del producto de destino no válido para '+(PRODUCT_STORES.find(s=>s.key===dest)?.label||dest)+'.');
    }else if(centralData){
     if(uuidRe.test(explicit)){target=await loadItem(dest,'products',explicit);}
     else if(/^(?:[1-9]\d{0,14}|P-\d+)$/i.test(explicit)){
      const byDisp=await invokeShop(dest,'prestashop_read',{resource:'products',page:0,page_size:10,display_ids:[explicit.toUpperCase()]});
      if(byDisp.rows.length!==1)throw Error('No se encontró un producto único con ID #'+explicit+' en '+(PRODUCT_STORES.find(s=>s.key===dest)?.label||dest)+'.');
      target=await loadItem(dest,'products',byDisp.rows[0].id);
     }else throw Error('ID del producto de destino no válido para '+(PRODUCT_STORES.find(s=>s.key===dest)?.label||dest)+'.');
     related=await combinations(dest,target);
    }else{
     if(!/^[1-9]\d{0,14}$/.test(explicit))throw Error('ID del producto de destino no válido para '+dest+'.');
     target=await loadItem(dest,'products',explicit);
     related=await combinations(dest,target);
    }
    readTargets.set(dest,target);
   }
   if(!explicit&&dest!==store&&centralData){
    const linkedUuid=findLinkedTargetId(store,record.id,dest);
    if(linkedUuid&&uuidRe.test(linkedUuid)){
     try{
      const centralTarget=await loadItem(dest,'products',linkedUuid);
      if(!localDest&&/^[1-9]\d{0,14}$/.test(String(centralTarget.__sourceProductId||''))){
       target=await readRemoteWebProduct(dest,centralTarget.__sourceProductId);
       related=await readRemoteWebCombinations(dest,target);
      }else{
       target=centralTarget;
       related=await combinations(dest,centralTarget);
      }
      readTargets.set(dest,target);
     }catch{}
    }
   }
   if(!explicit&&!target&&dest!==store&&validReference(sourceRef)){
    const found=await (centralData&&!localDest?invokeWebBridge:invokeShop)(dest,'prestashop_read',{resource:'products',page:0,page_size:100,sort:'oldest',references:[sourceRef]});
    if(found.possibly_more)throw Error('Hay más coincidencias en '+dest+'. No se selecciona destino automáticamente.');
    const match=matchExactReference(found.rows,sourceRef);
    if(match.status==='ambiguous')throw Error('Referencia duplicada en '+dest+'. Revisión manual necesaria.');
    if(match.status==='matched'){
     if(centralData&&!localDest){
      target=await readRemoteWebProduct(dest,match.product.id);
      related=await readRemoteWebCombinations(dest,target);
     }else{
      target=await loadItem(dest,'products',match.product.id);
      related=await combinations(dest,target);
     }
     readTargets.set(dest,target);
    }
   }
   let sourceForPlan=record;
   let variantsForPlan=variants;
   if(centralData&&!localDest&&storeWebsiteKey(store)&&/^[1-9]\d{0,14}$/.test(String(record.__sourceProductId||''))&&variants.some(v=>(variantFields.get(keyFor(v))?.size||0)>0)){
    try{
     const remoteSrc=await readRemoteWebProduct(store,record.__sourceProductId);
     const remoteSrcVars=await readRemoteWebCombinations(store,remoteSrc);
     sourceForPlan={...record,...remoteSrc,id:record.id};
     variantsForPlan=variants.map(v=>{
      const rv=remoteSrcVars.find(r=>String(r.id)===String(v.__sourceVariantId));
      return rv?{...v,associations:rv.associations,__attributes:rv.__attributes?.length?rv.__attributes:v.__attributes}:v;
     });
    }catch{}
   }
   const matchedVariantIds=new Set();
   const selected=variantsForPlan.filter(v=>(variantFields.get(keyFor(v))?.size||0)>0).map(v=>{
    const match=matchVariantInStore(v,related);if(match.status==='ambiguous')throw Error('Referencia o atributos de combinación ambiguos en '+dest+'.');if(match.variant){if(matchedVariantIds.has(String(match.variant.id)))throw Error('Dos combinaciones de origen coinciden con la misma combinación de destino. Revisa la selección.');matchedVariantIds.add(String(match.variant.id));}
    return {source:v,target:match.variant,fields:[...(variantFields.get(keyFor(v))||[])],overrides:variantOverrides.get(keyFor(v))||{}};
   });
   plans.push(buildProductPlan({source:sourceForPlan,target,store:dest,stores:PRODUCT_STORES,fields:redirect.fields,overrides:redirect.overrides,variants:selected}));
  }
  for(const [shop,item] of readTargets)shopRecords.set(shop,item);
  targetRaw=readTargets;comparison=new Map(plans.map(p=>[p.store,p]));preview=plans;mode='comparar';status='Propuesta preparada para '+plans.length+' tienda(s). Ningún dato se ha modificado.'+(copyNotices.length?' '+copyNotices.join(' '):'');
 }
 async function chooseCopyLanguage(dest){
  const ids=targetLanguageIds(dest,'name'),chosen=targetLanguages.get(dest)||{};if(LOCALIZED_PRODUCT_FIELDS.every(field=>chosen[field]))return;
  let languageId=ids.length===1?ids[0]:null,sourceId=null;
  if(!languageId){const original=await readShopCatalog(store,'languages'),destination=await readShopCatalog(dest,'languages'),sourceIds=record.__language_ids||[],active=original.filter(row=>String(row.active)==='1'&&sourceIds.includes(String(row.id))),sourceLanguage=sourceIds.length===1?original.find(row=>String(row.id)===sourceIds[0]):active.length===1?active[0]:null,matches=destination.filter(row=>row.iso_code&&row.iso_code===sourceLanguage?.iso_code&&ids.includes(String(row.id)));if(matches.length===1){languageId=String(matches[0].id);sourceId=String(sourceLanguage.id);}}
  if(languageId){for(const field of LOCALIZED_PRODUCT_FIELDS)if(!chosen[field])chosen[field]=languageId;targetLanguages.set(dest,chosen);
   if(sourceId){const plan=comparison.get(dest);for(const change of plan?.changes||[]){if(!LOCALIZED_PRODUCT_FIELDS.includes(change.field)||Object.hasOwn(overrides,change.field))continue;const raw=record[change.field],translations=Array.isArray(raw)?raw:raw?.language,translation=Array.isArray(translations)?translations.find(row=>String(row.id??row.language_id)===sourceId)?.value:raw;if(translation===undefined)continue;const adapted=adaptProductTexts({...record,[change.field]:translation},store,dest).changes.find(row=>row.field===change.field);change.after=adapted?textValue(adapted.after):textValue(translation);}}
  }
 }
 async function previewXml(dest){
  await chooseCopyLanguage(dest);
  const plan=comparison.get(dest);
  if(!plan||!plan.target_id)throw Error('Solo se puede validar XML de productos existentes. La creación requiere su propio contrato.');
  // Product fields and combinations have separate previews. Do not imply full-plan validation.
  const requested=plan.changes.filter(c=>c.changed);
  if(!requested.length)throw Error('No hay cambios de campos para validar.');
  const enabled=new Set(PRODUCT_WRITE_FIELDS.products),localized=new Set(LOCALIZED_PRODUCT_FIELDS);
  if(requested.some(c=>!enabled.has(c.field)))throw Error('Hay campos cuyo contrato de escritura está pendiente. Deselecciónalos para validar los demás.');
  for(const change of requested.filter(c=>localized.has(c.field))){
   const id=targetLanguages.get(dest)?.[change.field];
   if(!id||!targetLanguageIds(dest,change.field).includes(id))throw Error('Elige el idioma real de destino para '+change.field+' antes de validar.');
  }
  if(requested.some(c=>typeof c.after!=='string'&&typeof c.after!=='number'&&typeof c.after!=='boolean'))throw Error('El campo no admite escritura automática; revisa sus idiomas o relaciones.');
  const response=await invokeShop(dest,'prestashop_product_prepare',{resource:'products',record_id:plan.target_id,
   changes:requested.map(c=>({field:c.field,value:productInputValue(c.field,String(c.after)),...(localized.has(c.field)?{language_id:targetLanguages.get(dest)[c.field]}:{})}))});
  if(response.persisted!==false||response.record_id!==plan.target_id||!/^[a-f0-9]{64}$/.test(response.fingerprint||''))throw Error('La preparación del servidor no es verificable.');
  preflight.set(dest,{record_id:plan.target_id,fingerprint:response.fingerprint,changes:response.changes.map(({field,value,language_id})=>({field,value,...(language_id?{language_id}:{})})),can_commit:response.can_commit===true,request_id:crypto.randomUUID(),fields:response.changes.map(c=>c.field)});
  status='XML del producto validado para '+dest+': '+response.changes.length+' campos. Las variaciones se comprueban aparte. Sin guardado.';
 }
 async function previewVariant(dest,id){
  const plan=comparison.get(dest),variant=plan?.variants.find(v=>v.target_id===id);
  if(!variant)throw Error('No existe una variación de destino seleccionada.');
  const changes=variant.changes.filter(c=>c.changed);
  if(!changes.length)throw Error('No hay cambios para comprobar en esta variación.');
  if(changes.some(c=>!PRODUCT_WRITE_FIELDS.combinations.includes(c.field)||typeof c.after!=='string'&&typeof c.after!=='number'))throw Error('Hay campos de variante sin contrato de escritura validado.');
  const result=await invokeShop(dest,'prestashop_product_prepare',{resource:'combinations',record_id:id,expected_product_id:plan.target_id,changes:changes.map(c=>({field:c.field,value:productInputValue(c.field,String(c.after))}))});
  if(result.persisted!==false||result.record_id!==id||!/^[a-f0-9]{64}$/.test(result.fingerprint||''))throw Error('La validación XML de la variación no es verificable.');
  variantPreflight.set(dest+'|'+id,{fingerprint:result.fingerprint,changes:changes.map(c=>({field:c.field,value:productInputValue(c.field,String(c.after))})),can_commit:result.can_commit===true,request_id:crypto.randomUUID(),fields:changes.map(c=>c.field)});
  status='Variación #'+id+' de '+dest+' comprobada sin escribir. Pendiente de verificar atributos antes de guardar.';
 }
 async function readShopCatalog(shop,resource){const all=[];for(let page=0;;page++){const response=await invokeShop(shop,'prestashop_read',{resource,page,page_size:100,sort:'oldest'});if(!Array.isArray(response.rows))throw Error('No se pudo consultar '+resource);all.push(...response.rows);if(!response.possibly_more)return all;if(!response.rows.length||page>=1000)throw Error('Catálogo incompleto: '+resource);}}
 async function editDraftAttributes(id){
  const variant=variants.find(v=>keyFor(v)===id);if(!variant||variant.id)throw Error('Selecciona una variación nueva.');
  const shop=store,product=record.draft_key;let groups,values;await work(async()=>{groups=await readShopCatalog(shop,'product_options');values=await readShopCatalog(shop,'product_option_values');});if(store!==shop||record?.draft_key!==product||!groups||!values)return;const dialog=document.createElement('dialog');dialog.className='prd-select-dialog';dialog.innerHTML='<h3>Atributos de la variación</h3>'+attributeGroupSelectors(groups,values,associationIds(variant,'product_option_values'),{rowId:id})+'<button type="button" data-draft-attributes-done>Guardar selección</button>';
  dialog.onchange=event=>{event.stopPropagation();const group=event.target.dataset.prStageAttributeGroup;if(!group)return;const groupIds=new Set(values.filter(v=>String(v.id_attribute_group)===group).map(v=>String(v.id))),chosen=associationIds(variant,'product_option_values').filter(v=>!groupIds.has(v));if(event.target.value)chosen.push(event.target.value);variant.associations.product_option_values=chosen.map(id=>({id}));variant.__attributes=chosen.map(id=>{const value=values.find(v=>String(v.id)===id),group=groups.find(g=>String(g.id)===String(value.id_attribute_group));return {group:textValue(group.name),value:textValue(value.name)};});variant.__attributeNames=variant.__attributes.map(v=>v.group+': '+v.value);persistDraft();};
  dialog.querySelector('[data-draft-attributes-done]').onclick=()=>{dialog.close();render();};showProductDialog(root,dialog,{label:'Atributos de la variación'});
 }
 async function prepareDraftPhotos(files){
  const types=await readShopCatalog(store,'image_types'),type=types.find(t=>t.name==='large_default'&&String(t.products)==='1');if(!type)throw Error('No se ha verificado el tamaño de imagen de esta tienda.');
  for(const file of files)draftPhotos.push({_draftKey:crypto.randomUUID(),...await normalizeProductImage(file,{removeBackground:true,canvasSize:{width:Number(type.width),height:Number(type.height)}})});
  status=draftPhotos.length+' fotos preparadas; se enviarán al publicar.';
 }
 async function publishCurrent(){
  const creating=!record?.id;
  if(creating?!canCreate():!canEdit())throw Error('No tienes permiso para publicar.');
  const includeVariants=publicationScope==='all',source={...record,...overrides,...(organization?.store===store?organization.fields:{}),__sourceStore:store};let plan;
  if(!record.id){
   const selected=includeVariants?variants.filter(v=>!v.id):[];
   for(const v of selected)if(!associationIds(v,'product_option_values').length)throw Error('Selecciona los atributos de '+(v.reference||'cada variación')+' antes de publicar.');
   plan=comparison.get(store);if(createWizard.hasAttempted(store)&&!createWizard.result(store))await createWizard.perform('create-verify',store,plan,source);if(!createWizard.result(store)){
    plan=buildProductPlan({source,target:null,store,stores:PRODUCT_STORES,fields:Object.values(PRODUCT_SECTIONS).flat().filter(key=>source[key]!==undefined&&source[key]!==''),variants:selected.map(v=>({source:{...v,...variantOverrides.get(keyFor(v)),...((variantOverrides.get(keyFor(v))?.quantity??'')!==''?{__stock:{quantity:String(variantOverrides.get(keyFor(v)).quantity),out_of_stock:'0',depends_on_stock:'0',location:''}}:{})},fields:VARIANT_FIELDS.filter(key=>(variantOverrides.get(keyFor(v))?.[key]??v[key])!==undefined&&(variantOverrides.get(keyFor(v))?.[key]??v[key])!=='')}))});
    comparison.set(store,plan);preview=[plan];targets=new Set([store]);
    if(!createWizard.hasProfile(store))await createWizard.perform('create-load',store,plan,source);
    if(organization?.store===store)createWizard.configureOrganization(store,plan,source,organization);
    if(!createWizard.hasCategory(store,plan,source)){inlineStage=true;status='Selecciona la categoría del producto para continuar.';return;}
    await createWizard.perform('create-prepare',store,plan,source);await createWizard.perform('create-accept',store,plan,source);
   }

  }else{
   if(Object.keys(overrides).length){await reviewDirectProduct();editConfirm.set(store,'GUARDAR');await commitEdit(store);}
   if(includeVariants)for(const variant of variants.filter(v=>v.id&&Object.keys(variantOverrides.get(String(v.id))||{}).length)){await reviewDirectVariant(String(variant.id));editConfirm.set(store+'|'+variant.id,'GUARDAR');await commitVariant(store,String(variant.id));}
   await createWizard.openExisting(store,record);plan=comparison.get(store)||{operation:'update',store,target_id:String(record.id),changes:[],variants:[],warnings:[]};comparison.set(store,plan);
  }
  if(includeVariants){
   for(const stored of draftPhotos){const {_draftKey,...image}=stored;await createWizard.perform('create-stage-add',store,plan,source,{kind:'image',image,draftImageKey:_draftKey});}
   for(const variant of variants.filter(v=>!v.id)){const values={...variant,...variantOverrides.get(keyFor(variant))};await createWizard.perform('create-stage-add',store,plan,source,{kind:'variation',draftVariantKey:variant.draft_key,draftFields:Object.fromEntries(VARIANT_FIELDS.filter(field=>values[field]!==undefined&&values[field]!=='').map(field=>[field,values[field]])),attributes:associationIds(variant,'product_option_values'),draftImageKeys:variant.__draftImageKeys,sourceStock:values.quantity!==undefined&&values.quantity!==''?{quantity:String(values.quantity),out_of_stock:'0',depends_on_stock:'0',location:''}:null});}
  }
  if(record.id&&organization?.store===store){await createWizard.perform('create-stage-add',store,plan,source,{kind:'finish',finishFields:organization.fields,finishAssociations:{categories:organization.categories,tags:organization.tags,accessories:organization.related,product_features:organization.features}});}
  status=await createWizard.perform('create-stage-publish',store,plan,source,{includeVariants});
  const remainingDrafts=includeVariants?[]:variants.filter(v=>!v.id),saved=createWizard.result(store);
  if(!saved?.record_id)throw Error('La web no ha confirmado la ficha.');
  let savedId=saved.record_id;
  if(centralData&&creating){
   const synchronized=await syncRemoteProductToCentral(store,saved.record_id);
   if(!synchronized.centralUuid)throw Error('PrestaShop guardó el producto. Falta confirmar la ficha de Central. Reintenta desde este borrador.');
   savedId=synchronized.centralUuid;
  }
  record=await loadItem(store,'products',savedId);
  variants=[...await combinations(store,record),...remainingDrafts];
  overrides={};if(includeVariants){draftPhotos=[];variantOverrides.clear();}
  targetRaw.set(store,record);shopRecords.set(store,record);inlineStage=false;mode='ficha';
  status='Producto #'+saved.record_id+(centralData&&creating?' guardado y verificado en PrestaShop y Central.':' publicado y releído en la tienda.');
 }
 function newVariant(){
  if(!record)throw Error('Crea o abre una ficha primero.');
  const item={draft_key:'draft-'+crypto.randomUUID(),reference:'',price:'',weight:'',ean13:'',minimal_quantity:'1',associations:{product_option_values:[]}};
  variants.push(item);variantFields.set(keyFor(item),new Set(['reference','price','minimal_quantity']));status='Variación de borrador añadida. Sus atributos requerirán correspondencia en destino.';
 }
 async function mount(node){
  ensureStitchProductFonts();
  dispose();tableEditor.restore([]);draftsByShop.clear();draftsByProduct.clear();copyQueue=[];storageReady=false;root=node;productPickerQuery='';productPickerPage=0;productPickerCollapsed=true;productPickerRenderCap=250;productPickerFilters={category:'',brand:'',active:'',store:''};copyTargetStore='';localCopyStock=false;destSearchQuery='';destCatalogByStore.clear();destLinksByStore.clear();destLoading.clear();webConnections=null;localCopyResults.clear();owner=actor();if(cacheOwner!==owner){catalogCache.clear();cacheOwner=owner;}const gen=++epoch;root.dataset.prEpoch=String(gen);mode='catalogo';store='';catalogScope='';loadedCatalogScope='';catalogMeta.clear();creationMetadata.clear();productLanguages.clear();catalogMore.clear();catalogSelected.clear();catalogStock.clear();catalogFilters={category:'',brand:'',active:''};try{catalogColumns=productColumns(JSON.parse(localStorage.getItem(layoutPrefix()+'columns:'+owner)||JSON.stringify(defaultColumns())));}catch{catalogColumns=defaultColumns();}try{if(!catalogColumns.includes('active')&&!localStorage.getItem('totus.productos.estado_col_v1')){const idx=catalogColumns.indexOf('name');catalogColumns.splice(idx>=0?idx+1:catalogColumns.length,0,'active');localStorage.setItem('totus.productos.estado_col_v1','1');}}catch{}try{columnWidths=productColumnWidths(JSON.parse(localStorage.getItem(layoutPrefix()+'widths:'+owner)||'null'));}catch{columnWidths={};}layoutSaveState='Distribución personal: los cambios se guardan automáticamente.';catalogViewName='';try{catalogViews=JSON.parse(localStorage.getItem(layoutPrefix()+'views:'+owner)||'[]').filter(v=>v&&typeof v.name==='string'&&Array.isArray(v.columns)&&[10,20,50,100,Number.MAX_SAFE_INTEGER].includes(v.size)).map(v=>({...v,columns:productColumns(v.columns),filters:{category:v.filters?.category||'',brand:v.filters?.brand||'',active:['0','1'].includes(v.filters?.active)?v.filters.active:''}}));}catch{catalogViews=[];}offerBatch.reset();status='Comprobando conexiones. Ningún dato se modifica.';rows=[];page=0;hasMore=false;resetDraft();
  if(!allowed()){root.textContent='No tienes permiso de consulta de PrestaShop.';return;}
  root.ondblclick=e=>{const cell=e.target.closest('[data-pr-quick-field]');if(cell&&!e.target.closest('input,select,textarea,button,a'))openQuickCell(cell);};
  root.ondragover=e=>{if(e.target.closest('[data-pr-image-drop]')){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='copy';}};
  root.ondrop=e=>{if(!e.target.closest('[data-pr-image-drop]'))return;e.preventDefault();const files=Array.from(e.dataTransfer?.files||[]);if(!files.length)return;void work(async()=>{
   if(!record?.id){await prepareDraftPhotos(files);return;}
   const fresh=await loadItem(store,'products',String(record.id));await createWizard.openExisting(store,fresh);
   const plan={operation:'update',store,source_id:String(record.id),target_id:String(record.id),changes:[],variants:[],warnings:[]};comparison.set(store,plan);preview=[plan];targetRaw.set(store,fresh);targets=new Set([store]);
   await createWizard.perform('create-stage-tab',store,plan,fresh,{tab:'image'});inlineStage=true;mode='ficha';editorSection='imagenes';
   for(const file of files){await createWizard.perform('create-stage-add',store,plan,fresh,{kind:'image'});render();const input=[...root.querySelectorAll('[data-pr-stage-file]')].at(-1);status=await createWizard.handleFile({files:[file],dataset:{...input.dataset}});}
   status=files.length+' fotos preparadas. Revisa, valida y guarda cada imagen antes de enviarla a la tienda.';
  });};
  root.oninput=e=>{if(e.target.matches('[data-pr-category-search]')&&organization){organization.categoryQuery=e.target.value;organization.categoryPage=0;persistDraft();render();return;}
   if(replacingDOM)return;
   if(e.target.matches('[data-pr-columns-search]')){for(const label of root.querySelectorAll('[data-pr-column-option]'))label.hidden=!label.textContent.toLocaleLowerCase('es').includes(e.target.value.toLocaleLowerCase('es'));return;}
   if(e.target.matches('[data-pr-picker-search]')){productPickerQuery=e.target.value;productPickerPage=0;productPickerRenderCap=250;clearTimeout(pickerSearchTimer);pickerSearchTimer=setTimeout(()=>{if(current())render();},150);if(!centralData)queueCatalogSearch(productPickerQuery);return;}
   if(e.target.matches('[data-pr-dest-search]')){destSearchQuery=e.target.value;clearTimeout(pickerSearchTimer);pickerSearchTimer=setTimeout(()=>{if(current())render();},150);return;}
   if(e.target.matches('[data-pr-create-language],[data-pr-create-field="reference"],[data-pr-create-field="related_reference"]')&&createWizard.handleChange(e.target)){persistDraft();root.querySelectorAll('.prd-create-confirm').forEach(n=>n.hidden=true);return;}
   if(e.target.matches('[data-pr-table-position]')){const viewport=root.querySelector('.prd-catalog-table');if(viewport)viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)*Number(e.target.value)/1000;return;}if(e.target.matches('[data-pr-create-confirm],[data-pr-create-retry-confirm],[data-pr-stage-remove-confirm]')&&createWizard.handleChange(e.target)){syncWizardTextControls(e.target);return;}if(e.target.matches('[data-pr-search]')){query=e.target.value;listPage=0;clearTimeout(searchRenderTimer);searchRenderTimer=setTimeout(()=>{if(current())render();},180);if(!centralData)queueCatalogSearch(query);}};
  root.onchange=e=>{
   if(inlineCard?.card.isProductBusy()&&!e.target.closest('.totus-odoo-inline-card'))return;
   if(e.target.matches('[data-pr-sort]')){const [field,direction]=e.target.value.split(':');void work(()=>changeCatalogSort(field,direction));return;}
   if(e.target.matches('[data-pr-publication-scope]')){publicationScope=e.target.value;persistDraft();return;}
   if(e.target.matches('[data-pr-draft-files]')){const files=[...e.target.files];void work(()=>prepareDraftPhotos(files));return;}

   if(replacingDOM)return;
   if(e.target.matches('[data-pr-column-position]')){moveCatalogColumn(e.target.dataset.prColumnPosition,Number(e.target.value));return;}
   if(e.target.matches('[data-pr-picker-size]')){productPickerSize=Number(e.target.value);productPickerPage=0;productPickerRenderCap=250;render();return;}
   if(e.target.matches('[data-pr-picker-page]')){productPickerPage=Math.max(0,Number(e.target.value)-1);render();return;}
   if(e.target.matches('[data-pr-picker-sort]')){const [field,direction]=e.target.value.split(':');productPickerSort={field,direction:direction==='asc'?'asc':'desc'};productPickerPage=0;render();return;}
   if(e.target.matches('[data-pr-picker-filter]')){productPickerFilters[e.target.dataset.prPickerFilter]=e.target.value;productPickerPage=0;render();return;}
   if(e.target.matches('[data-pr-history-from]')&&centralHistory){centralHistory.setFilter({from:e.target.value});render();return;}
   if(e.target.matches('[data-pr-history-to]')&&centralHistory){centralHistory.setFilter({to:e.target.value});render();return;}
   if(e.target.matches('[data-pr-history-scope]')&&centralHistory){centralHistory.setFilter({scope:e.target.value});render();return;}
   if(e.target.matches('[data-pr-picker-store]')){
    const nextShop=e.target.value;productPickerFilters.store=nextShop;productPickerFilters.category='';productPickerFilters.brand='';productPickerPage=0;
    if(nextShop!=='both'&&nextShop!==catalogScope&&!rows.some(p=>(p.__store||store)===nextShop))void work(()=>switchStore(nextShop));
    else if(nextShop==='both'&&catalogScope!=='both')void work(()=>switchStore('both'));
    else render();
    return;
   }
   if(e.target.matches('[data-pr-copy-source]')){
    const nextSrc=e.target.value;if(nextSrc&&nextSrc!==store){if(copyTargetStore===nextSrc)copyTargetStore=store;void work(async()=>{await switchStore(nextSrc);mode='comparar';});}
    return;
   }
   if(e.target.matches('[data-pr-copy-dest]')){
    const nextDest=e.target.value;if(nextDest){copyTargetStore=nextDest;targets=new Set([nextDest]);destSearchQuery='';invalidate();ensureDestContext(nextDest);render();}
    return;
   }
   if(e.target.matches('[data-pr-dest-category]')){
    const dest=e.target.dataset.prDestCategory;destCategoryByStore.set(dest,e.target.value);createWizard.setPreferredCategory(dest,e.target.value);persistDraft();return;
   }
   if(e.target.matches('[data-pr-copy-local-stock]')){localCopyStock=e.target.checked;render();return;}
   if(e.target.matches('[data-pr-page-number]')){listPage=Math.max(0,Math.min(Number(e.target.value)-1,Math.ceil(visibleCatalog().length/listSize)-1));void work(loadCatalogStock);return;}

   if(e.target.matches('[data-pr-fiche-language]')){directLanguage=e.target.value;preflight.delete(store);render();return;}
   if(e.target.matches('[data-pr-table-field]')){try{tableEditor.change(e.target.dataset.prShop,e.target.dataset.prId,e.target.dataset.prTableField,e.target.value);persistDraft();}catch(err){status=err.message;render();}return;}
   if(e.target.matches('[data-pr-table-language]')){try{tableEditor.language(e.target.dataset.prShop,e.target.dataset.prId,e.target.value);persistDraft();}catch(err){status=err.message;render();}return;}
   if(e.target.matches('[data-pr-org-list]')&&organization){organization[e.target.dataset.prOrgList]=[...e.target.selectedOptions].map(o=>o.value);persistDraft();return;}
   if(e.target.matches('[data-pr-category-size]')&&organization){organization.categorySize=Number(e.target.value);organization.categoryPage=0;persistDraft();render();return;}
   if(e.target.matches('[data-pr-feature]')&&organization){const feature_id=e.target.dataset.prFeature;organization.features=organization.features.filter(row=>row.feature_id!==feature_id);if(e.target.value)organization.features.push({feature_id,value_id:e.target.value});persistDraft();return;}
   if(e.target.matches('[data-pr-org-features]')&&organization){organization.features=[...e.target.selectedOptions].map(o=>{const [feature_id,value_id]=o.value.split(':');return {feature_id,value_id};});persistDraft();return;}
   if(e.target.matches('[data-pr-org-related]')&&organization){organization.relatedReference=e.target.value;persistDraft();return;}
   if(e.target.matches('[data-pr-margin]')){try{const cost=productInputValue('price',overrides.wholesale_price??textValue(record.wholesale_price)),margin=productInputValue('price',e.target.value);overrides.price=productPriceForMargin(cost,margin).toFixed(6);fields.add('price');invalidate();status='Precio base preparado con el margen sobre venta solicitado. El coste y el margen son aproximados; revisa antes de guardar.';}catch(error){status=error.message;}render();return;}
   if(e.target.matches('[data-pr-tax-group],[data-pr-fiche-organization]')){const id=e.target.value,field=e.target.dataset.prFicheOrganization||'id_tax_rules_group';if(!record?.id){overrides[field]=id;persistDraft();render();return;}void work(async()=>{const fresh=await loadItem(store,'products',String(record.id));record=normalizedProduct(fresh).raw;shopRecords.set(store,record);if(!organization||organization.store!==store||organization.id!==String(record.id))await loadOrganization();organization.fields[field]=id;await createWizard.openExisting(store,record);const plan={operation:'update',store,source_id:String(record.id),target_id:String(record.id),changes:[],variants:[],warnings:[]};comparison.set(store,plan);preview=[plan];targetRaw.set(store,record);targets=new Set([store]);await createWizard.perform('create-stage-tab',store,plan,record,{tab:'finish'});status=await createWizard.perform('create-stage-add',store,plan,record,{kind:'finish',finishFields:{[field]:id}});inlineStage=true;mode='ficha';status+=' Revisa y guarda el cambio seleccionado antes de aplicarlo.';});return;}
   if(e.target.matches('[data-pr-gross]')){const rate=productCountryTaxRate(record.id_tax_rules_group,catalogTaxContext),gross=Number(productInputValue('price',e.target.value));if(!e.target.value.trim()||rate===null||productDisplayAmounts(record,rate).gross===null||!Number.isFinite(gross)||gross<0){status='Indica un PVP válido y verifica el grupo de impuestos.';render();return;}overrides.price=(gross/(1+rate/100)).toFixed(6);fields.add('price');invalidate();status='PVP convertido a precio base usando el impuesto verificado de la tienda. Revisa antes de guardar.';render();return;}
   if(e.target.matches('[data-pr-org]')&&organization){organization.fields[e.target.dataset.prOrg]=e.target.value;if(e.target.dataset.prOrg==='id_category_default'&&!organization.categories.includes(e.target.value))organization.categories.push(e.target.value);persistDraft();render();return;}
   if(e.target.matches('[data-pr-org-category]')&&organization){const id=e.target.dataset.prOrgCategory;organization.categories=e.target.checked?[...new Set([...organization.categories,id])]:organization.categories.filter(x=>x!==id);if(!e.target.checked&&organization.fields.id_category_default===id)organization.fields.id_category_default='0';persistDraft();render();return;}
   if(e.target.matches('[data-pr-view-name]')){catalogViewName=e.target.value.trim().slice(0,60);return;}
   if(e.target.matches('[data-pr-catalog-view]')){const v=catalogViews.find(v=>v.name===e.target.value);if(v){void work(async()=>{if(['both',...PRODUCT_STORES.map(s=>s.key)].includes(v.scope)&&v.scope!==catalogScope)await switchStore(v.scope);catalogColumns=productColumns(v.columns);if(v.widths)columnWidths=productColumnWidths(v.widths);catalogFilters={...v.filters};query=v.query||'';listSize=v.size;listPage=0;catalogViewName=v.name;saveCatalogPreferences();await loadCatalogStock();});}return;}
   if(e.target.matches('[data-pr-price-option]')){priceOptions[e.target.dataset.prPriceOption]=e.target.value;render();return;}
   if(pending||!current())return;
   if(e.target.matches('[data-pr-bulk-field]')){bulkField=e.target.value;bulkItems=[];bulkConfirm='';render();return;}
   if(e.target.matches('[data-pr-bulk-value]')){bulkValue=e.target.value;bulkItems=[];bulkConfirm='';persistDraft();return;}
   if(e.target.matches('[data-pr-bulk-confirm]')){bulkConfirm=e.target.value;persistDraft();return;}
   if(e.target.matches('[data-pr-edit-confirm]')){editConfirm.set(e.target.dataset.prEditConfirm,e.target.value);return;}
   if(e.target.matches('[data-pr-stage-file]')){const input={files:Array.from(e.target.files||[]),dataset:{...e.target.dataset}};void work(async()=>{status=await createWizard.handleFile(input);});return;}
   if(e.target.matches('[data-pr-column]')){const key=e.target.dataset.prColumn;catalogColumns=productColumns(e.target.checked?[...catalogColumns,key]:catalogColumns.filter(k=>k!==key));saveCatalogPreferences();if(key==='creator'&&e.target.checked)setTimeout(()=>{void work(loadCreationMetadata);},0);else render();return;}
   if(e.target.matches('[data-pr-filter]')){catalogFilters[e.target.dataset.prFilter]=e.target.value;listPage=0;void work(()=>loadCatalogStock());return;}
   if(e.target.matches('[data-pr-catalog-select]')){const id=e.target.dataset.prCatalogSelect;e.target.checked?catalogSelected.add(id):catalogSelected.delete(id);activateSingleSelection();return;}
   if(e.target.matches('[data-pr-catalog-loaded]')){for(const r of visibleCatalog())e.target.checked?catalogSelected.add(catalogKey(r)):catalogSelected.delete(catalogKey(r));activateSingleSelection();return;}
   if(e.target.matches('[data-pr-catalog-all]')){for(const r of visibleCatalog().slice(listPage*listSize,(listPage+1)*listSize))e.target.checked?catalogSelected.add(catalogKey(r)):catalogSelected.delete(catalogKey(r));activateSingleSelection();return;}
   if(e.target.matches('[data-pr-page-size]')){listSize=Number(e.target.value);listPage=0;void work(async()=>{await loadCatalog(false);if(listSize===Number.MAX_SAFE_INTEGER)while(hasMore)await loadCatalog(true,{stock:false});await loadCatalogStock();});return;}
   if(createWizard.handleChange(e.target)){if(e.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea'))syncWizardTextControls(e.target);else render();return;}
   if(e.target.matches('[data-pr-store]')){const next=e.target.value;void work(()=>switchStore(next),{deferRender:!!centralData});return;}
   if(e.target.matches('[data-pr-target]')){e.target.checked?targets.add(e.target.dataset.prTarget):targets.delete(e.target.dataset.prTarget);invalidate();render();return;}
   if(e.target.matches('[data-pr-field]')){const field=e.target.dataset.prField;e.target.checked?fields.add(field):fields.delete(field);if(!e.target.checked){delete overrides[field];for(const values of targetOverrides.values())delete values[field];}invalidate();render();return;}
   if(e.target.matches('[data-pr-value]')){fields.add(e.target.dataset.prValue);overrides[e.target.dataset.prValue]=productInputValue(e.target.dataset.prValue,e.target.value);for(const dest of targets)if(!Object.hasOwn(targetOverrides.get(dest)||{},e.target.dataset.prValue))createWizard.syncField(dest,e.target.dataset.prValue,overrides[e.target.dataset.prValue]);invalidate();if(['price','wholesale_price'].includes(e.target.dataset.prValue))render();else persistDraft();return;}
   if(e.target.matches('[data-pr-existing-id]')){targetIds.set(e.target.dataset.prExistingId,e.target.value);invalidate();persistDraft();return;}
   if(e.target.matches('[data-pr-target-field]')){const dest=e.target.dataset.prTargetStore,field=e.target.dataset.prTargetField,values=targetOverrides.get(dest)||{};targets.add(dest);fields.add(field);values[field]=e.target.value;targetOverrides.set(dest,values);createWizard.syncField(dest,field,e.target.value);invalidate();persistDraft();return;}
   if(e.target.matches('[data-pr-lang-store]')){const dest=e.target.dataset.prLangStore,field=e.target.dataset.prLangField,values=targetLanguages.get(dest)||{};values[field]=e.target.value;targetLanguages.set(dest,values);preflight.clear();persistDraft();return;}
   if(e.target.matches('[data-pr-copy-variant]')){const id=e.target.dataset.prCopyVariant,variant=variants.find(v=>keyFor(v)===id);if(variant){variantFields.set(id,new Set(e.target.checked?VARIANT_FIELDS.filter(f=>variant[f]!==undefined&&variant[f]!==null):[]));invalidate();render();persistDraft();}return;}
   if(e.target.matches('[data-pr-vfield]')){const id=e.target.dataset.prVid,field=e.target.dataset.prVfield,set=variantFields.get(id)||new Set();e.target.checked?set.add(field):set.delete(field);variantFields.set(id,set);invalidate();render();return;}
   if(e.target.matches('[data-pr-vvalue]')){const id=e.target.dataset.prVid,field=e.target.dataset.prVvalue,values=variantOverrides.get(id)||{},chosen=variantFields.get(id)||new Set();chosen.add(field);variantFields.set(id,chosen);values[field]=e.target.value;variantOverrides.set(id,values);invalidate();persistDraft();return;}
   if(e.target.matches('[data-pr-bulk]')){e.target.checked?selection.add(e.target.dataset.prBulk):selection.delete(e.target.dataset.prBulk);bulkItems=[];bulkConfirm='';render();}
  };
  root.onkeydown=e=>{
   if(e.target.closest('[data-pr-resize-column]'))return;
   if(e.key==='Enter'&&e.target.matches('[data-pr-quick-field]')){e.preventDefault();openQuickCell(e.target);return;}
   const cell=e.target.closest('.prd-catalog-table td,.prd-catalog-table th,.prd-table-viewport td,.prd-table-viewport th');if(cell&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)&&(!e.target.matches('input,textarea,select')||e.altKey)&&!e.ctrlKey&&!e.metaKey){const row=cell.parentElement,table=row.closest('table'),rs=[...table.rows],cells=[...row.cells];let y=rs.indexOf(row),x=cells.indexOf(cell);if(e.key==='ArrowLeft')x--;if(e.key==='ArrowRight')x++;if(e.key==='ArrowUp')y--;if(e.key==='ArrowDown')y++;if(e.key==='Home')x=0;if(e.key==='End')x=cells.length-1;const target=rs[Math.max(0,Math.min(y,rs.length-1))]?.cells[Math.max(0,Math.min(x,cells.length-1))];if(target){e.preventDefault();target.focus();target.scrollIntoView({block:'nearest',inline:'nearest'});if(['Home','End'].includes(e.key)){const viewport=table.closest('.prd-catalog-table,.prd-table-viewport');if(viewport){if(e.key==='Home')viewport.scrollLeft=0;else if(viewport.matches('.prd-catalog-table'))viewport.scrollLeft+=(target.querySelector('button,a,input,select')||target).getBoundingClientRect().left-viewport.getBoundingClientRect().left;}}}return;}
if(['Enter',' '].includes(e.key)&&e.target.matches('[data-pr-action="photo-zoom"], [data-pr-image-drop]')){e.preventDefault();e.target.click();return;}if(e.key==='Escape'){for(const panel of root.querySelectorAll('.prd-columns[open],.prd-row-menu[open]')){panel.open=false;panel.querySelector('summary')?.focus();}}};
  root.onclick=e=>{
   if(!e.target.closest('.prd-columns,.prd-row-menu'))root.querySelectorAll('.prd-columns[open],.prd-row-menu[open]').forEach(d=>d.open=false);
   const pickerRow=e.target.closest('tr[data-pr-picker-row]');
   if(pickerRow&&!e.target.closest('button,a,input,select,textarea')){pickerRow.querySelector('[data-pr-action="picker-open"]')?.click();return;}
   const b=e.target.closest('[data-pr-action]');if(!b||!current()||inlineCard?.card.isProductBusy())return;const a=b.dataset.prAction;
   if(a==='picker-toggle'){productPickerCollapsed=!productPickerCollapsed;render();return;}
   if(a==='picker-sort-col'){const field=b.dataset.prSortField;productPickerSort={field,direction:productPickerSort.field===field&&productPickerSort.direction==='asc'?'desc':'asc'};productPickerPage=0;render();return;}
   if(a==='picker-more'){const vp=root.querySelector('.prd-picker-table-viewport'),top=vp?.scrollTop||0;productPickerRenderCap+=500;render();const nextVp=root.querySelector('.prd-picker-table-viewport');if(nextVp)nextVp.scrollTop=top;return;}
   if(a==='fields-preset'){
    const preset=b.dataset.prPreset,dest=resolveCopyTarget(),allowedSet=new Set(Object.values(PRODUCT_SECTIONS).flat());
    const sets={
     commercial:['name','reference','ean13','description_short','description','price','wholesale_price','on_sale','meta_title','meta_description','meta_keywords','link_rewrite','weight','width','height','depth'],
     content:['name','description_short','description','meta_title','meta_description','meta_keywords','link_rewrite'],
     prices:['price','wholesale_price','unity','on_sale','ecotax']
    }[preset]||[];
    fields=new Set(sets.filter(f=>allowedSet.has(f)&&record&&record[f]!==undefined&&record[f]!==null));
    if(dest&&dest!==store)createWizard.selectCopyImages(dest,preset==='commercial');
    if(preset==='commercial')for(const variant of variants)variantFields.set(keyFor(variant),new Set(VARIANT_FIELDS.filter(f=>variant[f]!==undefined&&variant[f]!==null)));
    invalidate();status='Ajuste rápido aplicado: '+fields.size+' campos marcados.';render();return;
   }
   if(a==='dest-suggest-copy-ref'){
    const dest=b.dataset.prDest||resolveCopyTarget(),values=targetOverrides.get(dest)||{};
    values.reference=(textValue(record?.reference).slice(0,42)||'PRODUCTO')+'-COPIA';
    values.name=textValue(values.name||overrides.name||record?.name)+' · copia';
    targetOverrides.set(dest,values);fields.add('reference');fields.add('name');invalidate();render();return;
   }
   if(a==='dest-clear-id'){const dest=b.dataset.prDest||resolveCopyTarget();targetIds.delete(dest);targetRaw.delete(dest);invalidate();render();return;}
   if(a==='dest-load-catalog'){const dest=b.dataset.prDest||resolveCopyTarget();destCatalogByStore.delete(dest);destLinksByStore.delete(store);ensureDestContext(dest);status='Consultando catálogo de destino…';render();return;}
   if(a==='dest-pick'){
    const dest=b.dataset.prDest||resolveCopyTarget(),pickId=b.dataset.prTargetId,pickUuid=b.dataset.prTargetUuid;
    targetIds.set(dest,pickId);
    void work(async()=>{
     const loaded=await loadItem(dest,'products',centralData&&pickUuid?pickUuid:pickId);
     targetRaw.set(dest,loaded);shopRecords.set(dest,loaded);invalidate();
     status='Producto existente #'+productDisplayId(loaded)+' seleccionado en '+(PRODUCT_STORES.find(s=>s.key===dest)?.label||dest)+'.';
    });return;
   }
   if(a==='dest-link'&&centralData){
    const dest=b.dataset.prDest||resolveCopyTarget(),targetUuid=b.dataset.prTargetUuid;
    void work(async()=>{
     if(!record?.id||!targetUuid||dest===store)throw Error('Selecciona un producto de otra tienda para vincular.');
     const res=await rpc('totus_store_product_link_save',{p_source_store:store,p_source_product:record.id,p_target_store:dest,p_target_product:targetUuid,p_unify_reference:!!textValue(record.reference).trim()});
     if(res?.ok!==true)throw Error('No se pudo guardar el vínculo entre tiendas.');
     centralData.invalidate(dest);destCatalogByStore.delete(dest);destLinksByStore.delete(store);
     const loaded=await loadItem(dest,'products',targetUuid);targetRaw.set(dest,loaded);shopRecords.set(dest,loaded);invalidate();
     ensureDestContext(dest);
     status='Productos vinculados entre tiendas'+(res.unifiedReference?' y referencia igualada a '+res.unifiedReference:'')+'.';
    });return;
   }
   if(centralData&&['new-product','product-remove'].includes(a)){const chosen=b.dataset.prShop||store;if(a==='new-product'){if(!canCreate())return;openSuperProductModal({storeKey:chosen==='both'?store:chosen,trigger:b});return;}if(!chosen||chosen==='both'){status='Selecciona una tienda para crear o editar.';render();return;}const targetId=b.dataset.prId||b.dataset.id;void openCentralEditor?.({store:chosen,id:targetId,intent:({'product-remove':'delete','table-archive':'archive'})[a]||'edit',onSaved:async info=>{if(info?.deleted){await centralData.removeProduct?.(chosen,targetId);rows=rows.filter(r=>!(r.id===targetId&&(r.__store||store)===chosen));if(record?.id===targetId&&store===chosen){record=null;variants=[];}catalogSelected.delete(chosen+'|'+targetId);status='Producto eliminado.';render();}else{centralData.invalidate(chosen);await work(()=>loadCatalog(false));}void centralSync?.run(chosen);}}).catch(error=>{status=error.message;render();});return;}

   if(a==='backend-config'){const shop=b.dataset.prShop,id=b.dataset.prId,dialog=document.createElement('dialog');dialog.className='prd-photo-dialog prd-backoffice-dialog';dialog.innerHTML='<form><h3>Administración · '+h(PRODUCT_STORES.find(s=>s.key===shop).label)+'</h3><p>PrestaShop protege sus enlaces de edición con un token de navegación. Abre Catálogo → Productos en su administración y pega la dirección completa. El enlace de Inicio no sirve.</p><label>Enlace del catálogo o de una ficha<input type="url" name="link" required autocomplete="off" placeholder="https://'+'tu-web.example'+'/admin777/index.php/sell/catalog/products?..."></label><p>Se conserva solo en esta sesión del navegador y esta cuenta. No se guarda en los productos, el servidor ni las exportaciones. Al caducar tu sesión de PrestaShop, actualízalo aquí.</p><p role="status" data-link-error></p><div class="inline-actions"><button type="button" data-cancel>Cancelar</button><button type="submit">Guardar enlace de esta sesión</button></div></form>';dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();dialog.querySelector('form').onsubmit=event=>{event.preventDefault();try{saveBackofficeLink(new FormData(event.target).get('link'),shop,owner);dialog.close();status='Acceso de administración vinculado para esta sesión. Pulsa de nuevo Abrir en administración.';render();}catch(error){dialog.querySelector('[data-link-error]').textContent=error.message;}};showProductDialog(root,dialog,{label:'Acceso a la administración de '+shop,trigger:b});return;}
   if(a==='catalog-columns-prices'||a==='catalog-columns-default'||a==='catalog-columns-all'){catalogColumns=a==='catalog-columns-all'?PRODUCT_COLUMNS.map(([key])=>key):a==='catalog-columns-prices'?['image','name','id','reference','cost','costVat','costTotal','price','gross','marginTotal','margin']:[...DEFAULT_PRODUCT_COLUMNS];saveCatalogPreferences();render();if(catalogColumns.includes('creator'))void work(loadCreationMetadata);return;}
   if(a==='picker-focus'){productPickerCollapsed=false;render();root.querySelector('[data-pr-picker-search]')?.focus();return;}
   if(a==='picker-clear'){clearTimeout(catalogSearchTimer);productPickerQuery='';productPickerFilters={category:'',brand:'',active:'',store:productPickerFilters.store};productPickerPage=0;if(!centralData&&(query||catalogSearchTerm)){query='';catalogSearchTerm='';void work(()=>loadCatalog(false));}else render();root.querySelector('[data-pr-picker-search]')?.focus();return;}
   if(a==='picker-page'){void work(async()=>{const next=Math.max(0,productPickerPage+Number(b.dataset.direction));if(next*productPickerSize>=rows.filter(p=>(p.__store||store)===store).length&&hasMore)await loadCatalog(true);productPickerPage=next;});return;}
   if(a==='picker-catalog'){mode='catalogo';render();return;}
   if(a==='picker-open'){const nextMode=mode==='comparar'?'comparar':'ficha';void work(async()=>{await openProduct(b.dataset.id,b.dataset.prShop,{keepCatalog:true,prices:openPrices});mode=nextMode;if(mode==='comparar'&&record&&!fields.size){const dest=resolveCopyTarget();for(const shop of new Set([...targets,dest].filter(Boolean)))if(shop!==store)createWizard.selectCopyImages(shop,true);fields=new Set(Object.values(PRODUCT_SECTIONS).flat().filter(f=>record[f]!==undefined&&record[f]!==null));for(const v of variants)variantFields.set(keyFor(v),new Set(VARIANT_FIELDS.filter(f=>v[f]!==undefined&&v[f]!==null)));}});return;}
   if(a==='catalog-activate'){catalogSelected=new Set([b.dataset.prShop+'|'+b.dataset.id]);activateCatalogProduct(b.dataset.id,b.dataset.prShop);return;}
   if(a==='variant-scroll'){root.querySelector('.prd-table-viewport')?.scrollBy({left:Number(b.dataset.direction)*Math.max(240,root.querySelector('.prd-table-viewport').clientWidth*.7),behavior:'smooth'});return;}
   if(a==='catalog-sort'){const field=b.dataset.prSortField;void work(()=>changeCatalogSort(field,catalogSort.field===field&&catalogSort.direction==='asc'?'desc':'asc'));return;}
   if(a==='catalog-clear-filters'){clearTimeout(catalogSearchTimer);query='';productPickerQuery='';catalogSearchTerm='';catalogFilters={category:'',brand:'',active:''};listPage=0;void work(()=>loadCatalog(false));return;}
   if(a==='catalog-find'){clearTimeout(catalogSearchTimer);++prefetchVersion;void work(async()=>{const exact=query.trim();if(!exact)throw Error('Escribe un ID o una referencia exacta en el buscador.');const shops=catalogScope==='both'?PRODUCT_STORES.map(s=>s.key):[catalogScope];let found=0;for(const shop of shops){const data=await invokeShop(shop,'prestashop_read',{resource:'products',page:0,page_size:100,...(/^(?:\d+|P-\d+)$/i.test(exact)?{[centralData?'display_ids':'product_ids']:[exact.toUpperCase()]}:{references:[exact]})});if(data.possibly_more)throw Error('La referencia tiene más resultados; consulta el catálogo completo.');for(const item of data.rows){const row={...item,__store:shop},i=rows.findIndex(p=>catalogKey(p)===catalogKey(row));if(i<0)rows.push(row);else rows[i]=row;found++;}}listPage=0;await loadCatalogStock();status=found?found+' productos encontrados en la tienda por ID o referencia exacta.':'No hay coincidencias por ID o referencia exacta. Para buscar por nombre, consulta todo el catálogo.';});return;}
   if(a==='catalog-scroll'){const table=root.querySelector('.prd-catalog-table')||root.querySelector('.prd-data-table')?.closest('div');if(table)table.scrollBy({left:Number(b.dataset.direction)*Math.max(240,table.clientWidth*.7),behavior:'smooth'});return;}
   if(a==='table-archive'){void openQuickEditor(b.dataset.prShop,b.dataset.prId,b,null,true);return;}
   if(a==='catalog-offer-batch'){
    try{const who=owner,generation=epoch,batchCurrent=()=>current()&&who===owner&&generation===epoch;const selected=rows.filter(row=>catalogSelected.has(catalogKey(row))).map(row=>({...row,__store:row.__store||store}));if(!offerBatch.pending()&&selected.length!==catalogSelected.size)throw Error('Actualiza la selección antes de preparar las ofertas.');
    const offerRows=centralData&&!offerBatch.pending()?selected.map(row=>{
     const website=WEBSITE_CHOICES.find(site=>site.key===row.__sourceWebsite&&site.business_id===row.__store&&site.status==='active');
     const id=String(row.__sourceProductId||'');
     if(!website||!/^[1-9]\d{0,14}$/.test(id))throw Error('Todas las ofertas necesitan un producto vinculado a una web activa de su tienda.');
     return {...row,__store:website.key,id};
    }):selected;
    offerBatch.open({root,trigger:b,rows:offerRows,onState:value=>{if(batchCurrent())priceBatchBusy=value;},onClose:()=>{if(batchCurrent())render();},onDone:message=>{if(batchCurrent()){for(const item of offerBatch.snapshot().filter(i=>i.done))operationHistory.push({shop:item.shop,kind:'Oferta por lote',id:item.done.record_id,parent_id:item.id,at:new Date().toISOString(),request:item.step,changes:Object.entries(item.fields).map(([field,value])=>({field,value}))});status=message;catalogSelected.clear();persistDraft();render();}}});}catch(error){status=error.message;render();}return;
   }
   if(a==='pricing-single'){catalogSelected.clear();catalogSelected.add(b.dataset.prShop+'|'+b.dataset.prId);}
   if(a==='catalog-price-batch'||a==='pricing-single'){
    try{const who=owner,generation=epoch,batchCurrent=()=>current()&&who===owner&&generation===epoch;const selected=rows.filter(row=>catalogSelected.has(catalogKey(row))).map(row=>({...row,__store:row.__store||store}));if(selected.length!==catalogSelected.size)throw Error('La selección contiene productos no consultados. Actualiza el catálogo antes de ajustar sus precios.');
     openCatalogPriceBatch({root,trigger:b,rows:selected,centralStores:centralData?PRODUCT_STORES:null,editor:tableEditor,canEdit,current:batchCurrent,persist:async()=>{if(!batchCurrent())return;persistDraft();await storageQueue;if(storageError)throw storageError;},onState:value=>{if(batchCurrent())priceBatchBusy=value;},onClose:()=>{if(batchCurrent())render();},onDone:message=>{if(!batchCurrent())return;status=message;catalogSelected.clear();persistDraft();render();}});
    }catch(error){status=error.message;render();}return;
   }
   if(a==='table-open'){void openQuickEditor(b.dataset.prShop,b.dataset.prId,b);return;}
   if(a.startsWith('table-')){const shop=b.dataset.prShop,id=b.dataset.prId;void work(async()=>{if(a==='table-discard'){tableEditor.discard(shop,id);status='Cambios de la fila descartados.';}if(a==='table-prepare'){await tableEditor.prepare(shop,id);status='Cambios de la fila revisados. Puedes guardarlos.';}if(a==='table-recover'){await tableEditor.reviewRecovery(shop,id);status='Recuperación revisada con la misma solicitud. Comprueba los cambios antes de reintentar.';}if(a==='table-save'){await tableEditor.save(shop,id);status='Producto #'+id+' guardado y releído en '+shop+'.';}});return;}
   if(a==='product-duplicate'){void work(async()=>{if(!canCreate())throw Error('No tienes permiso para crear productos.');await openProduct(b.dataset.prId,b.dataset.prShop);fields=new Set(Object.values(PRODUCT_SECTIONS).flat().filter(f=>record[f]!==undefined&&record[f]!==null));for(const v of variants)variantFields.set(keyFor(v),new Set(VARIANT_FIELDS.filter(f=>v[f]!==undefined&&v[f]!==null)));const newRef=(textValue(record.reference).slice(0,42)||'PRODUCTO')+'-COPIA';overrides.reference=newRef;overrides.name=textValue(record.name)+' · copia';overrides.active='0';overrides.available_for_order='0';targets=new Set([store]);mode='comparar';invalidate();status='Duplicado preparado en borrador. Cambia la referencia por una nueva y revisa los campos y combinaciones antes de crear.';});return;}
   if(a==='product-remove'){void work(async()=>{if(!canDelete())throw Error('No tienes permiso para borrar productos.');await openProduct(b.dataset.prId,b.dataset.prShop);await createWizard.openExisting(store,record);const plan={operation:'update',store,source_id:String(record.id),target_id:String(record.id),changes:[],variants:[],warnings:[]};comparison.set(store,plan);preview=[plan];targets=new Set([store]);await createWizard.perform('create-stage-tab',store,plan,record,{tab:'remove_product'});status=await createWizard.perform('create-stage-add',store,plan,record,{kind:'remove_product',record_id:String(record.id)});inlineStage=true;mode='ficha';});return;}
   if(a==='catalog-column-move'){moveCatalogColumn(b.dataset.prColumnKey,catalogColumns.indexOf(b.dataset.prColumnKey)+Number(b.dataset.prDirection));return;}
   if(a==='catalog-widths-reset'){columnWidths={};saveCatalogPreferences();render();return;}
   if(a==='catalog-team-views'){const account=owner;void openTableViewProfiles({root,trigger:b,rpc,table:'products',current:()=>current()&&owner===account,layout:()=>({columns:[...catalogColumns],widths:{...columnWidths}}),onApply:async(layout,name)=>{catalogColumns=productColumns(layout.columns);columnWidths=productColumnWidths(layout.widths);catalogViewName=name;catalogViews=catalogViews.filter(v=>v.name!==name);catalogViews.push({name,columns:[...catalogColumns],widths:{...columnWidths},scope:catalogScope,filters:{...catalogFilters},query,size:listSize});saveCatalogPreferences();await layoutQueue;render();}});return;}
   if(a==='catalog-layout-sync'){saveCatalogPreferences();render();return;}
   if(a==='catalog-view-save'){const name=(root.querySelector('[data-pr-view-name]')?.value||'').trim().slice(0,60);if(!name){status='Escribe un nombre para guardar la vista.';render();return;}const v={name,columns:[...catalogColumns],widths:{...columnWidths},scope:catalogScope,filters:{...catalogFilters},query,size:listSize};catalogViews=catalogViews.filter(v=>v.name!==name);catalogViews.push(v);catalogViewName=name;saveCatalogPreferences();status='Vista «'+name+'» guardada para esta cuenta.';render();return;}
   if(a==='catalog-view-delete'){catalogViews=catalogViews.filter(v=>v.name!==catalogViewName);catalogViewName='';saveCatalogPreferences();render();return;}
   if(a==='draft-delete'){const key=b.dataset.prDraftKey,candidate=savedDraftCards().find(d=>d.key===key);if(!candidate||candidate.sent){status='Este registro contiene operaciones enviadas y conserva su historial.';render();return;}if(!confirm('Eliminar este borrador local sin enviar. El producto de la tienda no se borra.'))return;if(inlineCard?.key===key)inlineCard=null;inlineDrafts.delete(key);draftsByProduct.delete(key);for(const [shop,d]of draftsByShop){if(shop+'|'+(d.record?.id||d.record?.draft_key||textValue(d.record?.reference)||'new')===key)draftsByShop.delete(shop);}if(record&&store+'|'+(record.id||record.draft_key||'new')===key)resetDraft();status='Borrador local eliminado. La tienda no ha cambiado.';render();return;}
   if(a==='draft-purge'){const candidates=savedDraftCards().filter(d=>d.canPurge);if(!candidates.length){status='No hay borradores antiguos sin operaciones enviadas.';render();return;}if(!confirm('Eliminar '+candidates.length+' borradores locales de más de 30 días, sin operaciones enviadas: '+candidates.map(d=>d.name||d.reference||d.key).join(', ')+'. No borra productos ni datos de tienda.'))return;for(const candidate of candidates){draftsByProduct.delete(candidate.key);for(const [shop,d]of draftsByShop){const key=shop+'|'+(d.record?.id||d.record?.draft_key||textValue(d.record?.reference)||'new');if(key===candidate.key)draftsByShop.delete(shop);}}status=candidates.length+' borradores antiguos retirados. Los productos y operaciones de tienda se conservan.';render();return;}
   if(a==='draft-open'){void work(async()=>{rememberProductDraft();const key=b.dataset.prDraftKey,saved=draftsByProduct.get(key);if(!saved)throw Error('Este borrador ya no está disponible.');const queue=copyQueue;restoreDraft(structuredClone(saved));copyQueue=queue;catalogScope=store;await loadCatalog(false);if(record?.id&&!await refreshStoredProduct())return;mode='ficha';status='Borrador recuperado; se conservan sus solicitudes y cambios pendientes.';});return;}
   if(a==='copy-reverse'){void work(async()=>{
    const dest=resolveCopyTarget();if(!dest||dest===store)throw Error('Elige primero otra tienda distinta para intercambiar origen y destino.');
    const prevStore=store,ref=textValue(record?.reference).trim();
    if(record?.id&&ref){
     const linked=centralData?findLinkedTargetId(store,record.id,dest):null;
     if(linked){copyTargetStore=prevStore;await openProduct(linked,dest);mode='comparar';status='Tiendas intercambiadas: abierta ficha vinculada en '+(PRODUCT_STORES.find(s=>s.key===dest)?.label||dest)+'.';return;}
     const result=await invokeShop(dest,'prestashop_read',{resource:'products',references:[ref],page:0,page_size:100});
     if(!result.possibly_more){
      const match=matchExactReference(result.rows,ref);
      if(match.product){copyTargetStore=prevStore;await openProduct(match.product.id,dest);mode='comparar';status='Tiendas intercambiadas: abierta ficha equivalente en '+(PRODUCT_STORES.find(s=>s.key===dest)?.label||dest)+'.';return;}
     }
    }
    copyTargetStore=prevStore;productPickerCollapsed=false;productPickerQuery=ref||textValue(record?.name)||'';
    await switchStore(dest);mode='comparar';
    status='Origen cambiado a '+(PRODUCT_STORES.find(s=>s.key===dest)?.label||dest)+'. El producto anterior aún no existe allí; elige un producto de trabajo en la tabla.';
   });return;}
   if(a==='draft-save'){persistDraft();void storageQueue.then(()=>{if(current()){status=storageError?'No se ha podido guardar el borrador local.':'Borrador guardado para esta cuenta.';render();}});return;}
   if(a==='organization-related'){void work(async()=>{if(!organization?.relatedReference?.trim())throw Error('Indica la referencia exacta del producto relacionado.');const response=await invokeShop(store,'prestashop_read',{resource:'products',references:[organization.relatedReference.trim()],page:0,page_size:100});if(response.possibly_more)throw Error('Consulta de referencia incompleta.');const match=matchExactReference(response.rows,organization.relatedReference);if(!match.product||String(match.product.id)===String(record.id))throw Error('Selecciona una referencia única de otro producto de esta tienda.');organization.related=[...new Set([...organization.related,String(match.product.id)])];organization.catalog.related_products=[...organization.catalog.related_products.filter(p=>String(p.id)!==String(match.product.id)),match.product];organization.relatedReference='';status='Producto relacionado añadido al borrador.';});return;}
   if(a==='category-page'){if(organization)organization.categoryPage=Math.max(0,Number(b.dataset.prPage)||0);render();return;}
   if(a==='category-clear'){if(organization)organization.categoryQuery='';render();return;}
   if(a==='organization-primary'){void work(async()=>{const id=b.dataset.prCategory;if(!organization||organization.store!==store||organization.id!==String(record.id))await loadOrganization();if(!organization.categories.includes(id))throw Error('La categoría no está asociada a este producto.');organization.fields.id_category_default=id;status='Categoría principal seleccionada en el borrador. Revisa y guarda organización para aplicarla.';});return;}
   if(a==='organization-load'){void work(loadOrganization);return;}
   if(a==='description-format'){
    const input=root.querySelector('#sub-desc [data-pr-value="description"]');if(!input)return;
    let start=input.selectionStart,end=input.selectionEnd;const value=input.value,format=b.dataset.prFormat;if(format==='plain'&&start===end){start=0;end=value.length;}const selected=value.slice(start,end);
    const inserted=format==='bold'?'<strong>'+selected+'</strong>':format==='list'?'<ul>'+selected.split(/\n/).filter(Boolean).map(line=>'<li>'+h(line)+'</li>').join('')+'</ul>':selected.replace(/<[^>]*>/g,'');
    input.setRangeText(inserted,start,end,'select');input.dispatchEvent(new Event('change',{bubbles:true}));input.focus();return;
   }
   if(a==='description-preview'){
    const body=textValue(overrides.description??record?.description),dialog=document.createElement('dialog');dialog.className='prd-description-dialog';
    const close=document.createElement('button');close.type='button';close.textContent='Cerrar vista previa';close.onclick=()=>dialog.close();
    const frame=document.createElement('iframe');frame.title='Descripción del producto';frame.setAttribute('sandbox','');frame.referrerPolicy='no-referrer';frame.srcdoc='<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src https: data:; style-src \'unsafe-inline\';"><style>body{font:15px/1.6 Arial;padding:20px;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%}</style></head><body>'+body+'</body></html>';
    dialog.append(close,frame);showProductDialog(root,dialog,{label:'Vista previa de la descripción',trigger:b});return;
   }
   if(a==='photo-zoom'){const id=b.dataset.prImage;if(!associationIds(record,'images').includes(id))return;const dialog=document.createElement('dialog');dialog.className='prd-photo-dialog';const close=document.createElement('button');close.type='button';close.textContent='Cerrar imagen';close.className='btn secondary';close.onclick=()=>dialog.close();const img=document.createElement('img');img.src=productPhoto({id_default_image:id},store).replace('-home_default/','-large_default/');img.alt=textValue(record.name);dialog.append(close,img);showProductDialog(root,dialog,{label:'Imagen del producto',trigger:b});return;}
   if(a==='photo-view'){const id=b.dataset.prPhoto;if(!associationIds(record,'images').includes(id))return;const url=productPhoto({id_default_image:id},store),img=root.querySelector('#sticky-main-img'),header=root.querySelector('#sticky-header-thumb');if(img){img.src=url.replace('-home_default/','-large_default/');img.dataset.prImage=id;}if(header)header.src=url;for(const thumb of root.querySelectorAll('.sticky-thumb-btn')){const active=thumb.dataset.prPhoto===id;thumb.classList.toggle('ring-2',active);thumb.classList.toggle('ring-primary',active);thumb.setAttribute('aria-pressed',String(active));}const label=root.querySelector('[data-pr-photo-label]');if(label)label.textContent='Foto '+(associationIds(record,'images').indexOf(id)+1)+' de '+associationIds(record,'images').length;return;}
   if(a==='draft-pick-images'){root.querySelector('[data-pr-draft-files]')?.click();return;}
   if(a==='publish-direct'){void work(publishCurrent);return;}
   if(a==='draft-photo-remove'){draftPhotos.splice(Number(b.dataset.prPhoto),1);persistDraft();render();return;}
   if(a==='variation-images'&&!variants.find(v=>keyFor(v)===b.dataset.prVid)?.id){const variant=variants.find(v=>keyFor(v)===b.dataset.prVid),dialog=document.createElement('dialog');dialog.className='prd-select-dialog';dialog.innerHTML='<h3>Imágenes de esta variación</h3><p>Se asociarán a los ID reales después de subirlas al publicar.</p>'+draftPhotos.map(photo=>'<label><input type="checkbox" data-draft-photo-key="'+photo._draftKey+'" '+((variant.__draftImageKeys||[]).includes(photo._draftKey)?'checked':'')+'><img style="width:90px;height:90px;object-fit:contain" src="data:image/png;base64,'+photo.base64+'"></label>').join('')+(!draftPhotos.length?'<p>Añade primero las fotos en Galería.</p>':'')+'<button type="button" data-close-draft-images>Guardar selección</button>';dialog.querySelector('[data-close-draft-images]').onclick=()=>{variant.__draftImageKeys=[...dialog.querySelectorAll('input:checked')].map(input=>input.dataset.draftPhotoKey);persistDraft();dialog.close();};showProductDialog(root,dialog,{label:'Imágenes de esta variación'});return;}
   if(a==='draft-attributes'){void editDraftAttributes(b.dataset.prVid).catch(error=>{status=error.message;render();});return;}
   if(a==='fiche-validate'){void work(reviewDirectProduct);return;}
   if(a==='catalog-publish'){void (async()=>{await work(async()=>{await openProduct(b.dataset.prId||b.dataset.id,b.dataset.prShop||store,{keepCatalog:true});mode='ficha';});const reviewBtn=root.querySelector('[data-pr-action=publication-review]');if(reviewBtn){reviewBtn.click();return;}const pubBtn=root.querySelector('[data-odoo-action="save-publish"]');if(pubBtn){pubBtn.scrollIntoView({block:'center',behavior:'smooth'});pubBtn.focus();}})();return;}
   if(a==='fiche-discard'){if(editRequests.has(store)){status='Comprueba la solicitud enviada antes de descartar.';render();return;}overrides={};fields.clear();preflight.delete(store);persistDraft();render();return;}
   if(a==='fiche-sync'){void work(async()=>{editConfirm.set(store,'GUARDAR');await commitEdit(store);mode='ficha';});return;}
   if(a==='variant-direct-review'){void work(()=>reviewDirectVariant(b.dataset.prVid));return;}
   if(a==='variant-direct-sync'){void work(async()=>{editConfirm.set(store+'|'+b.dataset.prVid,'GUARDAR');await commitVariant(store,b.dataset.prVid);});return;}
   if(a==='create-stage-close'){inlineStage=false;render();return;}
   if(a==='image-position'){try{galleryDraft=moveProductPhoto(associationIds(record,'images'),galleryDraft,b.dataset.prImage,Number(b.dataset.prPosition));status='Orden de trabajo guardado en el borrador de Totus. No cambia la galería principal de PrestaShop.';persistDraft();render();}catch(error){status=error.message;render();}return;}
   if(a==='image-metadata'){
    const id=b.dataset.prImage;if(!associationIds(record,'images').includes(id))return;const local=productGallery(associationIds(record,'images'),galleryDraft),dialog=document.createElement('dialog');dialog.className='prd-photo-dialog prd-caption-dialog';dialog.innerHTML='<form><h3>Texto de imagen en Totus</h3><p>Se conserva en tu borrador. Puedes incluir la galería ordenada y sus textos en la descripción del producto mediante la API oficial. No altera el texto alternativo de la galería principal de PrestaShop 1.7.</p><label>Texto alternativo<input name="caption" maxlength="128" value="'+h(local.captions[id])+'"></label><div class="inline-actions"><button type="button" data-cancel>Cancelar</button><button type="submit">Guardar texto en Totus</button></div></form>';dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();dialog.querySelector('form').onsubmit=event=>{event.preventDefault();galleryDraft=productGallery(associationIds(record,'images'),galleryDraft);galleryDraft.captions[id]=new FormData(event.target).get('caption');persistDraft();dialog.close();status='Texto de imagen guardado en el borrador de Totus.';render();};showProductDialog(root,dialog,{label:'Texto de imagen en Totus',trigger:b});return;
   }
   if(a==='gallery-description'){overrides.description=textValue(overrides.description??record.description)+productGalleryDescription(store,associationIds(record,'images'),galleryDraft,textValue(record.name));fields.add('description');invalidate();status='Galería con orden y textos añadida al borrador de descripción. Revisa y guarda para enviarla por la API oficial.';persistDraft();editorSection='contenido';render();return;}
   if(['feature-create','feature-value-create','attribute-group','attribute-value','image-stages','variation-stages','stock-stages','organization-review','variation-attributes','variation-images','variation-upload','variation-remove','image-remove','image-replace','image-cover','variation-default','publication-review','manufacturer-create','supplier-create'].includes(a)){void work(async()=>{
    if(!record?.id||(['variation-remove','variation-default'].includes(a)&&!variants.find(v=>keyFor(v)===b.dataset.prVid)?.id)){
     if(a==='variation-remove'){const id=b.dataset.prVid;variants=variants.filter(v=>keyFor(v)!==id);variantFields.delete(id);variantOverrides.delete(id);selection.delete(id);invalidate();status='Variación retirada del borrador. No se ha enviado ninguna eliminación a la tienda.';return;}
     if(a!=='variation-default')throw Error('Guarda primero la base del producto nuevo.');
     for(const variant of variants){const id=keyFor(variant),values=variantOverrides.get(id)||{},chosen=variantFields.get(id)||new Set();values.default_on=id===b.dataset.prVid?'1':'0';chosen.add('default_on');variantOverrides.set(id,values);variantFields.set(id,chosen);}
     invalidate();status='Variación predeterminada seleccionada en el borrador.';return;
    }
    const fresh=await loadItem(store,'products',record.id);
    await createWizard.openExisting(store,fresh);
    const plan={operation:'update',store,source_id:String(record.id),target_id:String(record.id),changes:[],variants:[],warnings:[]};
    comparison.set(store,plan);preview=[plan];targetRaw.set(store,fresh);targets=new Set([store]);
    const finishFields=a==='organization-review'?organization?.fields:a==='image-cover'?{id_default_image:b.dataset.prImage}:a==='variation-default'?{id_default_combination:b.dataset.prVid}:null;
    const tab=a==='manufacturer-create'?'manufacturer':a==='supplier-create'?'supplier':finishFields||a==='publication-review'?'finish':a==='feature-create'?'feature':a==='feature-value-create'?'feature_value':a==='attribute-group'?'attribute_group':a==='attribute-value'?'attribute_value':a==='image-replace'?'image_replace':a==='image-stages'||a==='variation-upload'?'image':a==='stock-stages'?'stock':['variation-images','variation-attributes'].includes(a)?'variation_edit':a==='variation-remove'?'remove_variation':a==='image-remove'?'remove_image':['image-position','image-metadata','image-replace'].includes(a)?'image_metadata':'variation';
    status=await createWizard.perform('create-stage-tab',store,plan,fresh,{tab});
    if(['attribute-group','attribute-value','feature-create','feature-value-create'].includes(a)){status=await createWizard.perform('create-stage-load',store,plan,fresh);status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:tab});}
    if(a==='image-stages'||a==='variation-upload')status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:'image',...(a==='variation-upload'?{assignVariantId:b.dataset.prVid}:{})});
    if(['manufacturer-create','supplier-create'].includes(a))status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:tab});
    if(a==='publication-review')status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:'finish',publicationOnly:true,publicationChanges:[...Object.entries(overrides).map(([field,value])=>({field,value})),...variants.filter(v=>v.id).flatMap(v=>Object.entries(variantOverrides.get(String(v.id))||{}).map(([field,value])=>({field:'Combinación #'+v.id+' · '+field,value})))]});
    if(a==='variation-stages'){await createWizard.perform('create-stage-load',store,plan,fresh);status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:'variation'});}
    if(a==='image-replace')status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:'image_replace',record_id:b.dataset.prImage});
    if(['variation-remove','image-remove'].includes(a)){status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:tab,record_id:a==='variation-remove'?b.dataset.prVid:b.dataset.prImage});}
    if(['variation-images','variation-attributes'].includes(a)){const variant=variants.find(v=>keyFor(v)===b.dataset.prVid);if(!variant?.id)throw Error('Guarda primero esta combinación.');status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:'variation_edit',variant_id:String(variant.id),imageIds:associationIds(variant,'images'),attributes:associationIds(variant,'product_option_values')});}
    if(a==='stock-stages'&&b.dataset.prVid){const variant=variants.find(v=>keyFor(v)===b.dataset.prVid);if(!variant?.__stock)throw Error('No se pudieron verificar las existencias de esta combinación. Actualiza la ficha antes de ajustarlas.');const stock=variant.__stock;status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:'stock',stockFields:{id_product_attribute:String(variant.id),quantity:String(stock.quantity),out_of_stock:String(stock.out_of_stock??'2'),depends_on_stock:String(stock.depends_on_stock??'0'),location:String(stock.location||'')}});}
    if(a==='organization-review'){if(!organization||organization.id!==String(record.id)||organization.store!==store)throw Error('Consulta primero la organización de esta ficha.');if(!organization.categories.includes(organization.fields.id_category_default))throw Error('Incluye la categoría principal entre las asociadas.');createWizard.setCatalogs(store,organization.catalog);}
    if(finishFields){status=await createWizard.perform('create-stage-add',store,plan,fresh,{kind:'finish',finishFields,...(a==='organization-review'?{finishAssociations:{categories:organization.categories,tags:organization.tags,accessories:organization.related,product_features:organization.features}}:{})});status+=' Valida y guarda la revisión para enviarla a la tienda.';}
    inlineStage=true;mode='ficha';if(a==='publication-review')editorSection='general';if(['manufacturer-create','supplier-create','feature-create','feature-value-create'].includes(a))editorSection='organizacion';else if(a.startsWith('image'))editorSection='imagenes';else if(a.startsWith('variation')||a.startsWith('attribute'))editorSection='variaciones';
   });return;}

   if(a==='editor-section'){editorSection=b.dataset.prSection;render();return;}
   if(a==='copy-variants-all'||a==='copy-variants-none'){for(const variant of variants)variantFields.set(keyFor(variant),new Set(a==='copy-variants-all'?VARIANT_FIELDS.filter(f=>variant[f]!==undefined&&variant[f]!==null):[]));invalidate();render();persistDraft();return;}
   if(a==='copy-open'){void work(async()=>{const dest=resolveCopyTarget(),createdId=localCopyResults.get(dest)||createWizard.result(dest)?.record_id||targetRaw.get(dest)?.id;if(!createdId)throw Error('No hay una copia recién publicada para abrir.');await openProduct(createdId,dest);});return;}
   if(a==='copy-upload'){void work(async()=>{
    if(!fields.size&&!variants.some(v=>variantFields.get(keyFor(v))?.size))throw Error('Selecciona los datos que quieres copiar o pulsa Seleccionar Todo.');
    const dest=resolveCopyTarget(),destLabel=PRODUCT_STORES.find(s=>s.key===dest)?.label||dest;
    targets=new Set([dest]);destCatalogByStore.delete(dest);await prepare();const plan=comparison.get(dest);mode='comparar';
    if(centralData){
     const targetObj=targetRaw.get(dest);
     const targetUuid=/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(String(targetObj?.id||''))?targetObj.id:(/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(String(plan.target_id||''))?plan.target_id:null);
     const isUpdate=plan.operation==='update'&&!!targetUuid;
     const detail=await rpc('totus_central_product_detail',{p_store:store,p_product:record.id});
     const src=detail?.id?detail:record,srcDet=src.details||{},srcRaw=srcDet.sourceData||{};
     const destChoice=destCategoryByStore.get(dest)||'';
     const destCatDefault=/^[1-9]\d*$/.test(String(destChoice))?String(destChoice):'';
     const valOf=f=>{const ch=plan.changes.find(c=>c.field===f);return ch?textValue(ch.after):Object.hasOwn(targetOverrides.get(dest)||{},f)?String(targetOverrides.get(dest)[f]):Object.hasOwn(overrides,f)?String(overrides[f]):textValue(record[f]);};
     const copyName=(valOf('name')||textValue(src.name)).trim();
     let copyRef=(valOf('reference')||textValue(src.sku||record.reference)).trim();
     if(!copyRef)copyRef='LOCAL-'+(productDisplayId(record)!=='Sin numeración'?productDisplayId(record):String(Date.now()).slice(-6));
     if(dest===store&&!isUpdate&&copyRef.toLocaleLowerCase('es')===textValue(src.sku||record.reference).trim().toLocaleLowerCase('es'))copyRef=copyRef.slice(0,108)+'-COPIA';
     const srcCats=srcDet.catalogue||src.catalogue||[];
     const rawSrcVars=Array.isArray(src.variants)?src.variants:[];
     const activeSrcVars=rawSrcVars.filter(v=>v.active!==false);
     const srcVars=activeSrcVars.length?activeSrcVars:rawSrcVars.filter(v=>v.source_id||(srcDet.variantMeta?.[v.id]??srcDet.variantMeta?.[v.sku])!=null);
     const baseCat=srcCats.find(c=>!c.variant_id)||srcCats[0]||{};
     const taxBasisPoints=Number.isInteger(baseCat.tax_basis_points)?baseCat.tax_basis_points:(Number.isInteger(record.__taxBasisPoints)?record.__taxBasisPoints:2100);
     const taxRate=taxBasisPoints/100;
     let priceCents=Number.isSafeInteger(baseCat.price_cents)?baseCat.price_cents:Math.round(Number(src.current_pvp||0)*100);
     if(fields.has('price')){
      const netNum=Number(productInputValue('price',valOf('price')||'0'));
      if(Number.isFinite(netNum)&&netNum>=0)priceCents=Math.round(netNum*(1+taxRate/100)*100);
     }
     if(!fields.has('price')&&srcDet.basePriceNet!=null&&Number.isFinite(Number(srcDet.basePriceNet))&&Number(srcDet.basePriceNet)>0)priceCents=Math.round(Number(srcDet.basePriceNet)*(1+taxRate/100)*100);
      const srcOrigin=WEBSITE_CHOICES.find(w=>w.key===src.source_website||w.business_id===store)?.origin||'';
     const extractImgLegend=im=>{const raw=im?.legend;if(typeof raw==='string')return raw.trim();const rows=Array.isArray(raw)?raw:raw?.language;if(Array.isArray(rows)){const hit=rows.find(r=>String(r?.value||'').trim());if(hit)return String(hit.value).trim();}return '';};
     const detImgsById=new Map((Array.isArray(srcDet.images)?srcDet.images:[]).filter(i=>i?.id).map(i=>[String(i.id),i]));
     const rawImgs=[...(Array.isArray(srcDet.images)?srcDet.images:[]),...(Array.isArray(srcRaw.associations?.images)?srcRaw.associations.images:[])];
     const seenImg=new Set(),copiedImages=[],imgUrlById=new Map();
     for(let idx=0;idx<rawImgs.length;idx++){
      const im=rawImgs[idx],iid=String(im?.id||''),rawUrl=typeof im==='string'?im:(im?.url||im?.src||(/^[1-9]\d{0,14}$/.test(iid)&&srcOrigin?`${srcOrigin}/${iid}-home_default/product.jpg`:''));
      const key=iid||rawUrl;if(!rawUrl||seenImg.has(key))continue;seenImg.add(key);
      let finalUrl=rawUrl,finalName=im?.name||`imagen-${idx+1}.png`;
      if(!finalUrl.startsWith('data:image/')&&(()=>{try{return new URL(finalUrl,globalThis.location?.href).origin===globalThis.location?.origin;}catch{return false;}})()){
       try{
        const resp=await fetch(finalUrl,{mode:'cors'});
        if(resp.ok){const norm=await normalizeProductImage(await resp.blob(),{removeBackground:false});finalUrl=`data:image/png;base64,${norm.base64}`;finalName=norm.name;}
       }catch{}
      }
      if(iid)imgUrlById.set(iid,finalUrl);if(rawUrl)imgUrlById.set(rawUrl,finalUrl);
      const realLegend=extractImgLegend(im)||extractImgLegend(detImgsById.get(iid))||extractImgLegend((Array.isArray(srcDet.images)?srcDet.images:[])[idx]);
      copiedImages.push({url:finalUrl,name:finalName,legend:String(realLegend||copyName).slice(0,128),isCover:Boolean(im?.isCover)||(copiedImages.length===0)});
     }
     const existingTarget=isUpdate?await rpc('totus_central_product_detail',{p_store:dest,p_product:plan.target_id}).catch(()=>null):null;
     const existingVars=Array.isArray(existingTarget?.variants)?existingTarget.variants:[];
     const copiedVariantImages={},copiedVariantMeta={},copiedVariants=srcVars.map((v,idx)=>{
      const vc=srcCats.find(c=>c.variant_id===v.id)||{},vRef=(String(v.sku||'').trim()||`${copyRef}-V${idx+1}`).slice(0,64);
      const matchedExisting=existingVars.find(ev=>String(ev.sku||'').trim()===vRef)||existingVars[idx];
      const vImgKey=String(v.image_id||srcDet.variantImages?.[v.id]||srcDet.variantImages?.[v.sku]||srcDet.variantImages?.[vRef]||'');
      if(vImgKey){const mappedImg=imgUrlById.get(vImgKey)||copiedImages[Math.min(idx,copiedImages.length-1)]?.url;if(mappedImg)copiedVariantImages[matchedExisting?.id||vRef]=mappedImg;}
      const vm=srcDet.variantMeta?.[v.id]||srcDet.variantMeta?.[v.sku]||srcDet.variantMeta?.[vRef]||{};
      const fallbackImpact=Number.isSafeInteger(vc.price_cents)&&vc.price_cents!==priceCents?Number(((vc.price_cents-priceCents)/100/(1+taxRate/100)).toFixed(6)):0;
      const hasSrcDefault=Boolean(srcDet.defaultVariantId&&srcVars.some(sv=>sv.id===srcDet.defaultVariantId));
      const isSrcDefault=hasSrcDefault?srcDet.defaultVariantId===v.id:Boolean(vm.isDefault??v.is_default??(idx===0));
      copiedVariantMeta[matchedExisting?.id||vRef]={priceImpact:vm.priceImpact!==undefined?Number(vm.priceImpact):fallbackImpact,weightImpact:Number(vm.weightImpact??v.weight_impact??0),isDefault:isSrcDefault,minimalQuantity:Math.max(1,Number(vm.minimalQuantity||1)),upc:String(vm.upc||''),isbn:String(vm.isbn||''),mpn:String(vm.mpn||''),ecotax:Number(vm.ecotax||0)};
      const vAttrs=(v.attributes&&typeof v.attributes==='object'&&Object.keys(v.attributes).length)?v.attributes:{Variacion:v.name||vRef};
      return {...(matchedExisting?.id?{id:matchedExisting.id}:{}),reference:vRef,attributes:vAttrs,priceCents:Number.isSafeInteger(vc.price_cents)?vc.price_cents:priceCents,costNet:String(Number(v.cost_net||0)),stock:localCopyStock?Math.round(Number(vc.stock||0)):0,ean:String(vc.ean||''),active:isUpdate?(matchedExisting?matchedExisting.active!==false:false):false};
     });
     // Marca, proveedor, IVA, categoría inicial y relacionados se resuelven con los datos reales de la tienda de destino.
     let srcMeta=null,destMeta=null,destRelated=[];
     try{const readMeta=sid=>centralData?.workspaceMeta?centralData.workspaceMeta(sid):rpc('totus_central_product_workspace_meta',{p_store:sid});[srcMeta,destMeta]=await Promise.all([readMeta(store),dest===store?null:readMeta(dest)]);if(dest===store)destMeta=srcMeta;}catch{}
     const nameKey=x=>String(x||'').trim().toLocaleLowerCase('es');
     const mapByName=(srcRows,destRows,id)=>{if(!id)return '';if(dest===store)return String(id);const n=nameKey((srcRows||[]).find(r=>String(r.id)===String(id))?.name);return n?String((destRows||[]).find(r=>nameKey(r.name)===n)?.id||''):'';};
     // Si la marca o el proveedor no existen en la tienda destino, se crean por nombre en Central (y de ahí viajan a PrestaShop) para que la copia nunca quede sin ellos.
      const ensureMaster=async(kind,srcRows,id,current)=>{if(current||!id||dest===store)return current;const name=String((srcRows||[]).find(r=>String(r.id)===String(id))?.name||'').trim();if(!name)return '';try{const made=await rpc('totus_local_store_workspace',{p_store:dest,p_kind:kind,p_action:'save',p_id:null,p_request:crypto.randomUUID(),p_data:{name}});return String(made?.id||'');}catch{return '';}};
      const destBrandId=await ensureMaster('brands',srcMeta?.brands,src.brand_id,mapByName(srcMeta?.brands,destMeta?.brands,src.brand_id));
     const destSupplierId=await ensureMaster('suppliers',srcMeta?.suppliers,src.supplier_id,mapByName(srcMeta?.suppliers,destMeta?.suppliers,src.supplier_id));
     const destTaxGroups=destMeta?.taxGroups||[],srcTaxName=nameKey((srcMeta?.taxGroups||[]).find(t=>String(t.id)===String(srcDet.taxRulesGroupId||srcDet.taxGroupId))?.name);
     const destTaxGroupId=String((srcTaxName?destTaxGroups.find(t=>nameKey(t.name)===srcTaxName)?.id:'')||(Math.round(taxRate)===21?destTaxGroups.find(t=>/21/.test(String(t.name||'')))?.id:'')||'');
     const destInicioId=String((destMeta?.categories||[]).find(c=>/^inicio$/i.test(String(c?.name||'').trim()))?.id||'');
     const copyCategory=destCatDefault||destInicioId;
     try{
      const rel=(Array.isArray(srcDet.relatedProductIds)?srcDet.relatedProductIds:[]).map(String);
      if(rel.length&&centralData){
       if(dest===store)destRelated=rel;
       else{const [sc,dc]=await Promise.all([centralData.catalogue(store),centralData.catalogue(dest)]);destRelated=rel.map(rid=>{const s=(sc||[]).find(p=>String(p.source_id)===rid);const d=s&&(dc||[]).find(p=>nameKey(p.sku)&&nameKey(p.sku)===nameKey(s.sku));return d?.source_id?String(d.source_id):'';}).filter(Boolean);}
      }
     }catch{}
     const destSuppliers=(await Promise.all((Array.isArray(srcDet.suppliers)?srcDet.suppliers:[]).map(async s=>({...s,supplierId:String(s.supplierId)===String(src.supplier_id)&&destSupplierId?destSupplierId:await ensureMaster('suppliers',srcMeta?.suppliers,s.supplierId,mapByName(srcMeta?.suppliers,destMeta?.suppliers,s.supplierId))})))).filter(s=>s.supplierId);
     const existingActive=isUpdate?(Array.isArray(existingTarget?.catalogue)&&existingTarget.catalogue.length?existingTarget.catalogue.some(c=>c.active):(existingTarget?.details?.active!==false&&String(existingTarget?.details?.sourceData?.active??'1')!=='0')):false;
     const payload={
      name:copyName,reference:copyRef,priceCents,taxBasisPoints,stock:localCopyStock?Math.round(Number(baseCat.stock||0)):0,unit:'unit',
      ean:copiedVariants.length?'':String(valOf('ean13')||baseCat.ean||srcDet.ean||''),productEan:String(srcDet.productEan||''),active:existingActive,
      ...(copyCategory?{defaultCategory:copyCategory,categories:[copyCategory]}:{}),brandId:destBrandId,supplierId:destSupplierId,taxRulesGroupId:destTaxGroupId,relatedProductIds:destRelated,suppliers:destSuppliers,
      wholesalePrice:Number(srcDet.wholesalePrice??srcRaw.wholesale_price??0),weight:Number(srcDet.weight||0),width:Number(srcDet.width||0),height:Number(srcDet.height||0),depth:Number(srcDet.depth||0),
      description:(fields.has('description')?valOf('description'):'')||String(srcDet.description||''),
      descriptionShort:(fields.has('description_short')?valOf('description_short'):'')||String(srcDet.descriptionShort||''),
      metaTitle:(fields.has('meta_title')?valOf('meta_title'):'')||String(srcDet.metaTitle||''),
      metaDescription:(fields.has('meta_description')?valOf('meta_description'):'')||String(srcDet.metaDescription||''),
      metaKeywords:String(srcDet.metaKeywords||''),slug:String(valOf('link_rewrite')||srcDet.slug||''),
      visibility:String(srcDet.visibility||'both'),condition:String(srcDet.condition||'new'),
      availableForOrder:srcDet.availableForOrder!==false,showPrice:srcDet.showPrice!==false,onlineOnly:Boolean(srcDet.onlineOnly),onSale:Boolean(srcDet.onSale),
      images:copiedImages,variantImages:copiedVariantImages,variantMeta:copiedVariantMeta,...(srcDet.basePriceNet!=null&&Number.isFinite(Number(srcDet.basePriceNet))?{basePriceNet:Number(srcDet.basePriceNet)}:{}),
      specificPrices:Array.isArray(srcDet.specificPrices)?srcDet.specificPrices:[],
      variants:copiedVariants
     };
     const saved=await saveCentralProduct(rpc,{store:dest,id:isUpdate?targetUuid:null,requestId:crypto.randomUUID(),data:payload});
     if(!saved?.id)throw Error('No se pudo guardar la copia unificada en '+destLabel+'.');
     if(dest!==store)await rpc('totus_store_product_link_save',{p_source_store:store,p_source_product:record.id,p_target_store:dest,p_target_product:saved.id,p_unify_reference:false}).catch(()=>null);
     await centralSync?.run(dest).catch(()=>null);
     centralData.invalidate(dest);catalogCache.delete(dest);destCatalogByStore.delete(dest);destLinksByStore.delete(store);
     const savedLocal=await loadItem(dest,'products',saved.id);
     savedLocal.__copyCompleted=true;targetRaw.set(dest,savedLocal);localCopyResults.set(dest,savedLocal.id);
     if(catalogScope==='both'||catalogScope===dest){const row={...savedLocal,__store:dest},idx=rows.findIndex(p=>catalogKey(p)===catalogKey(row));if(idx<0)rows.unshift(row);else rows[idx]=row;}
     status=(isUpdate?'Actualización':'Copia completa')+' #'+productDisplayId(savedLocal)+' enviada por el circuito principal a '+destLabel+'.';
     return;
    }
    if(isLocalCopyTarget(dest)){
     if(plan.operation==='update'){
      if(!preflight.get(dest)?.can_commit){
       if(plan.changes.some(change=>change.changed))await previewXml(dest);
       else preflight.set(dest,{can_commit:true,changes:[],noFields:true});
      }
      if(preflight.get(dest)?.changes?.length){editConfirm.set(dest,'GUARDAR');await commitEdit(dest);}
      for(const variant of plan.variants.filter(row=>row.target_id&&row.changes.some(change=>change.changed))){await previewVariant(dest,variant.target_id);editConfirm.set(dest+'|'+variant.target_id,'GUARDAR');await commitVariant(dest,variant.target_id);}
      const refreshed=await loadItem(dest,'products',plan.target_id);
      refreshed.__copyCompleted=true;targetRaw.set(dest,refreshed);localCopyResults.set(dest,refreshed.id);destCatalogByStore.delete(dest);
      status='Producto #'+productDisplayId(refreshed)+' actualizado y verificado en '+destLabel+'.';
      return;
     }
    }
    const source=await resolveWebCopySource(dest);
    const finalizeWebCopy=async(remoteId,label)=>{
     const remoteCheck=centralData?await readRemoteWebProduct(dest,remoteId):await loadItem(dest,'products',remoteId);
     if(String(remoteCheck.active)!=='1')throw Error('La tienda no ha confirmado que la copia esté activa.');
     if(centralData){
      const synced=await syncRemoteProductToCentral(dest,remoteId,{sourceStore:store,sourceProductUuid:record?.id||null});
      if(synced.centralUuid)localCopyResults.set(dest,synced.centralUuid);
      if(synced.centralUuid&&(catalogScope==='both'||catalogScope===dest)){
       try{const freshCentral=await loadItem(dest,'products',synced.centralUuid);const row={...freshCentral,__store:dest},idx=rows.findIndex(p=>catalogKey(p)===catalogKey(row));if(idx<0)rows.unshift(row);else rows[idx]=row;}catch{}
      }
     }
     remoteCheck.__copyCompleted=true;targetRaw.set(dest,remoteCheck);
     status=label;
    };
    if(plan.operation!=='create'){
     if(!preflight.get(dest)?.can_commit){await createWizard.openExisting(dest,targetRaw.get(dest));await createWizard.perform('create-copy-config',dest,plan,source);if(plan.changes.some(change=>change.changed))await previewXml(dest);else preflight.set(dest,{can_commit:true,changes:[],noFields:true});status='Aplicando la copia revisada y sus asociaciones.';}
     if(preflight.get(dest).changes?.length){editConfirm.set(dest,'GUARDAR');await commitEdit(dest);}
     for(const variant of plan.variants.filter(row=>row.target_id&&row.changes.some(change=>change.changed))){await previewVariant(dest,variant.target_id);editConfirm.set(dest+'|'+variant.target_id,'GUARDAR');await commitVariant(dest,variant.target_id);}
     createWizard.setCopyPublication(dest,true);status=await createWizard.perform('create-stage-copy-all',dest,plan,source);
     await finalizeWebCopy(plan.target_id,'Producto #'+plan.target_id+' actualizado, publicado y verificado en '+destLabel+'.');return;
    }
    if(createWizard.result(dest)){createWizard.setCopyPublication(dest,true);status=await createWizard.perform('create-stage-copy-all',dest,plan,source);const result=createWizard.result(dest);await finalizeWebCopy(result.record_id,'Copia #'+result.record_id+' completada, publicada y verificada en '+destLabel+'.');return;}
    if(createWizard.hasAttempted(dest)){status=await createWizard.perform('create-verify',dest,plan,source);const result=createWizard.result(dest);if(result?.record_id){createWizard.setCopyPublication(dest,true);status=await createWizard.perform('create-stage-copy-all',dest,plan,source);await finalizeWebCopy(result.record_id,'Copia #'+result.record_id+' recuperada, completada y publicada en '+destLabel+'.');}return;}
    if(!createWizard.canCommit(dest)){if(!createWizard.hasProfile(dest))status=await createWizard.perform('create-copy-config',dest,plan,source);status=await createWizard.perform('create-prepare',dest,plan,source);status='Prevalidación correcta. Publicando en '+destLabel+'.';}
    createWizard.setCopyPublication(dest,true);status=await createWizard.perform('create-accept',dest,plan,source);status=await createWizard.perform('create-stage-copy-all',dest,plan,source);const saved=createWizard.result(dest);
    await finalizeWebCopy(saved.record_id,'Copia #'+saved.record_id+' completada, publicada y verificada en '+destLabel+'.');
   });return;}
   if(a==='copy-variations'){parallelSection='variaciones';render();return;}
   if(a==='fields-all'||a==='fields-none'){const dest=resolveCopyTarget();for(const shop of new Set([...targets,dest].filter(Boolean)))if(shop!==store)createWizard.selectCopyImages(shop,a==='fields-all');fields=new Set(a==='fields-all'?Object.values(PRODUCT_SECTIONS).flat().filter(f=>record&&record[f]!==undefined&&record[f]!==null):[]);if(a==='fields-all')for(const variant of variants)variantFields.set(keyFor(variant),new Set(VARIANT_FIELDS.filter(f=>variant[f]!==undefined&&variant[f]!==null)));if(a==='fields-none'){overrides={};targetOverrides.clear();variantFields.clear();}invalidate();render();return;}
   if(a==='catalog-columns-reset'){catalogColumns=defaultColumns();saveCatalogPreferences();render();return;}
   if(a==='catalog-clear-selection'){catalogSelected.clear();render();return;}
   if(a==='catalog-copy'){void work(async()=>{
    if(!catalogSelected.size)throw Error('Selecciona los productos que quieras copiar.');
    if(catalogSelected.size>1){copyQueue=rows.filter(p=>catalogSelected.has(catalogKey(p))).map(p=>({store:p.__store||store,id:String(p.id),name:textValue(p.name),reference:textValue(p.reference)}));mode='guardado';status=copyQueue.length+' productos seleccionados. Revisa cada copia y su destino antes de guardar.';return;}
    const [shop,id]=[...catalogSelected][0].split('|');await openProduct(id,shop);fields=new Set(Object.values(PRODUCT_SECTIONS).flat().filter(f=>record[f]!==undefined&&record[f]!==null));for(const variant of variants)variantFields.set(keyFor(variant),new Set(VARIANT_FIELDS.filter(field=>variant[field]!==undefined&&variant[field]!==null)));mode='comparar';status='Ficha lista para copiar: revisa los campos y el destino antes de crear.';
   });return;}
   if(a==='open-copy-item'){void work(async()=>{await openProduct(b.dataset.id,b.dataset.prShop);fields=new Set(Object.values(PRODUCT_SECTIONS).flat().filter(f=>record[f]!==undefined&&record[f]!==null));for(const variant of variants)variantFields.set(keyFor(variant),new Set(VARIANT_FIELDS.filter(field=>variant[field]!==undefined&&variant[field]!==null)));mode='comparar';status='Copia de '+textValue(record.name)+': revisa el destino. Los demás productos de la selección se conservan.';});return;}

   if(a==='catalog-stock'){void work(loadCatalogStock);return;}
   if(a==='catalog-export'){if(!canExport())return;const list=visibleCatalog().filter(r=>!catalogSelected.size||catalogSelected.has(catalogKey(r))),keys=catalogColumns.filter(k=>k!=='image'),csv=productCatalogCsv(list,keys,catalogValue),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download='productos-'+store+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
   if(a==='shop-open'){void work(async()=>{const shop=b.dataset.prShop,item=shopRecords.get(shop);if(!item)throw Error('Comprueba primero la correspondencia.');store=shop;await openProduct(item.id);});return;}
   if(a==='shop-check'){void work(async()=>{const shop=b.dataset.prShop;if(!record?.id){store=shop;rows=[];mode='catalogo';return;}const ref=textValue(record.reference);if(!ref.trim())throw Error('Falta referencia para comprobar la otra tienda.');const response=await invokeShop(shop,'prestashop_read',{resource:'products',references:[ref],page:0,page_size:100,sort:'oldest'});if(response.possibly_more)throw Error('Correspondencias incompletas.');const match=matchExactReference(response.rows,ref);if(match.status==='ambiguous')throw Error('Referencia duplicada; selecciona una ficha exacta.');if(match.product)shopRecords.set(shop,await loadItem(shop,'products',match.product.id));else shopRecords.delete(shop);status=match.product?'Ficha encontrada en '+shop+'.':'No existe esa referencia en '+shop+'. Puedes preparar su copia.';});return;}
   if(a==='shop-copy'){void work(async()=>{const shop=b.dataset.prShop;targets=new Set([shop]);const destName=PRODUCT_STORES.find(s=>s.key===shop).label;const adapted=targetOverrides.get(shop)||{};const adaptedTexts=adaptProductTexts(record,store,shop);for(const change of adaptedTexts.changes)adapted[change.field]=textValue(change.after);targetOverrides.set(shop,adapted);invalidate();mode='comparar';if(fields.size)await prepare();status='Copia selectiva preparada para '+destName+'. Revisa SEO, enlaces y relaciones; categorías y atributos se eligen en destino. Aún no se ha escrito nada.'+(adaptedTexts.unresolved.length?' Hay '+adaptedTexts.unresolved.length+' enlaces internos pendientes de correspondencia; las fotos se ajustan tras importarlas.':'');});return;}
   if(a.startsWith('create-')){void work(async()=>{if(['create-stage-commit','create-stage-verify'].includes(a)&&createWizard.isPublication(b.dataset.prStageRow)){if(Object.keys(overrides).length){await reviewDirectProduct();editConfirm.set(store,'GUARDAR');await commitEdit(store);}if(createWizard.publicationIncludesVariants(b.dataset.prStageRow)){for(const variant of variants.filter(v=>v.id&&Object.keys(variantOverrides.get(String(v.id))||{}).length)){await reviewDirectVariant(String(variant.id));editConfirm.set(store+'|'+variant.id,'GUARDAR');await commitVariant(store,String(variant.id));}}}const plan=comparison.get(b.dataset.prDest);status=await createWizard.perform(a,b.dataset.prDest,plan,{...record,__sourceStore:store,__copyCatalog:organization?.store===store?organization.catalog:null},{row:b.dataset.prStageRow,tab:b.dataset.prStageTab,kind:b.dataset.prStageKind});if(['create-stage-commit','create-stage-verify'].includes(a)&&record?.id&&b.dataset.prDest===store){const synced=createWizard.catalogs(store,record.id);if(synced){if(synced.product_options)attributeGroups.set(store,new Map(synced.product_options.map(item=>[String(item.id),textValue(item.name)])));if(synced.product_option_values)for(const item of synced.product_option_values){attributeNames.set(store+'|'+item.id,textValue(item.name));attributeValues.set(store+'|'+item.id,item);}if(organization?.store===store&&organization.id===String(record.id))for(const key of ['product_features','product_feature_values'])if(synced[key])organization.catalog[key]=synced[key];}}if(['create-commit','create-verify','create-retry-absent','create-stage-commit','create-stage-verify','create-stage-copy-all'].includes(a)){const saved=createWizard.result(b.dataset.prDest);if(saved?.record_id){try{const destination=b.dataset.prDest;
    const directCreation=centralData&&mode==='ficha'&&destination===store&&!record?.id;
    const localUuid=directCreation?(await syncRemoteProductToCentral(destination,saved.record_id)).centralUuid:(centralData&&destination===store&&String(record?.__sourceProductId)===String(saved.record_id)?record.id:saved.record_id);
    if(!localUuid)throw Error('Falta confirmar la ficha de Central.');
    const fresh=await loadItem(destination,'products',localUuid);targetRaw.set(destination,fresh);if(mode==='ficha'&&b.dataset.prDest===store&&!record?.id){const localVariants=variants.filter(v=>!v.id);record=fresh;shopRecords.set(store,fresh);variants=[...await combinations(store,fresh),...localVariants];overrides={};status+=' Base comprobada. Completa las variaciones y la galería desde esta ficha; revisa la publicación cuando quieras hacerla visible.';}if(catalogScope==='both'||catalogScope===b.dataset.prDest){const row={...fresh,__store:b.dataset.prDest},i=rows.findIndex(p=>catalogKey(p)===catalogKey(row));if(i<0)rows.unshift(row);else rows[i]=row;}}catch{status+=' Queda pendiente actualizar el catálogo.';}}}if(createWizard.removed(b.dataset.prDest)){const removedId=String(record.id),removedShop=b.dataset.prDest;draftsByProduct.delete(removedShop+'|'+removedId);draftsByShop.delete(removedShop);resetDraft();rows=rows.filter(p=>!(String(p.id)===removedId&&(p.__store||store)===removedShop));mode='catalogo';status='Producto #'+removedId+' eliminado y ausencia verificada en '+removedShop+'.';return;}if(['create-stage-commit','create-stage-verify','create-stage-copy-all'].includes(a)&&record?.id&&plan?.store===store&&String(createWizard.result(b.dataset.prDest)?.record_id)===String(record.id)){try{record=await loadItem(plan.store,'products',record.id);variants=await combinations(plan.store,record);}catch{status+=' El guardado está verificado; queda pendiente refrescar la ficha.';}}});return;}
   if(a==='parallel-section'){parallelSection=b.dataset.prSection;render();return;}
   if(a==='catalog-return'){mode='catalogo';render();return;}
   if(a==='sync-history-load'&&centralData){void work(()=>centralHistory.load(store));return;}
   if(a==='sync-history-clear'&&centralData){centralHistory.setFilter({from:'',to:''});render();return;}
   if((a==='sync-queue-clean-stuck'||a==='sync-queue-clean-all')&&centralData){
    const scope=a==='sync-queue-clean-all'?'all':'stuck',chosen=store;
    const dialog=document.createElement('dialog');dialog.className='prd-photo-dialog';
    dialog.innerHTML='<h3>'+(scope==='all'?'Vaciar toda la cola de envíos':'Limpiar colas atascadas')+'</h3><p>'+(scope==='all'?'Se cancelarán todos los envíos pendientes o atascados de esta tienda. Los productos, fotos y precios guardados en Central no se borran.':'Se limpiarán los envíos atascados, con error o duplicados de esta tienda. Los productos guardados en Central no se borran.')+'</p><div class="inline-actions"><button type="button" data-dismiss>Volver</button><button type="button" class="btn primary" data-accept>'+(scope==='all'?'Sí, vaciar cola':'Sí, limpiar atascados')+'</button></div>';
    dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close();
    dialog.querySelector('[data-accept]').onclick=()=>{dialog.close();if(store!==chosen||!current())return;void work(async()=>{const res=await centralHistory.cleanup(chosen,{scope});const total=Number(res.productsCancelled||0)+Number(res.directoryCancelled||0);status=total?'Limpieza completada: '+total+' envíos retirados de la cola. Los productos guardados en Central se conservan.':'No había envíos atascados en la cola de esta tienda.';await centralHistory.load(chosen);});};
    showProductDialog(root,dialog,{label:'Limpiar colas',trigger:b});return;
   }
   if(a==='sync-queue-modal'&&centralData){
    const chosen=store,dialog=document.createElement('dialog');dialog.className='prd-photo-dialog';
    dialog.innerHTML='<h3>Limpiar colas de sincronización</h3><p>Si algún envío se ha quedado pillado o pendiente, puedes retirarlo aquí sin borrar ningún producto de Central.</p><p data-queue-summary role="status">Consultando estado de la cola…</p><div class="inline-actions"><button type="button" data-dismiss>Cerrar</button><button type="button" class="btn secondary" data-clean="stuck" disabled>Limpiar atascados</button><button type="button" class="btn primary" data-clean="all" disabled>Vaciar toda la cola</button></div>';
    const summaryEl=dialog.querySelector('[data-queue-summary]'),btnStuck=dialog.querySelector('[data-clean="stuck"]'),btnAll=dialog.querySelector('[data-clean="all"]');
    const refreshSummary=async()=>{
     summaryEl.textContent='Consultando estado de la cola…';btnStuck.disabled=btnAll.disabled=true;
     try{
      const data=await centralHistory.load(chosen);
      const items=Array.isArray(data?.items)?data.items:[];
      const pendingCount=items.filter(i=>i.status==='pending').length;
      const stuckCount=items.filter(i=>['running','uncertain','conflict','needs_configuration'].includes(i.status)).length;
      summaryEl.textContent=(pendingCount||stuckCount)?`Ahora mismo hay ${pendingCount} pendientes y ${stuckCount} atascados o con aviso.`:'La cola está limpia: no hay envíos pendientes ni atascados.';
      btnStuck.disabled=stuckCount===0&&pendingCount<2;btnAll.disabled=(pendingCount+stuckCount)===0;
     }catch(err){summaryEl.textContent=err?.message||'No se pudo consultar la cola.';btnStuck.disabled=btnAll.disabled=false;}
    };
    dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close();
    dialog.querySelectorAll('[data-clean]').forEach(btn=>btn.onclick=async()=>{
     btnStuck.disabled=btnAll.disabled=true;summaryEl.textContent='Limpiando cola…';
     try{
      const res=await centralHistory.cleanup(chosen,{scope:btn.dataset.clean});
      const total=Number(res.productsCancelled||0)+Number(res.directoryCancelled||0);
      status=total?`Cola limpiada: ${total} envíos retirados.`:'La cola ya estaba limpia.';
      await refreshSummary();
      render();
     }catch(err){summaryEl.textContent=err?.message||'No se pudo limpiar la cola.';btnStuck.disabled=btnAll.disabled=false;}
    });
    showProductDialog(root,dialog,{label:'Limpiar colas de sincronización',trigger:b});
    void refreshSummary();
    return;
   }
   if(['sync-history-cancel','sync-history-retry','sync-history-reconcile','sync-history-force'].includes(a)&&centralData){
    const actionMap={'sync-history-cancel':'cancel','sync-history-retry':'retry','sync-history-reconcile':'reconcile','sync-history-force':'force_central'};
    const titleMap={cancel:'Retirar envío pendiente',retry:'Reintentar envío',reconcile:'Reencolar comprobación',force_central:'Priorizar versión de Central'};
    const chosen=store,id=b.dataset.prSyncJob,action=actionMap[a],dialog=document.createElement('dialog');dialog.className='prd-photo-dialog';
    dialog.innerHTML='<h3>'+h(titleMap[action])+'</h3><p>'+h(action==='cancel'?'Se conserva el producto y el historial en Central. Esta revisión dejará de enviarse a la web; no deshace cambios que ya existan allí.':action==='force_central'?'Se volverá a encolar dando prioridad a los datos de Totus Central frente al conflicto web.':'Se comprobará de nuevo la misma solicitud en PrestaShop.')+'</p><div class="inline-actions"><button type="button" data-dismiss>Volver</button><button type="button" data-accept>'+h(titleMap[action])+'</button></div>';
    dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close();dialog.querySelector('[data-accept]').onclick=()=>{dialog.close();if(store!==chosen||!current())return;void work(async()=>{const result=await centralHistory.control(chosen,id,action);status=action==='cancel'?'Envío retirado. El producto se conserva en Central.':'Solicitud preparada para comprobar de nuevo.';await centralHistory.load(chosen);if(result.status==='pending')void centralSync?.run(chosen);});};showProductDialog(root,dialog,{label:titleMap[action],trigger:b});return;
   }
   if(a==='mode'){mode=b.dataset.mode;if(mode==='comparar'&&record&&!fields.size){const dest=resolveCopyTarget();for(const shop of new Set([...targets,dest].filter(Boolean)))if(shop!==store)createWizard.selectCopyImages(shop,true);fields=new Set(Object.values(PRODUCT_SECTIONS).flat().filter(f=>record[f]!==undefined&&record[f]!==null));for(const v of variants)variantFields.set(keyFor(v),new Set(VARIANT_FIELDS.filter(f=>v[f]!==undefined&&v[f]!==null)));}render();if(mode==='guardado'&&centralData)void work(()=>centralHistory.load(store));return;}
   if(a==='masters'){if(['product_options','product_option_values','product_features','product_feature_values'].includes(b.dataset.prResource)){mode='atributos';render();}else openMasters(b.dataset.prResource,b);return;}
   if(a==='new-product'){if(!canCreate())return;openSuperProductModal({storeKey:store,trigger:b,startImport:b.hasAttribute("data-pr-start-import")});return;}
   if(a==='new-variant'){newVariant();render();return;}
   if(a==='clear-preview'){invalidate();status='Propuesta descartada; la ficha original sigue cargada.';render();return;}
   if(a==='bulk-prepare'){void work(prepareBulk);return;}
   if(a==='bulk-commit'){void work(commitBulk);return;}
   if(a==='bulk-preview'){try{bulkVariantSelection(variants,[...selection],['reference']);status='Selección comprobada: '+selection.size+' variaciones distintas. Elige el campo y valor antes de validar el lote.';}catch(error){status=error.message;}render();return;}
   if(a==='catalog-prev'){void work(async()=>{listPage=Math.max(0,listPage-1);await loadCatalogStock();});return;}
   if(a==='catalog-next'){void work(async()=>{if((listPage+1)*listSize>=rows.length&&hasMore)await loadCatalog(true);listPage++;await loadCatalogStock();});return;}
   if(a==='catalog-load')void work(async()=>{const generation=epoch,response=await productContext({fresh:true});if(!current()||epoch!==generation)throw Error('La sesión ha cambiado.');connections=response?.connections||[];catalogCache.clear();catalogMeta.clear();creationMetadata.clear();centralData?.invalidate(catalogScope==='both'?undefined:catalogScope);await loadCatalog(false);if(record?.id&&centralData){try{const fresh=await rpc('totus_central_product_detail',{p_store:record.__store||store,p_product:record.id});if(fresh?.id)record.__native=fresh;}catch{}}wakeProductSync();});
   if(a==='open-product')void work(()=>openProduct(b.dataset.id,b.dataset.prShop||store,{keepCatalog:openPrices,prices:openPrices}));
   if(a==='compare')void work(prepare);
   if(a==='variant-edit-commit')void work(()=>commitVariant(b.dataset.prDest,b.dataset.prVariation));
   if(a==='variant-edit-recovery')void work(()=>reviewEditRecovery(b.dataset.prDest,b.dataset.prDest+'|'+b.dataset.prVariation));
   if(a==='edit-recovery')void work(()=>reviewEditRecovery(b.dataset.prDest));
   if(a==='edit-commit')void work(()=>commitEdit(b.dataset.prDest));
   if(a==='api-preview')void work(()=>previewXml(b.dataset.prDest));
   if(a==='variant-api-preview')void work(()=>previewVariant(b.dataset.prDest,b.dataset.prVariation));
  };
  const priceQuery=requestedPriceQuery?.owner===owner?requestedPriceQuery.value:null;
  requestedPriceQuery=null;openPrices=Boolean(priceQuery);
  pending=true;render();
  let initialSavedDraft=null;
  try{const [layoutResult,response,draftResult]=await Promise.all([
   tableLayout&&!pricingMode()?(async()=>{try{const key=(pricingMode()?'pricing:':'products:')+owner;if(layoutLoadedKey===key)return null;const before=layoutVersion;await layoutQueue.catch(()=>{});const saved=await tableLayout.load(owner);layoutLoadedKey=key;return {before,saved};}catch{return {error:true};}})():Promise.resolve(null),
   productContext(),
   (async()=>{
    try{
     await storageQueue;
     const saved=await productDraftStore(draftStorageKey());
     if(saved||!pricingMode())return saved;
     const legacy=await productDraftStore(owner);
     const pending=legacy?.offerBatch?.filter(item=>item.attempted&&!item.done)??[];
     return pending.length?{offerBatch:legacy.offerBatch}:null;
    }catch{return null;}
   })()
  ]);
   if(!current()||epoch!==gen)return;
   initialSavedDraft=draftResult;
   if(layoutResult){if(layoutResult.error)layoutSaveState='Distribución local; no se pudo consultar la guardada en tu cuenta.';else{const {before,saved}=layoutResult;if(saved?.columns&&before===layoutVersion){catalogColumns=productColumns(saved.columns);columnWidths=productColumnWidths(saved.widths);if(Array.isArray(saved.views))catalogViews=saved.views;catalogViewName=saved.viewName||'';layoutSaveState='Distribución recuperada de tu cuenta.';}if(before===layoutVersion&&!Array.isArray(saved?.views)&&catalogViews.length)saveCatalogPreferences();}}
   connections=response?.connections||[];status='Conexiones consultadas.';
   if(initialSavedDraft){
    if(pricingMode()){
     tableEditor.restore(initialSavedDraft.tableEdits||[]);
     offerBatch.restore(initialSavedDraft.offerBatch||[]);
    }else restoreDraft(initialSavedDraft,{restoreTable:true});
   }
   if(priceQuery){
    rememberProductDraft();resetDraft();mode='catalogo';
    if(PRODUCT_STORES.length>1)catalogScope='both';
    query=priceQuery;catalogSearchTerm=priceQuery;productPickerQuery=priceQuery;
    catalogFilters={category:'',brand:'',active:''};
   }
   if(catalogScope==='both'?PRODUCT_STORES.some(s=>ready(s.key)):ready(catalogScope||store))await loadCatalog(false);
   if(priceQuery&&current()&&epoch===gen){
    const matches=filterProductCatalog(rows,{query:priceQuery});
    if(matches.length===1&&!hasMore)await openProduct(matches[0].id,matches[0].__store||store,{keepCatalog:true,prices:true});
   }}
  catch(e){if(current()&&epoch===gen)status='No se han podido comprobar las conexiones: '+(e.message||'error');}
  if(current()&&epoch===gen){try{if(initialSavedDraft&&!pricingMode()){let productAlive=true;if(record?.id&&ready(store)&&mode!=='catalogo'){try{productAlive=await refreshStoredProduct();}catch{productAlive=false;resetDraft();draftsByShop.delete(store);mode='catalogo';}}if(!productAlive&&!record)status='El producto del borrador anterior ya no existe.';else if(!productAlive)return;else if(record?.id||fields.size||Object.keys(overrides).length)status='Borrador recuperado de esta cuenta. Comprueba las operaciones enviadas antes de repetir un guardado.';}}catch{}if(centralData&&loadedCatalogScope!==catalogScope){rows=[];try{await loadCatalog(false);}catch(error){rows=[];status='No se pudo cargar el catálogo de la tienda seleccionada: '+error.message;}}if(pricingMode())mode='catalogo';storageReady=true;pending=false;render();if(!pricingMode()){globalThis.removeEventListener('online',wakeProductSync);globalThis.addEventListener('online',wakeProductSync);}}
  if(current()&&epoch===gen&&requestedProduct){const target=requestedProduct;requestedProduct=null;if(target.owner===owner){try{if(!ready(target.store))throw Error('Comprueba la conexión de '+target.store+'.');if(catalogScope!==target.store)await switchStore(target.store);await openProduct(target.id,target.store);}catch(error){if(current())status='No se pudo abrir el producto solicitado: '+error.message;}if(current())render();}}
  if(current()&&epoch===gen&&requestedCopy){const copyReq=requestedCopy;requestedCopy=null;if(copyReq.owner===owner){try{if(!canCreate())throw Error('No tienes permiso para crear productos.');if(copyReq.storeKey&&PRODUCT_STORES.some(s=>s.key===copyReq.storeKey)){store=copyReq.storeKey;if(catalogScope!==copyReq.storeKey)await switchStore(copyReq.storeKey);}await openProduct(copyReq.productId,copyReq.storeKey||store,{keepCatalog:true,prices:openPrices});if(copyReq.targetStoreKey&&PRODUCT_STORES.some(s=>s.key===copyReq.targetStoreKey))copyTargetStore=copyReq.targetStoreKey;mode='comparar';if(record&&!fields.size){const dest=resolveCopyTarget();for(const shop of new Set([...targets,dest].filter(Boolean)))if(shop!==store)createWizard.selectCopyImages(shop,true);fields=new Set(Object.values(PRODUCT_SECTIONS).flat().filter(f=>record[f]!==undefined&&record[f]!==null));for(const v of variants)variantFields.set(keyFor(v),new Set(VARIANT_FIELDS.filter(f=>v[f]!==undefined&&v[f]!==null)));}}catch(error){if(current())status='No se pudo abrir la copia del producto solicitado: '+error.message;}if(current())render();}}
 }
 function searchForPrice(value){requestedPriceQuery={value,owner:actor()};}
 function selectProduct({store:shop,id}){
  const uuid=value=>/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(String(value));
  // Native targets may arrive before Products mounts and loads its authorized
  // store context. Mount checks ready(target.store) before reading the record.
  if(centralData?(!uuid(shop)||!uuid(id)):(!PRODUCT_STORES.some(s=>s.key===shop)||!/^[1-9]\d{0,14}$/.test(String(id))))throw Error('Producto o tienda no válidos.');
  requestedProduct={store:shop,id:String(id),owner:actor()};
 }
 function hasDraft(){captureInlineDraft();return current()&&(inlineDrafts.size>0||offerBatch.snapshot().some(i=>!i.done)||attributeEditorState.dirty||attributeEditorState.publishing||productHasUnpublishedChanges({record,overrides,variants,variantOverrides,mode,targetRaw,targets,tableEdits:tableEditor.rows,wizard:createWizard.snapshot(),draftPhotos}));}
 function isPublishing(){if(!current())return false;if(inlineCard?.card.isProductBusy())return true;const wizard=createWizard.snapshot();return priceBatchBusy||attributeEditorState.publishing||pending&&(wizard.attempted?.length>0||editRequests.size>0||[...tableEditor.rows.values()].some(row=>row.request)||(wizard.stages||[]).some(([,stage])=>stage.rows?.some(row=>row.attempted)));}
 function discardDraft(){inlineCard=null;inlineDrafts.clear();if(!offerBatch.pending())offerBatch.reset();standaloneAttributeEditor?.discard();for(const row of [...tableEditor.rows.values()])if(!row.request)tableEditor.discard(row.shop,row.id);if(record)draftsByProduct.delete(store+'|'+(record.id||record.draft_key||textValue(record.reference)||'new'));draftsByShop.delete(store);resetDraft();status='Propuesta descartada.';if(current())render();}
 function dispose(){if(prewarmTimer){clearTimeout(prewarmTimer);prewarmTimer=null;}if(owner===actor())captureInlineDraft();else inlineDrafts.clear();inlineCard=null;categoriesUI.dispose();globalThis.removeEventListener('online',wakeProductSync);centralSync?.dispose();centralHistory?.dispose();nativeEditor?.dispose();centralCopy?.dispose();priceBatchBusy=false;movementsUI.dispose();standaloneAttributeEditor?.discard();standaloneAttributeEditor=null;attributeEditorState={dirty:false,publishing:false};attributesUI.dispose();++prefetchVersion;clearTimeout(catalogSearchTimer);clearTimeout(searchRenderTimer);clearTimeout(pickerSearchTimer);controlsCleanup();photoCleanup();layoutCleanup();persistDraft();storageReady=false;if(root){root.onclick=null;root.ondblclick=null;root.onchange=null;root.oninput=null;root.onkeydown=null;root.ondragover=null;root.ondrop=null;}root=null;owner=null;++epoch;pending=false;}
 // Shared read-only source for other Central modules. It remains available
 // after leaving Products, but never crosses accounts or connection revisions.
 function catalogueSnapshot({connectionId,revision}={}){
  if(!actor()||cacheOwner!==actor()||!allowed()||!connectionId||revision===undefined)return null;
  const entries=[...catalogCache.entries()].filter(([shop,saved])=>{const c=connection(shop);return saved.id===connectionId&&saved.revision===revision&&c?.id===connectionId&&c.revision===revision&&ready(shop);});
  if(entries.length!==1)return null;
  const [shop,saved]=entries[0];
  return structuredClone({store:shop,connectionId,revision,readAt:saved.readAt,updatedAt:saved.updatedAt,productsComplete:true,products:saved.rows,metadata:saved.meta||null});
 }
 return {mount,dispose,hasDraft,discardDraft,stateSnapshot,selectProduct,searchForPrice,isPublishing,catalogueSnapshot};
}
