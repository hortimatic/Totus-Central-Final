import {tablePagination} from '../table-pagination.js';
import {discoverWorkstations} from './workstation-discovery.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {productInformationAmounts} from './product-information.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {localOrderLookupInput} from './local-adapter.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {chooseNativeCustomer} from './native-customer-picker.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createCreditCollections} from './credit-collections.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {openCentralCheckoutDialog,confirmCentralOperator} from './central-checkout-dialog.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createOrderNoticeWatcher,orderNoticeInbox,orderNoticeOptions,orderNoticeFields,orderNoticeFromForm,orderNoticePolicy} from './order-notices.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createOwnedTpvSetup} from './owned-configuration.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createCheckoutRulesPanel,CHECKOUT_DEFAULTS,checkoutRules,checkoutReceived} from './checkout-rules.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createCashSetup} from './cash-setup.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createPromotionPanel} from './promotions.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createLoyaltyPanel} from './loyalty.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createReceiptSetup} from './receipt-setup.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createGeneralSetup} from './general-setup.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {taxPreference,taxPreferenceHtml,createTaxGroupPicker} from './catalogue-tax.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {barcodeOptions,barcodeOptionsHtml,barcodeOptionsFromForm} from './barcode-options.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createTicketBranding} from './ticket-branding.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {workstationHeader,workstationDialog,workstationIcon} from './workstation-visual.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {referencePolicyPayload,confirmReferencePolicy} from './reference-policy-settings.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {applyReferencePreferences,normalizeReferencePreferences,REFERENCE_PREFERENCE_FIELDS} from './reference-preferences.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {referenceSettingsHtml,closeTicketSettingsHtml,referenceActionsHtml,folderIcon,productIcon} from './reference-interface.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {customerSettings} from './customer-settings.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createInventoryPanel} from './inventory-panel.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {customerOptionsHtml,customerSettingsFormValues,customerSettingsFromForm,customerSettingsError,changeCustomerFieldPosition} from './customer-options.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {budgetOptions,budgetOptionsFromForm,budgetOptionsHtml,budgetSettingsError} from './budget-options.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {operatorSwitchPolicy,operatorSwitchPolicyHtml,saveOperatorSwitchPolicy} from './operator-switch-policy.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {sensitiveSettings,sensitiveSettingsHtml,createPasswordPrompt} from './sensitive-actions.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {loadGiftReceipt} from './gift-discounts.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {operatorSettings,operatorSettingsHtml} from './operator-settings.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {operatorAvailability,createOperatorPicker} from './operator-picker.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {cashVisibility,cashVisibilityHtml} from './cash-visibility.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createAccessBatchPanel} from './workstation-access-batch.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createSignaturePanel} from './signature-panel.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {signatureOptions,signatureOptionsFromForm,signatureOptionsHtml} from './signature-options.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {tenderSummaryHtml} from './tender-summary.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {returnPolicy,returnPolicyHtml} from './return-policy.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {menuLinks as normalizeMenuLinks,menuLinksFromForm,menuLinksHtml,menuLinksActions} from './menu-links.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {outsideClose} from './outside-close.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {splitLabels} from './payment-split-labels.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createCatalogueBackground} from './catalogue-background.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createKeepWarm} from './keep-warm.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {ticketDiscountHint} from './ticket-discount-hint.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {mountSettingsNavigation} from './settings-navigation.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {roundPriceMicros,roundPriceSubtotal} from './offline-rounding.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createOfflineSync} from './offline-sync.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createOfflineJournal} from './offline-journal.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {offlineDevice} from './offline-device.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {submitWithLocalReceipt} from './local-sale-submission.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createOfflinePanel} from './offline-panel.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {lineName,createLineNameEditor} from './line-name.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {budgetDocumentHtml,budgetStatus} from './budget-document.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {saleNote} from './sale-note.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {paymentFormMethods,paymentSettingsHtml,paymentSettingsFromForm} from './payment-options.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {paymentReferenceFields,referenceForTender} from './payment-reference.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {parkingOptions,parkingOptionsHtml,parkingOptionsFromForm,parkingExpiry} from './parking-options.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {lineOptions,lineOptionsHtml,lineOptionsFromForm,lineAdjustment} from './line-options.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {stockPolicy,stockPolicyFromForm,stockPolicyHtml,canExceedStock,canSellProduct,stockWarning} from './stock-policy.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createQuantityPicker} from './quantity-picker.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createTpvPracticeAdapter} from './practice-adapter.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {cashTenderPreview} from './model.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {taxSummaryHtml} from './tax-summary.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {receiptHtml as nativeReceiptHtml,receiptPreviewHtml,giftReceiptPreviewHtml,receiptPaperPreview,receiptPreviewSampleDocument,thermalReturnDocument,downloadNativePdf,printReceipt,printTpvMarkup,closeTicketOptions,cashCloseTicketHtml,cashCloseSampleData,cashClosePaperPreview} from './documents.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {receiptSeries,receiptSeriesFromForm,receiptSeriesHtml,receiptSeriesError,receiptNumber} from './receipt-series.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {receiptOptions,receiptOptionsHtml,receiptOptionsFromForm} from './receipt-options.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createReceiptDelivery} from './receipt-delivery.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {orderLookupInput} from './central-adapter.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createTpvCustomerPanel} from './customers.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createCashReportsPanel} from './cash-reports.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createStockIntake} from './stock-intake.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createBarcodePanel} from './barcode-panel.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createProductIntakePanel} from './product-intake.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {cashOptions,cashOptionsHtml,cashOptionsFromForm,cashCountHtml,updateCashCount,clearCashCount,mountCashOptions} from './cash-counting.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {moneyCents as money} from '../utils.js';
import {createWorkstationAccessPanel} from './workstation-access.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createCustomerDisplay,customerDisplayOptions,customerDisplayOptionsHtml,customerDisplayOptionsFromForm} from './customer-display.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {createCatalogueTable,priceBuildHtml} from './catalogue-table.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {displayPreferences,displayPreferencesHtml,displayPreferencesFromForm,cataloguePriceCents,variantOrder,TPV_VARIANT_ORDERS} from './display-preferences.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {searchPreferences,searchPreferencesFromForm,searchPreferencesHtml,TPV_SEARCH_FIELDS} from './search-preferences.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
import {cataloguePreferences,cataloguePreferencesFromForm,cataloguePreferencesHtml,visibleCatalogueCategories,catalogueDetails,variantDetails} from './catalogue-preferences.js?v=6465ee8765b605bf30b3ac24d5ed3d2ef2212075';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function inputCents(value) {
 const match=String(value).trim().match(/^(0|[1-9][0-9]{0,6})(?:[,.]([0-9]{1,2}))?$/);
 if(!match)throw new Error('Escribe un importe válido, con un máximo de dos decimales.');
 return Number(match[1])*100+Number((match[2]||'').padEnd(2,'0'));
}
const button=(action,label,kind='secondary',disabled=false)=>`<button type="button" class="btn ${kind}" data-tpv-action="${action}" ${disabled?'disabled':''}>${label}</button>`;
const paymentLabel=method=>({cash:'Efectivo',card:'Tarjeta',bizum:'Bizum',transfer:'Transferencia',cheque:'Cheque',mixed:'Mixta',voucher:'Vale de descuento'}[method]||method);

/** Shared Central workspace. Practice is deliberately explicit and isolated.
 * No code in this browser module can import the privileged checkout adapters.
 */
export function createTpvWorkspace({actor,can,canRegisterSale=()=>can('create'),canEditCash=()=>can('create'),canFullDiscount=()=>can('edit')&&can('delete'),syncLoss=null,storage,confirm=async()=>false,
 confirmPassword=null,prepareOperatorLogin=null,onConfigure=null,canConfigure=()=>false,onAppearance=null,canAppearance=()=>false,onChangeOperator=null,readOperatorChoices=null,onOnlineOrders=null,canOnlineOrders=()=>false,onBilling=null,canBilling=()=>false,onCash=null,canCentralCash=()=>false,readSetup=null,createLiveAdapter=null,createCentralLocalAdapter=null,
 readConfiguration=null,generalSetupInvoke=null,storeBrandingSetup=null,storeReceiptSeriesSetup=null,storeLoyaltySetup=null,storePromotionSetup=null,storeCheckoutRules=null,storeCommercialSetup=null,storeSensitiveSetup=null,storeOrderNotices=null,orderNoticeCheckpoint=null,orderPrintCommand=null,configureWorkstation=null,cashVisibilityStore=null,operatorSettingsStore=null,readLastDrawerClosing=null,readCashSessionReport=null,updateSalePayment=null,drawerManagement=()=>null,workspacePreferences=null,ticketBrandingStore=null,receiptNumbering=null,budgetSettingsStore=null,customerSettingsStore=null,menuLinksStore=null,returnPolicyStore=null,issueRefundVoucher=null,readTicketOperator=null,readThermalReturn=null,canReturnPolicy=()=>false,signaturePolicyStore=null,canSignatureSettings=()=>false,canAssign=()=>false,canCustomer=()=>false,canStock=()=>false,applyInventory=null,catalogueTaxChange=null,canEditProductTax=()=>false,canCreateProduct=()=>false,canReadCost=()=>false,canEditStockProduct=()=>false,saveStockProduct=null,onNewProduct=null,autoOpen=false,referencePreview=false}={}) {
 let centralSettingsDrawerId='',openAccessOnMount=false,pendingSessionTarget=null,closedSessionTarget=null,cashRecoveryOnly=false;
 const formatMadridDateTime=value=>{if(!value)return '—';const d=new Date(value);if(Number.isNaN(d.getTime()))return String(value);return new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',dateStyle:'short',timeStyle:'short'}).format(d);};
 const lastClosingByDrawer=new Map();let lastClosingPending='';
 function ensureLastDrawerClosing(drawerId){
  if(!drawerId||!readLastDrawerClosing||(!live()&&!central())||session)return;
  if(lastClosingByDrawer.has(drawerId)){
   const cached=lastClosingByDrawer.get(drawerId);
   if(cached&&formValues.open?.opening===undefined)formValues.open={...(formValues.open||{}),opening:cached};
   return;
  }
  if(lastClosingPending===drawerId)return;
  lastClosingPending=drawerId;
  Promise.resolve(readLastDrawerClosing(drawerId)).then(val=>{
   if(lastClosingPending===drawerId)lastClosingPending='';
   const n=Number(val);
   const formatted=val!==null&&val!==undefined&&Number.isFinite(n)?n.toFixed(2).replace('.',','):'';
   lastClosingByDrawer.set(drawerId,formatted);
   const activeDrawer=selectedDrawer||context?.drawers?.[0]?.id;
   if(!host||session||activeDrawer!==drawerId||!formatted||formValues.open?.opening!==undefined)return;
   formValues.open={...(formValues.open||{}),opening:formatted};
   const input=host.querySelector('[data-tpv-form="open"] input[name="opening"]');
   if(input&&!input.value&&document.activeElement!==input)input.value=formatted;
   else if(document.activeElement!==input)render();
  }).catch(()=>{if(lastClosingPending===drawerId)lastClosingPending='';});
 }
 const syncCentralSettingsDrawer=id=>{centralSettingsDrawerId=id;if(!session&&central()&&id){const scope=allConfigScope(),drawer=context?.drawers?.find(row=>row.id===id)||scope.drawers.find(row=>row.id===id);if(drawer){selectedStore=drawer.storeId;selectedDrawer=drawer.id;const storeName=scope.stores.find(row=>row.id===drawer.storeId)?.name||context?.stores?.find(row=>row.id===drawer.storeId)?.name||'la tienda';notice='Configurando '+storeName+' · '+drawer.name+'.';if(host){const bar=host.querySelector('.tpv-workspace-bar'),first=bar?.firstElementChild;if(first){const tmp=document.createElement('div');tmp.innerHTML=contextBar();if(tmp.firstElementChild)first.replaceWith(tmp.firstElementChild);}const note=host.querySelector('.tpv-workarea > p.note[role="status"]');if(note)note.textContent=notice;}}}};
 let checkoutStyle={...CHECKOUT_DEFAULTS};
 const nativeCheckout=createCheckoutRulesPanel({store:(...args)=>storeCheckoutRules(...args)});
 const nativePromotion=createPromotionPanel({store:(...args)=>storePromotionSetup(...args)});
 const nativeLoyalty=createLoyaltyPanel({store:(...args)=>storeLoyaltySetup(...args)});
 const cashSetup=createCashSetup({actor,canConfigure:canAssign,initialDrawer:()=>centralSettingsDrawerId||session?.drawerId||selectedDrawer,onDrawer:syncCentralSettingsDrawer,invoke:(name,args)=>generalSetupInvoke(name,args),drawerManagement,confirm,onClose:()=>render()});
 const permissionsSetup=createCashSetup({accessOnly:true,storeSensitiveSetup,actor,canConfigure:canAssign,initialDrawer:()=>centralSettingsDrawerId||session?.drawerId||selectedDrawer,onDrawer:syncCentralSettingsDrawer,invoke:(name,args)=>generalSetupInvoke(name,args),drawerManagement,confirm,onClose:()=>render()});
 const paymentSetup=createCashSetup({paymentOnly:true,storeCheckoutRules,storeCommercialSetup,actor,canConfigure:canAssign,initialDrawer:()=>centralSettingsDrawerId||session?.drawerId||selectedDrawer,onDrawer:syncCentralSettingsDrawer,invoke:(name,args)=>generalSetupInvoke(name,args),drawerManagement,confirm,onClose:()=>render()});
 const generalSetup=createGeneralSetup({actor,canConfigure:canAssign,initialDrawer:()=>centralSettingsDrawerId||session?.drawerId||selectedDrawer,onDrawer:syncCentralSettingsDrawer,invoke:(name,args)=>generalSetupInvoke(name,args),confirm,onClose:()=>render()});
 const receiptSetup=createReceiptSetup({actor,storage,canConfigure:canAssign,initialDrawer:()=>centralSettingsDrawerId||session?.drawerId||selectedDrawer,onDrawer:syncCentralSettingsDrawer,invoke:(name,args)=>generalSetupInvoke(name,args),storeBranding:(scope,value)=>storeBrandingSetup(scope,value),storeSeries:storeReceiptSeriesSetup,storeLoyalty:storeLoyaltySetup,storePromotion:storePromotionSetup,confirm,onClose:()=>render()});
 const ownedSetups=Object.fromEntries(['special','returns','barcodes','budgets'].map(key=>[key,createOwnedTpvSetup(key,{actor,canConfigure:canAssign,initialDrawer:()=>centralSettingsDrawerId||session?.drawerId||selectedDrawer,onDrawer:syncCentralSettingsDrawer,invoke:(name,args)=>generalSetupInvoke(name,args),confirm,onClose:()=>render()})]));
 let budgetRules=budgetOptions(),customerRules=customerSettings(),referenceSection='General',quickPaymentMethod='cash',quickReceived='';
 let operatorAuthRules=operatorSwitchPolicy();
 let sensitiveRules=sensitiveSettings();const passwordPrompt=createPasswordPrompt();
 let operatorRules={switchEnabled:true,revision:0,requireAtCheckout:false};
 let cashVisibilityRules={hideSummary:false};
 let categories=[],categoryId=0,initialCategoryId=0,catalogueView='grid',incidentForm=false;
 let settingsDrawerId='',settingsAdapter=null,saleCatalogueBeforeSettings=null;
 let includeDisabledStock=false,includeInactiveCatalogue=false,workstationOpen=false,workstationStore='',workstationDrawer='',entryChoices=null,entryLoading=false;
 let ticketOptionsOpen=false,lineDiscountTarget=null,ticketColumnsOpen=false,stockAlertTarget=null,actionsConfigOpen=false,closeConfirmState=null,cataloguePageSize=20;
 const OPTIONAL_MENU_ACTIONS=[
  ['reports','Informes de caja'],
  ['drafts','Tickets aparcados'],
  ['budgets','Presupuestos'],
  ['save-budget','Guardar ticket como presupuesto'],
  ['product-history','Altas de productos'],
  ['barcodes','Códigos de barras'],
  ['offline-pending','Ventas pendientes de sincronizar'],
  ['order-notices','Pedidos nuevos e impresión'],
  ['customer-display','Pantalla para cliente'],
  ['online-orders','Pedidos online']
 ];
 const prefScope=()=>{const d=settingsDrawer()?.id||selectedDrawer||session?.drawerId;return d?`${identity()}:${d}`:identity();};
 const readPref=(prefix)=>{const s=storage||globalThis.localStorage;const scoped=s.getItem(prefix+prefScope());return scoped!==null?scoped:s.getItem(prefix+identity());};
 const writePref=(prefix,val)=>{(storage||globalThis.localStorage).setItem(prefix+prefScope(),val);};
 function getPinnedActions(){try{const raw=readPref('totus:tpv:pinned-actions:v1:');const parsed=raw?JSON.parse(raw):null;if(Array.isArray(parsed))return OPTIONAL_MENU_ACTIONS.map(([id])=>id).filter(id=>parsed.includes(id));}catch{}return [];}
 function savePinnedActions(ids){try{writePref('totus:tpv:pinned-actions:v1:',JSON.stringify(ids));}catch{}}
 const DEFAULT_TICKET_COLUMNS=['image','name','qty','discount','unit','total','actions'];
 const marginPercent=new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:1});
 const ticketColumnOptions=()=>[...DEFAULT_TICKET_COLUMNS.slice(0,-1),'net',...(canReadCost()?['profit','margin']:[]),'actions'];
 const TICKET_COLUMN_LABELS={image:'Imagen',name:'Artículo',qty:'Ctd.',discount:'Desc.',unit:'Precio ud.',total:'Total',net:'Base s/IVA',profit:'Beneficio',margin:'Margen %',actions:'Acciones'};
 function getTicketColumns(){try{const raw=readPref('totus:tpv:ticket-columns:v1:');const parsed=raw?JSON.parse(raw):null;if(Array.isArray(parsed)&&parsed.includes('name'))return ticketColumnOptions().filter(c=>parsed.includes(c));}catch{}return [...DEFAULT_TICKET_COLUMNS];}
 function saveTicketColumns(cols){try{writePref('totus:tpv:ticket-columns:v1:',JSON.stringify(cols));}catch{}}
 function getCloseTicketOptions(){try{const raw=readPref('totus:tpv:close-ticket:v1:');if(raw)return closeTicketOptions(JSON.parse(raw));}catch{}return closeTicketOptions({});}
 function saveCloseTicketOptions(next){const normalized=closeTicketOptions(next);try{writePref('totus:tpv:close-ticket:v1:',JSON.stringify(normalized));}catch{}return normalized;}
 function getCatalogueToggle(key,fallback=null){try{const raw=readPref(`totus:tpv:${key}:`);return raw===null?fallback:raw==='1';}catch{return fallback;}}
 function saveCatalogueToggle(key,value){try{writePref(`totus:tpv:${key}:`,value?'1':'0');}catch{}}
 function getCataloguePref(key,fallback=null){try{const raw=readPref(`totus:tpv:${key}:`);return raw===null?fallback:raw;}catch{return fallback;}}
 function saveCataloguePref(key,value){try{writePref(`totus:tpv:${key}:`,String(value));}catch{}}
 function applySavedCataloguePrefs(saved){
  const savedView=getCataloguePref('catalogue-view',null);
  catalogueView=['grid','compact','list','table'].includes(savedView)?savedView:(['grid','compact','list','table'].includes(saved?.viewMode)?saved.viewMode:'grid');
  const savedSortRaw=getCataloguePref('catalogue-sort',null);
  const [savedSortField,savedSortDir]=typeof savedSortRaw==='string'?savedSortRaw.split(':'):[];
  if(['name','stock','price','createdAt'].includes(savedSortField)&&['asc','desc'].includes(savedSortDir)){
   catalogueSort={field:savedSortField,direction:savedSortDir};
  }else{
   catalogueSort={field:['name','reference','stock','id','cost','manufacturer','supplier','price','createdAt'].includes(saved?.sortField)?saved.sortField:'name',direction:saved?.sortDirection==='desc'?'desc':'asc'};
  }
  if(catalogueSort.field==='cost'&&!canReadCost())catalogueSort.field='name';
  cataloguePageSize=50;
  const savedPageSize=getCataloguePref('catalogue-page-size',null);
  if(savedPageSize==='all')cataloguePageSize='all';
  else if(Number(savedPageSize)>0)cataloguePageSize=Number(savedPageSize);
  const savedGrouping=getCataloguePref('variant-grouping',null);
  if(savedGrouping==='selector'||savedGrouping==='expanded')displayOptions={...displayOptions,variantGrouping:savedGrouping};
 }
 let productInfo=null;let orderDetail=null;let businessInvoiceDoc=null;let paymentEditTarget=null;let scanQueue=[],scanning=false,mobilePane='catalogue';
 let catalogueSort={field:'name',direction:'asc'},catalogueRefreshTimer=null;
 let variantGroupId=0,variantProductName='',variantView='',parentCatalogueSort=null;
 const soundPatterns={
  claro:{label:'Pitido claro',wave:'sine',notes:[1050]},
  scanner:{label:'Escáner súper (potente)',wave:'square',notes:[1800]},
  doble:{label:'Doble pitido',wave:'sine',notes:[850,1250]},
  doble_agudo:{label:'Doble escáner',wave:'square',notes:[1400,1950]},
  campana:{label:'Campana',wave:'triangle',notes:[1318,987]},
  caja:{label:'Caja registradora',wave:'triangle',notes:[1046,1318,1568]},
  suave:{label:'Tono suave',wave:'sine',notes:[587]},
  alerta:{label:'Triple agudo',wave:'sawtooth',notes:[1600,1600,2100]}
 };
 function deviceSound(){
  try{
   const value=JSON.parse((storage||globalThis.localStorage).getItem('totus:tpv:sound:'+identity()));
   if(Object.hasOwn(soundPatterns,value?.tone)&&Number.isInteger(value.volume)&&value.volume>=0&&value.volume<=200)return value;
  }catch{}
  return {tone:'scanner',volume:100};
 }
 function soundSettingsHtml(){
  const {tone,volume}=deviceSound();
  return `<div class="tpv-sound-settings"><label>Sonido<select data-tpv-sound-tone>${Object.entries(soundPatterns).map(([id,pattern])=>`<option value="${id}" ${id===tone?'selected':''}>${pattern.label}</option>`).join('')}</select></label><label>Volumen <output data-tpv-sound-volume-value>${volume} %</output><input type="range" min="0" max="200" step="5" value="${volume}" data-tpv-sound-volume></label>${button('test-sound','Escuchar')}<small data-tpv-sound-status aria-live="polite">Sonido y volumen guardados en este navegador.</small></div>`;
 }
 function saveDeviceSound(){
  const tone=host.querySelector('[data-tpv-sound-tone]')?.value,volume=Number(host.querySelector('[data-tpv-sound-volume]')?.value);
  if(!Object.hasOwn(soundPatterns,tone)||!Number.isInteger(volume)||volume<0||volume>200)return;
  host.querySelector('[data-tpv-sound-volume-value]').value=volume+' %';
  const status=host.querySelector('[data-tpv-sound-status]');
  try{(storage||globalThis.localStorage).setItem('totus:tpv:sound:'+identity(),JSON.stringify({tone,volume}));status.textContent='Sonido y volumen guardados en este navegador.';}
  catch{status.textContent='El navegador no ha podido guardar el sonido.';}
 }
 let displayOptions=displayPreferences(),audioFeedback=null,paymentReminderTimer=null,paymentReminderKey='',searchOptions=searchPreferences(),catalogueOptions=cataloguePreferences();
 let stockRules=stockPolicy(),priceRules=lineOptions(),parkingRules=parkingOptions(),taxRules=taxPreference();const taxGroupPicker=createTaxGroupPicker();
 let budgetPage={items:[],hasMore:false},selectedBudget=null,budgetEditing=false,budgetQuery='',budgetPending=false;
 const quantityPicker=createQuantityPicker(),lineNameEditor=createLineNameEditor();
 let receiptStyle=receiptOptions(),numbering=null;
 let cashStyle=cashOptions();
 let barcodeRules=null,orderNotices=orderNoticeOptions(),orderNoticeRevision=0;
 let drawerPayments=null,customMenuLinks=[],returnRules={allowPartial:true},signatureRules=signatureOptions();
 let customerScreenOptions=customerDisplayOptions();
 let orderLookup='',orderDateFrom='',orderDateTo='',focusOrderLookup=false,webHistory=false;
 let displayedVoucher=null,receiptPreviewSource=null;
 const voucherKey=id=>'totus:tpv:refund-voucher:'+identity()+':'+id;
 function voucherDrawer(id){
  try{return (storage||globalThis.localStorage).getItem(voucherKey(id));}catch{return null;}
 }
 async function openRefundVoucher(id,drawerId){
  const owner=identity(),run=generation;
  const voucher=await issueRefundVoucher(id,drawerId);
  if(run!==generation||owner!==identity()||!host)return;
  if(!/^TC-[a-f0-9]{32}$/i.test(voucher?.code)||!Number.isFinite(Date.parse(voucher.expiresAt))||!Number.isSafeInteger(voucher.issuedCents))throw Error('No se ha podido comprobar el vale.');
  displayedVoucher=voucher;
  notice='Vale de devolución disponible para imprimir.';
 }
 function refundVoucherHtml(){
  const voucher=displayedVoucher;
  if(!voucher)return '';
  const expires=new Date(voucher.expiresAt).toLocaleDateString('es-ES');
  return `<section class="tpv-payment" aria-label="Vale de devolución"><h4>Vale para gastar en tienda</h4><strong>${money(voucher.issuedCents)}</strong><p>Código: <b>${esc(voucher.code)}</b><br>Válido hasta ${expires} · ${esc(({available:'Disponible',used:'Canjeado',expired:'Caducado',cancelled:'Cancelado'})[voucher.status]||'')}</p><div class="inline-actions">${button('close-refund-voucher','Cerrar')}${button('print-refund-voucher','Imprimir vale','primary',voucher.status!=='available')}</div></section>`;
 }
 let host=null,adapter=null,context=null,session=null,products=[],knownProducts=new Map(),lines=[],search='',tab='sale',reportsReturnTab='sale',notice='',failure='',
 resolveTicketProduct=id=>{const raw=String(id??''),head=raw.split(':')[0];return products.find(p=>String(p.id)===raw||String(p.id)===head||String(p.id)==='product:'+head)||knownProducts.get(raw)||knownProducts.get(head)||knownProducts.get('product:'+head)||null;},
  busy=false,payment=null,receipt=null,history=[],summary=null,generation=0,searchTimer=null,abort=null,
  returnForm=null,exchangeCredit=null,pendingExchange=null,paymentValues={},mixedReceivedAuto=true,formValues={},formDirty=false,selectedStore='',selectedDrawer='',searchRevision=0,setup=null,
  productPage=0,variantProduct=0,stockProduct=null,configuration=null,configurationId=null,configurationLoading=false,documentPreview=null,documentPreviewOptions=null,selectedCustomer=null,parked=[],draftInfo=null,historyCatalogScope='',historyCatalogItems=[];
 const central=()=>adapter?.mode==='central';
 const live=()=>adapter?.mode==='qa';
 let catalogueStatus={phase:'idle'};
 function catalogueStatusText(){const state=catalogueStatus;if(globalThis.navigator?.onLine===false)return 'Sin conexión · consulta el catálogo guardado.';if(state.phase==='preparing')return state.products?`Guardando catálogo · ${state.completedProducts} de ${state.products} productos`:'Preparando catálogo guardado…';if(state.phase==='updated')return 'Catálogo guardado actualizado';if(state.phase==='retry')return 'No se pudo actualizar el catálogo guardado. Volveremos a intentarlo automáticamente.';return 'Catálogo guardado pendiente de actualizar';}
 const catalogueBackground=createCatalogueBackground({onState:state=>{catalogueStatus=state;const node=host?.querySelector('[data-tpv-catalogue-status]');if(node)node.textContent=catalogueStatusText();},current:()=>host&&allowed()&&mountedActor===identity()&&(live()||central())&&session&&adapter.prepareOfflineCatalogue?{key:JSON.stringify([generation,identity(),session.id,session.storeId,session.drawerId,selectedCustomer]),prepare:options=>adapter.prepareOfflineCatalogue(options)}:null,canRun:()=>!busy&&!payment&&!returnForm&&globalThis.navigator?.onLine!==false});
 const keepWarm=createKeepWarm({ping:()=>adapter.warm(),active:()=>Boolean(host&&allowed()&&mountedActor===identity()&&central()&&session&&typeof adapter.warm==='function'),
  canRun:()=>!busy&&!payment&&!returnForm&&globalThis.navigator?.onLine!==false&&globalThis.document?.visibilityState!=='hidden'});
 const offlinePanel=createOfflinePanel({storage,getActionApproval:({kind,operationId,totalCents})=>confirmSensitive(kind,operationId,totalCents),getOperatorAcknowledgement:confirmPendingOperator,getAdapter:()=>adapter,isCurrent:()=>!!host&&allowed()&&mountedActor===identity()&&(live()||central()),getScope:()=>{const drawer=context?.drawers.find(row=>row.id===session?.drawerId);return {actorId:identity(),connectionId:drawer?.connectionId,storeId:session?.storeId,shopId:drawer?.shopId,drawerId:session?.drawerId,cashSessionId:session?.id};}});
 const signaturePanel=createSignaturePanel({actor:()=>identity(),storage:storage||{getItem:key=>globalThis.localStorage.getItem(key),setItem:(key,value)=>globalThis.localStorage.setItem(key,value),removeItem:key=>globalThis.localStorage.removeItem(key)},getAdapter:()=>adapter,getSettings:()=>signatureRules,canWrite:()=>live()&&!!session&&canSell(),getScope:()=>{const drawer=context?.drawers.find(row=>row.id===(session?.drawerId||selectedDrawer));return {connectionId:drawer?.connectionId,shopId:drawer?.shopId,drawerId:drawer?.id,sessionId:session?.id};}});
 function stationPermission(key){if(!live()&&!central())return true;const drawer=context?.drawers.find(row=>row.id===(session?.drawerId||selectedDrawer||context.drawers[0]?.id));return !!drawer&&drawer[key]===true;}
 const canSell=()=>canRegisterSale()&&stationPermission('canSell')&&!cashRecoveryOnly,
  canOpenCash=()=>canEditCash()&&stationPermission('canOpen'),canReconcileCash=()=>canOpenCash()&&stationPermission('canReconcile'),
  canReceiveStock=()=>canStock()&&(tab==='stock'&&stockDestination?stockDestination.drawer.canSell===true:stationPermission('canSell'));
 const receiptDelivery=createReceiptDelivery({getDocument:args=>ticketDocument(adapter,args,session?.drawerId||selectedDrawer),print:printReceipt});
 const reports=createCashReportsPanel({adapter:()=>adapter,getLogo:()=>ticketBranding.savedLogo(),canReadCost,canOpenCentral:()=>live()&&!!onCash&&canCentralCash(),capturePrintContext:()=>{const run=generation,operator=identity();return()=>run===generation&&operator===identity()&&allowed();}});
 let stockDestination=null,stockOriginalCategories=null;
 const stockAdapter=()=>stockDestination?.adapter||adapter;
 const catalogueSource=()=>tab==='stock'?stockAdapter():adapter;
 const catalogueSession=()=>tab==='stock'&&stockDestination?stockDestination.session:session;
 const stockIntake=createStockIntake({adapter:stockAdapter,canEdit:canReceiveStock,canEditProduct:canEditStockProduct,canReadCost,
  saveProduct:saveStockProduct?async(product,edits,expected)=>{
   const source=stockAdapter(),storeId=(stockDestination?.session||session)?.storeId;
   if(!storeId)throw Error('Selecciona la tienda de la entrada.');
   const publication=await saveStockProduct({storeId,productId:product.productId,variantId:product.variantId,edits,expected});
   await source.invalidateCatalogue?.();
   return publication;
  }:null});
 async function addStockProduct(product){
  const source=stockAdapter();
  if(canReadCost()&&!Number.isSafeInteger(product.costCents)&&source.productInformation){
   try{const details=await source.productInformation(product.id),cost=productInformationAmounts(details).cost;
    if(cost!==null)product={...product,costCents:Math.round(cost*100)};
   }catch{/* Some products lack costs; preserve the receipt entry. */}
  }
  guard();stockIntake.add(product);
 }
 const stockStoreId=()=>stockDestination?.drawer?.storeId||stockDestination?.session?.storeId||session?.storeId||selectedStore;
 function stockStoreSelect(){
  const choices=(context?.stores||[]).filter(store=>context.drawers.some(drawer=>drawer.storeId===store.id&&drawer.canSell));
  return '<label class="tpv-stock-destination">Tienda de destino<select data-tpv-stock-store>'+choices.map(store=>
   '<option value="'+esc(store.id)+'" '+(store.id===stockStoreId()?'selected':'')+'>'+esc(store.name)+'</option>').join('')+'</select></label>';
 }
 async function changeStockStore(storeId){
  if(!['stock','inventory'].includes(tab)||!canStock()||storeId===stockStoreId())return;
  if(!context.stores.some(store=>store.id===storeId)||!context.drawers.some(drawer=>drawer.storeId===storeId&&drawer.canSell))throw Error('No tienes acceso a esa tienda.');
  if(tab==='stock'&&stockIntake.hasDraft()&&!await askCurrent('¿Descartar la entrada en curso y cambiar su tienda de destino?',{acceptLabel:'Cambiar de tienda'}))return;
  if(storeId===session?.storeId){
   stockDestination=null;categories=stockOriginalCategories||[];
  }else{
   const factory=live()?createLiveAdapter:createCentralLocalAdapter;
   if(!factory)throw Error('No se puede consultar esa tienda desde este puesto.');
   const source=bindAdapter(factory()),scope=await source.context();
   const target=scope.sessions.find(item=>item.storeId===storeId&&item.status==='open'&&scope.drawers.some(d=>d.id===item.drawerId&&d.canSell));
   if(!target)throw Error('Selecciona una tienda que tenga una caja abierta y autorizada para la entrada.');
   const drawer=target?scope.drawers.find(d=>d.id===target.drawerId):scope.drawers.find(d=>d.storeId===storeId&&d.canSell);
   if(!drawer)throw Error('No tienes acceso a ninguna caja autorizada de esa tienda.');
   if(typeof source.stockReceipts!=='function')throw Error('Esta tienda todavía no admite entradas de mercancía.');
   if(target)await source.selectSession(target);else await source.selectWorkstation({storeId,drawerId:drawer.id});
   const targetCategories=source.categories?await source.categories():[];
   stockDestination={adapter:source,session:target||null,drawer};categories=targetCategories;
  }
  stockIntake.reset();search='';categoryId=0;variantProduct=0;variantGroupId=0;productPage=0;products=[];knownProducts.clear();
  if(tab==='inventory'){const d=stockDestination?.drawer||context.drawers.find(r=>r.id===(session?.drawerId||selectedDrawer)),st=context.stores.find(r=>r.id===storeId);inventoryPanel.open({connectionId:d?.connectionId,shopId:d?.shopId,storeId,storeName:st?.name||'',drawerName:d?.name||''});}
  await reloadProducts();if(tab==='stock')await stockIntake.load();
 }

 const canInventory=()=>!live()?can('view'):canStock()&&stationPermission('canReconcile');
 const ticketBranding=createTicketBranding({actor:identity,storage:{getItem:key=>(storage||globalThis.localStorage).getItem(key),setItem:(key,value)=>(storage||globalThis.localStorage).setItem(key,value)},store:ticketBrandingStore,canEdit:()=>live()?canAssign():can('edit')});
 const inventoryPanel=createInventoryPanel({storage:{getItem:key=>(storage||globalThis.localStorage).getItem(key),setItem:(key,value)=>(storage||globalThis.localStorage).setItem(key,value)},actor:identity,can:canInventory,canApply:()=>live()&&canInventory()&&!!applyInventory});
 const barcodePanel=createBarcodePanel({adapter:()=>adapter,canRead:()=>live()&&canReadCost()&&stationPermission('canReconcile'),canEdit:()=>live()&&canStock(),onProgress:()=>render(),confirm:message=>askCurrent(message,{acceptLabel:'Cancelar trabajo'})});
 function noticeDrawer(){return context?.drawers.find(row=>row.id===(session?.drawerId||selectedDrawer));}
 const orderWatch=createOrderNoticeWatcher({
  scope:()=>{const drawer=noticeDrawer();return {actorId:identity(),connectionId:drawer?.connectionId,shopId:drawer?.shopId,drawerId:drawer?.id};},
  settings:()=>orderNotices,current:()=>!!host&&allowed()&&mountedActor===identity()&&live()&&!settingsDrawerId&&canOnlineOrders()&&typeof adapter?.webOrders==='function',
  storage:{getItem:key=>(storage||globalThis.localStorage).getItem(key),setItem:(key,value)=>(storage||globalThis.localStorage).setItem(key,value)},
  readOptions:async()=>{const drawer=noticeDrawer();return orderNoticePolicy(await storeOrderNotices(drawer),drawer.id).settings;},
  readCheckpoint:(high,orders)=>{if(!orderNoticeCheckpoint)throw Error('No se han podido recuperar los avisos compartidos de Central.');return orderNoticeCheckpoint(noticeDrawer(),high,orders);},
  readOrders:()=>adapter.webOrders({}),readOwnOrders:async()=>(await adapter.orders()).filter(row=>row.status==='confirmed'&&Number.isSafeInteger(row.orderId)),
  readReceipt:id=>adapter.webReceipt(id),reservePrint:request=>{if(!orderPrintCommand)throw Error('No se ha podido coordinar la impresión con Central.');return orderPrintCommand(noticeDrawer(),request);},
  print:(document,current)=>{if(!receiptStyle.showOnlineTickets)throw Error('Activa el ticket de pedidos online en Ticket antes de imprimir.');return printReceipt(document,effectiveReceiptStyle(),{current});},
  onChange:()=>{if(host&&!busy&&tab==='order-notices')render();else{const node=host?.querySelector('[data-tpv-new-orders-status]');if(node)node.innerHTML=orderNoticeBanner();}}
 });
 function orderNoticeBanner(){return '';}
 function nativeOrderNoticeForm(){if(!live()||!storeOrderNotices)return '';const draft=formValues['order-notices'];
  const value=draft?{enabled:draft.enabled==='on',autoPrint:draft.autoPrint==='on'}:orderNotices;
  return '<form data-tpv-form="order-notices" class="tpv-settings-card">'+orderNoticeFields(value,{disabled:!canAssign()})+(canAssign()?'<button type="submit" class="btn primary">Guardar avisos e impresión</button>':'')+'</form>';
 }
 const canCreateStockProduct=()=>live()&&canReceiveStock()&&canCreateProduct()&&
  (stockDestination?stockDestination.drawer.canReconcile===true:stationPermission('canReconcile'))&&typeof stockAdapter()?.productProfile==='function';
 const productIntake=createProductIntakePanel({adapter:()=>tab==='stock'?stockAdapter():adapter,
  stockStore:()=>tab==='stock'?context.stores.find(store=>store.id===stockStoreId())?.name||'': '',
  canCreate:()=>!!session&&(tab==='stock'?canCreateStockProduct():live()&&canSell()&&canCreateProduct())&&!payment&&!returnForm&&receipt?.status!=='uncertain',
  canRead:()=>tab==='stock'?canCreateStockProduct():live()&&(canReadCost()||canCreateProduct())&&stationPermission('canReconcile'),
  confirmDiscard:message=>askCurrent(message,{acceptLabel:'Continuar'}),onProgress:()=>render()});
 const catalogueTable=createCatalogueTable({canReadCost});
 const operatorPicker=createOperatorPicker();
 const accessBatch=createAccessBatchPanel({actor:()=>identity(),canManage:canAssign,invoke:request=>configureWorkstation(request),storage});
 const accessPanel=createWorkstationAccessPanel({canManage:canAssign,invoke:request=>configureWorkstation(request)});
 const customerScreen=createCustomerDisplay({getOptions:()=>customerScreenOptions,
  allowed:()=>!!host&&mountedActor===identity()&&allowed()&&!!adapter&&!!context&&!!session,
  canShowCustomer:()=>canCustomer('view')===true,getState:()=>{
   const phase=returnForm?'idle':receipt?.status==='confirmed'?'confirmed':receipt?.status==='uncertain'?'uncertain':payment?'verified':lines.length?'estimate':'idle';
   return {storeName:context?.stores.find(s=>s.id===(session?.storeId||selectedStore))?.name,environment:live()?'qa':'practice',phase,customerName:selectedCustomer?.name,discountCents:payment?.discountCents,
    totalCents:receipt?.totalCents??payment?.totalCents??previewTotal(),
    lines:shownLines().map(l=>({name:l.name,quantity:l.qty,cents:previewLine(l)}))};
  }});
 const wording=(practice,actual)=>live()||central()?actual:practice;
 const customers=createTpvCustomerPanel({adapter:()=>adapter,settings:()=>customerRules,can:action=>canCustomer(action)&&(action==='view'||canSell()),onSelect:async value=>{selectedCustomer=value;notice='';for(const line of lines)line.pricePending=true;await reloadProducts();void refreshBasketPrices();},
  onStatus:value=>notice=value,confirmDiscard:()=>askCurrent('¿Descartar los cambios de esta ficha?',{acceptLabel:'Descartar cambios'})});
 function allowed(){return actor()?.active!==false&&!!actor()?.id&&can('view');}
 function identity(){return `${actor()?.id||''}`;}
 let mountedActor='',onlineSyncRequested=false,onlineSyncTimer=null,onlineSyncRun=null;
 function bindAdapter(raw){const born=generation;
  return Object.fromEntries(Object.entries(raw).map(([key,value])=>[key,typeof value!=='function'?value:
   key==='uncertainSales'?()=>born===generation&&allowed()&&mountedActor===identity()?value():[]:
   async(...args)=>{if(born!==generation)throw new Error('La vista ha cambiado.');guard();
    const result=await value(...args);if(born!==generation)throw new Error('La vista ha cambiado.');guard();return result;}]));}
 function bindPractice(){checkoutStyle={...CHECKOUT_DEFAULTS};taxRules=taxPreference();try{const saved=JSON.parse((storage||globalThis.localStorage).getItem('totus:tpv:reference-preferences:'+identity())||'null');if(saved){const value=normalizeReferencePreferences(saved);catalogueView=value.viewMode;initialCategoryId=value.initialCategoryId;displayOptions=value.display;receiptStyle=value.receipt;customerScreenOptions=value.customerDisplay;searchOptions=value.search;catalogueOptions=value.catalogue;includeDisabledStock=value.search.includeDisabledStock;}}catch{}operatorRules={switchEnabled:true,revision:0,requireAtCheckout:false};let practiceStorage=storage;
  try{practiceStorage??=globalThis.localStorage;}catch{throw new Error('Este navegador no permite guardar la práctica. Revisa sus permisos de almacenamiento.');}
  return bindAdapter(createTpvPracticeAdapter({actorId:identity(),storage:practiceStorage,referenceCatalogue:true}));}
 const guard=()=>{if(!host||!allowed()||mountedActor!==identity())throw new Error('La sesión ha cambiado. Vuelve a entrar en TotusTPV.');};
 let creditScope=null;
 const creditCollections=createCreditCollections({adapter:()=>adapter,isCurrent:()=>!!host&&allowed()&&central()&&canCustomer('view')&&creditScope?.generation===generation&&creditScope?.owner===identity()&&creditScope?.drawer===(session?.drawerId||selectedDrawer),canCollect:()=>!!session&&canSell()});
 async function confirmSensitive(kind,operationId,totalCents){
  if(!live()||!adapter.actionPolicy)return undefined;
  const run=generation,owner=identity(),drawerId=session?.drawerId,cashSessionId=session?.id;
  const current=()=>run===generation&&owner===identity()&&!!host&&allowed()&&session?.drawerId===drawerId&&session?.id===cashSessionId;
  sensitiveRules=sensitiveSettings(await adapter.actionPolicy());if(!current())return false;
  if(!(kind==='refund'?sensitiveRules.requireRefund:sensitiveRules.requirePrice))return undefined;
  if(!confirmPassword||!adapter.approveAction)throw Error('No se puede confirmar tu cuenta desde este puesto. El ticket se conserva.');
  const result=await passwordPrompt.request({account:actor()?.full_name||actor()?.email||'Mi cuenta',purpose:(kind==='refund'?'esta devolución':'este precio modificado')+(Number.isSafeInteger(totalCents)?' · '+money(totalCents):''),isCurrent:current,
   confirm:password=>confirmPassword({password,approve:proofJwt=>{if(!current())throw Error('La sesión ha cambiado.');return adapter.approveAction({requestId:crypto.randomUUID(),targetId:operationId,kind,proofJwt});}})});
  if(!current()||!result)return false;
  if(result.operationId!==operationId||result.kind!==kind||typeof result.approvalId!=='string'||!Number.isSafeInteger(result.expiresAt)||result.expiresAt<=Date.now())throw Error('La confirmación ha caducado. Vuelve a confirmar tu cuenta.');
  return result.approvalId;
 }
 async function submitConfirmedRefund({operationId,totalCents},beforeSubmit){
  const approvalId=await confirmSensitive('refund',operationId,totalCents);
  if(approvalId===false)return null;
  beforeSubmit?.();
  return adapter.submitRefund({operationId,totalCents,refundConfirmed:true,...(approvalId?{approvalId}:{})});
 }
 async function verifyOperatorHandoff(target){
  if((!live()&&!central())||!adapter.verifyOperatorSwitch)return target;
  const run=generation,owner=identity(),drawerId=session?.drawerId||selectedDrawer,requestId=crypto.randomUUID(),targetId=target?.operatorId??null;
  const current=()=>run===generation&&owner===identity()&&!!host&&allowed()&&(session?.drawerId||selectedDrawer)===drawerId;
  operatorAuthRules=operatorSwitchPolicy(await adapter.operatorSwitchPolicy());if(!current())return false;
  const verify=proofJwt=>{if(!current())throw Error('La sesión ha cambiado.');return adapter.verifyOperatorSwitch({requestId,targetId,...(proofJwt?{proofJwt}:{})});};
  let result,transfer;
  if(operatorAuthRules.requireBeforeSwitch&&targetId){
   if(!prepareOperatorLogin)throw Error('No se puede iniciar la cuenta seleccionada desde este puesto. Tu sesión sigue abierta.');
   transfer=await passwordPrompt.request({account:target.name||target.loginEmail,purpose:'el acceso del operador',description:'Introduce la contraseña de la cuenta seleccionada. Cancelar mantiene tu sesión abierta.',isCurrent:current,disposeResult:value=>value?.cancel(),confirm:password=>prepareOperatorLogin({target,password,verify,isCurrent:current})});
   if(!transfer)return false;
   result=transfer.verification;
  }else result=await verify();
  if(!result||!current()){await transfer?.cancel();return false;}
  if(result.verified!==true||result.requestId!==requestId||result.actorId!==owner||result.drawerId!==drawerId||typeof result.requiresPassword!=='boolean'||!Number.isSafeInteger(result.policyRevision)||result.policyRevision<0||((result.target?.operatorId??null)!==targetId)){await transfer?.cancel();throw Error('No se ha podido comprobar el cambio de operador. Tu sesión sigue abierta.');}
  operatorAuthRules={requireBeforeSwitch:result.requiresPassword,revision:result.policyRevision};
  if(transfer){try{await transfer.adopt();}finally{await transfer.cancel();}return false;}
  return result.target??{loginEmail:'',name:''};
 }
 function workspaceMenuHtml(){
  const pinned=new Set(getPinnedActions());
  const optionalHtml=(central()||live())?`<hr class="tpv-actions-sep" hidden>`+[
   pinned.has('reports')&&live()?button('reports','Informes de caja'):'',
   pinned.has('drafts')&&live()?button('drafts','Tickets aparcados'):'',
   pinned.has('budgets')&&live()?button('budgets','Presupuestos'):'',
   pinned.has('save-budget')&&live()&&session?button('save-budget','Guardar ticket como presupuesto','secondary',!lines.length||!canSell()):'',
   pinned.has('product-history')&&(live()||central())&&canReadCost()?button('product-history','Altas de productos'):'',
   pinned.has('barcodes')&&live()&&canReadCost()?button('barcodes','Códigos de barras'):'',
   pinned.has('offline-pending')&&(live()||central())&&session?button('offline-pending','Ventas pendientes de sincronizar'):'',
   pinned.has('order-notices')&&live()&&storeOrderNotices?button('order-notices','Pedidos nuevos e impresión'):'',
   pinned.has('customer-display')&&live()&&customerScreenOptions.enabled&&session?button('customer-display','Pantalla para cliente'):'',
   pinned.has('online-orders')&&onOnlineOrders&&canOnlineOrders()?button('online-orders','Pedidos online'):''
  ].join(''):'';
  return `<details class="tpv-actions"><summary>Acciones</summary><div>${(central()||live())?`${button('sale','Mostrador')}<button type="button" class="btn secondary ${['reference-actions','stock','inventory','credits'].includes(tab)?'active':''}" data-tpv-action="reference-actions">Gestión diaria</button><button type="button" class="btn secondary ${tab==='history'?'active':''}" data-tpv-action="history">${wording('Tickets de práctica','Pedidos y devoluciones')}</button><button type="button" class="btn secondary ${tab==='session'?'active':''}" data-tpv-action="session">Caja</button><button type="button" class="btn secondary ${tab==='settings'?'active':''}" data-tpv-action="settings">Configuración</button>`:''}${optionalHtml}${button('fullscreen','Pantalla completa')}${onChangeOperator&&operatorRules.switchEnabled?button('change-operator','Cambiar operador'):''}${button('exit','Salir del puesto')}${live()||central()?menuLinksActions(customMenuLinks):''}${(central()||live())?`<button type="button" class="btn secondary tpv-actions-config-btn" data-tpv-action="actions-config">⚙ Configurar atajos</button>`:''}</div></details>`;
 }
 function contextBar(){const storeId=session?.storeId||selectedStore||context.stores[0]?.id,drawerId=session?.drawerId||selectedDrawer||context.drawers.find(row=>row.storeId===storeId)?.id;return workstationHeader({stores:context.stores,drawers:context.drawers,storeId,drawerId,userName:actor()?.full_name||'Usuario de Central',open:!!session})+`<div class="tpv-context-fields" hidden><select data-tpv-store ${session?'disabled':''}>${context.stores.map(row=>`<option value="${esc(row.id)}" ${row.id===storeId?'selected':''}>${esc(row.name)}</option>`).join('')}</select><select data-tpv-drawer ${session?'disabled':''}>${context.drawers.filter(row=>row.storeId===storeId).map(row=>`<option value="${esc(row.id)}" ${row.id===drawerId?'selected':''}>${esc(row.name)}</option>`).join('')}</select></div>`;}
 function render() {
  if(generalSetup.isOpen()||receiptSetup.isOpen()||(cashSetup.isOpen()||paymentSetup.isOpen()||permissionsSetup.isOpen()||Object.values(ownedSetups).some(panel=>panel.isOpen())))return;
  catalogueBackground.update();
  keepWarm.update();
  if(!host)return;
  hideZoom();
  productIntake.capture(host);
  if(!allowed()||mountedActor!==identity()){const root=host;dispose();root.innerHTML='<p role="alert">La sesión ha cambiado. Vuelve a entrar en TotusTPV.</p>';return;}
  syncPaymentReminder();
  if(!settingsDrawerId)customerScreen.sync();
  host.classList.toggle('tpv-active',!!adapter&&!!context);sizeWorkspace();if(adapter&&context&&typeof requestAnimationFrame==='function')requestAnimationFrame(sizeWorkspace);
  const catOptionsOpen=host.querySelector('.tpv-catalogue-options')?.open===true;
  const settingsScroll=tab==='settings'&&host.querySelector('.tpv-reference-settings')?host.querySelector('[data-tpv-body]')?.scrollTop:null;
  const ticketWrapPrev=tab==='sale'?host.querySelector('.tpv-ticket-table-wrap'):null,
   ticketWrapScroll=ticketWrapPrev?{top:ticketWrapPrev.scrollTop,left:ticketWrapPrev.scrollLeft}:null;
  const catListPrev=tab==='sale'?host.querySelector('.tpv-product-list, .tpv-table-scroll'):null,
   catListScroll=catListPrev?catListPrev.scrollTop:null;
  const activeSearchInput=host.querySelector('[data-tpv-search]');
  const searchInputState=(scanning||document.activeElement===activeSearchInput)&&activeSearchInput?{value:activeSearchInput.value,start:activeSearchInput.selectionStart,end:activeSearchInput.selectionEnd,focused:document.activeElement===activeSearchInput}:null;
  if(!adapter||!context){host.innerHTML=`<section class="tpv-activation" aria-busy="${busy}">
   <header class="tpv-entry-heading"><div><span class="tpv-entry-eyebrow">TU PUESTO DE VENTA</span><h3>${busy?'Abriendo tu caja…':'Abrir mostrador'}</h3></div><div class="tpv-entry-account"><small>Usuario</small><strong>${esc(actor()?.full_name||'Tu cuenta de Central')}</strong>${onChangeOperator&&operatorRules.switchEnabled&&!busy?button('change-operator','Cambiar'):''}</div></header>
   ${failure?`<p class="note bad" role="alert">${esc(failure)}${pendingPaymentRecovery()}</p>`:notice?`<p class="note" role="status">${esc(notice)}</p>`:''}
   ${!busy?`${entryWorkstationsHtml()}
`:'<p class="tpv-entry-loading" role="status">Consultando tus cajas disponibles…</p>'}
   ${!busy&&canAssign()?`<section class="tpv-entry-administration"><h4>Preparar el TPV</h4><div class="tpv-entry-admin-grid">${button('entry-actions','Gestión diaria','secondary')}${generalSetupInvoke?button('entry-settings','Configuración del TPV','secondary'):''}${drawerManagement?.()?`<a class="btn secondary" href="${esc(drawerManagement())}">Gestionar tiendas y cajas</a>`:readConfiguration?button('assign','Gestionar tiendas y cajas','secondary'):''}${readSetup?button('setup','Comprobar conexión','secondary'):''}</div>${setup?setupHtml():''}${configuration?configurationHtml():''}</section>`:''}
   </section>`;host.querySelectorAll('label').forEach(el=>el.classList.add('field'));return;}
  const showTopStatus=!(session&&tab==='sale'&&!receipt);
  const status=showTopStatus?(failure?`<p class="note bad tpv-status-banner" role="alert"><span>${esc(failure)}${pendingPaymentRecovery()}</span><button type="button" class="tpv-note-dismiss" data-tpv-action="dismiss-notice" aria-label="Cerrar aviso">×</button></p>`:notice&&!notice.startsWith('Historial:')?`<p class="note tpv-status-banner" role="status"><span>${esc(notice)}</span><button type="button" class="tpv-note-dismiss" data-tpv-action="dismiss-notice" aria-label="Cerrar aviso">×</button></p>`:''):'';
  host.innerHTML=`<header class="tpv-workspace-bar">${contextBar()}${(central()||live())?`<div class="tpv-header-actions">${button('exit','Inicio TPV')}${button('fullscreen',document.fullscreenElement===host?'Salir pantalla completa':'Pantalla completa')}${workspaceMenuHtml()}</div>`:''}<span class="tpv-environment" title="${central()?'Catálogo, ventas y cajas de Central.':wording('Artículos y cobros ficticios. No se modifica la tienda.','Los cobros crean pedidos y modifican stock en la web de pruebas.')}">${central()?'Central':wording('Práctica','Tienda de pruebas')}</span>${button('fullscreen','Pantalla completa')}</header>
   <nav class="module-tabs tpv-main-nav" aria-label="TotusTPV" ${(central()||live())?'hidden':''}>${(central()||live())?'':`<button type="button" class="tab ${tab==='sale'?'active':''}" data-tpv-action="sale">Venta</button>
   <button type="button" class="tab ${['reference-actions','stock','inventory','credits'].includes(tab)?'active':''}" data-tpv-action="reference-actions">Gestión diaria</button>
   <button type="button" class="tab ${tab==='history'?'active':''}" data-tpv-action="history">${wording('Tickets de práctica','Pedidos y devoluciones')}</button>
   <button type="button" class="tab ${tab==='session'?'active':''}" data-tpv-action="session">Caja</button><button type="button" class="tab ${tab==='settings'?'active':''}" data-tpv-action="settings">Configuración</button>${workspaceMenuHtml()}`}</nav><div class="tpv-workarea" aria-busy="${busy}">${status}${uncertainSalesHtml()}${session&&cashRecoveryOnly?`<p class="note warn" role="status">Modo arqueo y cierre (${esc(formatMadridDateTime(session.openedAt))}). Revisa el arqueo y ciérrala desde Caja; no se permiten nuevas ventas en esta sesión.</p>`:''}${live()&&!canSell()&&!cashRecoveryOnly?'<p class="note" role="status">'+((canOpenCash()||canReconcileCash())?'Puedes consultar y gestionar la caja. Tu acceso no permite registrar ventas.':'Acceso de consulta. No puedes registrar ventas ni movimientos de efectivo.')+'</p>':''}
   ${(live()||central())&&session&&adapter.prepareOfflineCatalogue&&tab==='settings'?`<p class="small muted" data-tpv-catalogue-status>${esc(catalogueStatusText())}</p>`:''}${live()&&tab!=='settings'?customers.html()+reports.html():''}<div data-tpv-new-orders-status>${orderNoticeBanner()}</div><div data-tpv-body>${tab==='configuration'?configurationHtml():tab==='credits'?creditCollections.html():tab==='order-notices'?orderNoticeInbox(orderWatch.snapshot()):tab==='signature'?signaturePanel.html():tab==='offline-pending'?offlinePanel.html():tab==='barcodes'?barcodePanel.html():tab==='reference-actions'?(()=>{const scope=(live()||central())?allConfigScope():null;const storeId=session?.storeId||selectedStore||scope?.stores?.[0]?.id||'';const drawerId=session?.drawerId||selectedDrawer||scope?.drawers?.find(d=>d.storeId===storeId)?.id||'';return referenceActionsHtml(live(),{hideStock:true,parking:central()&&!!session&&!!adapter?.drafts&&canSell(),credits:central()&&canCustomer('view'),stock:false,inventory:false,offlinePending:(live()||central())&&!!session&&!!adapter?.offlineDelivery,newProduct:false,newCustomer:!!session&&canCustomer('view')&&canCustomer('create')&&!payment,reports:live(),barcodes:live()&&canReadCost()&&stationPermission('canReconcile'),productHistory:(live()||central())&&(canReadCost()||canCreateProduct())},scope?{stores:scope.stores,drawers:scope.drawers,storeId,drawerId,editable:(!session||central())&&!hasDraft()}:null);})():tab==='settings'?referenceSettingsHtml(referenceSection,{values:{viewMode:catalogueView,initialCategoryId,display:displayOptions,receipt:receiptStyle,customerDisplay:customerScreenOptions,search:searchOptions,catalogue:catalogueOptions},soundHtml:soundSettingsHtml(),editable:(!live()&&!central())||!!workspacePreferences,draft:formValues['reference-preferences']||{},practice:!live()&&!central(),...(referenceSection==='Ticket'?(()=>{const previews=receiptSettingsPreviews(),hasSetup=!live()&&generalSetupInvoke&&canAssign();return {...previews,closeTicketHtml:closeTicketSettingsHtml(getCloseTicketOptions(),hasSetup?previews.closePreview:'')};})():{}),categories,connectedHtml:referenceConnectedSettingsHtml(),coveredIds:referenceConnectedCoverage(),onlineOrdersHtml:onOnlineOrders&&canOnlineOrders()?'<section class="tpv-settings-card"><h5>Avisos de pedidos online</h5>'+button('online-orders','Configurar avisos y detección de pedidos')+'</section>':'',scopeHtml:(referenceSection==='Personalización'||(['General','Ticket','Caja','Estados y formas de pago','Permisos','Funciones especiales','Devoluciones','Códigos barras','Presupuestos'].includes(referenceSection)&&!live()&&generalSetupInvoke&&canAssign()))?'':referenceSettingsScopeHtml(),generalSetupHtml:!live()&&generalSetupInvoke&&canAssign()?(referenceSection==='General'?'<div data-tpv-general-setup></div>':referenceSection==='Ticket'&&storeBrandingSetup?'<div data-tpv-receipt-setup></div>':referenceSection==='Caja'?'<div data-tpv-cash-setup></div>':referenceSection==='Estados y formas de pago'?'<div data-tpv-payment-setup></div>':referenceSection==='Permisos'?'<div data-tpv-permissions-setup></div>':referenceSection==='Funciones especiales'?'<div data-tpv-owned-special></div>':referenceSection==='Devoluciones'?'<div data-tpv-owned-returns></div>':referenceSection==='Códigos barras'?'<div data-tpv-owned-barcodes></div>':referenceSection==='Presupuestos'?'<div data-tpv-owned-budgets></div>':''):'',administrationHtml:canAssign()&&generalSetupInvoke?button('general-setup','Configurar General de la tienda'):canAssign()&&readConfiguration?button('assign','Configurar tiendas y cajas'): '',brandingHtml:(!live()||ticketBrandingStore)?ticketBranding.html():''}):tab==='settings-functional'?settingsHtml()+paymentSettingsHtml(drawerPayments,canAssign(),formValues['payment-settings']):tab==='configuration'&&configuration?`<section class="card card-pad"><h3>Configuración de TotusTPV</h3>${configurationHtml()}</section>`:reports.isOpen()?'':tab==='history'?historyHtml():tab==='budgets'?budgetsHtml():tab==='session'?sessionHtml():!session?openingHtml():tab==='drafts'?draftsHtml():tab==='stock'?stockHtml():tab==='inventory'?(variantProduct?variantDialogHtml():'')+inventoryPanel.html(products,search):receipt?receiptHtml():saleHtml()}</div></div>${live()?productIntake.html(failure):''}${ticketOptionsOpen?ticketOptionsDialogHtml():''}${lineDiscountTarget?lineDiscountDialogHtml():''}${ticketColumnsOpen?ticketColumnsDialogHtml():''}${actionsConfigOpen?actionsConfigDialogHtml():''}${stockAlertTarget?stockAlertDialogHtml():''}${paymentEditTarget?paymentEditDialogHtml():''}${businessInvoiceDoc?businessInvoiceDialogHtml(businessInvoiceDoc):''}${closeConfirmState?closeConfirmDialogHtml():''}${returnForm?returnHtml():''}${documentPreview?`<dialog class="tpv-document-dialog" aria-label="${documentPreview.kind==='close-ticket'?'Ticket de cierre de caja':'Documento de venta'}">${documentPreview.kind==='close-ticket'?cashCloseTicketHtml(documentPreview.report,documentPreview.options||effectiveReceiptStyle(),documentPreview.closeOptions||getCloseTicketOptions()):nativeReceiptHtml(documentPreview,documentPreviewOptions||effectiveReceiptStyle())}</dialog>`:''}${workstationOpen?(()=>{const scope=allConfigScope();return workstationDialog({pending:busy,stores:scope.stores,drawers:scope.drawers,storeId:workstationStore,drawerId:workstationDrawer,userName:actor()?.full_name||'Usuario de Central',open:!!session,canSwitchUser:!!onChangeOperator&&operatorRules.switchEnabled,canSwitchDrawer:(!session||central())&&!hasDraft(),sessions:context.sessions||[]});})():''}${productInfo?productInformationHtml(productInfo):''}`;
  host.querySelectorAll('label').forEach(el=>el.classList.add('field'));
  reflectPaymentMethod();
  if(busy)host.querySelectorAll('button,select,input').forEach(el=>{if(!(scanning&&el.matches('[data-tpv-search]')))el.disabled=true;});
  if(searchInputState){const next=host.querySelector('[data-tpv-search]');if(next){next.value=searchInputState.value;if(searchInputState.focused){next.focus();try{if(searchInputState.start!==null&&searchInputState.end!==null)next.setSelectionRange(searchInputState.start,searchInputState.end);}catch{}}}}
  const stationDialog=host.querySelector('.tpv-workstation-dialog');if(stationDialog){stationDialog.showModal();stationDialog.addEventListener('cancel',event=>{event.preventDefault();workstationOpen=false;render();});}
  const variantDialog=host.querySelector('.tpv-variant-dialog');if(variantDialog){variantDialog.showModal();variantDialog.addEventListener('cancel',event=>{event.preventDefault();if(!busy)variantDialog.querySelector('[data-tpv-action=back-products]').click();});}
  const paymentDialog=host.querySelector('.tpv-payment-dialog');if(paymentDialog){paymentDialog.showModal();paymentDialog.addEventListener('cancel',event=>{event.preventDefault();if(!busy)paymentDialog.querySelector('[data-tpv-action=cancel-payment]')?.click();});}
  const customerDialog=host.querySelector('.tpv-customer-dialog');if(customerDialog&&!customerDialog.open){customerDialog.showModal();customerDialog.addEventListener('cancel',event=>{event.preventDefault();if(!busy)customerDialog.querySelector('[data-tpv-client-action=close]')?.click();});}
  const ticketOptDialog=host.querySelector('.tpv-ticket-options-dialog');if(ticketOptDialog&&!ticketOptDialog.open){ticketOptDialog.showModal();ticketOptDialog.addEventListener('cancel',event=>{event.preventDefault();ticketOptionsOpen=false;render();});}
  const lineDiscDialog=host.querySelector('.tpv-line-discount-dialog');if(lineDiscDialog&&!lineDiscDialog.open){lineDiscDialog.showModal();lineDiscDialog.addEventListener('cancel',event=>{event.preventDefault();lineDiscountTarget=null;render();});}
  const colsDialog=host.querySelector('.tpv-ticket-columns-dialog');if(colsDialog&&!colsDialog.open){colsDialog.showModal();colsDialog.addEventListener('cancel',event=>{event.preventDefault();ticketColumnsOpen=false;render();});}
  const actionsDialog=host.querySelector('.tpv-actions-config-dialog');if(actionsDialog&&!actionsDialog.open){actionsDialog.showModal();actionsDialog.addEventListener('cancel',event=>{event.preventDefault();actionsConfigOpen=false;render();});}
  const stockDialog=host.querySelector('.tpv-stock-alert-dialog');if(stockDialog&&!stockDialog.open){stockDialog.showModal();stockDialog.addEventListener('cancel',event=>{event.preventDefault();stockAlertTarget=null;render();});}
  const payEditDialog=host.querySelector('.tpv-payment-edit-dialog');if(payEditDialog&&!payEditDialog.open){payEditDialog.showModal();payEditDialog.addEventListener('cancel',event=>{event.preventDefault();if(!busy){paymentEditTarget=null;render();}});}
  const closeConfirmDialog=host.querySelector('.tpv-close-confirm-dialog');if(closeConfirmDialog&&!closeConfirmDialog.open){closeConfirmDialog.showModal();closeConfirmDialog.addEventListener('cancel',event=>{event.preventDefault();if(!busy){closeConfirmState=null;render();}});}
  const docDialog=host.querySelector('.tpv-document-dialog');if(docDialog&&!docDialog.open){docDialog.showModal();docDialog.addEventListener('cancel',event=>{event.preventDefault();documentPreview=null;render();});}
  const bizInvDialog=host.querySelector('.tpv-business-invoice-dialog');if(bizInvDialog&&!bizInvDialog.open){bizInvDialog.showModal();bizInvDialog.addEventListener('cancel',event=>{event.preventDefault();businessInvoiceDoc=null;render();});}
  const returnDialog=host.querySelector('.tpv-return-picker-dialog');if(returnDialog&&!returnDialog.open){returnDialog.showModal();returnDialog.addEventListener('cancel',event=>{event.preventDefault();if(!busy)returnDialog.querySelector('[data-tpv-action=cancel-return]')?.click();});}
  mountProductInformation();
  catalogueTable.mount(host);
  productIntake.mount(host);
  mountCashOptions(host);
  mountSettingsNavigation(host);
  const generalRoot=host.querySelector('[data-tpv-general-setup]');if(!busy&&!workstationOpen&&generalRoot)void generalSetup.open(generalRoot,{embedded:true});
  const paymentRoot=host.querySelector('[data-tpv-payment-setup]');if(!busy&&!workstationOpen&&paymentRoot)void paymentSetup.open(paymentRoot,{embedded:true});
  const permissionsRoot=host.querySelector('[data-tpv-permissions-setup]');if(!busy&&!workstationOpen&&permissionsRoot)void permissionsSetup.open(permissionsRoot,{embedded:true});
  for(const [key,panel]of Object.entries(ownedSetups)){const node=host.querySelector('[data-tpv-owned-'+key+']');if(!busy&&!workstationOpen&&node)void panel.open(node,{embedded:true});}
  const cashRoot=host.querySelector('[data-tpv-cash-setup]');if(!busy&&!workstationOpen&&cashRoot)void cashSetup.open(cashRoot,{embedded:true});
  const receiptRoot=host.querySelector('[data-tpv-receipt-setup]');if(!busy&&!workstationOpen&&receiptRoot)void receiptSetup.open(receiptRoot,{embedded:true});
  if(catOptionsOpen&&tab==='sale'){const catOpt=host.querySelector('.tpv-catalogue-options');if(catOpt)catOpt.open=true;}
  if(settingsScroll!=null&&tab==='settings'){const body=host.querySelector('[data-tpv-body]');if(body)body.scrollTop=settingsScroll;}
  if(ticketWrapScroll&&tab==='sale'){const wrap=host.querySelector('.tpv-ticket-table-wrap');if(wrap){wrap.scrollTop=ticketWrapScroll.top;wrap.scrollLeft=ticketWrapScroll.left;}}
  if(catListScroll!==null&&tab==='sale'){const catWrap=host.querySelector('.tpv-product-list, .tpv-table-scroll');if(catWrap)catWrap.scrollTop=catListScroll;}
  if(tab==='signature')void signaturePanel.mountPreview(host);
  host.querySelector('.tpv-actions')?.addEventListener('toggle',fitActionsMenu);
  if(!busy&&tab==='history'&&focusOrderLookup){const field=host.querySelector('[data-tpv-order-search] [name=orderId]');if(field){field.focus();field.select();focusOrderLookup=false;}}
 }
 function referenceConnectedCoverage(){
  const ids=['CFG-02-01','CFG-01-03','CFG-03-04'];if(!live()){if(central()&&canAssign())ids.push('CFG-09-10');if(storeCheckoutRules&&canAssign())ids.push('CFG-04-04','CFG-04-10');if(central()&&storeCommercialSetup&&adapter?.collectCredit&&canAssign())ids.push('CFG-04-01','CFG-04-02');return ids;}
  if(catalogueTaxChange&&canEditProductTax())ids.push('CFG-01-06');if(can('edit'))ids.push('CFG-01-05','CFG-01-07');if(canSell())ids.push('CFG-01-04','CFG-09-10');
  if(operatorSettingsStore)ids.push('CFG-01-08','CFG-01-09');if(adapter?.operatorSwitchPolicy)ids.push('CFG-01-10');if(menuLinksStore)ids.push('CFG-01-11');
  if(nativeCheckout.isLoaded()&&canAssign())ids.push('CFG-04-04','CFG-04-10');if(nativeLoyalty.isLoaded()&&canAssign())ids.push('CFG-02-36');if(nativePromotion.isLoaded()&&canAssign())ids.push('CFG-02-17');
  if(numbering)ids.push('CFG-02-03','CFG-02-06','CFG-02-07','CFG-02-08');
  ids.push('CFG-03-05');if(canAssign()&&readConfiguration)ids.push('CFG-03-01','CFG-03-02','CFG-03-03','CFG-05-01','CFG-05-02');
  if(cashVisibilityStore)ids.push('CFG-03-06');if(drawerPayments){ids.push('CFG-03-07','CFG-04-08','CFG-04-09','CFG-04-11','CFG-04-12');const methods=Object.keys(drawerPayments.options?.labels||{});if(methods.includes('transfer'))ids.push('CFG-04-06');if(methods.includes('card'))ids.push('CFG-04-07');if(methods.includes('cheque'))ids.push('CFG-04-03');if(methods.includes('cash')&&methods.length>1)ids.push('CFG-04-04');}
  if(adapter?.actionPolicy)ids.push('CFG-05-05','CFG-05-06','CFG-05-07');
  if(barcodeRules)ids.push('CFG-06-09','CFG-12-01','CFG-12-02','CFG-12-03');
  if(storeOrderNotices&&live())ids.push('CFG-06-02');if(signaturePolicyStore)ids.push('CFG-06-03','CFG-06-04');if(onOnlineOrders&&canOnlineOrders())ids.push('CFG-06-01');if(can('edit'))ids.push('CFG-06-10');if(returnPolicyStore)ids.push('CFG-07-01','CFG-07-04');
  return ids;
 }
 function allConfigScope(){
  const stores=new Map(),drawers=new Map();
  const add=(ctx,mode)=>{
   if(!ctx?.stores||!ctx?.drawers)return;
   for(const s of ctx.stores)if(!stores.has(s.id))stores.set(s.id,{...s,__mode:mode});
   for(const d of ctx.drawers)if(!drawers.has(d.id))drawers.set(d.id,{...d,__mode:mode});
  };
  add(entryChoices?.live,'live');
  add(entryChoices?.central,'central');
  if(context)add(context,live()?'live':'central');
  return {stores:[...stores.values()],drawers:[...drawers.values()]};
 }
 const settingsDrawer=()=>{const id=settingsDrawerId||session?.drawerId||selectedDrawer;return context?.drawers.find(row=>row.id===id)||allConfigScope().drawers.find(row=>row.id===id);};
 const settingsSource=()=>settingsAdapter||adapter;
 async function changeSettingsScope(drawerId){
  const scope=allConfigScope(),drawer=scope.drawers.find(row=>row.id===drawerId);
  if(!drawer)throw Error('No tienes acceso a esta caja.');
  const targetMode=drawer.__mode||(live()?'live':'central'),factory=targetMode==='central'?createCentralLocalAdapter:createLiveAdapter;
  if(!factory)throw Error('Selecciona una tienda para configurar otros puestos.');
  if(((nativePromotion.hasDraft()||nativeCheckout.hasDraft())||nativeLoyalty.hasDraft()||ticketBranding.hasDraft()||Object.keys(formValues).some(key=>key!=='ticket'))&&!await askCurrent('¿Cambiar de puesto y descartar los ajustes sin guardar?',{acceptLabel:'Cambiar puesto'}))return;
  const run=generation,owner=identity(),candidate=bindAdapter(factory());
  const observed=await candidate.context();
  await candidate.selectWorkstation({storeId:drawer.storeId,drawerId:drawer.id});
  if(run!==generation||owner!==identity()||!host)throw Error('La sesión ha cambiado.');
  const previousId=settingsDrawerId,previousAdapter=settingsAdapter,previousCentralDrawerId=centralSettingsDrawerId;
  centralSettingsDrawerId=targetMode==='central'?drawer.id:'';
  if(!session){
   adapter=candidate;context=observed;selectedStore=drawer.storeId;selectedDrawer=drawer.id;
   settingsDrawerId='';settingsAdapter=null;
  }else{
   if(!settingsDrawerId)saleCatalogueBeforeSettings={categoryId,productPage,variantProduct,variantGroupId,catalogueSort,parentCatalogueSort,products,search};
   settingsDrawerId=drawer.id;settingsAdapter=candidate;
  }
  try{await loadWorkspacePreferences();}catch(error){settingsDrawerId=previousId;settingsAdapter=previousAdapter;centralSettingsDrawerId=previousCentralDrawerId;throw error;}
  formValues=formValues.ticket?{ticket:formValues.ticket}:{};formDirty=Object.keys(formValues).length>0;
  configuration=null;configurationId=null;notice='Configurando '+(scope.stores.find(row=>row.id===drawer.storeId)?.name||'la tienda')+' · '+drawer.name+'.'+(session?' El puesto de venta se conserva.':'');
 }
 async function restoreSaleSettings(){
  if(!settingsDrawerId)return;
  if(((nativePromotion.hasDraft()||nativeCheckout.hasDraft())||nativeLoyalty.hasDraft()||ticketBranding.hasDraft()||Object.keys(formValues).some(key=>key!=='ticket'))&&!await askCurrent('¿Volver a la venta y descartar los ajustes sin guardar?',{acceptLabel:'Volver a la venta'}))return;
  const previousId=settingsDrawerId,previousAdapter=settingsAdapter;
  settingsDrawerId='';settingsAdapter=null;
  try{await loadWorkspacePreferences();}catch(error){settingsDrawerId=previousId;settingsAdapter=previousAdapter;throw error;}
  formValues=formValues.ticket?{ticket:formValues.ticket}:{};formDirty=Object.keys(formValues).length>0;
  if(saleCatalogueBeforeSettings){({categoryId,productPage,variantProduct,variantGroupId,catalogueSort,parentCatalogueSort,products,search}=saleCatalogueBeforeSettings);saleCatalogueBeforeSettings=null;}
  configuration=null;configurationId=null;
 }
 function referenceSettingsScopeHtml(){
  const scope=allConfigScope(),drawer=settingsDrawer()||scope.drawers[0],storeId=drawer?.storeId;
  return `<div class="tpv-settings-scope"><label><small>TIENDA QUE CONFIGURAS</small><select data-tpv-settings-store aria-label="Tienda que configuras" ${!live()&&!central()?'disabled':''}>${scope.stores.map(row=>`<option value="${esc(row.id)}" ${row.id===storeId?'selected':''}>${esc(row.name)}</option>`).join('')}</select></label><div class="tpv-scope-field"><div class="tpv-setting-label"><label for="tpv-settings-drawer">Caja</label><details class="tpv-info-help" name="tpv-settings-help"><summary aria-label="Ayuda: ámbito de la configuración">i</summary><div role="note">${settingsDrawerId?'La venta sigue en su tienda y caja originales. ':''}Los ajustes personales se guardan para tu cuenta y esta caja. Los ajustes compartidos se identifican en cada apartado.</div></details></div><select id="tpv-settings-drawer" data-tpv-settings-drawer aria-label="Caja que configuras" ${!live()&&!central()?'disabled':''}>${scope.drawers.filter(row=>row.storeId===storeId).map(row=>`<option value="${esc(row.id)}" ${row.id===drawer?.id?'selected':''}>${esc(row.name)}</option>`).join('')}</select></div></div>`;
 }
 function barcodeSettingsHtml(compact=false){
  if(!barcodeRules)return '';
  const editing=canStock()&&settingsDrawer()?.canReconcile===true,values=formValues['barcode-settings']?barcodeOptionsFromForm(new Map(Object.entries(formValues['barcode-settings']))):barcodeRules;
  return `<form data-tpv-form="barcode-settings"><h4>Códigos de la tienda</h4>${compact?`<input type="hidden" name="barcodeField" value="${esc(values.field)}"><label class="tpv-check"><input type="checkbox" name="barcodeGeneratorEnabled" ${values.generatorEnabled?'checked':''} ${editing?'':'disabled'}> Activar generación de códigos faltantes</label>`:barcodeOptionsHtml(values,editing)}<button type="submit" class="btn primary" ${editing?'':'disabled'}>Guardar configuración de códigos</button></form>`;
 }
 function referenceConnectedSettingsHtml(){
  if(central()&&referenceSection==='General')return canAssign()&&readConfiguration?`<section class="tpv-settings-card" data-tpv-web-setup><h4>Web vinculada al TPV</h4><p>Prepara una vez cada web y asigna sus establecimientos, cajas y operadores. Usa esta configuración también al conectar futuras tiendas.</p>${button('assign','Configurar web, caja y operadores','secondary')}</section>`:'';
  if(!live()&&!(central()&&referenceSection==='Interfaz')&&referenceSection!=='Personalización')return '';
  const policyDraft=group=>formValues['reference-policy']?.policyGroups?.includes(group)?new Map(Object.entries(formValues['reference-policy'])):null;
  const policy=(groups,body)=>groups.length?`<form data-tpv-form="reference-policy">${groups.map(group=>`<input type="hidden" name="policyGroups" value="${group}">`).join('')}${body}<footer class="tpv-setting-actions"><button type="submit" class="btn primary">Guardar ajustes del puesto</button></footer></form>`:'';
  const admin=()=>canAssign()&&readConfiguration?`<section class="tpv-settings-access"><h4>Accesos de caja por usuario</h4><p>Selecciona la tienda y la caja. Indica quién puede vender, abrir o arquear y cerrar.</p>${configuration?configurationHtml():configurationLoading?'<p class="small muted" role="status">Cargando tiendas, cajas y usuarios…</p>':button('assign','Cargar tiendas, cajas y usuarios')}</section>`:'';
  switch(referenceSection){
   case 'General':return `<div class="tpv-general-connected">`+`<section class="tpv-setting-facts tpv-setting-row tpv-setting-row-control"><div class="tpv-setting-label"><h4>Moneda del mostrador</h4><details class="tpv-info-help" name="tpv-settings-help"><summary aria-label="Ayuda: moneda del mostrador">i</summary><div role="note">Los precios, cobros y arqueos de este mostrador se registran en euros. El TPV todavía no admite otras monedas.</div></details></div><strong>Euro · EUR</strong></section>`+policy([...(can('edit')?['lineOptions']:[]),...(canSell()?['parking']:[])],(can('edit')?lineOptionsHtml(policyDraft('lineOptions')?lineOptionsFromForm(policyDraft('lineOptions')):priceRules,true,{showNote:false}):'')+(canSell()?parkingOptionsHtml(policyDraft('parking')?parkingOptionsFromForm(policyDraft('parking')):parkingRules,true):''))+(catalogueTaxChange&&canEditProductTax()?taxPreferenceHtml(formValues['tax-preference']?{allowTaxChanges:formValues['tax-preference'].allowTaxChanges==='on'}:taxRules,true):'')+(operatorSettingsStore?operatorSettingsHtml(operatorRules,canAssign(),formValues['operator-settings']):'')+(adapter?.operatorSwitchPolicy?operatorSwitchPolicyHtml(operatorAuthRules,canAssign(),formValues['operator-auth-settings']):'')+(menuLinksStore?menuLinksHtml(customMenuLinks,formValues['menu-links']):'')+`</div>`;
   case 'Ticket':return (numbering?receiptSeriesHtml(numbering,can('edit'),formValues['receipt-series']):'')+(canAssign()?nativeLoyalty.html().replace('data-setup-ticket-loyalty','data-setup-ticket-loyalty data-native-loyalty')+nativePromotion.html().replace('data-setup-ticket-promotion','data-setup-ticket-promotion data-native-promotion'):'');
   case 'Caja':return `<section class="tpv-setting-facts"><h4>Control de caja</h4><label class="tpv-check"><input type="checkbox" checked disabled> Caja abierta obligatoria para vender</label><p>Cada venta y movimiento queda vinculado a su tienda, caja y operador. Esta comprobación siempre está activa.</p></section>`+policy(['cash'],cashOptionsHtml(policyDraft('cash')?{denominations:(formValues['reference-policy'].cashDenominations||[]).map(Number)}:cashStyle))+admin()+(cashVisibilityStore?cashVisibilityHtml(cashVisibilityRules,canAssign(),formValues['cash-visibility']):'')+paymentSettingsHtml(drawerPayments,canAssign(),formValues['payment-settings']);
   case 'Estados y formas de pago':return (canAssign()?nativeCheckout.html().replace('data-setup-checkout-rules','data-setup-checkout-rules data-native-checkout'):'')+paymentSettingsHtml(drawerPayments,canAssign(),formValues['payment-settings']);
   case 'Permisos':return admin()+(adapter?.actionPolicy?sensitiveSettingsHtml(sensitiveRules,canAssign(),formValues['sensitive-settings']):'');
   case 'Funciones especiales':return nativeOrderNoticeForm()+(can('edit')?policy(['lineOptions'],lineOptionsHtml(policyDraft('lineOptions')?lineOptionsFromForm(policyDraft('lineOptions')):priceRules,true,{showPrice:false,showName:false})):'')+(signaturePolicyStore?signatureOptionsHtml(signatureRules,canSignatureSettings(),formValues['signature-policy']):'')+(onOnlineOrders&&canOnlineOrders()?`<section><h4>Avisos de pedidos online</h4>${button('online-orders','Abrir avisos de pedidos')}</section>`:'')+barcodeSettingsHtml(true);
   case 'Interfaz':return (central()||settingsSource().workspaceOptions?canAssign():canSell())?policy(['stockPolicy'],stockPolicyHtml(policyDraft('stockPolicy')?stockPolicyFromForm(policyDraft('stockPolicy'),{central:central()||Boolean(settingsSource().workspaceOptions)}):stockRules,true,{central:central()||Boolean(settingsSource().workspaceOptions)})):'';
   case 'Devoluciones':return returnPolicyStore?returnPolicyHtml(returnRules,canReturnPolicy(),formValues['return-policy']):'';
   case 'Personalización':return `<section><h4>Apariencia compartida con Central</h4><p>El TPV utiliza tus colores, tipografía, bordes y formas de Totus Central. Cambia el estilo desde la configuración común para mantener un entorno coherente.</p>${onAppearance&&canAppearance()?button('central-appearance','Abrir apariencia de Central'):'<p>Tu cuenta no tiene acceso a la configuración de apariencia.</p>'}</section>`;
   case 'Clientes':return customerSettingsStore?customerOptionsHtml(customerRules,canAssign(),formValues['customer-settings']):'';
   case 'Presupuestos':return budgetSettingsStore?budgetOptionsHtml(budgetRules,canAssign(),formValues['budget-settings']):'';
   case 'Códigos barras':return barcodeRules?barcodeSettingsHtml()+`<section><h4>Generación y etiquetas</h4><p>Los códigos existentes se conservan. El generador revisa productos y variantes antes de escribir y permite recuperar un trabajo interrumpido.</p>${!settingsDrawerId||settingsDrawerId===(session?.drawerId||selectedDrawer)?button('barcodes','Abrir generación y etiquetas'):'<p>La configuración de esta tienda está lista. Para generar sus códigos, entra en su puesto de venta y abre Códigos de barras desde Más acciones.</p>'}</section>`:'';
   default:return '';
  }
 }
 function settingsHtml(){const draftView=formValues.preferences?.viewMode||catalogueView,draftCategory=Number(formValues.preferences?.initialCategoryId??initialCategoryId);return `<section class="card card-pad tpv-settings"><h3>Configuración de TotusTPV</h3><form data-tpv-form="preferences"><h4>Mostrador · tu cuenta y esta caja</h4><label>Vista al iniciar<select name="viewMode">${[['grid','Fotos'],['compact','Compacta'],['list','Lista'],['table','Tabla']].map(([id,label])=>`<option value="${id}" ${id===draftView?'selected':''}>${label}</option>`).join('')}</select></label><label>Categoría al iniciar<select name="initialCategoryId"><option value="0">Todas las categorías</option>${categories.map(c=>`<option value="${c.id}" ${c.id===draftCategory?'selected':''}>${esc(c.label)}</option>`).join('')}</select></label><fieldset><legend>Artículos y ticket</legend>${displayPreferencesHtml(formValues.preferences?displayPreferencesFromForm(new Map(Object.entries(formValues.preferences))):displayOptions)}</fieldset>${searchPreferencesHtml(formValues.preferences?searchSettingsDraft():searchOptions)}${cataloguePreferencesHtml(formValues.preferences?cataloguePreferencesFromForm(new Map(Object.entries(formValues.preferences))):catalogueOptions,categories)}${lineOptionsHtml(formValues.preferences?lineOptionsFromForm(new Map(Object.entries(formValues.preferences))):priceRules,can('edit'))}${parkingOptionsHtml(formValues.preferences&&canSell()?parkingOptionsFromForm(new Map(Object.entries(formValues.preferences))):parkingRules,canSell())}${stockPolicyHtml(formValues.preferences&&canSell()?stockPolicyFromForm(new Map(Object.entries(formValues.preferences))):stockRules,canSell())}${receiptOptionsHtml(receiptSettingsDraft())}${cashOptionsHtml(cashSettingsDraft())}${customerDisplayOptionsHtml(formValues.preferences?customerDisplayOptionsFromForm(new Map(Object.entries(formValues.preferences))):customerScreenOptions)}<section class="tpv-receipt-preview" aria-label="Vista previa del justificante"><h4>Vista previa</h4><div data-tpv-receipt-preview>${receiptPreviewHtml(receiptSettingsDraft())}</div><details data-tpv-gift-preview-shell ${receiptSettingsDraft().showGiftDiscounts?'open':''}><summary>Vista previa del ticket regalo</summary><div data-tpv-gift-preview>${giftReceiptPreviewHtml(receiptSettingsDraft())}</div></details></section><p class="small muted">Se guarda en tu cuenta de Central y se recupera en otros ordenadores. Las columnas de la vista Tabla se configuran desde su propio botón Columnas.</p><button class="btn primary" type="submit">Guardar mostrador</button></form>${numbering?receiptSeriesHtml(numbering,can('edit'),formValues['receipt-series']):''}${budgetSettingsStore?budgetOptionsHtml(budgetRules,canAssign(),formValues['budget-settings']):''}${customerSettingsStore?customerOptionsHtml(customerRules,canAssign(),formValues['customer-settings']):''}${menuLinksStore?menuLinksHtml(customMenuLinks,formValues['menu-links']):''}${operatorSettingsStore?operatorSettingsHtml(operatorRules,canAssign(),formValues['operator-settings']):''}${adapter?.actionPolicy?sensitiveSettingsHtml(sensitiveRules,canAssign(),formValues['sensitive-settings']):''}${adapter?.operatorSwitchPolicy?operatorSwitchPolicyHtml(operatorAuthRules,canAssign(),formValues['operator-auth-settings']):''}${cashVisibilityStore?cashVisibilityHtml(cashVisibilityRules,canAssign(),formValues['cash-visibility']):''}${returnPolicyStore?returnPolicyHtml(returnRules,canReturnPolicy(),formValues['return-policy']):''}${signaturePolicyStore?signatureOptionsHtml(signatureRules,canSignatureSettings(),formValues['signature-policy']):''}${onOnlineOrders&&canOnlineOrders()?`<section class="tpv-order-notices"><h4>Avisos de pedidos online</h4><p>Consulta los avisos y la detección automática de Central. Puedes revisar un aviso sin perder el ticket que estás preparando.</p>${button('online-orders','Abrir avisos de pedidos')}</section>`:''}${canAssign()&&readConfiguration?`<div class="tpv-settings-admin"><h4>Puestos y operadores</h4><p>Asigna establecimientos, cajas y medios de cobro a los usuarios de Central.</p>${button('assign','Configurar puesto y operadores')}</div>`:''}</section>`;}
 function effectiveReceiptStyle(){return {...receiptStyle,showTaxBreakdown:displayOptions.showTaxBreakdown,logoData:ticketBranding.savedLogo()};}
 function receiptSettingsDraft(){return {...(formValues.preferences?receiptOptionsFromForm(new Map(Object.entries(formValues.preferences)),receiptStyle):receiptStyle),showTaxBreakdown:formValues.preferences?formValues.preferences.showTaxBreakdown==='on':displayOptions.showTaxBreakdown};}
 function cashSettingsDraft(){const selected=formValues.preferences?.cashDenominations;return selected===undefined?cashStyle:{denominations:(Array.isArray(selected)?selected:[selected]).map(Number)};}
 function receiptSettingsPreviews(options=null){
  if(!options){
   let current=receiptStyle;
   try{current=applyReferencePreferences({receipt:receiptStyle},Object.entries(formValues['reference-preferences']||{}).filter(([id])=>REFERENCE_PREFERENCE_FIELDS[id]?.group==='receipt')).receipt;}catch{}
   options={...current,showTaxBreakdown:displayOptions.showTaxBreakdown,logoData:ticketBranding.logoData()};
  }
  const merchant=allConfigScope().stores.find(row=>row.id===settingsDrawer()?.storeId)||{};
  const source=receiptPreviewSource?.drawerId===settingsDrawer()?.id?receiptPreviewSource:null;
  return {
   realPreview:!!source,realGiftPreview:!!source?.gift,realReturnPreview:!!source?.refund,canRealPreview:!!settingsSource()?.orders&&typeof settingsSource()?.document==='function',
   preview:receiptPaperPreview(options,{document:source?.receipt,sampleProduct:true,merchant}),
   giftPreview:receiptPaperPreview(options,{kind:'gift',document:source?.gift,sampleProduct:true,merchant}),
   returnPreview:receiptPaperPreview(options,{kind:'credit-note',document:source?.refund,sampleProduct:true,merchant}),
   closePreview:cashClosePaperPreview(options,getCloseTicketOptions(),{merchant}),
   previewOptions:options
  };
 }
 async function ticketDocument(source,args,drawerId){
  const document=await source.document(args);
  if(!readTicketOperator||!drawerId||document?.mime==='application/pdf'||!document?.existing_document||(typeof document.operator_name==='string'&&document.operator_name.trim()&&document.operator_name.trim()!=='Operador'))return document;
  try{
   const operator=await readTicketOperator(drawerId,args.saleId);
   return typeof operator==='string'&&operator.trim()?{...document,operator_name:operator}:document;
  }catch{return document;}
 }
 async function thermalReturn(source,saleId,refundId,drawerId,receiptDocument){
  if(source.mode!=='qa'||!readThermalReturn)return ticketDocument(source,{saleId,refundId,kind:'credit-note'},drawerId);
  const data=await readThermalReturn(drawerId,saleId,refundId);
  const original=receiptDocument||await ticketDocument(source,{saleId,kind:'receipt'},drawerId);
  return thermalReturnDocument(original,data,refundId);
 }
 function updateReceiptPreview(target){
  if(target.form?.dataset.tpvForm==='reference-preferences'&&referenceSection==='Ticket'){
   const preview=host?.querySelector('[data-tpv-reference-preview]'),feedback=host?.querySelector('[data-tpv-reference-preview-feedback]');
   try{const next=applyReferencePreferences({viewMode:catalogueView,initialCategoryId,display:displayOptions,receipt:receiptStyle,customerDisplay:customerScreenOptions,search:searchOptions,catalogue:catalogueOptions},Array.from(new FormData(target.form)));
    const views=receiptSettingsPreviews({...next.receipt,showTaxBreakdown:next.display.showTaxBreakdown,logoData:ticketBranding.logoData()});
    const heading=host?.querySelector('.tpv-settings-ticket-preview h5');if(heading)heading.textContent=`Vista previa de impresión · ${next.receipt.paperMm} mm`;
    if(preview)preview.innerHTML=views.preview;
    const gift=host.querySelector('[data-tpv-gift-preview]'),refund=host.querySelector('[data-tpv-return-preview]'),closePrev=host.querySelector('[data-tpv-close-preview]');
    if(gift)gift.innerHTML=views.giftPreview;
    if(refund)refund.innerHTML=views.returnPreview;
    if(closePrev)closePrev.innerHTML=views.closePreview;
    if(feedback)feedback.textContent='Vista previa actualizada · guarda para conservar los cambios.';
   }catch(error){if(feedback)feedback.textContent=error.message;}return;
  }
  if(!target.name?.startsWith('receipt-')&&target.name!=='showTaxBreakdown')return;
  const options={...receiptOptionsFromForm(new FormData(target.form),receiptStyle),showTaxBreakdown:new FormData(target.form).get('showTaxBreakdown')==='on'},preview=host?.querySelector('[data-tpv-receipt-preview]'),giftPreview=host?.querySelector('[data-tpv-gift-preview]');if(preview)preview.innerHTML=receiptPreviewHtml(options);if(giftPreview)giftPreview.innerHTML=giftReceiptPreviewHtml(options);if(target.name==='receipt-showGiftDiscounts'){const shell=host?.querySelector('[data-tpv-gift-preview-shell]');if(shell)shell.open=options.showGiftDiscounts;}}
 function entryWorkstationsHtml(){
  if(entryLoading&&!entryChoices)return '<p class="tpv-entry-loading" role="status">Consultando tiendas y cajas disponibles…</p>';
  const liveCtx=entryChoices?.live||null,centralCtx=entryChoices?.central||null;
  const blocks=[];
  const pushStores=(ctx,mode,badgeLabel)=>{
   if(!ctx?.stores?.length||!ctx?.drawers?.length)return;
   const openIds=new Set((ctx.sessions||[]).filter(s=>s.status==='open').map(s=>s.drawerId));
   for(const s of ctx.stores){
    const drawers=ctx.drawers.filter(d=>d.storeId===s.id);
    if(!drawers.length)continue;
    blocks.push({mode,store:s,drawers,openIds,badgeLabel});
   }
  };
  pushStores(liveCtx,'live','Web conectada');
  const liveStoreIds=new Set(blocks.map(b=>b.store.id));
  if(centralCtx){
   const filtered={...centralCtx,stores:centralCtx.stores.filter(s=>!liveStoreIds.has(s.id))};
   pushStores(filtered,'central','Solo Central');
   const openCentralSessions=new Map((centralCtx.sessions||[]).filter(s=>s.status==='open').map(s=>[s.drawerId,s]));
   for(const s of centralCtx.stores||[]){
    if(!liveStoreIds.has(s.id))continue;
    const drawers=(centralCtx.drawers||[]).filter(d=>d.storeId===s.id&&openCentralSessions.has(d.id));
    if(!drawers.length)continue;
    blocks.push({mode:'central',store:s,drawers,openIds:new Set(drawers.map(d=>d.id)),sessionsByDrawer:openCentralSessions,badgeLabel:'Sesión local abierta'});
   }
  }
  if(!blocks.length){
   return `<div class="tpv-entry-primary"><span class="tpv-entry-symbol" aria-hidden="true">${workstationIcon('drawer')}</span><div><h4>Tu tienda y tu caja</h4><p>Selecciona tu puesto o recupera la caja que dejaste abierta.</p></div><div class="inline-actions">${createLiveAdapter?button('live',failure?'Volver a intentar':'Seleccionar puesto','primary'):''}${createCentralLocalAdapter?button('central-local','Tiendas de Central','secondary'):''}</div></div>`;
  }
  return `<div class="tpv-entry-stores">${blocks.map(b=>`<article class="tpv-entry-store-card"><header><div><h4>${esc(b.store.name)}</h4><span class="tpv-entry-badge ${b.mode==='live'?'is-web':'is-central'}">${esc(b.badgeLabel)}</span></div></header><div class="tpv-entry-drawers">${b.drawers.map(d=>{const isOpen=b.openIds.has(d.id),openSess=b.sessionsByDrawer?.get(d.id);return `<button type="button" class="btn ${isOpen?'primary':'secondary'} tpv-entry-drawer-btn" data-tpv-direct-mode="${b.mode}" data-tpv-direct-store="${esc(b.store.id)}" data-tpv-direct-drawer="${esc(d.id)}" ${openSess?`data-tpv-direct-session="${esc(openSess.id)}"`:''}><strong>${esc(d.name)}</strong><small>${openSess?`Sesión abierta · ${esc(formatMadridDateTime(openSess.openedAt))}`:isOpen?'Caja abierta':'Abrir caja'}</small></button>`;}).join('')}</div></article>`).join('')}</div>`;
 }
 async function openSettingsFromEntry(section){if(!entryChoices)await loadEntryChoices();if(!adapter||!context){await openLive(false);if((!adapter||!context)&&createCentralLocalAdapter)await openLive(false,createCentralLocalAdapter);if(!adapter||!context){adapter=bindAdapter(createLiveAdapter());context=discoverWorkstations(await adapter.context(),await generalSetupInvoke('totus_tpv_general_setup_context',{}),identity());}}workstationOpen=false;referenceSection=section;tab='settings';notice='';}
 async function loadEntryChoices(){
  if(entryLoading||!host||!allowed()||mountedActor!==identity()||(adapter&&context))return;
  entryLoading=true;render();
  const run=generation,owner=identity();
  try{
   const [liveRes,centralRes,setupRes]=await Promise.allSettled([
    createLiveAdapter?bindAdapter(createLiveAdapter()).context():Promise.resolve(null),
    createCentralLocalAdapter?bindAdapter(createCentralLocalAdapter()).context():Promise.resolve(null),
    canAssign()&&generalSetupInvoke?generalSetupInvoke('totus_tpv_general_setup_context',{}):Promise.resolve(null)
   ]);
   if(run!==generation||owner!==identity()||!host||(adapter&&context))return;
   const rawCentral=centralRes.status==='fulfilled'?centralRes.value:null;
   const enrichedCentral=rawCentral&&setupRes.status==='fulfilled'&&setupRes.value?discoverWorkstations(rawCentral,setupRes.value,identity()):rawCentral;
   entryChoices={
    live:liveRes.status==='fulfilled'?liveRes.value:null,
    central:enrichedCentral
   };
  }finally{
   if(run===generation&&owner===identity()&&host){entryLoading=false;if(!adapter||!context)render();}
  }
 }
 async function openDirectWorkstation(mode,storeId,drawerId,{keepTab=false,sessionId=null,recoveryOnly=false}={}){
  const factory=mode==='central'?createCentralLocalAdapter:createLiveAdapter;
  if(!factory)return;
  if(settingsDrawerId){await restoreSaleSettings();if(settingsDrawerId)return;}
  const candidate=bindAdapter(factory()),observed=await candidate.context();
  const drawer=observed.drawers?.find(d=>d.id===drawerId&&d.storeId===storeId);
  if(!drawer)throw Error('Esta caja ya no está disponible para tu usuario.');
  const openSession=sessionId?(observed.sessions?.find(s=>s.id===sessionId&&s.status==='open'&&s.storeId===storeId&&s.drawerId===drawerId)||null):(observed.sessions?.find(s=>s.drawerId===drawerId&&s.status==='open')||null);
  if(sessionId&&!openSession)throw Error('Esta sesión ya no está abierta o no corresponde a la tienda y caja seleccionadas.');
  const recovery=Boolean(recoveryOnly||(mode==='central'&&sessionId));
  const targetTab=keepTab?tab:(recovery||sessionId)?'session':'sale';
  notice='';tab=targetTab;reportsReturnTab=targetTab==='reports'?'reference-actions':targetTab;settingsDrawerId='';settingsAdapter=null;saleCatalogueBeforeSettings=null;centralSettingsDrawerId='';configuration=null;configurationId=null;setup=null;workstationOpen=false;closedSessionTarget=null;cashRecoveryOnly=recovery;reports.reset();customers.reset();
  adapter=candidate;context=observed;session=openSession;selectedStore=storeId;selectedDrawer=drawerId;
  if(session)await adapter.selectSession(session);
  else await adapter.selectWorkstation({storeId,drawerId});
  await loadWorkspacePreferences();
  if(targetTab==='history'){
   history=session?await adapter.history({sessionId:session.id}):(central()?await adapter.history():await adapter.orders());
   orderLookup='';orderDateFrom='';orderDateTo='';
   notice=session?'':'Historial: últimos 100 pedidos confirmados de esta tienda.';
   focusOrderLookup=true;void ensureHistoryCatalog();
   return;
  }
  if(targetTab==='session'&&session){await loadSessionSummary();return;}
  if(session&&targetTab==='sale'){
   const run=generation,owner=identity(),openId=session.id;
   const localPending=typeof adapter.pendingLocalSale==='function'?await adapter.pendingLocalSale():null;
   if(localPending){
    try{await recover(localPending);}catch(error){failure=error?.message||'No se pudo recuperar la operación pendiente. Puedes abrir un nuevo ticket.';await reloadProducts().catch(()=>{});}
   }else{
    await reloadProducts();
    if(adapter.pendingSale){
     void adapter.pendingSale().then(pending=>{
      if(!pending||run!==generation||owner!==identity()||!host||!allowed()||session?.id!==openId)return;
      if(lines.length||payment||receipt||tab!=='sale')return;
      void work(async()=>{try{await recover(pending);}catch(error){failure=error?.message||'No se pudo recuperar la operación pendiente. Puedes abrir un nuevo ticket.';}});
     }).catch(()=>{});
    }
   }
  }
  setup=null;if(session)onlineSyncRequested=true;
 }
 async function openExactSessionTarget(target){
  if(!target?.sessionId||!target?.storeId||!target?.drawerId)throw Error('Falta la identificación completa de la sesión (tienda, caja y sesión).');
  const [liveRes,centralRes]=await Promise.allSettled([
   createLiveAdapter?bindAdapter(createLiveAdapter()).context():Promise.resolve(null),
   createCentralLocalAdapter?bindAdapter(createCentralLocalAdapter()).context():Promise.resolve(null)
  ]);
  const liveCtx=liveRes.status==='fulfilled'?liveRes.value:null;
  const centralCtx=centralRes.status==='fulfilled'?centralRes.value:null;
  const centralOpen=centralCtx?.sessions?.find(s=>s.id===target.sessionId&&s.status==='open'&&s.storeId===target.storeId&&s.drawerId===target.drawerId);
  if(centralOpen){
   await openDirectWorkstation('central',centralOpen.storeId,centralOpen.drawerId,{keepTab:false,sessionId:centralOpen.id,recoveryOnly:true});
   return;
  }
  const liveOpen=liveCtx?.sessions?.find(s=>s.id===target.sessionId&&s.status==='open'&&s.storeId===target.storeId&&s.drawerId===target.drawerId);
  if(liveOpen){
   await openDirectWorkstation('live',liveOpen.storeId,liveOpen.drawerId,{keepTab:false,sessionId:liveOpen.id,recoveryOnly:Boolean(target.recoveryOnly)});
   return;
  }
  if(!readCashSessionReport){
   if(liveRes.status==='rejected')throw liveRes.reason;
   if(centralRes.status==='rejected')throw centralRes.reason;
   throw Error('Esta sesión no está disponible para tu cuenta.');
  }
  const report=await readCashSessionReport({storeId:target.storeId,drawerId:target.drawerId,sessionId:target.sessionId});
  if(!report||report.sessionId!==target.sessionId||report.storeId!==target.storeId||report.drawerId!==target.drawerId){
   throw Error('La sesión consultada no coincide con la tienda y caja seleccionadas.');
  }
  const chosenMode=report.environment==='central'?'central':'live';
  const chosenRes=chosenMode==='central'?centralRes:liveRes;
  if(chosenRes.status==='rejected')throw chosenRes.reason;
  const chosenCtx=chosenRes.value;
  const chosenDrawer=chosenCtx?.drawers?.find(d=>d.storeId===target.storeId&&d.id===target.drawerId);
  if(!chosenDrawer)throw Error('Esta sesión no está disponible para tu cuenta.');
  const otherOpen=Boolean([...(liveCtx?.sessions||[]),...(centralCtx?.sessions||[])].some(s=>s.drawerId===target.drawerId&&s.status==='open'&&s.id!==report.sessionId));
  const candidate=bindAdapter((chosenMode==='central'?createCentralLocalAdapter:createLiveAdapter)());
  await candidate.context();
  await candidate.selectWorkstation({storeId:target.storeId,drawerId:target.drawerId});
  notice='';failure='';tab='session';reportsReturnTab='session';settingsDrawerId='';settingsAdapter=null;saleCatalogueBeforeSettings=null;centralSettingsDrawerId='';configuration=null;configurationId=null;setup=null;workstationOpen=false;cashRecoveryOnly=true;reports.reset();customers.reset();
  adapter=candidate;context=chosenCtx;session=null;selectedStore=target.storeId;selectedDrawer=target.drawerId;
  closedSessionTarget={...report,mode:chosenMode,storeId:target.storeId,drawerId:target.drawerId,otherOpenSession:otherOpen};
  await loadWorkspacePreferences();
 }
 function configurationConnectionHtml(){const choices=configuration?.connections;if(!Array.isArray(choices)||choices.length<2)return '';return `<label style="grid-column:1 / -1;display:block;width:100%">Web conectada<select data-tpv-config-connection aria-label="Web conectada" style="width:100%;max-width:100%"><option value="" ${!configuration.connectionId?'selected':''} disabled>Selecciona la web para este puesto</option>${choices.map(row=>`<option value="${esc(row.connectionId)}" ${row.connectionId===configuration.connectionId?'selected':''}>${esc(row.name)} · ${esc(row.origin)}</option>`).join('')}</select></label>`;}
 function configurationHtml(){if(configuration?.mode==='connect-website')return `<section class="tpv-configuration tpv-connection-empty"><span class="tpv-connection-symbol" aria-hidden="true">${workstationIcon('store')}</span><h4>Conecta tu primera web</h4><p>Añade y verifica la conexión de tu tienda en Central. Después podrás elegirla aquí y asignar las cajas y personas que van a trabajar con ella.</p><ol><li>Conecta la web con su API.</li><li>Comprueba que su conexión esté verificada.</li><li>Vuelve aquí para preparar el puesto.</li></ol><div class="inline-actions">${onConfigure&&canConfigure()?button('configure','Abrir conexiones','primary'):''}${button('refresh-configuration','Ya está conectada · actualizar')}${button('cancel-configuration','Volver')}</div></section>`;if(configuration?.mode==='register-target')return `<section class="tpv-configuration"><h4>Preparar esta web para TotusTPV</h4>${configurationConnectionHtml()}<p><strong>${esc(configuration.origin)}</strong></p><p>La conexión está verificada en Central. El siguiente paso la registra para preparar sus tiendas, cajas y usuarios. Después se comprobará la compatibilidad del conector antes de permitir ventas.</p><p class="small muted">Este paso no crea pedidos ni copia credenciales. Las webs actuales de producción permanecen protegidas.</p><div class="inline-actions">${button('register-target','Preparar esta web','primary')}${button('cancel-configuration','Cancelar')}</div></section>`;if(configuration?.mode==='choose-connection')return `<section class="tpv-configuration"><h4>Configurar tienda y caja</h4><p>Selecciona la web con la que trabajará este puesto.</p>${configurationConnectionHtml()}${button('cancel-configuration','Cancelar')}</section>`;if(accessBatch.isOpen())return accessBatch.html();if(accessPanel.isEditing())return accessPanel.html();const c=configuration,store=c.stores.some(row=>row.id===formValues.configure?.store)?formValues.configure.store:c.stores[0]?.id,
  drawers=c.drawers.filter(row=>row.store_id===store);
  return `<form data-tpv-form="configure" class="tpv-configuration"><h4>Asignar tienda y caja</h4>${configurationConnectionHtml()}<p>${esc(c.origin)} · conexión verificada, revisión ${c.revision}. Selecciona establecimientos y usuarios ya registrados en Central.</p>
   <div class="inline-actions">${drawerManagement()?`<a class="btn" href="${esc(drawerManagement())}" target="_blank" rel="noopener">Crear y gestionar cajas ↗</a>`:''}${button('refresh-configuration','Actualizar tiendas y cajas')}</div><p class="small muted">La gestión se abre en otra pestaña. Al volver, actualiza esta lista para ver las cajas guardadas. Tus selecciones y el ticket se conservan.</p>
   <label>Establecimiento<select name="store" data-tpv-config-store required>${c.stores.map(row=>`<option value="${esc(row.id)}" ${row.id===store?'selected':''}>${esc(row.name)}</option>`).join('')}</select></label>
   <label>Caja<select name="drawer" required ${drawers.length?'':'disabled'}>${drawers.length?'':'<option value="">Todavía no hay cajas en este establecimiento</option>'}${drawers.map(row=>`<option value="${esc(row.id)}" ${row.id===formValues.configure?.drawer?'selected':''}>${esc(row.name)}</option>`).join('')}</select></label>
   ${!c.stores.length?'<p class="note" role="status">Crea primero un establecimiento y su caja desde Crear y gestionar cajas. Después pulsa Actualizar tiendas y cajas.</p>':!drawers.length?'<p class="note" role="status">Este establecimiento todavía no tiene cajas. Crea una caja y actualiza esta lista para poder asignarla.</p>':''}
   <label>Operador<select name="operator" required>${c.operators.map(row=>`<option value="${esc(row.id)}" ${row.id===(formValues.configure?.operator||c.actorId)?'selected':''}>${esc(row.full_name||row.id)}</option>`).join('')}</select></label>
   <label>Tienda nativa de PrestaShop<input name="shop" type="number" min="1" step="1" required value="${esc(formValues.configure?.shop||'1')}"></label>
   <fieldset><legend>Medios de cobro · efectivo y tarjeta incluidos</legend>${['bizum','transfer','cheque'].map(method=>`<label class="tpv-check"><input name="${method}" type="checkbox" ${formValues.configure?.[method]==='on'?'checked':''}> Habilitar ${paymentLabel(method)} confirmado por el cajero</label>`).join('')}<small>Habilita sólo medios que utilice el establecimiento. Un pago pendiente de recibir no se registra como cobrado.</small></fieldset>
   <label>Uso del mostrador<select name="role"><option value="sell">Vender y consultar pedidos</option><option value="view" ${formValues.configure?.role==='view'?'selected':''}>Consultar pedidos</option></select></label>
   <label class="tpv-check"><input name="cashAccess" type="checkbox" ${!formValues.configure||formValues.configure.cashAccess==='on'?'checked':''}> Permitir abrir, gestionar efectivo y cerrar caja</label>
   <label class="tpv-check"><input name="accepted" type="checkbox" required> Preparar el perfil de pruebas y asignar los permisos seleccionados. Se crearán únicamente los datos auxiliares de mostrador que falten en preproducción.</label>
   <div class="inline-actions"><button class="btn primary" type="submit" ${busy||!drawers.length||!c.operators.length?'disabled':''}>Preparar y asignar puesto</button>${button('cancel-configuration','Cancelar')}</div>
   <small>Requiere la capacidad nativa de Totus y su permiso API en la web de pruebas. Este formulario no instala software ni modifica permisos de los demás módulos.</small></form>${accessPanel.html()}`;}
 function setupHtml(){return `<section class="tpv-setup" aria-label="Estado del puesto"><h4>Webs y cajas registradas</h4>
  ${setup.websites.map(row=>`<article><div><strong>${esc(row.websiteName)}</strong><small>${esc(row.origin||'Dirección de web no verificada')}</small></div>
   <div><span>${row.connectionVerified?'API verificada':'API pendiente de verificación'}</span><small>${esc(row.storeName||'Sin establecimiento asignado')}</small>
   <small>${row.storeId?(row.drawers.length?row.drawers.map(drawer=>esc(drawer.name)).join(' · '):'Sin cajas activas'):'Asigna primero su establecimiento en Conexiones.'}</small></div></article>`).join('')||'<p>No hay webs registradas disponibles para tu cuenta.</p>'}
  <p class="small muted">Esta consulta no habilita ventas. La asignación del operador, el circuito de pedido y la sesión de caja siguen pendientes de comprobar.</p>${canAssign()&&readConfiguration?button('assign','Preparar recorrido con esta web','primary'):''}</section>`;}
 function openingHtml(){if(live()&&!canOpenCash())return `<section class="card card-pad tpv-opening"><h3>Caja sin abrir</h3><p>Tu acceso no permite abrir esta caja. Puedes revisar pedidos e informes y actualizar las cajas para comprobar si una persona autorizada ya la ha abierto.</p>${button('refresh-workstation','Actualizar cajas')}</section>`;ensureLastDrawerClosing(selectedDrawer||context?.drawers?.[0]?.id);return `<section class="card card-pad tpv-opening"><header class="tpv-opening-heading"><span>${workstationIcon('drawer')}</span><div><small>EMPIEZA TU JORNADA</small><h3>${wording('Abre tu caja de práctica','Todo listo para abrir caja')}</h3><p>Revisa el puesto y cuenta el efectivo inicial.</p></div></header><div class="tpv-opening-context"><div><small>TIENDA</small><strong>${esc(context.stores.find(r=>r.id===(selectedStore||context.stores[0]?.id))?.name||'Selecciona la tienda')}</strong></div><div><small>CAJA</small><strong>${esc(context.drawers.find(r=>r.id===(selectedDrawer||context.drawers[0]?.id))?.name||'Selecciona la caja')}</strong></div><div><small>OPERADOR</small><strong>${esc(actor()?.full_name||'Tu cuenta de Central')}</strong></div>${button('show-workstation','Cambiar puesto')}</div>
  <form data-tpv-form="open"><label>Fondo inicial · €<input name="opening" inputmode="decimal" value="${esc(formValues.open?.opening??(live()||central()?'':'100,00'))}" required></label>${cashCountHtml('opening',cashStyle,formValues.open)}
  <div class="inline-actions"><button class="btn primary" type="submit" ${canOpenCash()?'':'disabled'}>${wording('Abrir caja de práctica','Abrir caja')}</button>${(live()||central())?button('history','Pedidos y devoluciones'):''}</div></form></section>`;}
 function previewBaseUnit(line){const local=currentBasketPreview(),index=lines.indexOf(line);if(!payment&&local&&index>=0)return local.units[index];return line.pricePending?null:line.unitCents;}
 function previewLineMicros(line,baseMicros){if(!Number.isSafeInteger(baseMicros))return null;if(!payment&&line.discountKind==='price'){try{const cents=inputCents(line.discountValue);return cents>=0?cents*10000:null;}catch{return null;}}if(!payment&&line.discountKind==='percent'){const raw=String(line.discountValue??'').trim().replace(',','.');if(raw==='')return baseMicros;const pct=Number(raw);return Number.isFinite(pct)&&pct>=0&&pct<=100?Math.max(0,Math.round(baseMicros*(1-pct/100))):null;}if(!payment&&line.discountKind==='amount'){const raw=String(line.discountValue??'').trim();if(raw==='')return baseMicros;try{return Math.max(0,baseMicros-inputCents(raw)*10000);}catch{return null;}}return baseMicros;}
 function previewUnit(line){const base=previewBaseUnit(line);if(!payment&&line.discountKind==='price'){try{const cents=inputCents(line.discountValue);return cents>=0?cents:null;}catch{return null;}}if(!payment&&line.discountKind==='percent'&&Number.isSafeInteger(base)){const raw=String(line.discountValue??'').trim().replace(',','.');if(raw==='')return base;const pct=Number(raw);return Number.isFinite(pct)&&pct>=0&&pct<=100?Math.max(0,Math.round(base*(1-pct/100))):null;}if(!payment&&line.discountKind==='amount'&&Number.isSafeInteger(base)){const raw=String(line.discountValue??'').trim();if(raw==='')return base;try{return Math.max(0,base-inputCents(raw));}catch{return null;}}return base;}
 let basketPreview=null,basketPriceRevision=0,basketPriceTimer=null;
 const basketPriceKey=()=>JSON.stringify([generation,identity(),session?.id,selectedCustomer,lines.map(l=>[l.productId,l.qty])]);
 function currentBasketPreview(){return basketPreview&&basketPreview.key===basketPriceKey()&&Date.now()<basketPreview.validUntil?basketPreview:null;}
 async function refreshBasketPrices(){
  if(!live()||payment)return;
  if(currentBasketPreview()&&lines.some(l=>l.discountKind&&l.discountKind!=='none')){reflectLineTotals();return;}
  const revision=++basketPriceRevision,key=basketPriceKey();basketPreview=null;clearTimeout(basketPriceTimer);
  const restoreKnownPrices=()=>{for(const line of lines)line.pricePending=!Number.isSafeInteger(line.unitCents);reflectLineTotals();};
  for(const line of lines)if(!Number.isSafeInteger(line.unitCents))line.pricePending=true;
  reflectLineTotals();
  if(!lines.length||!adapter.localBasketPrices){restoreKnownPrices();return;}
  const requestLines=lines.map(l=>{const [productId,attributeId=0]=String(l.productId).split(':').map(Number);return {productId,attributeId,qty:l.qty};});
  const applyBasketResult=result=>{
   if(!host||!allowed()||payment||revision!==basketPriceRevision||key!==basketPriceKey()||Date.now()>=result.validUntil)return false;
   const c=result.pricingContext,pricing={mode:c.roundMode,type:c.roundType,computingPrecision:c.computingPrecision},subtotal=roundPriceSubtotal(result.lines.map(l=>({unitMicros:l.unitTaxInclMicros,quantity:l.qty})),pricing);
   basketPreview={key,validUntil:result.validUntil,pricing,unitMicros:result.lines.map(l=>l.unitTaxInclMicros),units:result.lines.map(l=>roundPriceMicros(l.unitTaxInclMicros,c.roundMode)),amounts:subtotal.balancedLineCents,netTotalCents:result.subtotals?.productsNetCents??null};
   reflectLineTotals();basketPriceTimer=setTimeout(()=>{basketPreview=null;if(host)reflectLineTotals();},Math.max(1,result.validUntil-Date.now()));
   return true;
  };
  try{
   applyBasketResult(await adapter.localBasketPrices({lines:requestLines}));
  }catch{
   if(!host||!allowed()||payment||revision!==basketPriceRevision||key!==basketPriceKey())return;
   if(globalThis.navigator?.onLine!==false&&typeof adapter.searchProducts==='function'){
    try{
     const fetches=new Map();
     for(const l of lines){
      const [productId]=String(l.productId).split(':').map(Number);
      if(!Number.isSafeInteger(productId)||productId<=0)continue;
      const tier=Array.isArray(l.quantityBreaks)&&l.quantityBreaks.length?l.quantityBreaks.filter(q=>q<=l.qty).at(-1):l.qty;
      if(!Number.isSafeInteger(tier)||tier<1)continue;
      const fKey=`${productId}:${tier}`;
      if(!fetches.has(fKey))fetches.set(fKey,adapter.searchProducts({productId,pricingQuantity:tier,nativePricing:true}));
     }
     if(fetches.size){
      const pages=await Promise.all(fetches.values());
      if(!host||!allowed()||payment||revision!==basketPriceRevision||key!==basketPriceKey())return;
      for(const rows of pages)for(const row of rows||[]){
       const line=lines.find(l=>l.productId===row.id);
       if(line){
        if(Array.isArray(row.quantityBreaks))line.quantityBreaks=row.quantityBreaks;
        line.originalPriceCents=Number.isSafeInteger(row.originalPriceCents)&&row.originalPriceCents>row.priceCents?row.originalPriceCents:null;
       }
      }
      if(applyBasketResult(await adapter.localBasketPrices({lines:requestLines})))return;
     }
    }catch{}
   }
   if(host&&allowed()&&!payment&&revision===basketPriceRevision&&key===basketPriceKey()){if(globalThis.navigator?.onLine===false&&adapter.localBasketPrices){for(const line of lines)line.pricePending=true;reflectLineTotals();}else restoreKnownPrices();}
  }
 }
 function previewLine(line){if(payment&&Number.isSafeInteger(line.totalCents))return line.totalCents;const local=currentBasketPreview(),index=lines.indexOf(line);if(!payment&&local&&index>=0&&Array.isArray(local.unitMicros)&&local.pricing){if(!lines.some(l=>l.discountKind&&l.discountKind!=='none'))return local.amounts[index];const microsList=lines.map((l,i)=>previewLineMicros(l,local.unitMicros[i]));if(microsList.every(m=>Number.isSafeInteger(m)&&m>=0)&&lines.length<=200)return roundPriceSubtotal(microsList.map((unitMicros,i)=>({unitMicros,quantity:lines[i].qty})),local.pricing).balancedLineCents[index];}const unit=previewUnit(line);return unit===null?null:unit*line.qty;}
 function previewTotal(){if(live()&&!payment&&formValues.ticket?.coupon?.trim())return null;const values=lines.map(previewLine);if(values.some(value=>value===null))return null;let total=values.reduce((sum,value)=>sum+value,0);if(live()&&!payment&&formValues.ticket?.discountKind){const kind=formValues.ticket.discountKind,val=String(formValues.ticket.discountValue??'').trim();if(val){if(kind==='percent'){const pct=Number(val.replace(',','.'));if(!Number.isFinite(pct)||pct<0||pct>100)return null;total=Math.max(0,Math.round(total*(1-pct/100)));}else if(kind==='amount'){try{total=Math.max(0,total-inputCents(val));}catch{return null;}}}}return total;}
 function ticketFinancials(line){
  const gross=previewLine(line);
  if(!Number.isSafeInteger(gross))return {};
  const source=lines.find(row=>row.productId===line.productId)||line;
  const cost=source.costCents??products.find(row=>row.id===line.productId)?.costCents;
  let net=line.verifiedNetCents;
  if(!Number.isSafeInteger(net)){
   if(Number.isSafeInteger(line.taxBasisPoints)&&line.taxBasisPoints>=0)net=Math.round(gross*10000/(10000+line.taxBasisPoints));
   else if(Number.isSafeInteger(line.netUnitCents)&&line.unitCents>0)net=Math.round(gross*line.netUnitCents/line.unitCents);
   else return {};
  }
  if(!payment&&live()&&(formValues.ticket?.discountKind||formValues.ticket?.coupon?.trim())){
   const total=previewTotal();
   if(total===null)return {};
   const before=lines.reduce((sum,row)=>sum+previewLine(row),0);
   if(before>0)net=Math.round(net*total/before);
  }
  if(payment?.discountCents&&Number.isSafeInteger(payment.totalTaxExclCents)&&!payment.shippingCents){
   const before=payment.lines?.reduce((sum,row)=>sum+row.lineTaxExclCents,0);
   if(before>payment.totalTaxExclCents)net=Math.round(net*payment.totalTaxExclCents/before);
  }
  if(!canReadCost()||!Number.isSafeInteger(cost)||cost<0)return {net};
  const profit=net-cost*line.qty;
  return {net,profit,margin:net>0?marginPercent.format(profit/net):null};
 }
 function ticketFinancialText(values,key){return values[key]==null?'—':key==='margin'?values.margin:money(values[key]);}
 function previewTaxBreakdown(){
  if(!displayOptions.showTaxBreakdown||!lines.length)return null;
  const total=previewTotal();if(!Number.isSafeInteger(total)||total<0)return null;
  const local=currentBasketPreview(),hasTicketDiscount=Boolean(formValues.ticket?.discountKind&&String(formValues.ticket?.discountValue??'').trim());
  if(local&&Number.isSafeInteger(local.netTotalCents)&&!hasTicketDiscount&&local.netTotalCents<=total)return {baseCents:local.netTotalCents,taxCents:total-local.netTotalCents};
  let rawGross=0,rawNet=0;
  for(const l of lines){
   const lineGross=previewLine(l);if(!Number.isSafeInteger(lineGross))return null;
   let lineNet=null;
   if(Number.isSafeInteger(l.taxBasisPoints)&&l.taxBasisPoints>=0)lineNet=Math.round(lineGross*10000/(10000+l.taxBasisPoints));
   else if(Number.isSafeInteger(l.netUnitCents)&&previewUnit(l)===l.unitCents)lineNet=l.netUnitCents*l.qty;
   if(!Number.isSafeInteger(lineNet))return null;
   rawGross+=lineGross;rawNet+=lineNet;
  }
  const baseCents=rawGross>0&&total!==rawGross?Math.min(total,Math.round(rawNet*(total/rawGross))):Math.min(total,rawNet);
  return {baseCents,taxCents:total-baseCents};
 }
 function previewTaxBreakdownText(){const tax=previewTaxBreakdown();return tax?`Base s/IVA: ${money(tax.baseCents)} · IVA: ${money(tax.taxCents)}`:'';}
 function quickCashChangeInfo(){
  const total=previewTotal();if(!Number.isSafeInteger(total)||total<=0)return {text:'',state:'idle'};
  const raw=String(quickReceived??'').trim();if(!raw)return {text:'Introduce efectivo entregado para ver el cambio',state:'idle'};
  try{const cents=inputCents(raw);return cents>=total?{text:'Cambio: '+money(cents-total),state:'ready'}:{text:'Faltan: '+money(total-cents),state:'short'};}
  catch{return {text:'Importe no válido',state:'invalid'};}
 }
 function reflectQuickCash(){
  const out=host?.querySelector('[data-tpv-quick-change]');if(!out)return;
  const info=quickCashChangeInfo();out.textContent=info.text;out.dataset.state=info.state;
 }
 function lineOfferOrigin(l,unit=previewUnit(l)){
  if(!Number.isSafeInteger(unit))return null;
  if(Number.isSafeInteger(l.originalPriceCents)&&l.originalPriceCents>unit)return l.originalPriceCents;
  if(!l.discountKind&&Number.isSafeInteger(l.unitCents)&&l.unitCents>unit)return l.unitCents;
  return null;
 }
 function lineUnitPriceHtml(l){const unit=previewUnit(l);if(unit===null)return 'Pendiente';const orig=l.discountKind?(lineOfferOrigin(l,unit)??previewBaseUnit(l)??l.unitCents):(lineOfferOrigin(l,unit)??l.unitCents);const hasBase=Number.isSafeInteger(orig)&&unit!==orig;return `${hasBase?`<del class="tpv-line-price-old">${money(orig)}</del> `:''}<span>${money(unit)}</span>`;}
 function lineDiscountBadgeText(l){if(!l.discountKind){const u=previewUnit(l),unit=Number.isSafeInteger(u)?u:l.unitCents,orig=lineOfferOrigin(l,unit);if(orig!==null)return `−${money((orig-unit)*l.qty)}`;return '+ Dto.';}const v=String(l.discountValue??'').trim();if(!v)return '+ Dto.';if(l.discountKind==='percent')return `-${v}%`;if(l.discountKind==='amount')return `-${v} €`;return `Fijo ${v} €`;}
 function ticketExtrasHintText(){const t=previewTotal(),offerCents=lines.reduce((sum,l)=>{const u=previewUnit(l),unit=Number.isSafeInteger(u)?u:l.unitCents,orig=!l.discountKind?lineOfferOrigin(l,unit):null;return sum+(orig!==null?(orig-unit)*l.qty:0);},0);const pExText=pendingExchange&&Number.isSafeInteger(t)?(t===pendingExchange.totalCents?`Nuevos: ${money(t)} · Devolución: −${money(pendingExchange.totalCents)} · Cambio exacto (0,00 €)`:t>pendingExchange.totalCents?`Nuevos: ${money(t)} · Devolución: −${money(pendingExchange.totalCents)} · A cobrar`:`Nuevos: ${money(t)} · Devolución: −${money(pendingExchange.totalCents)} · A devolver`):'';const exText=exchangeCredit&&Number.isSafeInteger(t)?(t===exchangeCredit.cents?'Cambio exacto: 0,00 € (sin cobro ni devolución)':t>exchangeCredit.cents?`Diferencia a cobrar: +${money(t-exchangeCredit.cents)}`:`Diferencia a devolver: ${money(exchangeCredit.cents-t)}`):'';return [pExText,exText,offerCents>0?`Oferta aplicada: −${money(offerCents)}`:'',ticketDiscountHint({discountKind:formValues.ticket?.discountKind,discountValue:formValues.ticket?.discountValue,beforeCents:lines.reduce((sum,l)=>{const v=previewLine(l);return v===null||sum===null?null:sum+v;},0),afterCents:t,money}),formValues.ticket?.coupon?.trim()?'Cupón':'',formValues.ticket?.note?.trim()?'Con nota':''].filter(Boolean).join(' · ');}
 function reflectLineTotals(){for(const root of host?.querySelectorAll('[data-tpv-ticket-line]')||[]){const line=lines.find(row=>row.productId===root.dataset.tpvTicketLine);if(!line)continue;const amount=root.querySelector('[data-tpv-line-total]'),unit=root?.querySelector('[data-tpv-line-unit]'),discBtn=root.querySelector('.tpv-line-disc-btn'),discSpan=!discBtn?root.querySelector('.tpv-col-discount > span'):null;const warning=root.querySelector('[data-tpv-stock-alert]');if(warning){const warnText=stockWarning(line);warning.title=warnText;warning.hidden=!warnText;}if(amount)amount.textContent=previewLine(line)===null?'—':money(previewLine(line));if(unit)unit.innerHTML=lineUnitPriceHtml(line);const u=previewUnit(line),unitCents=Number.isSafeInteger(u)?u:line.unitCents,hasDisc=Boolean(line.discountKind||lineOfferOrigin(line,unitCents)!==null);if(discBtn){discBtn.textContent=lineDiscountBadgeText(line);discBtn.classList.toggle('is-active',hasDisc);}else if(discSpan){discSpan.textContent=hasDisc?lineDiscountBadgeText(line):'—';}const financial=root?.querySelectorAll('[data-tpv-financial]');if(financial?.length){const values=ticketFinancials(line);for(const cell of financial)cell.textContent=ticketFinancialText(values,cell.dataset.tpvFinancial);}}
  for(const total of host?.querySelectorAll('.tpv-ticket-total strong,.tpv-mobile-total strong')||[])total.textContent=previewTotal()===null?'Por calcular':money(previewTotal());
  const taxNode=host?.querySelector('[data-tpv-tax-estimate]');if(taxNode){const txt=previewTaxBreakdownText();taxNode.textContent=txt;taxNode.hidden=!txt;}
  const extrasNode=host?.querySelector('[data-tpv-extras-hint]');if(extrasNode){const ex=ticketExtrasHintText();extrasNode.textContent=ex;extrasNode.hidden=!ex;}
  reflectQuickCash();customerScreen.sync();}
 function shownLines(){if(!live()||!payment?.lines?.length)return displayOptions.ticketNewestFirst?[...lines].reverse():lines;
  const rows=payment.lines.map(row=>{const key=row.productId+':'+row.attributeId,source=lines.find(line=>line.productId===key),unitCents=Math.round(row.unitTaxInclMicros/10000),origFromQuote=Number.isSafeInteger(row.originalUnitTaxInclMicros)&&row.originalUnitTaxInclMicros>row.unitTaxInclMicros?Math.round(row.originalUnitTaxInclMicros/10000):null,orig=origFromQuote||(Number.isSafeInteger(source?.originalPriceCents)&&source.originalPriceCents>unitCents?source.originalPriceCents:(Number.isSafeInteger(source?.unitCents)&&source.unitCents>unitCents?source.unitCents:null));
   return {...source,productId:key,name:source?.name||'Artículo #'+row.productId+(row.attributeId?' · variante #'+row.attributeId:''),qty:row.qty,
    unitCents,originalPriceCents:orig,totalCents:row.lineTaxInclCents,verifiedNetCents:row.lineTaxExclCents,lineDiscountCents:row.lineDiscountCents,pricePending:false};});
  return displayOptions.ticketNewestFirst?rows.reverse():rows;}
 const currentCatalogueFilters=()=>({hideUnavailable:['stock','inventory'].includes(tab)||tab==='sale'&&includeInactiveCatalogue?false:catalogueOptions.hideUnavailable,excludedCategories:['stock','inventory'].includes(tab)||tab==='sale'&&includeInactiveCatalogue?[]:catalogueOptions.excludedCategories});
 const inventoryCatalogueQuery=()=>tab==='inventory'||tab==='stock'&&includeDisabledStock||tab==='sale'&&includeInactiveCatalogue?{inventoryOnly:true}:{};
 const tpvCatCollator=new Intl.Collator('es',{numeric:true,sensitivity:'base'});
 function buildTpvCategoryTree(raw=[]){
  const nodes=raw.map(c=>({id:Number(c.id),parentId:Number(c.parentId??c.id_parent??c.parent_id??0),name:c.name||c.label||'',label:c.name||c.label||''})).filter(c=>Number.isSafeInteger(c.id)&&c.id>0);
  const byId=new Map(nodes.map(c=>[c.id,c])),childrenMap=new Map();
  for(const c of nodes){const pid=byId.has(c.parentId)&&c.parentId!==c.id?c.parentId:0;if(!childrenMap.has(pid))childrenMap.set(pid,[]);childrenMap.get(pid).push(c);}
  const home=nodes.find(c=>c.id===2&&childrenMap.has(2)),rootPid=home?2:0,out=[],seen=new Set();
  function visit(pid,depth){
   const kids=(childrenMap.get(pid)||[]).slice().sort((a,b)=>tpvCatCollator.compare(a.name,b.name));
   for(const node of kids){if(seen.has(node.id))continue;seen.add(node.id);const hasChildren=(childrenMap.get(node.id)||[]).length>0;out.push({...node,parentId:pid,depth,hasChildren,label:`${depth>0?'— '.repeat(depth):''}${node.name}`});if(hasChildren)visit(node.id,depth+1);}
  }
  visit(rootPid,0);
  if(home&&!seen.has(home.id)){out.unshift({...home,parentId:0,depth:0,hasChildren:false,label:home.name});seen.add(home.id);}
  for(const c of nodes.slice().sort((a,b)=>tpvCatCollator.compare(a.name,b.name))){if(!seen.has(c.id))out.push({...c,depth:0,hasChildren:(childrenMap.get(c.id)||[]).length>0});}
  return out;
 }
 let visibleCatsCache=null;
 const visibleCategories=(stock=tab==='stock')=>{
  const excluded=stock?null:catalogueOptions.excludedCategories;
  if(visibleCatsCache&&visibleCatsCache.categories===categories&&visibleCatsCache.excluded===excluded&&visibleCatsCache.stock===stock)return visibleCatsCache.result;
  const result=buildTpvCategoryTree(stock?categories:visibleCatalogueCategories(categories,excluded));
  visibleCatsCache={categories,excluded,stock,result};
  return result;
 };
 function catalogueControlsHtml(){
 if(variantProduct)return '';
 const treeCats=visibleCategories();
 const selectedCategory=treeCats.find(c=>c.id===categoryId)||categories.find(c=>c.id===categoryId),parentCategory=treeCats.find(c=>c.id===selectedCategory?.parentId)||categories.find(c=>c.id===selectedCategory?.parentId);
 const searchBox=session&&!payment?`<label class="tpv-inline-search"><span aria-hidden="true">⌕</span><input type="search" inputmode="${searchOptions.numericKeyboard?'numeric':'search'}" data-tpv-search placeholder="Buscar artículo / ref." aria-label="Buscar artículo" title="${esc(searchOptions.fields.map(key=>TPV_SEARCH_FIELDS[key]).join(', '))}" value="${esc(search)}" autocomplete="off"></label>`:'';
 const view=`<label>Vista<select data-tpv-view>${[['grid','Fotos'],['compact','Compacta'],['list','Lista'],['table','Tabla']].map(([id,label])=>`<option value="${id}" ${id===catalogueView?'selected':''}>${label}</option>`).join('')}</select></label>${catalogueView==='table'?catalogueTable.settingsHtml():''}`;
 const sortKey=`${catalogueSort.field}:${catalogueSort.direction}`;
 const sortCfg=`<label>Ordenar por<select data-tpv-catalogue-sort>${[['name:asc','Alfabético (A-Z)'],['createdAt:desc','Fecha de creación (más recientes)'],['createdAt:asc','Fecha de creación (más antiguos)'],['stock:desc','Primero con stock'],['price:asc','Menor precio'],['price:desc','Mayor precio']].map(([id,label])=>`<option value="${id}" ${id===sortKey?'selected':''}>${label}</option>`).join('')}</select></label>`;
 const filterCfg=tab==='sale'?`<label class="tpv-check"><input type="checkbox" data-tpv-group-variants ${displayOptions.variantGrouping!=='expanded'?'checked':''} ${busy?'disabled':''}> Agrupar variaciones</label><label class="tpv-check"><input type="checkbox" data-tpv-include-inactive ${includeInactiveCatalogue?'checked':''} ${busy?'disabled':''}> Incluir productos inactivos</label><label class="tpv-check"><input type="checkbox" data-tpv-include-out-of-stock ${!catalogueOptions.hideUnavailable?'checked':''} ${busy?'disabled':''}> Incluir productos sin stock</label>`:'';
 return `<div class="tpv-catalogue-controls ${(central()||live())?'tpv-controls-compact':''}">${searchBox}<label aria-label="Categoría"><select data-tpv-category data-preserve-option-order aria-label="Categoría" ${categories.length&&!busy?'':'disabled'}><option value="0" data-cat-depth="0" data-cat-parent="0" data-cat-has-children="0" data-cat-name="Todas las categorías">Todas las categorías</option>${treeCats.map(c=>`<option value="${c.id}" data-cat-depth="${c.depth||0}" data-cat-parent="${c.parentId||0}" data-cat-has-children="${c.hasChildren?'1':'0'}" data-cat-name="${esc(c.name)}" ${c.id===categoryId?'selected':''}>${esc(c.label)}</option>`).join('')}</select></label>${(central()||live())?`<details class="tpv-catalogue-options"><summary aria-label="Opciones del catálogo" title="Vista, orden y filtros del catálogo">⚙</summary><div>${view}${sortCfg}${filterCfg}</div></details>`:view+sortCfg+filterCfg}${(central()||live())&&selectedCategory?`<button type="button" class="btn secondary tpv-category-back" data-tpv-reference-category="${parentCategory?.id||0}" aria-label="← ${esc(parentCategory?.name||'Todas las categorías')}" title="Volver a ${esc(parentCategory?.name||'Todas las categorías')}">←</button>`:''}</div>`;
}
 function tpvCostWithTaxCents(costCents,vatRate=21){if(!Number.isSafeInteger(costCents))return null;const re=vatRate===21?5.2:vatRate===10?1.4:vatRate===4?0.5:vatRate===0?0:5.2;return Math.round(costCents*(1+(Number(vatRate)||0)/100+re/100));}
 function tpvMarginSummary(priceCents,costRealCents){if(!Number.isSafeInteger(priceCents)||!Number.isSafeInteger(costRealCents))return '—';const diff=priceCents-costRealCents,pct=priceCents>0?((diff/priceCents)*100).toFixed(1).replace('.',','):'0,0';return `${diff>=0?'+':''}${money(diff)} (${pct} %)`;}
 function tpvVariantsTableHtml(p){
  if(!p.chooseVariant)return '';
  const list=p.infoVariants,showCost=canReadCost(),fallbackCost=showCost&&p.financials&&Number.isFinite(Number(p.financials.cost))?Math.round(Number(p.financials.cost)*100):null,fallbackVat=Number(p.financials?.vatRate??p.financials?.vat_rate??21);
  return `<div class="tpv-item-info-variants" data-tpv-info-variants><h4>Variaciones (${list?list.length:p.variantCount||'…'})</h4>${!list?'<p class="small muted">Cargando variaciones…</p>':list.length?`<div class="tpv-item-info-variants-wrap"><table class="tpv-stock-history-table"><thead><tr><th>Variación</th><th>Stock</th><th>Precio</th>${showCost?'<th>Margen</th>':''}<th>Estado</th></tr></thead><tbody>${list.map(v=>{const vEan=v.ean13||v.barcode||v.upc||'',vMeta=[v.reference?`Ref: ${v.reference}`:'',vEan?`EAN: ${vEan}`:''].filter(Boolean).join(' · '),vPrice=cataloguePriceCents(v,displayOptions.priceMode),vCost=showCost?(Number.isSafeInteger(v.costCents)?v.costCents:fallbackCost):null,vCostReal=vCost!==null?tpvCostWithTaxCents(vCost,v.vatRate??fallbackVat):null;return `<tr><td><strong>${esc(v.name)}</strong>${vMeta?`<small class="muted" style="display:block">${esc(vMeta)}</small>`:''}</td><td><strong>${v.stock===null?'—':esc(v.stock)}</strong></td><td>${vPrice===null?'—':money(vPrice)}${vCost!==null?`<small class="muted" style="display:block">Sin imp.: ${money(vCost)} · IVA+RE: ${money(vCostReal)}</small>`:''}</td>${showCost?`<td><small>${vCostReal!==null&&vPrice!==null?esc(tpvMarginSummary(vPrice,vCostReal)):'—'}</small></td>`:''}<td>${v.saleEnabled===false?'Deshabilitado':'Disponible'}</td></tr>`;}).join('')}</tbody></table></div>`:'<p class="small muted">Sin variaciones registradas.</p>'}</div>`;
 }
 function productInformationHtml(p){
 const price=cataloguePriceCents(p,displayOptions.priceMode),ean=p.ean13||p.barcode||p.upc||'',details=[['Referencia',p.reference],['Código EAN',ean],['Existencias',p.stock===null?'Sin comprobar':p.chooseVariant?'Por variante':String(p.stock)+' '+(p.quantityUnit&&p.quantityUnit!=='unit'?p.quantityUnit:'uds.')],['Estado',p.offlineUnavailable?'Faltan datos de venta':p.saleEnabled===false?(canSellProduct(p,stockRules)?'Deshabilitado en la web · venta TPV permitida':'Deshabilitado en la web'):'Disponible'],['Variante',variantDetails(p)],['Venta sin stock',canExceedStock(p,stockRules)?'Permitida en este TPV':'No permitida'],['Precio',price===null?'Sin comprobar':money(price)+(displayOptions.priceMode==='net'?' sin IVA':' con IVA')],['Datos',catalogueOptions.extraDetails?catalogueDetails(p):'']].filter(([,value])=>value!==''&&value!==undefined);
 return `<dialog class="tpv-product-dialog tpv-item-info-dialog" aria-labelledby="tpv-item-info-title"><header class="tpv-product-heading"><div><small>INFORMACIÓN DEL ARTÍCULO</small><h3 id="tpv-item-info-title">${esc(p.name)}</h3></div><button type="button" class="btn secondary" data-tpv-action="close-product-info" aria-label="Cerrar información del artículo">×</button></header><div class="tpv-item-info-content">${p.imageUrl?`<img src="${esc(p.imageUrl)}" alt="" referrerpolicy="no-referrer">`:`<div class="tpv-item-info-image">${productIcon}</div>`}<dl>${details.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>${tpvVariantsTableHtml(p)}</div>${canReadCost()?`<section data-tpv-product-financials>${productFinancialsHtml(p)}</section>`:''}</dialog>`;
}
 function productFinancialsHtml(p){
  if(p.financialError)return `<p role="status">${esc(p.financialError)}</p>`;
  if(!p.financials)return '<p role="status">Consultando ficha y costes guardados en Central…</p>';
  const a=productInformationAmounts(p.financials),amount=v=>v===null?'Sin verificar':money(Math.round(v*100));
  const marginText=a.profit===null||a.marginPct===null?'Sin verificar':`${a.profit>=0?'+':''}${money(Math.round(a.profit*100))} (${a.marginPct.toLocaleString('es-ES',{maximumFractionDigits:1})} %)`;
  const stocks=Array.isArray(p.financials.storeStocks)&&p.financials.storeStocks.length?`<div class="tpv-item-store-stocks"><h4>Existencias por establecimiento</h4><ul>${p.financials.storeStocks.map(s=>`<li class="${s.current?'is-current':''}"><span>${esc(s.storeName)}${s.current?' · actual':''}</span><strong>${esc(s.stock)} uds.</strong></li>`).join('')}</ul></div>`:'';
  return `${stocks}<h4>Costes y margen</h4><dl class="tpv-item-costs">${[['Coste sin imp.',amount(a.cost)],['Coste (IVA+RE)',amount(a.total)],['Margen',marginText]].map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
 }
 async function loadProductInformation(row){
  const current=productInfo;
  if(row?.chooseVariant&&catalogueSource()?.searchProducts){
   void catalogueSource().searchProducts({...(catalogueSession()?.id?{sessionId:catalogueSession().id}:{}),productId:row.nativeProductId,groupVariants:false,pageSize:50,catalogueFilters:currentCatalogueFilters(),...inventoryCatalogueQuery()}).then(found=>{
    if(productInfo!==current||!host||!allowed()||mountedActor!==identity())return;
    current.infoVariants=Array.isArray(found)?found:(found?.items||[]);
    const wrap=host.querySelector('[data-tpv-info-variants]');
    if(wrap)wrap.outerHTML=tpvVariantsTableHtml(current);
   }).catch(()=>{if(productInfo===current){current.infoVariants=[];}});
  }
  if(!canReadCost())return;
  try{if(!adapter?.productInformation)throw Error('Costes sin verificar para este origen.');current.financials=await adapter.productInformation(row.id);}
  catch(error){current.financialError=error.message||'No se han podido verificar los costes.';}
  if(productInfo!==current||!host||!allowed()||mountedActor!==identity())return;
  const section=host.querySelector('[data-tpv-product-financials]');if(section)section.innerHTML=productFinancialsHtml(current);
  const wrap=host.querySelector('[data-tpv-info-variants]');if(wrap)wrap.outerHTML=tpvVariantsTableHtml(current);
 }
 function mountProductInformation(){
 const dialog=host?.querySelector('.tpv-item-info-dialog');if(!dialog||dialog.open)return;
 dialog.showModal();dialog.addEventListener('cancel',event=>{event.preventDefault();closeProductInformation();});
}
 function closeProductInformation(){
 const id=productInfo?.id;host?.querySelector('.tpv-item-info-dialog')?.remove();productInfo=null;
 Array.from(host?.querySelectorAll('[data-tpv-info]')||[]).find(button=>button.dataset.tpvInfo===id)?.focus();
}
  function catalogueProductHtml(p,stock){
 const blocked=p.offlineUnavailable||!stock&&!canSellProduct(p,stockRules)||!stock&&!p.chooseVariant&&p.stock<=0&&!canExceedStock(p,stockRules)||!(stock?canReceiveStock():canSell())||payment;
 const price=cataloguePriceCents(p,displayOptions.priceMode);
 const unitSuffix=p.quantityUnit&&p.quantityUnit!=='unit'?' '+p.quantityUnit:'';
 const stockBadge=p.chooseVariant?`${Number.isSafeInteger(p.stock)?'uds: '+esc(p.stock)+' · ':''}${p.variantCount?p.variantCount+' var.':'Variantes'}`:p.stock===null?'uds: —':'uds: '+esc(p.stock)+esc(unitSuffix);
 const ean=p.ean13||p.barcode||'';
 const inactiveNote=!stock&&p.saleEnabled===false&&!canSellProduct(p,stockRules)?'<small class="tpv-card-reference tpv-card-inactive">Desactivado en la web</small>':'';
 return `<article class="tpv-catalogue-card"><button type="button" class="tpv-product" ${stock?'data-tpv-stock':'data-tpv-add'}="${esc(p.id)}" ${blocked?'disabled':''} title="${esc(p.name)}">${displayOptions.showStock?`<small class="tpv-card-units" title="Existencias: ${esc(p.stock===null?'sin comprobar':p.stock)}">${stockBadge}</small>`:''}${p.imageUrl?`<img src="${esc(p.imageUrl)}"${p.fallbackImageUrl?` data-fallback-src="${esc(p.fallbackImageUrl)}"`:''} alt="" loading="lazy" decoding="async" width="88" height="88" referrerpolicy="no-referrer">`:`<div class="tpv-product-placeholder">${productIcon}</div>`}<span><strong id="tpv-article-name-${esc(p.id)}">${esc(p.name)}</strong>${displayOptions.showReferences&&(p.reference||variantProduct&&ean)?`<small class="tpv-card-reference">${esc([p.reference,variantProduct&&ean?'EAN: '+ean:''].filter(Boolean).join(' · '))}</small>`:''}${inactiveNote}</span>${displayOptions.showPrices?`<b>${price===null?'Precio no disponible':money(price)}</b>`:''}</button><button type="button" class="tpv-product-info-button" data-tpv-info="${esc(p.id)}" aria-label="Información del artículo" aria-describedby="tpv-article-name-${esc(p.id)}" title="Información de ${esc(p.name)}">i</button></article>`;
}
 function catalogueItemsHtml(stock=false){
 if(busy&&!products.length)return '<p class="tpv-empty" role="status">Consultando el catálogo de esta categoría…</p>';
 const view=variantProduct?variantView:catalogueView;
 if(products.building)return priceBuildHtml(products.building);
 const showCats=!variantProduct&&!stock&&viewCategoryTiles();
 const catStripHtml=showCats&&view!=='grid'?`<div class="tpv-category-strip" role="navigation" aria-label="Categorías">${categoryTiles().map(c=>`<button type="button" class="tpv-reference-category tpv-category-pill" data-tpv-reference-category="${c.id}">${folderIcon}<span>${esc(c.name||c.label)}</span></button>`).join('')}</div>`:'';
 if(view==='table')return catStripHtml+catalogueTable.html(products,{sortField:catalogueSort.field,sortDirection:catalogueSort.direction,canSelect:stock?canReceiveStock():canSell(),stock,stockPolicy:stockRules});
 return `${catStripHtml}<div class="tpv-product-list tpv-view-${view}">${showCats&&view==='grid'?categoryTiles().map(c=>`<button type="button" class="tpv-reference-category" data-tpv-reference-category="${c.id}">${folderIcon}<span>${esc(c.name||c.label)}</span></button>`).join(''):''}${products.map(p=>catalogueProductHtml(p,stock)).join('')||'<p class="tpv-empty">No hay artículos con esa búsqueda.</p>'}</div>`;
}
  function variantDialogHtml(){return `<dialog class="tpv-variant-dialog" aria-labelledby="tpv-variant-heading"><header><div><p class="small muted">Selecciona una variante</p><h3 id="tpv-variant-heading">${esc(variantProductName)}</h3></div>${button('back-products','Volver a productos')}</header>${failure?`<p role="alert" class="note bad">${esc(failure)}</p>`:''}<div class="tpv-variant-controls"><label>Atributo para ordenar<select data-tpv-variant-group><option value="0">Todos los atributos</option>${(products.variantGroups||[]).map(row=>`<option value="${row.id}" ${row.id===variantGroupId?'selected':''}>${esc(row.name)}</option>`).join('')}</select></label><label>Orden<select data-tpv-variant-order>${Object.entries(TPV_VARIANT_ORDERS).map(([id,label])=>`<option value="${id}" ${id===catalogueSort.field+':'+catalogueSort.direction?'selected':''}>${label}</option>`).join('')}</select></label><label>Vista<select data-tpv-view>${[['table','Tabla'],['grid','Fotos'],['compact','Compacta'],['list','Lista']].map(([id,label])=>`<option value="${id}" ${id===variantView?'selected':''}>${label}</option>`).join('')}</select></label>${variantView==='table'?catalogueTable.settingsHtml():''}</div>${catalogueItemsHtml(tab==='stock')}${tablePagination({label:'Paginación de variantes',position:'<span>Página '+(productPage+1)+(Number.isSafeInteger(products.totalCount)?' · '+products.totalCount+' variantes':'')+'</span>',...cataloguePagerButtons()})}</dialog>`;}
 const quickPaymentMethods=()=>central()?allowedPaymentForms(drawerPayments?.options?.enabledMethods,true).filter(id=>id!=='transfer'):allowedPaymentForms(drawerPayments?.options?.enabledMethods);
 const categoryTiles=()=>{const visible=visibleCategories();if(!central()&&!live())return visible;const ids=new Set(visible.map(c=>c.id));return visible.filter(c=>categoryId?c.parentId===categoryId:!ids.has(c.parentId));};
 const viewCategoryTiles=()=>!search.trim()&&((central()||live())?categoryTiles().length>0:categoryId===0&&visibleCategories().length>0);
 function cataloguePagerButtons(){
  return {
   previous:{attributes:'data-tpv-action="catalogue-previous"',disabled:productPage===0},
   next:{attributes:'data-tpv-action="catalogue-next"',disabled:!products.hasMore}
  };
 }
 function cataloguePagerHtml(){
  if((!live()&&!central())||variantProduct)return '';
  const total=Number.isSafeInteger(products.productCount)?products.productCount:Number.isSafeInteger(products.totalCount)?products.totalCount:null;
  const countText=total!==null?products.length+' de '+total+' prod.':products.length+' mostrados';
  const sizes=[['10','10'],['20','20'],['50','50'],['100','100'],['all','Todos']];
  const options=Array.from({length:Math.max(1,products.pageCount||(products.hasMore?productPage+2:productPage+1))},(_,i)=>'<option value="'+i+'" '+(i===productPage?'selected':'')+'>'+(i+1)+'</option>');
  return tablePagination({label:'Paginación del catálogo de TotusTPV',classes:'tpv-cat-pager',
   controls:'<label class="tpv-cat-size">Mostrar<select data-tpv-cat-page-size aria-label="Productos por página">'+sizes.map(([v,l])=>'<option value="'+v+'" '+(String(cataloguePageSize)===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><span class="small muted">'+countText+'</span>',
   position:'<label class="tpv-cat-page-pick">Pág.<select data-tpv-cat-page aria-label="Ir a página">'+options.join('')+'</select></label>',
   ...cataloguePagerButtons()
  });
 }
 function ticketPanelHtml(){
  const ticketInlineNotice=failure?`<span class="tpv-ticket-inline-notice is-bad" role="alert" title="${esc(failure)}"><span>${esc(failure)}</span>${pendingPaymentRecovery()}<button type="button" class="tpv-note-dismiss" data-tpv-action="dismiss-notice" aria-label="Cerrar aviso">×</button></span>`:notice&&!notice.startsWith('Historial:')?`<span class="tpv-ticket-inline-notice" role="status" title="${esc(notice)}"><span>${esc(notice)}</span><button type="button" class="tpv-note-dismiss" data-tpv-action="dismiss-notice" aria-label="Cerrar aviso">×</button></span>`:'';
  return `<section class="tpv-panel tpv-ticket" aria-label="Ticket actual"><header><div class="tpv-ticket-title-group"><h3>${wording('Ticket de práctica','Venta actual')}</h3>${draftInfo?`<small>Ticket · ${esc(draftInfo.label)}</small>`:''}${selectedCustomer?`<small class="tpv-ticket-customer">${esc(selectedCustomer.name)}</small>`:''}</div>${ticketInlineNotice}<div class="tpv-ticket-head-actions">${!payment?`<button type="button" class="btn secondary tpv-ticket-cols-btn" data-tpv-action="ticket-columns" title="Configurar columnas de Venta actual" aria-label="Configurar columnas de Venta actual">⚙</button>`:''}${!payment?button('customers','＋ Elegir cliente','secondary',!(live()||central())||!canCustomer('view')):''}</div></header>
  ${pendingExchange?`<div class="note" role="status" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 12px 0"><span><strong>Cambio en curso</strong> (${esc(pendingExchange.reference)}) · Devolución: <strong>−${money(pendingExchange.totalCents)}</strong></span>${button('cancel-exchange','Cancelar cambio')}</div>`:''}
  ${exchangeCredit?`<div class="note" role="status" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 12px 0"><span><strong>Cambio en curso</strong> (${esc(exchangeCredit.reference)}) · Crédito a favor: <strong>${money(exchangeCredit.cents)}</strong></span>${button('cancel-exchange','Quitar aviso')}</div>`:''}
  <div class="tpv-ticket-lines">${(()=>{const cols=getTicketColumns(),rows=shownLines(),hasEx=Boolean(pendingExchange?.lines?.length);if(!rows.length&&!hasEx)return `<div class="tpv-ticket-welcome"><span>${workstationIcon('cart')}</span><strong>Tu ticket empieza aquí</strong><p>Selecciona un artículo o escanea su código</p></div>`;
   const exRows=(pendingExchange?.lines||[]).map(ex=>{const exCells={image:`<td class="tpv-col-image"><span class="tpv-line-thumb is-empty" aria-hidden="true">↩</span></td>`,name:`<td class="tpv-col-name"><div class="tpv-line-main"><strong>↩ ${esc(ex.name)}</strong><div class="tpv-line-meta"><span class="tpv-exchange-badge">${ex.restock?'Vuelve al stock (apto)':'Defectuoso · sin reposición'}</span></div></div></td>`,qty:`<td class="tpv-col-qty"><b>−${esc(ex.qty)}</b></td>`,discount:`<td class="tpv-col-discount">Devolución</td>`,unit:`<td class="tpv-col-unit"><span>−${money(ex.unitCents)}</span></td>`,total:`<td class="tpv-col-total"><b>−${money(ex.totalCents)}</b></td>`,actions:`<td class="tpv-col-actions"></td>`,net:`<td class="tpv-col-net">—</td>`,profit:`<td class="tpv-col-profit">—</td>`,margin:`<td class="tpv-col-margin">—</td>`};return `<tr class="tpv-ticket-line is-exchange-return">${cols.map(c=>exCells[c]||'<td></td>').join('')}</tr>`;}).join('');
   const findTicketProduct=resolveTicketProduct;
   return `<div class="table-wrap tpv-ticket-table-wrap"><table class="data-table tpv-ticket-table"><thead><tr>${cols.map(c=>`<th class="tpv-col-${c}">${c==='image'?'':esc(TICKET_COLUMN_LABELS[c])}${c!=='image'&&c!=='actions'?'<span class="tc-col-resizer" role="separator" aria-orientation="vertical" aria-label="Ancho de '+esc(TICKET_COLUMN_LABELS[c])+'"></span>':''}</th>`).join('')}</tr></thead><tbody>${exRows}${rows.map(l=>{
    const thumb=l.imageUrl||knownProducts.get(String(l.productId))?.imageUrl||'';
    const canInfo=Boolean(findTicketProduct(l.productId));
    const warnText=stockWarning(l);
    const canEditLine=(live()||central()&&(priceRules.allowPriceChanges||l.discountKind==='price'))&&!payment&&can('edit');
    const canRename=(live()||central())&&!payment&&canSell()&&can('edit')&&priceRules.allowNameChanges&&(central()||l.temporaryLineNames===true);
    const financial=cols.some(col=>['net','profit','margin'].includes(col))?ticketFinancials(l):{};
    const lineHasDisc=Boolean(l.discountKind||lineOfferOrigin(l)!==null);
    const cells={
     ...Object.fromEntries(['net','profit','margin'].map(key=>[key,`<td class="tpv-col-${key}" data-tpv-financial="${key}">${esc(ticketFinancialText(financial,key))}</td>`])),
     image:`<td class="tpv-col-image">${thumb?`<img class="tpv-line-thumb" src="${esc(thumb)}" alt="" referrerpolicy="no-referrer">`:`<span class="tpv-line-thumb is-empty" aria-hidden="true">${productIcon}</span>`}</td>`,
     name:`<td class="tpv-col-name"><div class="tpv-line-main">${canRename?`<button type="button" class="tpv-line-title-btn" data-tpv-line-name="${esc(l.productId)}" title="Clic para cambiar el nombre temporalmente">${esc(l.name)}</button>`:`<strong>${esc(l.name)}</strong>`}<div class="tpv-line-meta"><span class="tpv-stock-inline-wrap"><span class="tpv-stock-inline" data-tpv-stock-inline>uds: ${esc(l.stock??'—')}</span><button type="button" class="tpv-stock-alert-i" data-tpv-stock-alert="${esc(l.productId)}" title="${esc(warnText)}" aria-label="Ver aviso de stock" ${warnText?'':'hidden'}>i</button></span>${(live()||central())&&!payment&&!returnForm&&catalogueTaxChange&&canEditProductTax()&&taxRules.allowTaxChanges?`<button type="button" class="tpv-line-name-button" data-tpv-line-tax="${esc(l.productId)}">IVA</button>`:''}</div></div></td>`,
     qty:`<td class="tpv-col-qty"><label class="tpv-quantity"><span class="sr-only">Unidades</span><input type="number" min="${l.minimumQty||1}" max="10000" step="1" data-tpv-quantity="${esc(l.productId)}" value="${l.qty}" ${payment||!canSell()?'disabled':''}></label></td>`,
     discount:`<td class="tpv-col-discount">${canEditLine?`<button type="button" class="btn secondary tpv-line-disc-btn ${lineHasDisc?'is-active':''}" data-tpv-line-discount-open="${esc(l.productId)}" title="Aplicar o editar descuento de línea">${esc(lineDiscountBadgeText(l))}</button>`:`<span>${esc(lineHasDisc?lineDiscountBadgeText(l):'—')}</span>`}</td>`,
     unit:`<td class="tpv-col-unit">${canEditLine?`<button type="button" class="tpv-line-unit-btn" data-tpv-line-discount-open="${esc(l.productId)}" data-tpv-line-unit title="Cambiar precio o descuento">${lineUnitPriceHtml(l)}</button>`:`<span class="tpv-line-unit" data-tpv-line-unit>${lineUnitPriceHtml(l)}</span>`}</td>`,
     total:`<td class="tpv-col-total"><b data-tpv-line-total>${previewLine(l)===null?'—':money(previewLine(l))}</b></td>`,
     actions:`<td class="tpv-col-actions"><span class="tpv-line-actions">${canInfo?`<button type="button" class="btn secondary tpv-line-info" aria-label="Información de ${esc(l.name)}" data-tpv-info="${esc(l.productId)}">i</button>`:''}<button type="button" class="btn secondary" aria-label="Quitar ${esc(l.name)}" data-tpv-remove="${esc(l.productId)}" ${payment||!canSell()?'disabled':''}>×</button></span></td>`
    };
    return `<tr class="tpv-ticket-line" data-tpv-ticket-line="${esc(l.productId)}">${cols.map(c=>cells[c]).join('')}</tr>`;
   }).join('')}</tbody></table></div>`;})()}</div>
  ${!payment?`<footer class="tpv-ticket-footer"><div class="tpv-ticket-total"><div><span>${pendingExchange?'Diferencia neta':'Total estimado'}</span><small class="tpv-ticket-tax-hint" data-tpv-tax-estimate ${previewTaxBreakdownText()?'':'hidden'}>${esc(previewTaxBreakdownText())}</small><small class="tpv-ticket-extras-hint" data-tpv-extras-hint ${ticketExtrasHintText()?'':'hidden'}>${esc(ticketExtrasHintText())}</small></div><strong>${(()=>{const t=previewTotal();if(t===null)return 'Por calcular';if(!pendingExchange)return money(t);const diff=t-pendingExchange.totalCents;return diff===0?'0,00 €':diff>0?'+'+money(diff):'−'+money(-diff);})()}</strong></div>`:''}
  ${!payment&&lines.length>0&&quickPaymentMethod==='cash'&&checkoutStyle.askReceived!==false&&!(pendingExchange&&Number.isSafeInteger(previewTotal())&&previewTotal()<=pendingExchange.totalCents)?`<div class="tpv-quick-cash-bar" role="region" aria-label="Calculadora de cambio"><label class="tpv-quick-cash-input"><span>Entregado (€)</span><input type="text" inputmode="decimal" data-tpv-quick-received data-draft-ignore placeholder="0,00" value="${esc(quickReceived)}" autocomplete="off"></label><div class="tpv-quick-cash-bills" role="group" aria-label="Importes rápidos"><button type="button" class="btn secondary" data-tpv-quick-exact>Exacto</button>${[500,1000,2000,5000].map(c=>`<button type="button" class="btn secondary" data-tpv-quick-bill="${c}">${c/100} €</button>`).join('')}</div><output class="tpv-quick-cash-change" data-tpv-quick-change data-state="${quickCashChangeInfo().state}">${esc(quickCashChangeInfo().text)}</output></div>`:''}
  ${!payment?`<div class="tpv-ticket-controls"><div class="tpv-ticket-utilities" role="group" aria-label="Acciones del ticket">${button('clear','Vaciar ticket','secondary',!lines.length&&!draftInfo||!canSell())}${(live()||central()&&adapter?.park)?button('park','Aparcar ticket','secondary',!lines.length||!canSell()||!parkingRules.enabled):''}${live()?button('ticket-options','Opciones del ticket','secondary'):''}${live()&&typeof adapter?.saveBudget==='function'&&budgetRules.enabled?button('save-budget','Guardar presupuesto','secondary',!lines.length||!canSell()):''}</div><div class="tpv-reference-payments" role="group" aria-label="Medios de cobro">${quickPaymentMethods().map(method=>{const label=drawerPayments?.options?.labels?.[method]||paymentLabel(method);return `<button type="button" class="${quickPaymentMethod===method?'active':''}" data-tpv-quick-method="${method}" aria-pressed="${quickPaymentMethod===method}">${esc(label)}</button>`;}).join('')}${(()=>{const t=previewTotal();let payLabel='FINALIZAR';if(pendingExchange){if(!lines.length)payLabel=`DEVOLVER −${money(pendingExchange.totalCents)}`;else if(Number.isSafeInteger(t)){const diff=t-pendingExchange.totalCents;payLabel=diff===0?'CONFIRMAR CAMBIO (0,00 €)':diff>0?`COBRAR DIFERENCIA (+${money(diff)})`:`DEVOLVER DIFERENCIA (−${money(-diff)})`;}}return button('payment',payLabel,'primary',(!lines.length&&!pendingExchange)||!canSell());})()}</div></div>${live()&&!parkingRules.enabled?'<p class="small muted" role="status">El aparcado está desactivado para tu cuenta y esta caja. Los tickets anteriores siguen en Acciones · Tickets aparcados.</p>':''}`:''}
  ${!payment?'</footer>':''}${payment?paymentHtml():''}</section>`;
 }
 function canPatchSaleSection(){
  return Boolean(host&&tab==='sale'&&session&&!payment&&!receipt&&!variantProduct&&!workstationOpen&&!productInfo&&!ticketOptionsOpen&&!lineDiscountTarget&&!ticketColumnsOpen&&!actionsConfigOpen&&!stockAlertTarget&&!paymentEditTarget&&!businessInvoiceDoc&&!closeConfirmState&&!returnForm&&!documentPreview&&!generalSetup.isOpen()&&!receiptSetup.isOpen()&&!cashSetup.isOpen()&&!paymentSetup.isOpen()&&!permissionsSetup.isOpen()&&!Object.values(ownedSetups).some(p=>p.isOpen())&&host.querySelector('.tpv-sale-grid .tpv-ticket'));
 }
 function renderTicketSection(){
  if(!canPatchSaleSection()){render();return;}
  hideZoom();
  if(!settingsDrawerId)customerScreen.sync();
  const prevWrap=host.querySelector('.tpv-ticket-table-wrap'),prevScroll=prevWrap?{top:prevWrap.scrollTop,left:prevWrap.scrollLeft}:null;
  const oldTicket=host.querySelector('.tpv-sale-grid .tpv-ticket');
  if(!oldTicket){render();return;}
  oldTicket.outerHTML=ticketPanelHtml();
  const newTicket=host.querySelector('.tpv-sale-grid .tpv-ticket');
  newTicket?.querySelectorAll('label').forEach(el=>el.classList.add('field'));
  const mobileBtn=host.querySelector('.tpv-mobile-switch [data-tpv-action="show-ticket"]');
  if(mobileBtn)mobileBtn.textContent='Ticket · '+lines.reduce((n,l)=>n+l.qty,0);
  const mobileTotal=host.querySelector('.tpv-mobile-total strong');
  if(mobileTotal)mobileTotal.textContent=previewTotal()===null?'Por calcular':money(previewTotal());
  const mobileTotalBtn=host.querySelector('.tpv-mobile-total [data-tpv-action="show-ticket"]');
  if(mobileTotalBtn)mobileTotalBtn.disabled=!lines.length&&!pendingExchange;
  if(prevScroll){const nextWrap=host.querySelector('.tpv-ticket-table-wrap');if(nextWrap){nextWrap.scrollTop=prevScroll.top;nextWrap.scrollLeft=prevScroll.left;}}
  reflectPaymentMethod();
 }
 function updateCatalogueDom({keepControls=false}={}){
  const catEl=tab==='sale'&&!products.offlineCached&&!products.cacheUnavailable&&!variantProduct?host?.querySelector('.tpv-catalogue'):null;
  let controlsEl=catEl?.querySelector('.tpv-catalogue-controls');
  if(!catEl||!controlsEl){render();return;}
  if(!keepControls){
   const catOptionsOpen=catEl.querySelector('.tpv-catalogue-options')?.open===true;
   controlsEl.outerHTML=catalogueControlsHtml();
   controlsEl=catEl.querySelector('.tpv-catalogue-controls');
   controlsEl?.querySelectorAll('label').forEach(el=>el.classList.add('field'));
   if(catOptionsOpen){const catOpt=catEl.querySelector('.tpv-catalogue-options');if(catOpt)catOpt.open=true;}
  }
  while(controlsEl.nextSibling)controlsEl.nextSibling.remove();
  controlsEl.insertAdjacentHTML('afterend',`${catalogueItemsHtml()}${cataloguePagerHtml()}`);
  catalogueTable.mount(host);
 }
 async function reloadCatalogueFast(){
  if(busy)return;
  guard();failure='';
  const run=generation,owner=identity();
  try{
   await reloadProducts();
   if(run!==generation||owner!==identity()||!host||!allowed())return;
   updateCatalogueDom();
  }catch(error){
   if(run===generation){failure=error?.message||'No se pudo consultar el catálogo.';render();}
  }
 }
 function saleHtml(){
  return `${cashRecoveryOnly?`<p class="note warn" role="status">Sesión en modo recuperación/arqueo (${esc(formatMadridDateTime(session?.openedAt))}). No puedes registrar ventas nuevas en esta sesión; ve a <strong>Caja</strong> para cerrarla.</p>`:''}<div class="tpv-sale-grid tpv-layout-${displayOptions.layout} tpv-pane-${mobilePane} ${payment?'tpv-checkout-grid':''}"><div class="tpv-mobile-switch">${button('show-products','Catálogo')}${button('show-ticket','Ticket · '+lines.reduce((n,l)=>n+l.qty,0))}</div><section class="tpv-panel tpv-catalogue" aria-label="Artículos" ${payment?'hidden':''}>

  ${products.offlineCached?'<p role="status" class="note">Sin conexión · catálogo guardado. Los precios y existencias pueden haber cambiado.</p>'+ (products.offlineCoveragePartial?'<p class="small muted">La búsqueda incluye Productos. Las variantes sólo incluyen las consultadas anteriormente; los artículos sin datos de venta guardados no se pueden añadir todavía.</p>':''):''}${products.cacheUnavailable?'<p role="status" class="note">No se pudo guardar este catálogo para consultarlo sin conexión.</p>':''}${catalogueControlsHtml()}${variantProduct?variantDialogHtml():catalogueItemsHtml()}
  ${cataloguePagerHtml()}</section>
  ${ticketPanelHtml()}<div class="tpv-mobile-total"><strong>${previewTotal()===null?'Por calcular':money(previewTotal())}</strong>${button('show-ticket','Ver ticket','primary',!lines.length&&!pendingExchange)}</div></div>`;}
 function ticketOptionsDialogHtml(){
  const t=formValues.ticket||{};
  return `<dialog class="tpv-ticket-options-dialog" aria-labelledby="tpv-ticket-options-title"><form data-tpv-form="ticket" class="tpv-ticket-adjustments"><header><div><h3 id="tpv-ticket-options-title">Opciones del ticket</h3><p class="small muted">Descuento sobre el total del ticket, nota interna, cupón o nombre para aparcar.</p></div><button type="button" class="btn secondary" data-tpv-action="close-ticket-options" aria-label="Cerrar">×</button></header>
  <label class="tpv-sale-note">Nota interna del pedido${priceRules.requireSaleNote?' · obligatoria para cobrar':' · opcional'}<textarea name="note" rows="2" placeholder="Solo visible para el equipo">${esc(t.note??'')}</textarea><small>Solo para el equipo · Hasta 500 caracteres.</small></label>
  <label>Descuento al total del ticket<select name="discountKind" ${!can('edit')?'disabled':''}><option value="">Sin descuento manual</option><option value="percent" ${t.discountKind==='percent'?'selected':''}>Porcentaje · %</option><option value="amount" ${t.discountKind==='amount'?'selected':''}>Importe · €</option></select></label>
  <label>Valor del descuento<input name="discountValue" inputmode="decimal" placeholder="${t.discountKind==='percent'?'10':'0,00'}" value="${esc(t.discountValue??'')}" ${!can('edit')?'disabled':''}></label>
  <label>Cupón de la tienda<input name="coupon" maxlength="100" value="${esc(t.coupon??'')}" ${!can('edit')?'disabled':''}></label>
  <label>Nombre para aparcar<input name="draftLabel" maxlength="120" placeholder="Opcional" value="${esc(t.draftLabel??draftInfo?.label??'')}"></label>
  <footer class="inline-actions"><button type="button" class="btn secondary" data-tpv-action="close-ticket-options">Cancelar</button><button type="button" class="btn primary" data-tpv-action="apply-ticket-options">Aplicar opciones</button></footer></form></dialog>`;
 }
 function lineDiscountDialogHtml(){
  const l=lines.find(row=>row.productId===lineDiscountTarget);if(!l)return '';
  const allowPrice=priceRules.allowPriceChanges&&(central()||l.unitPriceOverride)||l.discountKind==='price';
  return `<dialog class="tpv-line-discount-dialog" aria-labelledby="tpv-line-disc-title"><form data-tpv-form="line-discount"><header><div><h3 id="tpv-line-disc-title">Descuento y precio</h3><p class="small muted">${esc(l.name)} · Base: ${Number.isSafeInteger(l.unitCents)?money(l.unitCents):'—'}</p></div><button type="button" class="btn secondary" data-tpv-action="close-line-discount" aria-label="Cerrar">×</button></header>
  <label>Tipo de ajuste<select name="kind"><option value="">Precio original</option>${live()?`<option value="percent" ${l.discountKind==='percent'?'selected':''}>Porcentaje · %</option><option value="amount" ${l.discountKind==='amount'?'selected':''}>Importe · €</option>`:''}${allowPrice?`<option value="price" ${l.discountKind==='price'?'selected':''} ${!priceRules.allowPriceChanges?'disabled':''}>Fijar precio final · €</option>`:''}</select></label>
  <label>Valor<input name="value" inputmode="decimal" placeholder="${l.discountKind==='percent'?'10':'0,00'}" value="${esc(l.discountValue??'')}"></label>
  <footer class="inline-actions"><button type="button" class="btn secondary" data-tpv-action="clear-line-discount">Quitar descuento</button><button type="button" class="btn secondary" data-tpv-action="close-line-discount">Cancelar</button><button type="button" class="btn primary" data-tpv-action="apply-line-discount">Aplicar</button></footer></form></dialog>`;
 }
 function ticketColumnsDialogHtml(){
  const cols=getTicketColumns();
  return `<dialog class="tpv-ticket-columns-dialog" aria-labelledby="tpv-ticket-cols-title"><header><div><h3 id="tpv-ticket-cols-title">Columnas de Venta actual</h3><p class="small muted">Elige las columnas visibles en tu tabla del mostrador. El margen se estima sobre la venta sin IVA tras descuentos y requiere un coste disponible.</p></div><button type="button" class="btn secondary" data-tpv-action="close-ticket-columns" aria-label="Cerrar">×</button></header>
  <div class="tpv-ticket-cols-list">${ticketColumnOptions().map(c=>`<label class="check-field"><input type="checkbox" data-tpv-ticket-col="${c}" ${cols.includes(c)?'checked':''} ${c==='name'?'disabled':''}> ${esc(TICKET_COLUMN_LABELS[c])}</label>`).join('')}</div>
  <footer class="inline-actions"><button type="button" class="btn secondary" data-tpv-action="reset-ticket-columns">Restablecer</button><button type="button" class="btn primary" data-tpv-action="close-ticket-columns">Listo</button></footer></dialog>`;
 }
 function actionsConfigDialogHtml(){
  const pinned=getPinnedActions();
  const fixedItems=[['sale','Mostrador (fijo)'],['reference-actions','Gestión diaria (fijo)'],['history','Pedidos y devoluciones (fijo)'],['session','Caja (fijo)'],['settings','Configuración (fijo)'],['fullscreen','Pantalla completa (fijo)'],['change-operator','Cambiar operador (fijo)'],['exit','Salir del puesto (fijo)']];
  const fixedHtml=fixedItems.map(([,label])=>`<label class="check-field"><input type="checkbox" checked disabled> <span>${esc(label)}</span></label>`).join('');
  return `<dialog class="tpv-actions-config-dialog" aria-labelledby="tpv-actions-cfg-title"><header><div><h3 id="tpv-actions-cfg-title">Atajos del menú Acciones</h3><p class="small muted">Todos los elementos del desplegable Acciones. Los principales permanecen fijos y puedes activar o desactivar los atajos adicionales.</p></div><button type="button" class="btn secondary" data-tpv-action="close-actions-config" aria-label="Cerrar">×</button></header>
  <div class="tpv-ticket-cols-list">${fixedHtml}${OPTIONAL_MENU_ACTIONS.map(([id,label])=>`<label class="check-field"><input type="checkbox" data-tpv-pinned-action="${id}" ${pinned.includes(id)?'checked':''}> ${esc(label)}</label>`).join('')}</div>
  <footer class="inline-actions"><button type="button" class="btn secondary" data-tpv-action="reset-actions-config">Solo fijos</button><button type="button" class="btn primary" data-tpv-action="close-actions-config">Listo</button></footer></dialog>`;
 }
 function canRecoverUncertain(sale){
  return session?.id===sale.sessionId&&stationPermission('canReconcile')&&!hasDraft();
 }
 function uncertainSalesHtml(){
  if(!live()||!adapter?.uncertainSales)return '';
  const sales=adapter.uncertainSales().filter(sale=>sale.id!==receipt?.id);
  if(!sales.length)return '';
  return `<section class="note warn" aria-label="Ventas pendientes de recuperar"><strong>Ventas pendientes de recuperar</strong>
   <ul>${sales.map(sale=>`<li>Operación ${esc(sale.id.slice(0,8))} · No vuelvas a cobrarla.
    ${session?.id===sale.sessionId?`<button type="button" class="btn secondary" data-tpv-action="recover-uncertain" data-operation-id="${esc(sale.id)}" ${canRecoverUncertain(sale)?'':'disabled'}>Recuperar resultado</button>`:'Pertenece a otra sesión de esta caja.'}</li>`).join('')}</ul></section>`;
 }
 function pendingPaymentRecovery(){
  const uncertain= failure.includes('La tienda no ha confirmado la preparación')||failure.includes('La preparación anterior no llegó');
  return live()&&session&&!payment&&uncertain?button('cancel-payment','Volver al ticket'):'';
 }
 function stockAlertDialogHtml(){
  const l=lines.find(row=>row.productId===stockAlertTarget);if(!l)return '';
  const warnText=stockWarning(l);if(!warnText)return '';
  return `<dialog class="tpv-stock-alert-dialog" aria-labelledby="tpv-stock-alert-title"><header><div><h3 id="tpv-stock-alert-title">Aviso de existencias</h3><p class="small muted">${esc(l.name)}</p></div><button type="button" class="btn secondary" data-tpv-action="close-stock-alert" aria-label="Cerrar">×</button></header><p class="note warn">${esc(warnText)}</p><footer class="inline-actions"><button type="button" class="btn primary" data-tpv-action="close-stock-alert">Entendido</button></footer></dialog>`;
 }
 const salePaymentMethods=(methods=['cash','card'])=>methods.filter(id=>id!=='transfer');
 const allowedPaymentForms=(methods,centralMode=false)=>{
  if(centralMode)return paymentFormMethods(methods).filter(id=>id!=='mixed'||checkoutStyle.allowMixed);
  const available=salePaymentMethods(methods);
  if(!available.length)return [];
  const mixable=available.includes('card')||available.length>1;
  return [...available,...(checkoutStyle.allowMixed&&mixable?['mixed']:[])];
 };
 function paymentSelection(fields){
  const method=fields.get('method'),mixed=method==='mixed',available=salePaymentMethods(payment.paymentMethods);
  if(!allowedPaymentForms(payment.paymentMethods).includes(method))throw Error('Este medio de cobro no está habilitado para esta venta.');
  const first=mixed?fields.get('firstMethod'):method,second=mixed?fields.get('externalMethod'):null;
  if(mixed&&(!available.includes(first)||!available.includes(second)||first===second&&first!=='card'))throw Error('Elige dos medios distintos o dos pagos con tarjeta.');
  const total=payment.totalCents,firstAmount=mixed?inputCents(fields.get('firstAmount')):total;
  if(mixed&&(firstAmount<=0||firstAmount>=total))throw Error('Indica un importe para el primer pago entre 0 € y el total del ticket.');
  const parts=[{method:first,amountCents:firstAmount},...(mixed?[{method:second,amountCents:total-firstAmount}]:[])];
  return {parts,cash:parts.find(part=>part.method==='cash')?.amountCents??0};
 }
 function splitMethodsHtml(name,label,fallback){
  const methods=salePaymentMethods(payment.paymentMethods);
  return `<label data-tpv-split hidden>${label}<select name="${name}">${methods.map(id=>`<option value="${id}" ${(paymentValues[name]??fallback)===id?'selected':''}>${esc(payment.paymentLabels?.[id]||paymentLabel(id))}</option>`).join('')}</select></label>`;
 }
 function paymentMarginHtml(){
  if(!canReadCost()||!lines.length)return '';
  let revenue=0,cost=0;
  for(const line of lines){
   const f=ticketFinancials(line);
   if(!Number.isSafeInteger(f.net)||!Number.isSafeInteger(f.profit))return '';
   revenue+=f.net;cost+=f.net-f.profit;
  }
  return `<p class="tpv-payment-margin"><span>Margen de ganancia del ticket</span><b>${esc(tpvMarginSummary(revenue,cost))}</b></p>`;
 }
 function activeExchangeOffsetCents(){return pendingExchange?.totalCents||exchangeCredit?.cents||0;}
 function isZeroChargeExchange(){const off=activeExchangeOffsetCents();return Boolean(payment&&off>0&&payment.totalCents<=off);}
 function exchangeSettlementMethod(){
  const methods=salePaymentMethods(payment?.paymentMethods||[]);
  const refundMethod=pendingExchange?.payments?.[0]?.method||(pendingExchange?.refundMethod&&pendingExchange.refundMethod!=='original'?pendingExchange.refundMethod:null);
  if(refundMethod&&methods.includes(refundMethod))return refundMethod;
  return methods.includes('cash')?'cash':(methods[0]||'cash');
 }
 function paymentLineDiscountCents(){
  if(Number.isSafeInteger(payment?.lineDiscountCents)&&payment.lineDiscountCents>0)return payment.lineDiscountCents;
  const rows=shownLines();
  return rows.reduce((sum,row)=>{
   if(Number.isSafeInteger(row.lineDiscountCents)&&row.lineDiscountCents>0)return sum+row.lineDiscountCents;
   const lineTotal=Number.isSafeInteger(row.totalCents)?row.totalCents:(Number.isSafeInteger(row.unitCents)?row.unitCents*row.qty:null);
   const orig=Number.isSafeInteger(row.originalPriceCents)&&row.originalPriceCents>row.unitCents?row.originalPriceCents:null;
   if(orig!==null&&lineTotal!==null&&orig*row.qty>lineTotal)return sum+(orig*row.qty-lineTotal);
   return sum;
  },0);
 }
 function paymentHtml(){const off=activeExchangeOffsetCents(),zeroEx=isZeroChargeExchange(),netDiff=off>0?payment.totalCents-off:payment.totalCents,lineDisc=paymentLineDiscountCents();return `<dialog class="tpv-payment-dialog" aria-labelledby="tpv-payment-title"><form data-tpv-form="pay" class="tpv-payment">${failure?`<p role="alert" class="note bad">${esc(failure)}</p>`:''}<h4 id="tpv-payment-title">${zeroEx?'Cambio de producto · Sin cobro al cliente':payment.localEstimate?'Cobro sin conexión':wording('Cobro de práctica','Cobro · cálculo verificado en la tienda')}</h4>${payment.localEstimate?'<p>Importe calculado con el catálogo guardado. La venta quedará pendiente de comprobar y registrar cuando vuelva la conexión.</p>':''}${pendingExchange?`<p class="note" role="status"><strong>Cambio de producto</strong> · Devolución: −${money(pendingExchange.totalCents)} · Nuevos artículos: ${money(payment.totalCents)} · ${payment.totalCents===pendingExchange.totalCents?'<strong>Cambio exacto: 0,00 €</strong>':payment.totalCents>pendingExchange.totalCents?`<strong>Diferencia a cobrar: +${money(payment.totalCents-pendingExchange.totalCents)}</strong>`:`<strong>Diferencia a devolver al cliente: −${money(pendingExchange.totalCents-payment.totalCents)}</strong>`}</p>`:''}${exchangeCredit?`<p class="note" role="status"><strong>Cambio de producto</strong> · Crédito devuelto: ${money(exchangeCredit.cents)} · ${payment.totalCents===exchangeCredit.cents?'<strong>Diferencia: 0,00 € (cambio exacto)</strong>':payment.totalCents>exchangeCredit.cents?`<strong>Cobrar diferencia: +${money(payment.totalCents-exchangeCredit.cents)}</strong>`:`<strong>Devolver al cliente: ${money(exchangeCredit.cents-payment.totalCents)}</strong>`}</p>`:''}${lineDisc>0?`<p>Descuento en artículos: −${money(lineDisc)}</p>`:''}${payment.discountCents?`<p>Descuento del ticket: −${money(payment.discountCents)}</p>`:''}${taxSummaryHtml(payment,displayOptions.showTaxBreakdown)}${paymentMarginHtml()}<p class="tpv-payment-amount">${zeroEx?(netDiff===0?'Diferencia a cobrar <strong>0,00 €</strong>':`Diferencia a devolver <strong>−${money(-netDiff)}</strong>`):off>0?`Diferencia a cobrar <strong>+${money(netDiff)}</strong>`:`Total <strong>${money(payment.totalCents)}</strong>`}</p>
  <label ${zeroEx?'hidden':''}>Forma de pago<select name="method" data-tpv-method ${zeroEx?'disabled':''}>${allowedPaymentForms(payment.paymentMethods).map(key=>`<option value="${key}" ${paymentValues.method===key?'selected':''}>${esc(payment.paymentLabels?.[key]||paymentLabel(key))}${!live()?' · práctica':''}</option>`).join('')}</select></label>
  ${splitMethodsHtml('firstMethod','Primer medio de pago',salePaymentMethods(payment.paymentMethods)[0])}
  ${splitMethodsHtml('externalMethod','Segundo medio de pago',salePaymentMethods(payment.paymentMethods).find(id=>id!=='cash'))}
  <label data-tpv-split hidden><span data-tpv-first-label>Importe del primer pago · €</span><input name="firstAmount" inputmode="decimal" value="${esc(paymentValues.firstAmount??'')}"></label>
  <label data-tpv-split hidden><span data-tpv-second-label>Importe del segundo pago · €</span><input name="secondAmount" inputmode="decimal" value="${esc(paymentValues.secondAmount??'')}"></label>
  <label data-tpv-received ${zeroEx?'hidden':''}><span data-tpv-received-label>${off>0&&netDiff>0?'Efectivo recibido (diferencia) · €':'Efectivo recibido · €'}</span><input name="received" inputmode="decimal" placeholder="0,00" value="${esc(paymentValues.received??'')}" autocomplete="off" ${zeroEx?'disabled':''}></label>${zeroEx?'':cashCountHtml('received',cashStyle,paymentValues)}
  <div class="tpv-denominations" data-tpv-denominations role="group" aria-label="Efectivo entregado" ${zeroEx?'hidden':''}>
   <button type="button" class="btn secondary" data-tpv-tender-exact>Importe exacto</button>
   ${cashStyle.denominations.filter(face=>face>=500).map(face=>`<button type="button" class="btn secondary" data-tpv-tender="${face}" aria-label="Entregado ${face/100} euros">${face/100} €</button>`).join('')}
  </div>
  ${zeroEx?'':paymentReferenceFields(payment,paymentValues)}<output class="tpv-tender-preview" data-tpv-tender-preview role="status" aria-label="Desglose del cobro" aria-live="polite"></output>
  <label class="tpv-check" data-tpv-card-accept hidden><input type="checkbox" name="cardAccepted" ${paymentValues.cardAccepted==='on'||(live()&&paymentValues.cardAccepted===undefined)?'checked':''}> ${wording('Acepto el pago externo ficticio','He comprobado que el cobro externo está recibido. TotusTPV registra el cobro; no opera el datáfono ni el banco.')}</label>
  ${!live()?`<label>Simular resultado<select name="scenario">${[['normal','Venta correcta'],['lost-response','Respuesta perdida: recuperar sin repetir'],['rejected','Pago rechazado']].map(([key,label])=>`<option value="${key}" ${paymentValues.scenario===key?'selected':''}>${label}</option>`).join('')}</select></label>`:''}
  <div class="inline-actions">${button('cancel-payment','Volver al ticket')}<button class="btn primary" type="submit">${zeroEx?(netDiff===0?'Confirmar cambio (0,00 €)':`Confirmar cambio y devolver −${money(-netDiff)}`):payment.localEstimate?'Guardar venta en este dispositivo':off>0?`Cobrar diferencia (+${money(netDiff)})`:wording('Confirmar venta de práctica','Confirmar cobro y crear pedido')}</button></div></form></dialog>`;}
 function receiptHtml(){if(receipt.localQueued)return `<section class="card card-pad tpv-receipt tpv-receipt-pending" aria-label="Resultado de venta"><span class="tpv-receipt-status" aria-hidden="true">↻</span><h3>Venta guardada en este dispositivo</h3><p><b>${esc(receipt.reference)}</b> · ${money(receipt.totalCents)}</p><p>Cambio: ${money(receipt.changeCents||0)}</p><p>Se enviará automáticamente cuando vuelva la conexión. No vuelvas a cobrar esta venta.</p><small>Pendiente de registrar en la tienda.</small><div class="inline-actions">${button('recover','Sincronizar ahora','primary')}${button('next','Nuevo ticket')}</div></section>`;if(receipt.status==='cancelled')return `<section class="card card-pad tpv-receipt tpv-receipt-cancelled"><span class="tpv-receipt-status" aria-hidden="true">—</span><h3>Intento cerrado sin pedido</h3><p>Se conserva la incidencia y su revisión. No se ha vuelto a enviar la venta.</p>${button('next','Nuevo ticket','primary')}</section>`;const uncertain=receipt.status!=='confirmed',ex=receipt.exchangeSummary;return `<section class="card card-pad tpv-receipt ${uncertain||receipt.needsReview?'tpv-receipt-pending':'tpv-receipt-confirmed'}" aria-label="Resultado de venta"><span class="tpv-receipt-status" aria-hidden="true">${uncertain||receipt.needsReview?'!':'✓'}</span><h3>${receipt.needsReview?'Venta pendiente de revisión':uncertain?'Respuesta pendiente de recuperar':ex?'Cambio completado':central()?'Venta registrada en Central':wording('Venta de práctica registrada','Pedido verificado en PrestaShop')}</h3>
  <p>${receipt.reference?`<b>${esc(receipt.reference)}</b> · `:''}${ex?(ex.diffCents===0?'Diferencia 0,00 € (sin cobro al cliente)':ex.diffCents>0?`Diferencia cobrada +${money(ex.diffCents)}`:`Diferencia devuelta −${money(-ex.diffCents)}`):money(receipt.totalCents)}</p>${ex?`<p class="small muted">Artículo nuevo: ${money(receipt.totalCents)} · Devolución aplicada: −${money(ex.refundCents)}</p>`:''}${uncertain?'':taxSummaryHtml(receipt,displayOptions.showTaxBreakdown)}${central()&&!uncertain?`<dl><div><dt>Cobrado</dt><dd>${money(receipt.paidCents||0)}</dd></div><div><dt>Saldo pendiente</dt><dd>${money(receipt.outstandingCents||0)}</dd></div>${receipt.dueDate?`<div><dt>Vencimiento</dt><dd>${esc(receipt.dueDate)}</dd></div>`:''}</dl>`:''}<p>${receipt.needsReview?'El cálculo o los datos de la venta necesitan revisión. No se enviará automáticamente ni debes volver a cobrar al cliente.':uncertain?'No confirmes otro ticket para repetir esta venta. Recupera el resultado de la misma operación.':ex&&ex.diffCents<=0?'Sin cobro adicional al cliente. Stock actualizado.':wording('Cambio de práctica: ','Cambio devuelto: ')+money(receipt.changeCents||0)}</p>
  <small>${wording('Simulación: no existe pedido ni pago real en PrestaShop.',uncertain?(live()&&canAssign()?'No se ha confirmado el resultado; pulsa «Recuperar resultado». Si sigue sin aparecer ningún pedido, usa «Revisar incidencia» o «Eliminar operación» para comprobar que no existe pedido y cerrarlo, o pulsa «Nuevo ticket» para seguir atendiendo mientras tanto.':live()?'No se ha confirmado el resultado; consulta la misma operación o pulsa «Nuevo ticket» para seguir atendiendo y pide a un responsable que revise la incidencia.':'No se ha confirmado el resultado; consulta la misma operación.'):central()?'Venta y cobros guardados en Central.':'Pedido y pago registrados en preproducción.')}${receipt.hasLoss?' Marcada como pérdida (dto. 100 %); admite devolución recuperando el producto y eliminando la pérdida.':''}</small><div class="inline-actions">${uncertain?button('recover','Recuperar resultado','primary')+button('next','Nuevo ticket'):button('next','Nuevo ticket','primary')}${(live()||central())&&!uncertain?documentButtons(receipt.id):''}${live()&&uncertain&&canAssign()?button('review-incident','Revisar incidencia')+`<button type="button" class="btn secondary" data-tpv-delete-op="${esc(receipt.id)}">Eliminar operación</button>`:''}</div>${incidentForm?`<form data-tpv-form="incident" class="tpv-payment"><h4>Cerrar intento sin pedido</h4><p>El servidor comprobará que la ejecución terminó sin pedido. Revisa también que no quede ningún cobro externo pendiente.</p><label>Resultado de la revisión<select name="settlementReview"><option value="not-collected">No se recibió ningún cobro</option><option value="returned-externally">Cobro externo devuelto y comprobado</option></select></label><label>Motivo y comprobación<input name="reason" minlength="10" maxlength="500" value="Eliminada sin pedido en tienda" required></label><label class="tpv-check"><input name="accepted" type="checkbox" required> He revisado el cobro y confirmo este resultado.</label><button class="btn primary" type="submit">Verificar y cerrar incidencia</button></form>`:''}</section>`;}
 function documentButtons(id,refunds=[]){const refundButtons=(refunds||[]).filter(r=>r.status==='confirmed').map(r=>`<button type="button" class="btn secondary" data-tpv-document="credit-note" data-sale-id="${esc(id)}" data-refund-id="${esc(r.id)}">${central()?'Ticket de devolución':'Abono PDF'} · ${money(r.totalCents)}</button>${live()&&readThermalReturn?`<button type="button" class="btn secondary" data-tpv-document="return-ticket" data-sale-id="${esc(id)}" data-refund-id="${esc(r.id)}">Ticket de devolución</button>`:''}${live()&&issueRefundVoucher&&voucherDrawer(r.id)&&can('edit')?`<button type="button" class="btn secondary" data-tpv-refund-voucher="${esc(r.id)}">Ver o recuperar vale</button>`:''}`).join('');if(central())return `<button type="button" class="btn secondary" data-tpv-document="receipt" data-sale-id="${esc(id)}">Ver / Imprimir ticket</button><details class="tpv-document-actions" ${busy?'inert':''}><summary class="btn secondary">Más documentos ▾</summary><div class="inline-actions"><button type="button" class="btn secondary" data-tpv-document="gift" data-sale-id="${esc(id)}">Ticket regalo</button><button type="button" class="btn secondary" data-tpv-document="business-invoice" data-sale-id="${esc(id)}">Factura (datos fiscales)</button>${refundButtons}</div></details>`;return `<button type="button" class="btn secondary" data-tpv-document="receipt" data-sale-id="${esc(id)}">Ver / Imprimir ticket</button><details class="tpv-document-actions" ${busy?'inert':''}><summary class="btn secondary">Más documentos ▾</summary><div class="inline-actions">${[['gift','Ticket regalo'],['invoice','Factura PDF'],['business-invoice','Factura (datos fiscales)'],['delivery','Albarán PDF']].map(([kind,label])=>`<button type="button" class="btn secondary" data-tpv-document="${kind}" data-sale-id="${esc(id)}">${label}</button>`).join('')}${refundButtons}${live()&&typeof adapter?.findInvoiceSignature==='function'?`<button type="button" class="btn secondary" data-tpv-signature-sale="${esc(id)}">${signatureRules.enabled&&canSell()&&session?'Firmar factura':'Factura firmada'}</button>`:''}${live()&&onBilling&&canBilling()?`<button type="button" class="btn secondary" data-tpv-billing="${esc(id)}">Ver en Facturación</button>`:''}</div></details>`;}
 function draftsHtml(){return `<section class="card card-pad tpv-records"><header class="tpv-screen-heading"><div><h3>Tickets aparcados · esta caja</h3><p>Se muestran los últimos 100. Al recuperar se recalculan precios, impuestos y disponibilidad.</p></div><div class="inline-actions">${button('reference-actions','← Gestión diaria')}${button('refresh-drafts','Actualizar tickets')}${button('sale','Volver al mostrador')}</div></header>
  <div class="tpv-history">${parked.map(row=>{const expiry=parkingExpiry(row),current=row.status==='checkout'&&row.mine&&row.sessionId===session.id,
   available=central()?row.status==='parked'||row.mine&&row.sessionId===session.id:row.status==='parked'||row.mine||row.sessionId!==session.id;
   return `<article><div><strong>${esc(row.label)}</strong><small>${row.lineCount} ${row.lineCount===1?'línea':'líneas'} · ${expiry.expired?'Caducado':row.status==='parked'?'Aparcado':row.mine?'En uso por ti':'En uso por otro operador'}</small><small>${expiry.expiresAt?'Validez hasta '+esc(new Date(expiry.expiresAt).toLocaleString('es-ES')):'Sin caducidad'}${expiry.expired?' · Se conserva para consulta y archivo.':''}</small></div>
    ${current?`<button type="button" class="btn secondary" data-tpv-recover="${esc(row.checkoutId)}">${expiry.expired?'Consultar cobro pendiente':'Continuar cobro'}</button>`:`<button type="button" class="btn secondary" data-tpv-draft-id="${esc(row.id)}" ${!available||expiry.expired||!canSell()?'disabled':''}>Recuperar ticket</button>`}
    ${canSell()&&can('edit')&&(row.status==='parked'||row.status==='claimed'&&row.mine)?`<button type="button" class="btn secondary" data-tpv-archive-draft="${esc(row.id)}">Archivar</button>`:''}</article>`;}).join('')||'<p>No hay tickets aparcados en esta caja.</p>'}</div></section>`;}
 function orderLocalDateKey(value){if(!value)return '';const d=new Date(value);if(Number.isNaN(d.getTime()))return '';return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
 function matchesOrderDateRange(op,from='',to=''){if(!from&&!to)return true;const keys=[orderLocalDateKey(op?.createdAt),...(op?.refunds||[]).map(r=>orderLocalDateKey(r?.created_at||r?.createdAt||r?.confirmed_at))].filter(Boolean);return keys.some(k=>(!from||k>=from)&&(!to||k<=to));}
 async function lookupTicket(value,{counter=false,dateFrom=orderDateFrom,dateTo=orderDateTo}={}){
  if(returnForm)throw Error('Termina o cancela la devolución actual antes de buscar otro pedido.');
  if(dateFrom&&dateTo&&dateFrom>dateTo)throw Error('La fecha «Desde» no puede ser posterior a «Hasta».');
  const query=central()?localOrderLookupInput(value):orderLookupInput(value),run=generation,owner=identity();
  const ordersQuery=central()?{...query,...(dateFrom?{dateFrom}:{}),...(dateTo?{dateTo}:{})}:query;
  const scope=()=>JSON.stringify([selectedStore,selectedDrawer,session?.id]),before=scope();
  let rows;
   try{rows=!counter&&webHistory&&receiptStyle.showOnlineTickets?await adapter.webOrders(query):await adapter.orders(ordersQuery);}
   catch(error){
    if(run===generation&&owner===identity()&&host&&before===scope()){
     history=[];displayedVoucher=null;documentPreview=null;orderLookup=value;orderDateFrom=dateFrom;orderDateTo=dateTo;
     if(notice.startsWith('Historial:'))notice='';
    }
    throw error;
   }
  if(run!==generation||owner!==identity()||!host||before!==scope())return;
  if(counter){webHistory=false;tab='history';}
  displayedVoucher=null;
  orderLookup=value;orderDateFrom=dateFrom;orderDateTo=dateTo;focusOrderLookup=true;documentPreview=null;history=rows;
  const rangeLabel=dateFrom||dateTo?` (${[dateFrom?'desde '+dateFrom:'',dateTo?'hasta '+dateTo:''].filter(Boolean).join(' ')})`:'';
  notice='Historial: '+(query.reference?'referencia '+query.reference:query.orderId?'pedido #'+query.orderId:'últimos 100 pedidos confirmados de todas las cajas de esta tienda')+rangeLabel+'.';
 }
 function detailLineName(l){
  if(!l)return '';
  const base=typeof l.base_name==='string'?l.base_name.trim():'';
  const variant=typeof l.variant_name==='string'?l.variant_name.trim():'';
  return String(l.name||l.displayName||l.productName||l.product_name||l.title||(base?(variant?`${base} · ${variant}`:base):'')||'').trim();
 }
 function detailLineImage(l){return String(l?.imageUrl||l?.image_url||l?.image||'').trim();}
 function orderDetailLinesHtml(op){
  const lines=Array.isArray(op?.lines)?op.lines:[];
  if(!lines.length)return '<p class="small muted">Este pedido no tiene líneas detalladas disponibles.</p>';
  return `<div class="tpv-order-detail-lines" data-tpv-order-detail-lines>${lines.map(l=>{
   const qty=l.qty??l.quantity??1;
   const unit=Number.isSafeInteger(l.unitCents)?money(l.unitCents):Number.isSafeInteger(l.unitTaxInclMicros)?money(Math.round(l.unitTaxInclMicros/10000)):'—';
   const total=Number.isSafeInteger(l.totalCents)?money(l.totalCents):Number.isSafeInteger(l.lineTaxInclCents)?money(l.lineTaxInclCents):Number.isSafeInteger(l.unitCents)?money(Math.round(l.unitCents*qty)):'—';
   const meta=[l.reference?`Ref: ${l.reference}`:'',`Ctd: ${qty}`,`Ud.: ${unit}`].filter(Boolean).join(' · ');
   const disc=l.discount?.kind==='percent'?` (-${(l.discount.value/100).toLocaleString('es-ES',{maximumFractionDigits:2})}%)`:l.discount?.kind==='amount'?` (-${money(l.discount.value)})`:l.discount?.kind==='price'?` (Fijo ${money(l.discount.value)})`:'';
   const name=detailLineName(l)||'Artículo';
   const img=detailLineImage(l);
   return `<div class="tpv-order-detail-line">${img?`<img src="${esc(img)}" alt="" referrerpolicy="no-referrer">`:`<div class="tpv-order-detail-thumb">${productIcon}</div>`}<div><strong>${esc(name)}</strong><small>${esc(meta+disc)}</small></div><b>${esc(total)}</b></div>`;
  }).join('')}</div>`;
 }
 function buildOrderCatalogMaps(){
  const imgById=new Map(),itemById=new Map();
  const addItem=item=>{
   const img=detailLineImage(item);
   const keys=[];
   if(item.centralItemId)keys.push(String(item.centralItemId));
   if(item.id)keys.push(String(item.id));
   if(item.nativeProductId){keys.push(String(item.nativeProductId),String(item.nativeProductId)+':0');}
   if(item.sourceProductId){keys.push(String(item.sourceProductId),String(item.sourceProductId)+':0');}
   if(item.reference)keys.push('ref:'+String(item.reference).trim().toLowerCase());
   const n=detailLineName(item).toLowerCase();if(n)keys.push('name:'+n);
   for(const k of keys){
    if(img&&!imgById.has(k))imgById.set(k,img);
    if(!itemById.has(k))itemById.set(k,item);
   }
  };
  for(const item of (Array.isArray(products)?products:[]))addItem(item);
  for(const item of (Array.isArray(historyCatalogItems)?historyCatalogItems:[]))addItem(item);
  return {imgById,itemById};
 }
 async function ensureHistoryCatalog(){
  const scope=JSON.stringify([selectedStore,selectedDrawer,session?.id]);
  if(historyCatalogScope===scope&&historyCatalogItems.length)return;
  const src=catalogueSource();if(!src?.searchProducts)return;
  const baseQuery={...(catalogueSession()?.id?{sessionId:catalogueSession().id}:{}),groupVariants:false,catalogueFilters:{hideUnavailable:false,excludedCategories:[]},includeInactive:true};
  try{
   const found=await src.searchProducts({...baseQuery,pageSize:'all'});
   const items=Array.isArray(found)?found:(found?.items||[]);
   if(scope===JSON.stringify([selectedStore,selectedDrawer,session?.id])&&items.length){
    historyCatalogScope=scope;historyCatalogItems=items;
    if(tab==='history'&&!orderDetail&&host&&allowed()&&mountedActor===identity())render();
   }
  }catch{}
 }
 function orderMarginHtml(op){
  if(!canReadCost())return '';
  const opLines=Array.isArray(op?.lines)?op.lines:[];
  if(!opLines.length)return '';
  const {itemById}=buildOrderCatalogMaps();
  let revenue=0,cost=0;
  for(const l of opLines){
   const pid=String(l.productId||l.product_id||''),basePid=pid.includes(':')?pid.split(':')[0]:'',ref=l.reference?String(l.reference).trim().toLowerCase():'',lname=detailLineName(l).toLowerCase();
   const item=itemById.get(pid)||(basePid?itemById.get(basePid):null)||itemById.get(String(l.centralItemId||''))||(ref?itemById.get('ref:'+ref):null)||(lname?itemById.get('name:'+lname):null)||null;
   const qty=Number(l.qty??l.quantity??1)||1;
   const taxBps=Number(item?.taxBasisPoints??2100);
   const totalLineCents=Number.isSafeInteger(l.totalCents)?l.totalCents:(Number.isSafeInteger(l.line_cents)?l.line_cents:0);
   const lineNet=Number.isSafeInteger(l.netCents)?l.netCents:(Number.isSafeInteger(l.lineTaxExclCents)?l.lineTaxExclCents:Math.round(totalLineCents/(1+taxBps/10000)));
   const unitCost=Number.isFinite(Number(l.costNet))&&Number(l.costNet)>0?Math.round(Number(l.costNet)*100):(Number.isSafeInteger(item?.costCents)&&item.costCents>0?item.costCents:0);
   if(!(unitCost>0))return '';
   revenue+=lineNet;cost+=Math.round(unitCost*qty);
  }
  return `<div style="color:#0f766e"><span>Margen de ganancia</span><strong>${esc(tpvMarginSummary(revenue,cost))}</strong></div>`;
 }
 function orderRefundSummary(op){
  const confirmed=Array.isArray(op?.refunds)?op.refunds.filter(r=>r.status==='confirmed'):[];
  const totalCents=Number(op?.totalCents||0);
  const refundedCents=confirmed.reduce((sum,r)=>sum+Number(r.totalCents??r.total_cents??0),0);
  const netCents=Math.max(0,totalCents-refundedCents);
  const fullyRefunded=confirmed.length>0&&totalCents>0&&netCents===0;
  const partiallyRefunded=confirmed.length>0&&refundedCents>0&&netCents>0;
  return {confirmed,totalCents,refundedCents,netCents,fullyRefunded,partiallyRefunded};
 }
 function orderDetailHtml(op){
  const payments=Array.isArray(op?.payments)?op.payments:[];
  const rf=orderRefundSummary(op);
  const payText=payments.length?payments.map(p=>`${paymentLabel(p.method)}: ${money(p.amountCents)}`).join(' · '):'Sin desglose';
  const count=Array.isArray(op?.lines)?op.lines.length:0;
  const statusLabel=rf.fullyRefunded?'Devuelto':rf.partiallyRefunded?'Devuelto parcial':op.status==='confirmed'?'Pedido registrado':esc(op.status||'');
  return `<dialog class="tpv-product-dialog tpv-order-detail-dialog" aria-labelledby="tpv-order-detail-title"><header class="tpv-product-heading"><div><small>DETALLE DE LA VENTA</small><h3 id="tpv-order-detail-title">${esc(op.reference||'Venta')}</h3></div><button type="button" class="btn secondary" data-tpv-action="close-order-detail" aria-label="Cerrar detalle">×</button></header><div class="tpv-order-detail-body"><dl><div><dt>Fecha</dt><dd>${op.createdAt?esc(new Date(op.createdAt).toLocaleString('es-ES')):'—'}</dd></div><div><dt>Estado</dt><dd>${statusLabel}</dd></div>${op.customer?.name?`<div><dt>Cliente</dt><dd>${esc(op.customer.name)}</dd></div>`:''}<div><dt>Forma de pago</dt><dd>${esc(payText)}</dd></div>${op.note?`<div><dt>Nota</dt><dd>${esc(op.note)}</dd></div>`:''}</dl><h4>Productos ${count?`(${count})`:''}</h4>${op._loadingLines?'<p class="small muted">Cargando productos del pedido…</p>':orderDetailLinesHtml(op)}<div class="tpv-order-detail-totals">${Number.isSafeInteger(op.totalTaxExclCents)?`<div><span>Base imponible</span><span>${money(op.totalTaxExclCents)}</span></div>`:''}<div><strong>Total venta</strong><strong>${money(op.totalCents||0)}</strong></div>${orderMarginHtml(op)}${rf.confirmed.length?`<div><span>Devuelto</span><span>−${money(rf.refundedCents)}</span></div><div><strong>Total neto</strong><strong>${money(rf.netCents)}</strong></div>`:''}</div></div><footer class="tpv-order-detail-footer">${(live()||central())&&op.id?`<button type="button" class="btn secondary" data-tpv-document="receipt" data-sale-id="${esc(op.id)}">Ver / Imprimir ticket</button>`:''}<button type="button" class="btn primary" data-tpv-action="close-order-detail">Cerrar</button></footer></dialog>`;
 }
 function closeOrderDetail(){host?.querySelector('.tpv-order-detail-dialog')?.remove();orderDetail=null;}
 function businessInvoiceDialogHtml(doc){
  return `<dialog class="tpv-product-dialog tpv-order-detail-dialog tpv-business-invoice-dialog" aria-labelledby="tpv-biz-inv-title"><form data-tpv-form="business-invoice"><header class="tpv-product-heading"><div><small>FACTURA PARA CLIENTE / EMPRESA</small><h3 id="tpv-biz-inv-title">${esc(doc.reference||'Venta')} · ${money(doc.total_cents||0)}</h3></div><button type="button" class="btn secondary" data-tpv-action="close-business-invoice" aria-label="Cerrar">×</button></header><div class="tpv-order-detail-body"><p class="small muted">Introduce los datos fiscales del cliente o empresa para emitir e imprimir la factura correspondiente a esta venta.</p><label>Razón social / Nombre completo<input name="customerName" required maxlength="160" value="${esc(doc.customer_name&&doc.customer_name!=='Cliente de mostrador'?doc.customer_name:'')}" placeholder="Ej. Empresa S.L. o Nombre Apellidos"></label><label>NIF / CIF<input name="customerVat" required maxlength="32" value="${esc(doc.customer_vat||'')}" placeholder="Ej. B12345678 o 12345678A"></label><label>Dirección fiscal (opcional)<input name="customerAddress" maxlength="250" value="${esc(doc.customer_address||'')}" placeholder="Calle, código postal, ciudad"></label></div><footer class="tpv-order-detail-footer"><button type="button" class="btn secondary" data-tpv-action="close-business-invoice">Cancelar</button><button type="submit" class="btn primary">Imprimir / Guardar PDF</button></footer></form></dialog>`;
 }
 function closeConfirmDialogHtml(){
  if(!closeConfirmState)return '';
  const {report,noSales,options,closeOptions}=closeConfirmState;
  const previewHtml=cashClosePaperPreview(options,closeOptions,{closeData:report,merchant:report.merchant});
  return `<dialog class="tpv-product-dialog tpv-order-detail-dialog tpv-close-confirm-dialog" aria-labelledby="tpv-close-confirm-title"><header class="tpv-product-heading"><div><small>CONFIRMAR CIERRE DE CAJA</small><h3 id="tpv-close-confirm-title">${esc([report.storeName,report.drawerName].filter(Boolean).join(' · ')||'Ticket de cierre')}</h3></div><button type="button" class="btn secondary" data-tpv-action="cancel-close-confirm" aria-label="Cerrar">×</button></header><div class="tpv-order-detail-body">${noSales?'<p class="note warn" style="margin:0">ATENCIÓN: No hay ninguna venta ni devolución registrada en esta sesión (0,00 €). Revisa el ticket antes de confirmar el cierre definitivo.</p>':''}<div style="display:flex;justify-content:center;padding:8px;background:#f8fafc;border:1px solid var(--line,#dbe5ed);border-radius:10px;max-height:58dvh;overflow:auto">${previewHtml}</div></div><footer class="tpv-order-detail-footer"><button type="button" class="btn secondary" data-tpv-action="cancel-close-confirm">Cancelar</button><button type="button" class="btn secondary" data-tpv-action="print-close-confirm">Imprimir</button><button type="button" class="btn secondary" data-tpv-action="confirm-close-only">Sí, cerrar caja</button><button type="button" class="btn primary" data-tpv-action="confirm-close-print">Imprimir y cerrar caja</button></footer></dialog>`;
 }
 function openBusinessInvoiceDialog(doc){
  businessInvoiceDoc=doc;
 }
 async function openOrderDetail(op){
  closeOrderDetail();
  orderDetail=structuredClone(op);
  const needsLines=!Array.isArray(orderDetail.lines)||!orderDetail.lines.length||orderDetail.lines.some(l=>!detailLineName(l));
  if(needsLines&&(live()||central())&&orderDetail.id){orderDetail._loadingLines=true;}
  host.insertAdjacentHTML('beforeend',orderDetailHtml(orderDetail));
  const dialog=host?.querySelector('.tpv-order-detail-dialog');
  if(!dialog)return;
  dialog.showModal();
  dialog.addEventListener('cancel',event=>{event.preventDefault();closeOrderDetail();});
  const current=orderDetail;
  if(current._loadingLines){
   try{
    const doc=await ticketDocument(adapter,{saleId:current.id,kind:'receipt'},session?.drawerId||selectedDrawer);
    if(orderDetail!==current||!host||!allowed()||mountedActor!==identity())return;
    current._loadingLines=false;
    if(Array.isArray(doc?.lines)&&doc.lines.length){
     current.lines=doc.lines.map(l=>({productId:l.product_id?(l.product_id+':'+(l.attribute_id||0)):l.reference||detailLineName(l),name:detailLineName(l),reference:l.reference||'',imageUrl:detailLineImage(l),qty:l.quantity??l.qty??1,unitCents:Number.isSafeInteger(l.unit_cents)?l.unit_cents:Number.isSafeInteger(l.line_cents)?Math.round(l.line_cents/Math.max(1,l.quantity??1)):null,totalCents:Number.isSafeInteger(l.line_cents)?l.line_cents:l.total_cents}));
     if(Number.isSafeInteger(doc.total_tax_excl_cents))current.totalTaxExclCents=doc.total_tax_excl_cents;
     if(!current.customer?.name&&doc.customer_name&&doc.customer_name!=='Cliente de mostrador')current.customer={name:doc.customer_name};
    }
    const existing=host.querySelector('.tpv-order-detail-dialog');
    if(existing){existing.innerHTML=orderDetailHtml(current).replace(/^<dialog[^>]*>|<\/dialog>$/g,'');}
   }catch{
    if(orderDetail===current){current._loadingLines=false;const existing=host.querySelector('.tpv-order-detail-dialog');if(existing)existing.innerHTML=orderDetailHtml(current).replace(/^<dialog[^>]*>|<\/dialog>$/g,'');}
   }
  }
  const indexCatalogue=(items,byId)=>{
   for(const item of items){
    const img=detailLineImage(item);
    if(!img)continue;
    if(item.centralItemId)byId.set(String(item.centralItemId),img);
    if(item.id)byId.set(String(item.id),img);
    if(item.nativeProductId){
     byId.set(String(item.nativeProductId),img);
     byId.set(String(item.nativeProductId)+':0',img);
    }
    if(item.sourceProductId){
     byId.set(String(item.sourceProductId),img);
     byId.set(String(item.sourceProductId)+':0',img);
    }
    if(item.reference)byId.set('ref:'+String(item.reference).trim().toLowerCase(),img);
    const n=detailLineName(item).toLowerCase();
    if(n)byId.set('name:'+n,img);
   }
  };
  const applyImages=(byId)=>{
   let updated=false;
   for(const line of current.lines||[]){
    if(detailLineImage(line))continue;
    const pid=String(line.productId||line.product_id||'');
    const basePid=pid.includes(':')?pid.split(':')[0]:'';
    const ref=line.reference?String(line.reference).trim().toLowerCase():'';
    const lname=detailLineName(line).toLowerCase();
    const img=byId.get(pid)||(basePid?byId.get(basePid):'')||byId.get(String(line.centralItemId||''))||(ref?byId.get('ref:'+ref):'')||(lname?byId.get('name:'+lname):'')||'';
    if(img){line.imageUrl=img;updated=true;}
   }
   if(updated){
    const wrap=host.querySelector('[data-tpv-order-detail-lines]');
    if(wrap)wrap.outerHTML=orderDetailLinesHtml(current);
   }
   return updated;
  };
  const byId=new Map();
  if(Array.isArray(products)&&products.length){indexCatalogue(products,byId);applyImages(byId);}
  const stillMissing=(current.lines||[]).some(l=>!detailLineImage(l));
  if(stillMissing&&catalogueSource()?.searchProducts){
   const baseQuery={...(catalogueSession()?.id?{sessionId:catalogueSession().id}:{}),groupVariants:false,catalogueFilters:{hideUnavailable:false,excludedCategories:[]},includeInactive:true};
   void (async()=>{
    try{
     const found=await catalogueSource().searchProducts({...baseQuery,pageSize:'all'});
     if(orderDetail!==current||!host||!allowed()||mountedActor!==identity())return;
     const items=Array.isArray(found)?found:(found?.items||[]);
     indexCatalogue(items,byId);
     applyImages(byId);
    }catch{}
    const pending=(current.lines||[]).filter(l=>!detailLineImage(l)&&(l.reference||detailLineName(l))).slice(0,8);
    if(!pending.length)return;
    await Promise.all(pending.map(async line=>{
     const q=String(line.reference||detailLineName(line)).trim();
     if(!q)return;
     try{
      const res=await catalogueSource().searchProducts({...baseQuery,search:q,pageSize:20});
      const rows=Array.isArray(res)?res:(res?.items||[]);
      indexCatalogue(rows,byId);
     }catch{}
    }));
    if(orderDetail!==current||!host||!allowed()||mountedActor!==identity())return;
    applyImages(byId);
   })();
  }
 }
 function historyHtml(){
  const {imgById}=buildOrderCatalogMaps();
  const orderThumbs=op=>{
   const lines=Array.isArray(op?.lines)?op.lines:[];
   if(!lines.length)return '';
   const imgs=[];const seen=new Set();
   for(const l of lines){
    const pid=String(l.productId||l.product_id||''),basePid=pid.includes(':')?pid.split(':')[0]:'',ref=l.reference?String(l.reference).trim().toLowerCase():'',lname=detailLineName(l).toLowerCase();
    const img=detailLineImage(l)||imgById.get(pid)||(basePid?imgById.get(basePid):'')||imgById.get(String(l.centralItemId||''))||(ref?imgById.get('ref:'+ref):'')||(lname?imgById.get('name:'+lname):'')||'';
    if(!img||seen.has(img))continue;
    seen.add(img);
    imgs.push(`<img class="tpv-history-thumb" src="${esc(img)}" width="28" height="28" alt="" referrerpolicy="no-referrer">`);
    if(imgs.length>=3)break;
   }
   return imgs.length?`<div class="tpv-history-thumbs">${imgs.join('')}${lines.length>3?`<small class="muted">+${lines.length-3}</small>`:''}</div>`:'';
  };
  return `<section class="card card-pad tpv-records"><header class="tpv-screen-heading"><div><h3>${wording('Tickets de esta sesión de práctica','Pedidos y devoluciones · esta tienda')}</h3><p>Consulta ventas, reimprime documentos o inicia una devolución.</p></div><div class="inline-actions">${button('reference-actions','← Gestión diaria')}${button('sale','Volver al mostrador')}</div></header>${live()||central()?`<form data-tpv-order-search class="inline-actions"><label>Número o referencia<input name="orderId" value="${esc(orderLookup)}" inputmode="text" maxlength="${central()?23:15}" placeholder="Escanea o escribe el pedido"></label><label>Desde<input name="dateFrom" type="date" value="${esc(orderDateFrom)}" aria-label="Fecha desde"></label><label>Hasta<input name="dateTo" type="date" value="${esc(orderDateTo)}" aria-label="Fecha hasta"></label><button class="btn secondary" type="submit">Buscar pedido</button>${orderLookup||orderDateFrom||orderDateTo?button('clear-order-search','Limpiar filtros'):''}${button('history',session?'Sesión actual':'Pedidos de esta tienda')}${receiptStyle.showOnlineTickets&&typeof adapter.webOrders==='function'?button('web-orders','Pedidos de la web'):''}</form><p class="small muted" role="status">${esc(notice.startsWith('Historial:')?notice:'Sesión actual · últimos 100 registros. Busca un pedido de sesiones anteriores para reimprimir o devolver.')}</p>`:''}<div class="tpv-history">${history.filter(op=>(op.external||op.status!=='cancelled')&&matchesOrderDateRange(op,orderDateFrom,orderDateTo)).map(op=>{const rf=orderRefundSummary(op);const statusText=op.status==='confirmed'?(rf.fullyRefunded?'<span class="tpv-history-status-badge is-refunded">Devuelto</span>':rf.partiallyRefunded?'<span class="tpv-history-status-badge is-partial-refund">Devuelto parcial</span>':wording('Registrado en práctica','Pedido registrado')):op.status==='ready'?'Cobro preparado; sin confirmar':'Pendiente de recuperar';return `<article class="${rf.fullyRefunded?'is-refunded':rf.partiallyRefunded?'is-partial-refund':''}">${op.external?`<div><b>${esc(op.reference)}</b><small>Pedido existente en la web${op.createdAt?' · '+esc(new Date(op.createdAt).toLocaleString('es-ES')):''}</small>${orderThumbs(op)}</div>`:`<button type="button" class="tpv-history-info-btn" data-tpv-order-detail="${esc(op.id)}"><b>${esc(op.reference)}</b><small>${statusText}${op.createdAt?' · '+esc(new Date(op.createdAt).toLocaleString('es-ES')):''}</small>${orderThumbs(op)}<span class="tpv-history-view-hint">Ver productos y detalle →</span></button>`}<strong class="tpv-history-amount${rf.fullyRefunded?' is-refunded':rf.partiallyRefunded?' is-partial-refund':''}">${op.external?esc(new Intl.NumberFormat('es-ES',{style:'currency',currency:op.currency}).format(op.totalCents/100)):rf.fullyRefunded||rf.partiallyRefunded?`<span>${money(rf.netCents)}</span><small><s>${money(rf.totalCents)}</s> · Abono −${money(rf.refundedCents)}</small>`:money(op.totalCents)}</strong>
   ${op.external?`<button type="button" class="btn secondary" data-tpv-web-receipt="${esc(op.orderId)}" ${!receiptStyle.showOnlineTickets?'disabled':''}>Ticket del pedido</button>`:op.status!=='confirmed'?`<button type="button" class="btn secondary" data-tpv-recover="${esc(op.id)}">${op.status==='ready'?'Continuar cobro':op.status==='cancelled'?'Ver incidencia':'Recuperar'}</button>${live()&&canAssign()&&op.status!=='cancelled'?`<button type="button" class="btn secondary" data-tpv-delete-op="${esc(op.id)}">Eliminar</button>`:''}`:`<button type="button" class="btn secondary" data-tpv-return="${esc(op.id)}" ${!session||!canSell()||rf.fullyRefunded?'disabled':''}${rf.fullyRefunded?' title="Este pedido ya está devuelto al 100 %"':''}>${rf.fullyRefunded?'Devuelto':'Devolver'}</button>${(live()||central())&&updateSalePayment?`<button type="button" class="btn secondary" data-tpv-edit-payment="${esc(op.id)}" ${!canSell()?'disabled':''}>Cambiar cobro</button>`:''}`}
   ${(live()||central())&&!op.external&&op.status==='confirmed'?documentButtons(op.id,op.refunds):''}${(op.refunds||[]).map(r=>['ready','dispatched','uncertain'].includes(r.status)?`<button type="button" class="btn secondary" data-tpv-refund-recover="${esc(r.id)}">Devolución pendiente · ${money(r.totalCents)}</button>`:'').join('')}</article>`;}).join('')||`<div class="tpv-record-empty"><span>${workstationIcon('cart')}</span><strong>No hay pedidos en esta consulta</strong><p>Aquí encontrarás las ventas, sus tickets y devoluciones.</p>${button('sale','Volver al mostrador')}</div>`}</div>${refundVoucherHtml()}</section>`;}
 function paymentEditDialogHtml(){
  if(!paymentEditTarget)return '';
  const allowed=allowedPaymentForms(drawerPayments?.options?.enabledMethods).filter(m=>['cash','card','bizum','transfer','cheque'].includes(m));
  const methods=allowed.length?allowed:['cash','card','bizum','transfer'];
  const currentMethod=paymentEditTarget.payments?.[0]?.method||'card';
  return `<dialog class="tpv-payment-edit-dialog" aria-labelledby="tpv-payment-edit-title"><form data-tpv-form="edit-payment" class="tpv-payment"><header class="tpv-payment-edit-head"><div><small>MODIFICAR COBRO</small><h3 id="tpv-payment-edit-title">${esc(paymentEditTarget.reference)} · ${money(paymentEditTarget.totalCents)}</h3></div><button type="button" class="btn secondary" data-tpv-close-payment-edit aria-label="Cerrar">×</button></header><div class="tpv-payment-edit-body"><p class="small muted">Corrige el medio de pago en Central y en el arqueo de esta caja.</p><label>Nueva forma de pago<select name="method">${methods.map(m=>`<option value="${esc(m)}" ${m===currentMethod?'selected':''}>${esc(drawerPayments?.options?.labels?.[m]||paymentLabel(m))}</option>`).join('')}</select></label><label data-tpv-edit-received ${currentMethod==='cash'?'':'hidden'}>Efectivo recibido · €<input name="received" inputmode="decimal" ${currentMethod==='cash'?'':'disabled'} placeholder="${(paymentEditTarget.totalCents/100).toFixed(2).replace('.',',')}"></label><div class="inline-actions"><button type="button" class="btn secondary" data-tpv-close-payment-edit>Cancelar</button><button type="submit" class="btn primary">Guardar cambio</button></div></div></form></dialog>`;
 }
 function originalReturnReferences(){return `${live()&&Object.keys(returnForm.originalPaymentReferences||{}).length?`<section aria-label="Referencias del cobro original"><h4>Referencias del cobro original</h4>${Object.entries(returnForm.originalPaymentReferences).map(([method,reference])=>`<p>${esc(paymentLabel(method))} · ${esc(reference)}</p>`).join('')}<small>Úsalas para localizar el cobro. Comprueba el reintegro en el terminal antes de confirmarlo aquí.</small></section>`:''}`;}
 function returnHtml(){
  if((live()||central())&&returnForm.prepared){const r=returnForm.prepared,asVoucher=r.refundAsVoucher===true;return `<dialog class="tpv-product-dialog tpv-order-detail-dialog tpv-return-picker-dialog" aria-labelledby="tpv-return-title"><header class="tpv-product-heading"><div><small>CONFIRMAR DEVOLUCIÓN</small><h3 id="tpv-return-title">${esc(returnForm.reference)} · ${money(r.totalCents)}</h3></div><button type="button" class="btn secondary" data-tpv-action="cancel-return" aria-label="Cerrar">×</button></header><div class="tpv-order-detail-body">${originalReturnReferences()}${asVoucher?`<p>Vale de descuento (${r.voucherExpiryDays||30} días): ${money(r.totalCents)} · Sin salida de efectivo de caja</p>`:r.payments?`<p>${r.payments.map(p=>`${paymentLabel(p.method)}: ${money(p.amountCents)}`).join(' · ')}</p>`:''}${r.reason?`<p>Motivo: ${esc(r.reason)}</p>`:''}<p>${r.status==='ready'?(asVoucher?'Al confirmar se registrará el abono y se emitirá el vale de descuento.':'Devuelve el importe o comprueba el reintegro antes de confirmar.'):'Resultado pendiente. Recupera esta misma devolución.'}</p></div><footer class="tpv-order-detail-footer">${r.status==='ready'?button('cancel-return','Cancelar')+button('confirm-refund',asVoucher?'Confirmar devolución y emitir vale':'Confirmar devolución','primary'):button('recover-refund','Recuperar devolución','primary')}</footer></dialog>`;}
  const cashIndependent=live()&&returnForm.canSettleInCash,canVoucher=Boolean(live()&&issueRefundVoucher&&returnForm.voucherEnabled&&can('edit')),voucherDays=returnForm.voucherExpiryDays||returnRules.voucherExpiryDays||30;
  const anyReturnable=returnForm.lines.some(l=>Number(l.remainingQty||0)>0);
  return `<dialog class="tpv-product-dialog tpv-order-detail-dialog tpv-return-picker-dialog" aria-labelledby="tpv-return-title"><form data-tpv-form="refund"><header class="tpv-product-heading"><div><small>DEVOLUCIÓN O CAMBIO EN TPV</small><h3 id="tpv-return-title">${esc(returnForm.reference)}</h3></div><button type="button" class="btn secondary" data-tpv-action="cancel-return" aria-label="Cerrar">×</button></header><div class="tpv-order-detail-body"><p class="small muted">Selecciona los artículos a devolver e indica si vuelven al stock o son defectuosos. Se cargarán en negativo en el TPV para devolver el importe o cambiarlos por otro artículo.</p>${originalReturnReferences()}${!anyReturnable?'<p class="note warn">Este pedido ya no tiene unidades disponibles para devolver.</p>':`<div class="inline-actions" style="margin:0">${button('return-all','Seleccionar todo')}${button('return-clear','Poner a 0')}</div>`}${returnForm.lines.map(line=>`<div class="tpv-return-line"><strong>${esc(line.name)}</strong><div style="display:grid;grid-template-columns:120px 1fr;gap:10px;margin-top:6px"><label>Cantidad (máx. ${line.remainingQty})<input name="qty-${esc(line.productId)}" type="number" min="0" max="${line.remainingQty}" step="${line.quantityUnit&&line.quantityUnit!=='unit'?'0.001':'1'}" value="${esc(formValues.refund?.['qty-'+line.productId]??(returnForm.lines.length===1&&line.remainingQty>=1?'1':'0'))}"></label><label>Motivo / Stock<select name="return-condition-${esc(line.productId)}"><option value="resalable" ${(formValues.refund?.['return-condition-'+line.productId]??'resalable')==='resalable'?'selected':''}>Apto / Cambio · vuelve al stock</option><option value="defect" ${formValues.refund?.['return-condition-'+line.productId]==='defect'?'selected':''}>Defectuoso · NO suma al stock</option></select></label></div></div>`).join('')}${(live()||central())?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label>Reintegro (si hay diferencia a devolver)<select name="refundMethod" ${returnForm.requireOriginalPayment&&!canVoucher&&!cashIndependent?'disabled':''}><option value="original">${returnForm.requireOriginalPayment?'Medios originales':'Repartir en medios originales'}</option>${cashIndependent?`<option value="cash" ${formValues.refund?.refundMethod==='cash'?'selected':''}>Efectivo (metálico)</option>`:''}${canVoucher?`<option value="voucher" ${formValues.refund?.refundMethod==='voucher'?'selected':''}>Vale tienda · ${voucherDays} días</option>`:''}${returnForm.requireOriginalPayment?'':Object.entries(returnForm.availablePayments||{}).filter(([method,amount])=>amount>0&&!(cashIndependent&&method==='cash')).map(([method,amount])=>`<option value="${esc(method)}" ${formValues.refund?.refundMethod===method?'selected':''}>${esc(method==='cash'?'Efectivo':paymentLabel(method))} · hasta ${money(amount)}</option>`).join('')}</select></label><label>Observaciones (opcional)<input name="reason" maxlength="500" placeholder="Devolución o cambio" value="${esc(formValues.refund?.reason??'')}"></label></div>`:`<label class="tpv-check"><input type="checkbox" name="refundAccepted" required ${formValues.refund?.refundAccepted==='on'?'checked':''}> Confirmo el reintegro ficticio</label>`}</div><footer class="tpv-order-detail-footer"><button type="button" class="btn secondary" data-tpv-action="cancel-return">Cancelar</button><button type="submit" class="btn primary" ${!anyReturnable?'disabled':''}>${wording('Registrar devolución de práctica','Pasar al TPV (−)')}</button></footer></form></dialog>`;
 }
 function sessionHtml(){
  if(!session&&closedSessionTarget){
   const r=closedSessionTarget;
   return `<section class="card card-pad tpv-session"><header class="tpv-screen-heading"><span>${workstationIcon('drawer')}</span><div><h3>Caja y arqueo · Sesión cerrada</h3><p>${esc(r.storeName||context.stores.find(row=>row.id===selectedStore)?.name||'')} · ${esc(r.drawerName||context.drawers.find(row=>row.id===selectedDrawer)?.name||'')} · Apertura ${esc(formatMadridDateTime(r.openedAt))}</p></div><div class="inline-actions">${button('exit','Volver al inicio TPV')}</div></header>
   <p class="note" role="status">Sesión cerrada el ${esc(formatMadridDateTime(r.closedAt))}${r.closedByName?' por '+esc(r.closedByName):''}. Los importes históricos y el libro de ventas permanecen protegidos. Para reabrirla, utiliza el flujo de Cajas.</p>
   ${r.otherOpenSession?'<p class="note warn" role="status">Ya hay otra sesión abierta en esta caja.</p>':''}
   <div class="tpv-session-grid"><section class="tpv-session-card"><h4>Resumen histórico del cierre</h4>${r.cashSummaryHidden?'<p role="status">Los importes del resumen están ocultos para tu cuenta.</p>':`<dl><div><dt>Fondo inicial</dt><dd>${money(r.openingCents||0)}</dd></div><div><dt>Ventas registradas</dt><dd>${money(r.salesCents||0)}</dd></div><div><dt>Ventas en efectivo</dt><dd>${money(r.payments?.cash||0)}</dd></div><div><dt>Reintegros en efectivo</dt><dd>${money(r.refunds?.cash||0)}</dd></div><div><dt>Entradas de efectivo</dt><dd>${money(r.cashInCents||0)}</dd></div><div><dt>Salidas de efectivo</dt><dd>${money(r.cashOutCents||0)}</dd></div><div><dt>Efectivo esperado</dt><dd>${money(r.expectedCashCents||0)}</dd></div><div><dt>Efectivo contado</dt><dd>${money(r.countedCents||0)}</dd></div><div><dt>Diferencia</dt><dd>${money(r.differenceCents||0)}</dd></div>${r.note?`<div><dt>Observaciones</dt><dd>${esc(r.note)}</dd></div>`:''}</dl>`}</section></div></section>`;
  }
  if(!session)return `<section class="card card-pad tpv-session"><header class="tpv-screen-heading"><span>${workstationIcon('drawer')}</span><div><h3>Caja y arqueo</h3><p>${esc(context.stores.find(row=>row.id===selectedStore)?.name||'')} · ${esc(context.drawers.find(row=>row.id===selectedDrawer)?.name||'')}</p></div><div class="inline-actions">${live()?button('reports','Informes de caja'):''}${button('show-workstation','Cambiar puesto')}</div></header><p role="status">Esta caja no tiene una sesión abierta.</p><p>Cuando abras la caja, aquí podrás consultar el saldo, registrar entradas y retiradas de efectivo y realizar el arqueo y cierre.</p><div class="inline-actions">${button('sale','Preparar apertura','primary')}${(live()||central())?button('history','Pedidos y devoluciones'):''}</div></section>`;
  const sessionMarginText=summary&&!summary.cashSummaryHidden&&canReadCost()?(Number.isSafeInteger(summary.marginRevenueCents)&&Number.isSafeInteger(summary.marginCostCents)?tpvMarginSummary(summary.marginRevenueCents,summary.marginCostCents):'—'):'';
  return `<section class="card card-pad tpv-session"><header class="tpv-screen-heading"><span>${workstationIcon('drawer')}</span><div><h3>${wording('Caja de práctica','Caja y arqueo')}</h3><p>${esc(context.stores.find(row=>row.id===selectedStore)?.name||'')} · ${esc(context.drawers.find(row=>row.id===selectedDrawer)?.name||'')}${session.openedAt?' · Apertura '+esc(formatMadridDateTime(session.openedAt)):''}</p></div><div class="inline-actions">${live()?button('reports','Informes de caja'):''}${button('session','Actualizar arqueo')}${cashRecoveryOnly?'':button('sale','Volver al mostrador')}</div></header>${summary?`<div class="tpv-session-grid"><section class="tpv-session-card"><h4>Resumen de la sesión</h4>${summary.cashSummaryHidden?'<p role="status">Los importes del resumen están ocultos para tu cuenta. Introduce el efectivo que has contado, sin consultar un saldo esperado.</p>':`<dl><div><dt>Fondo inicial</dt><dd>${money(summary.openingCents)}</dd></div><div><dt>${wording('Ventas de práctica','Ventas registradas')}</dt><dd>${money(summary.salesCents)}</dd></div>
  <div><dt>Ventas en efectivo</dt><dd>${money(summary.cashCents)}</dd></div><div><dt>Reintegros en efectivo</dt><dd>${money(summary.refundCashCents||0)}</dd></div><div><dt>Dinero sacado de caja</dt><dd>${money(summary.cashOutCents??0)}</dd></div><div><dt>Efectivo esperado</dt><dd>${money(summary.expectedCashCents)}</dd></div>${sessionMarginText?`<div><dt>Margen de ganancia (cierre del día)</dt><dd>${esc(sessionMarginText)}</dd></div>`:''}${['card','bizum','transfer','cheque','voucher'].filter(method=>summary.payments?.[method]||summary.refunds?.[method]).map(method=>{const paid=summary.payments?.[method]||0,ref=summary.refunds?.[method]||0,net=paid-ref,netText=net<0?'−'+money(-net):money(net);return `<div><dt>${esc(paymentLabel(method))}${ref>0?` · neto (cobros ${money(paid)} − dev. ${money(ref)})`:' · neto'}</dt><dd>${netText}</dd></div>`;}).join('')}</dl>`}</section>
  ${(live()||central())&&canReconcileCash()?`<form data-tpv-form="movement" class="tpv-session-card"><h4>Movimiento de efectivo</h4><label>Tipo<select name="kind"><option value="cash-out" ${formValues.movement?.kind!=='cash-in'?'selected':''}>Salida de efectivo</option><option value="cash-in" ${formValues.movement?.kind==='cash-in'?'selected':''}>Entrada de efectivo</option></select></label><label>Importe · €<input name="amount" inputmode="decimal" required value="${esc(formValues.movement?.amount??'')}"></label><label>Motivo<input name="reason" required maxlength="500" value="${esc(formValues.movement?.reason??'')}"></label><button class="btn secondary" type="submit">Registrar movimiento</button></form>`:''}
  <section class="tpv-session-card">${summary.unresolved?'<p class="note" role="status">Recupera las ventas o devoluciones pendientes en el historial antes de cerrar.</p>':''}<form data-tpv-form="close"><h4>Arqueo y cierre</h4><fieldset class="tpv-cash-fields" ${canReconcileCash()?'':'disabled'}><label>Efectivo contado · €<input name="counted" inputmode="decimal" required value="${esc(formValues.close?.counted??(summary.cashSummaryHidden?'':(summary.expectedCashCents/100).toFixed(2).replace('.',',')))}"></label>${cashCountHtml('counted',cashStyle,formValues.close,summary.cashSummaryHidden?null:summary.expectedCashCents)}${(live()||central())?`<label>Observaciones del arqueo<input name="note" maxlength="500" value="${esc(formValues.close?.note??'')}"></label>`:''}<button class="btn primary" type="submit" ${summary.unresolved||!canReconcileCash()?'disabled':''}>${wording('Cerrar caja de práctica','Cerrar caja')}</button></fieldset>${canReconcileCash()?'':'<p class="small muted">Tu acceso permite consultar esta caja. Los movimientos y el cierre corresponden a una persona autorizada para gestionar efectivo.</p>'}</form></section></div>`:`<p class="note" role="status">No se ha podido cargar el resumen de la caja. Pulsa Actualizar arqueo para reintentar.</p>`}</section>`;}
 function stockVariantsHtml(){
  return `<section class="tpv-stock-variants" aria-label="Variantes de ${esc(variantProductName)}"><header class="inline-actions"><strong>${esc(variantProductName)}</strong>${button('back-products','Volver a productos')}</header>${catalogueItemsHtml(true)}</section>`;
 }
 function stockHtml(){return `<section class="card card-pad tpv-stock tpv-stock-screen tpv-stock-pane-${mobilePane}"><header class="tpv-screen-heading"><span>${workstationIcon('store')}</span><div><h3>Entrada de mercancía</h3></div><div class="tpv-stock-heading-actions">${stockStoreSelect()}${canCreateStockProduct()?button('new-product','+ Nuevo producto','primary'):''}<div class="tpv-stock-heading-nav">${button('reference-actions','← Gestión diaria')}${button('sale','Volver al mostrador')}</div></div></header>
  <div class="tpv-stock-switch" role="group" aria-label="Panel de entrada de mercancía">${[['catalogue','show-products','Productos'],['ticket','show-ticket','Mercancía recibida']].map(([pane,action,label])=>`<button type="button" class="btn secondary" data-tpv-action="${action}" aria-pressed="${mobilePane===pane}">${label}</button>`).join('')}</div>
  <div class="tpv-stock-layout"><section class="tpv-panel tpv-catalogue tpv-stock-catalogue" aria-label="Productos para reponer">
  ${catalogueControlsHtml()}
  <label class="tpv-stock-disabled tpv-check"><input type="checkbox" data-tpv-disabled-stock aria-describedby="tpv-stock-disabled-hint" data-draft-ignore ${includeDisabledStock?'checked':''} ${busy?'disabled':''}> Incluir artículos deshabilitados para reponer</label><span id="tpv-stock-disabled-hint" class="sr-only">Reponer mercancía no activa estos artículos para la venta.</span>
  ${variantProduct?stockVariantsHtml():catalogueItemsHtml(true)}
  ${cataloguePagerHtml()||`<div class="tpv-stock-pager inline-actions">${button('catalogue-previous','Anterior','secondary',productPage===0)}<span class="small muted">Página ${productPage+1}</span>${button('catalogue-next','Siguiente','secondary',!products.hasMore)}</div>`}
  </section>${stockIntake.html()}</div></section>`;}
 function searchSettingsDraft(){const values=formValues.preferences;if(!values)return searchOptions;
  // Preserve an empty selection so validation does not silently re-enable criteria.
  const fields=values.searchFields;return {fields:Array.isArray(fields)?fields:[],numericKeyboard:values.numericKeyboard==='on',includeDisabledStock:values.includeDisabledStock==='on'};}
 function rememberForm(target){const form=target.closest('[data-tpv-form]');if(!form||!host?.contains(form))return;
  const values=Object.fromEntries(new FormData(form));if(form.dataset.tpvForm==='reference-preferences')for(const select of form.querySelectorAll('select[multiple][name]'))values[select.name]=new FormData(form).getAll(select.name);formValues[form.dataset.tpvForm]=form.dataset.tpvForm==='reference-preferences'?{...formValues['reference-preferences'],...values}:values;
  if(['preferences','reference-policy'].includes(form.dataset.tpvForm)){values.policyGroups=new FormData(form).getAll('policyGroups');values.cashDenominations=new FormData(form).getAll('cashDenominations');values.searchFields=new FormData(form).getAll('searchFields');values.excludedCategories=new FormData(form).getAll('excludedCategories');}
  if(form.dataset.tpvForm==='pay')paymentValues=values;formDirty=true;}
 const hasDraft=()=>!!host&&(lines.length>0||!!draftInfo||!!payment||!!returnForm||!!pendingExchange||formDirty||receipt?.status==='uncertain'||customers.hasDraft()||stockIntake.hasDraft()||(inventoryPanel.hasDraft()||ticketBranding.hasDraft())||productIntake.hasDraft()||accessPanel.hasDraft()||accessBatch.hasDraft()||signaturePanel.hasDraft()||generalSetup.hasDraft()||receiptSetup.hasDraft()||(cashSetup.hasDraft()||paymentSetup.hasDraft()||permissionsSetup.hasDraft()||Object.values(ownedSetups).some(panel=>panel.hasDraft()))||nativeLoyalty.hasDraft()||(nativePromotion.hasDraft()||nativeCheckout.hasDraft()));
 async function askCurrent(message,options={}){const run=generation,owner=identity(),doc=host?.ownerDocument;
  let accepted;
  if(doc?.getElementById('modalHost')&&doc?.querySelector('dialog[open]')&&typeof doc.createElement==='function'){
   accepted=await new Promise(resolve=>{
    const dialog=doc.createElement('dialog');
    dialog.className='tpv-confirm-dialog';
    dialog.style.cssText='width:min(460px,calc(100vw - 32px));padding:24px;border:1px solid #d9e3ed;border-radius:14px;background:#fff;color:#1e334c;box-shadow:0 24px 60px #0b1c3638;margin:auto';
    const title=doc.createElement('h3');title.style.cssText='margin:0 0 10px;font-size:1.1rem;color:#18304f';title.textContent=options.title||'Confirmar acción';
    const body=doc.createElement('p');body.style.cssText='margin:0 0 18px;font-size:.95rem;line-height:1.45;color:#344d68';body.textContent=message;
    const footer=doc.createElement('footer');footer.style.cssText='display:flex;justify-content:flex-end;gap:10px';
    const cancel=doc.createElement('button');cancel.type='button';cancel.className='btn secondary';cancel.textContent=options.cancelLabel||'Cancelar';
    const accept=doc.createElement('button');accept.type='button';accept.className='btn '+(options.acceptTone==='primary'?'primary':'secondary');accept.textContent=options.acceptLabel||'Confirmar';
    let settled=false;
    const close=value=>{if(settled)return;settled=true;if(dialog.open)dialog.close();dialog.remove();resolve(value);};
    cancel.addEventListener('click',()=>close(false));
    accept.addEventListener('click',()=>close(true));
    dialog.addEventListener('cancel',event=>{event.preventDefault();close(false);});
    footer.append(cancel,accept);dialog.append(title,body,footer);
    doc.body.append(dialog);dialog.showModal();accept.focus();
   });
  }else{accepted=await confirm(message,options);}
  return accepted===true&&run===generation&&owner===identity()&&!!host;}
 async function requestLeave(){if(busy||generalSetup.isBusy()||receiptSetup.isBusy()||(cashSetup.isBusy()||paymentSetup.isBusy()||permissionsSetup.isBusy()||Object.values(ownedSetups).some(panel=>panel.isBusy())))return false;if(!hasDraft())return true;
  if(accessBatch.hasPending())return askCurrent('¿Salir de TotusTPV? La solicitud de accesos seguirá guardada para recuperar su resultado. Los demás cambios sin guardar se perderán.');
  return askCurrent(wording('¿Salir de TotusTPV? Los cambios sin confirmar se perderán. Los tickets de práctica pendientes seguirán en su historial.',
   '¿Salir y descartar los cambios sin aparcar? Los tickets aparcados y las operaciones registradas seguirán en el servidor.'));}
 function scheduleCatalogueRefresh(){clearTimeout(catalogueRefreshTimer);if(!products.building)return;
  const run=generation,query=search,category=categoryId,variant=variantProduct,owner=session?.id,currentTab=tab;
  catalogueRefreshTimer=setTimeout(()=>{if(!host||run!==generation||session?.id!==owner||tab!==currentTab||search!==query||categoryId!==category||variantProduct!==variant||catalogueSort.field!=='price')return;
   if(busy||tab==='stock'&&host.contains(document.activeElement)&&document.activeElement.matches('.tpv-stock-intake input')){scheduleCatalogueRefresh();return;}void work(reloadProducts);},1000);
 }
 async function reloadProducts(overrides={}){clearTimeout(catalogueRefreshTimer);const query={...(catalogueSession()?.id?{sessionId:catalogueSession().id}:{}),search:variantProduct?'':search,page:productPage,pageSize:cataloguePageSize,productId:variantProduct,categoryId:variantProduct||search.trim()?0:categoryId,variantGroupId:variantProduct?variantGroupId:0,sortField:catalogueSort.field,sortDirection:catalogueSort.direction,searchFields:searchOptions.fields,catalogueFilters:currentCatalogueFilters(),groupVariants:displayOptions.variantGrouping!=='expanded',...inventoryCatalogueQuery(),...overrides};try{products=await catalogueSource().searchProducts(query);if(tab==='sale'&&includeInactiveCatalogue&&catalogueOptions.hideUnavailable&&Array.isArray(products)){const filtered=products.filter(p=>p.stock>0);const descriptors=Object.getOwnPropertyDescriptors(products);for(const k of Object.keys(descriptors))if(/^\d+$/.test(k)||k==='length')delete descriptors[k];Object.defineProperties(filtered,descriptors);products=filtered;}}catch(error){if(['stock','inventory'].includes(tab)&&(error?.code==='TPV_CATALOGUE_INVENTORY_UNAVAILABLE'||String(error?.message||'').includes('deshabilitados para reponer'))){includeDisabledStock=false;if(tab==='stock')notice='Esta tienda aún no permite consultar artículos deshabilitados; mostrando el catálogo activo para reponer.';products=await catalogueSource().searchProducts({...query,inventoryOnly:false});}else throw error;}for(const p of products||[])if(p?.id!=null){knownProducts.set(String(p.id),p);if(p.nativeProductId)knownProducts.set(String(p.nativeProductId),p);}scheduleCatalogueRefresh();}
 async function work(fn){if(busy)return;guard();busy=true;failure='';const run=generation;render();try{await fn();}catch(error){if(run===generation)failure=error.message||'No se pudo completar la operación.';}finally{if(run===generation){busy=false;render();if(onlineSyncRequested&&canSyncAfterReconnect())queueMicrotask(syncAfterReconnect);}}}

 async function confirmCentralCheckout(quote){
  const run=generation,owner=identity(),cashSession=session?.id;
  const current=()=>run===generation&&owner===identity()&&!!host&&allowed()&&session?.id===cashSession;
  const policy=await adapter.operatorCheckout({operationId:quote.id});
  if(!current())throw Error('El puesto ha cambiado. Conserva el ticket.');
  if(policy.required&&!policy.confirmed){
   const observed=await adapter.operatorCheckout({operationId:quote.id,accepted:true});
   if(!current()||!observed.confirmed)throw Error('No se ha confirmado el operador. Conserva el ticket.');
  }
  await confirmCentralLinePrice(quote);
 }
 async function confirmCentralLinePrice(quote){
  if(!quote?.lines?.some(line=>line.priceOverride===true))return;
  const run=generation,owner=identity(),selectedSession=session?.id,current=()=>run===generation&&owner===identity()&&!!host&&allowed()&&canSell()&&session?.id===selectedSession;
  if(!current())throw Error('El puesto ha cambiado. Conserva el ticket.');
  const challenge=await adapter.priceChallenge({operationId:quote.id});if(!current())throw Error('El puesto ha cambiado.');
  if(!challenge.required||challenge.approved)return;
  if(typeof confirmPassword!=='function')throw Error('No se ha preparado la confirmación de cuenta. Conserva el ticket.');
  const approved=await passwordPrompt.request({account:actor()?.full_name||actor()?.email||'Mi cuenta',purpose:'este precio modificado · '+money(quote.totalCents),isCurrent:current,confirm:password=>confirmPassword({password,approve:proofJwt=>{if(!current())throw Error('El puesto ha cambiado.');return adapter.approvePrice({operationId:quote.id,proofJwt});}})});
  if(!approved||approved.quoteId!==quote.id||approved.approved!==true||!current())throw Error('Confirmación cancelada. El ticket se conserva y no se ha enviado el cobro.');
 }
 async function computeSessionStats(sessionId){
  const stats={};
  if(!sessionId||typeof adapter?.history!=='function')return stats;
  try{
   const ops=await adapter.history({sessionId});
   const confirmed=(Array.isArray(ops)?ops:[]).filter(op=>op.status==='confirmed'&&!op.external);
   let totalTaxExcl=0,hasAllTaxExcl=confirmed.length>0,totalDiscount=0;
   for(const op of confirmed){
    if(Number.isSafeInteger(op.totalTaxExclCents))totalTaxExcl+=op.totalTaxExclCents;else hasAllTaxExcl=false;
    if(Number.isSafeInteger(op.discountCents)&&op.discountCents>0)totalDiscount+=op.discountCents;
   }
   if(confirmed.length===0){stats.totalTaxExclCents=0;stats.totalDiscountCents=0;}
   else{
    if(hasAllTaxExcl)stats.totalTaxExclCents=totalTaxExcl;
    stats.totalDiscountCents=totalDiscount;
   }
   if(canReadCost()){
    const catalogueById=new Map((Array.isArray(products)?products:[]).map(p=>[String(p.id),p]));
    let totalRevenue=0,totalCost=0,hasAllCosts=confirmed.length>0;
    for(const op of confirmed){
     totalRevenue+=Number.isSafeInteger(op.totalCents)?op.totalCents:0;
     for(const line of op.lines||[]){
      const qty=Number(line.qty??line.quantity??1),lineKey=line.productId+(line.attributeId!==undefined?':'+line.attributeId:'');
      const prod=catalogueById.get(String(line.productId))||catalogueById.get(String(lineKey));
      const unitCost=Number.isSafeInteger(line.costCents)?line.costCents:Number.isSafeInteger(prod?.costCents)?prod.costCents:null;
      if(unitCost===null||!Number.isFinite(qty)){hasAllCosts=false;break;}
      const costReal=tpvCostWithTaxCents(unitCost,line.vatRate??prod?.vatRate??21);
      totalCost+=Math.round((costReal??unitCost)*qty);
     }
     if(!hasAllCosts)break;
    }
    if(confirmed.length===0){stats.marginRevenueCents=0;stats.marginCostCents=0;}
    else if(hasAllCosts){stats.marginRevenueCents=totalRevenue;stats.marginCostCents=totalCost;}
   }
  }catch{}
  return stats;
 }
 async function loadSessionSummary(nextSummary=null){
  const current=nextSummary||await adapter.sessionSummary({sessionId:session.id});
  if(!current||current.cashSummaryHidden){summary=current;return;}
  const enriched={...current};
  if(!Number.isSafeInteger(enriched.cashOutCents)&&typeof adapter.cashReports==='function'){
   try{const list=await adapter.cashReports({sessionId:session.id});if(Array.isArray(list)&&list[0]&&Number.isSafeInteger(list[0].cashOutCents))enriched.cashOutCents=list[0].cashOutCents;}catch{}
  }
  if(!Number.isSafeInteger(enriched.cashOutCents)){
   const netMove=(enriched.expectedCashCents??0)-((enriched.openingCents??0)+(enriched.cashCents??0)-(enriched.refundCashCents??0));
   enriched.cashOutCents=Math.max(0,-netMove);
  }
  Object.assign(enriched,await computeSessionStats(session.id));
  summary=enriched;
 }
 async function changeTab(next){if(tab==='stock'&&next!=='stock'&&stockDestination){if(stockIntake.hasDraft()&&!await askCurrent('¿Descartar la entrada sin guardar y volver al puesto de venta?',{acceptLabel:'Salir de la entrada'}))return;stockIntake.reset();stockDestination=null;categories=stockOriginalCategories||[];}if(next!=='history')displayedVoucher=null;if(next!=='history'&&notice.startsWith('Historial:'))notice='';if(tab==='settings'&&next!=='settings'&&central())await loadWorkspacePreferences();if(next==='inventory'){if(!session||!canInventory())throw Error('Abre una caja con permiso de inventario.');const activeDrawerId=session?.drawerId||selectedDrawer||context?.drawers?.[0]?.id,drawer=context.drawers.find(r=>r.id===activeDrawerId),store=context.stores.find(r=>r.id===drawer?.storeId);inventoryPanel.open({connectionId:drawer?.connectionId,shopId:drawer?.shopId,storeId:drawer?.storeId||'',storeName:store?.name||'',drawerName:drawer?.name||''});}if(next==='history')webHistory=false;barcodePanel.reset();searchRevision++;clearTimeout(searchTimer);if((tab==='stock')!==(next==='stock')){mobilePane='catalogue';variantProduct=0;variantGroupId=0;productPage=0;catalogueSort=parentCatalogueSort||catalogueSort;parentCatalogueSort=null;}reports.reset();tab=next;if(session&&next==='sale'){if(categoryId&&!visibleCategories(false).some(row=>row.id===categoryId))categoryId=0;products=[];await reloadProducts();}if(!session&&(live()||central())&&next==='history'){history=central()?await adapter.history():await adapter.orders();orderLookup='';orderDateFrom='';orderDateTo='';notice='Historial: últimos 100 pedidos confirmados de esta tienda.';focusOrderLookup=true;void ensureHistoryCatalog();}if(session&&next==='history'){orderLookup='';orderDateFrom='';orderDateTo='';if(notice.startsWith('Historial:'))notice='';history=await adapter.history({sessionId:session.id});focusOrderLookup=true;void ensureHistoryCatalog();}if(session&&next==='session')await loadSessionSummary();if(session&&next==='drafts')parked=await adapter.drafts();if(session&&next==='stock'){stockOriginalCategories=categories;await reloadProducts();await stockIntake.load();}if(session&&next==='inventory')await reloadProducts();}
 function canSyncAfterReconnect(){return !settingsDrawerId&&globalThis.navigator?.onLine!==false&&!!host&&allowed()&&mountedActor===identity()&&(live()||central())&&!!session&&!!adapter.offlineDelivery&&!returnForm&&(!payment||receipt?.status==='uncertain');}
 function queueSyncRetry(){clearTimeout(onlineSyncTimer);onlineSyncTimer=setTimeout(()=>{onlineSyncTimer=null;onlineSyncRequested=true;syncAfterReconnect();},30000);}
 function syncAfterReconnect(){
  if(!onlineSyncRequested||busy||onlineSyncRun||!canSyncAfterReconnect())return;
  onlineSyncRequested=false;clearTimeout(onlineSyncTimer);onlineSyncTimer=null;
  const syncRun={};onlineSyncRun=syncRun;
  const run=generation,owner=identity(),cashSession=session.id,deviceId=offlineDevice(storage),journal=localJournal(deviceId);
  void (async()=>{
   try{
    const delivery=await adapter.offlineDelivery({deviceId});
    if(run!==generation||owner!==identity()||!host||!canSyncAfterReconnect()||session?.id!==cashSession)return;
    const sync=createOfflineSync({journal,adapter:delivery,isCurrent:()=>run===generation&&owner===identity()&&allowed()&&!!host&&session?.id===cashSession,shouldSynchronize:row=>row.ticket.cashSessionId===cashSession});
    const result=await sync.synchronizePending();
    let changed=false;
    if(receipt?.status==='uncertain'){const saved=await journal.get(receipt.id);if(saved?.status==='synced'){
     try{await recover(receipt.id);changed=true;}catch(error){
      if(error?.code==='TPV_CONNECTION_UNAVAILABLE'&&run===generation&&owner===identity()&&allowed()&&host&&session?.id===cashSession){
       notice='La venta está sincronizada. Se recuperará su resultado automáticamente cuando vuelva la conexión.';queueSyncRetry();render();return;
      }
      throw error;
     }
    }else if(saved?.status==='conflict'){receipt={...receipt,localQueued:false,needsReview:true};changed=true;}}
    if(result.authorizationRequired){notice='Una venta guardada necesita confirmar tu cuenta. Abre Ventas pendientes de sincronizar y pulsa Sincronizar ahora.';changed=true;}
    else if(result.pending){queueSyncRetry();}
    else if(result.conflict){if(notice.includes('ventas guardadas')){notice='';changed=true;}}
    else if(result.synced){notice=result.synced===1?'Venta guardada sincronizada.':result.synced+' ventas guardadas sincronizadas.';changed=true;}
    if(changed&&run===generation&&owner===identity()&&host)render();
   }catch{}
  })().finally(()=>{
   if(onlineSyncRun!==syncRun)return;
   onlineSyncRun=null;
   if(onlineSyncRequested&&!onlineSyncTimer)syncAfterReconnect();
  });
 }
 async function confirmCheckoutOperator(description){
  const owner=identity();
  const accepted=await askCurrent('¿Confirmas que '+(actor()?.full_name||actor()?.email||'tu cuenta de Central')+' registra '+description+'?',{acceptLabel:'Confirmar operador',acceptTone:'primary'});
  if(!accepted)return false;
  if(owner!==identity()||!host||!allowed())throw Error('La sesión ha cambiado. Vuelve a abrir el ticket.');
  return {actorId:owner,accepted:true};
 }
 async function confirmPendingOperator(pending){
  const run=generation,owner=identity(),drawer=context?.drawers.find(d=>d.id===session?.drawerId);
  if(operatorSettingsStore&&drawer){const loaded=operatorSettings(await operatorSettingsStore(drawer));if(run!==generation||owner!==identity()||!host)throw Error('La sesión ha cambiado.');operatorRules=loaded;}
  if(!operatorRules.requireAtCheckout)return undefined;
  const total=pending.reduce((sum,row)=>sum+(row.totalCents??row.ticket.totalCents),0);
  return confirmCheckoutOperator(pending.length===1?'el ticket pendiente '+pending[0].id.slice(0,8)+' de '+money(total):pending.length+' tickets pendientes de esta caja por '+money(total));
 }
 function localJournal(deviceId){const drawer=context.drawers.find(row=>row.id===session.drawerId);return createOfflineJournal({scope:{actorId:identity(),connectionId:drawer.connectionId,storeId:session.storeId,shopId:drawer.shopId,drawerId:session.drawerId,deviceId}});}
 async function recover(operationId){incidentForm=false;
  const resultGeneration=generation,resultActor=identity(),resultSession=session?.id;
  if((live()||central())&&session&&adapter.offlineDelivery){
   const recoveryGeneration=generation,recoveryActor=identity(),recoverySession=session.id;
   const deviceId=offlineDevice(storage),journal=localJournal(deviceId),saved=await journal.get(operationId);
   if(recoveryGeneration!==generation||recoveryActor!==identity()||recoverySession!==session?.id||!host)throw Error('La sesión ha cambiado. Vuelve a abrir sus ventas pendientes.');
   guard();
   if(saved&&saved.status!=='synced'){
    if(saved.ticket.cashSessionId!==session.id)throw Error('Esta venta pertenece a otra sesión de caja. Abre su caja original para recuperarla.');
    if(globalThis.navigator?.onLine===false){
     lines=[];payment=null;tab='sale';
     receipt={id:operationId,status:'uncertain',reference:'Ticket '+operationId.slice(0,8),totalCents:saved.ticket.totalCents,
      localQueued:saved.status==='queued',needsReview:saved.status==='conflict',
      changeCents:saved.ticket.payments.filter(row=>row.method==='cash').reduce((sum,row)=>sum+(row.receivedCents??row.amountCents)-row.amountCents,0)};
     notice=saved.status==='conflict'?'La venta necesita revisión. Conecta para comprobar su resultado.':'La venta está guardada. La sincronización continuará cuando vuelva la conexión.';
     return;
    }
    const acknowledgement=saved.ticket.operatorAcknowledgement?undefined:await confirmPendingOperator([saved]);
    if(acknowledgement===false)return;
    const run=generation,owner=identity(),cashSession=session.id,delivery=await adapter.offlineDelivery({deviceId,authorizeAction:({kind,operationId,totalCents})=>confirmSensitive(kind,operationId,totalCents),...(acknowledgement?{operatorAcknowledgement:acknowledgement}:{})});
    const sync=createOfflineSync({journal,adapter:delivery,isCurrent:()=>run===generation&&owner===identity()&&allowed()&&!!host&&session?.id===cashSession});
    const checked=await sync.synchronize(operationId);
    if(checked.status==='conflict'){
     let serverCheck=null;try{serverCheck=await adapter.recover({operationId});}catch{}
     if(serverCheck&&['confirmed','cancelled'].includes(serverCheck.status)){
      if(resultGeneration!==generation||resultActor!==identity()||resultSession!==session?.id||!host)return;
      guard();lines=[];payment=null;tab='sale';receipt=serverCheck;notice='';return;
     }
     receipt={...receipt,id:operationId,status:'uncertain',localQueued:false,needsReview:true,totalCents:saved.ticket.totalCents};throw Error('El cálculo o los datos de esta venta necesitan revisión. Conserva el ticket y no vuelvas a cobrarlo.');
    }
    if(checked.status!=='synced'){lines=[];payment=null;tab='sale';receipt={id:operationId,status:'uncertain',totalCents:saved.ticket.totalCents};notice='La venta sigue guardada en este dispositivo. Recupera su resultado cuando vuelva la conexión.';return;}
   }
  }
  let observed;
  try{observed=await adapter.recover({operationId});}catch(error){
   const stuck=parked?.find(row=>row.checkoutId===operationId);
   if(stuck&&canSell()&&!lines.length&&!payment&&!returnForm&&/no se ha encontrado|TPV_OPERATION_NOT_FOUND/i.test(String(error?.message||''))){
    const restored=await adapter.claimDraft({draftId:stuck.id});
    if(resultGeneration!==generation||resultActor!==identity()||resultSession!==session?.id||!host)return;
    lines=restored.lines;draftInfo=restored.draft;selectedCustomer=restored.customer;customers.reset();
    formValues.ticket={draftLabel:restored.draft.label,discountKind:restored.adjustment?.kind||'',
     discountValue:restored.adjustment?(restored.adjustment.value/100).toFixed(2).replace('.',','):'',coupon:restored.coupon||'',note:restored.note||''};
    receipt=null;tab='sale';notice='El cobro anterior no llegó a iniciarse; ticket liberado para cobrar.';await reloadProducts();if(live())void refreshBasketPrices();return;
   }
   throw error;
  }
  if(resultGeneration!==generation||resultActor!==identity()||resultSession!==session?.id||!host)throw Error('La sesión ha cambiado. Vuelve a abrir sus ventas pendientes.');
  guard();lines=[];payment=null;tab='sale';
  if(observed.status==='ready'&&observed.payment){
   payment=observed.payment;receipt=null;paymentValues={};draftInfo=observed.draft||null;}else{receipt=observed;if(observed.status==='confirmed'){
    draftInfo=null;delete formValues.ticket;delete formValues.pay;paymentValues={};formDirty=Object.keys(formValues).length>0;notice='';return;
   }}await reloadProducts();}
 async function addProduct(p){if(p.offlineUnavailable)throw Error('Este artículo aún no tiene precio y existencias guardados para trabajar sin conexión.');if(!canSellProduct(p,stockRules))throw Error('Este artículo está desactivado en la web. Revisa la opción de venta de desactivados en Configuración del TPV.');const existing=lines.find(l=>l.productId===p.id),run=generation,owner=identity();let increment=existing?1:(p.minimumQty||1);
  if(displayOptions.requireQuantity){const min=existing?1:(p.minimumQty||1),max=Math.min(10000,canExceedStock(p,stockRules)?10000:p.stock)-(existing?.qty||0);if(max<min)throw Error('No hay unidades suficientes para añadir este artículo.');increment=await quantityPicker.choose({name:p.name,min,max});if(increment===null)return false;
   if(run!==generation||owner!==identity()||!host)return false;guard();if(!canSell()||payment||receipt)throw Error('La venta ya no está disponible.');}
  const quantity=(existing?.qty||0)+increment;
  if(quantity>p.stock&&!canExceedStock(p,stockRules)||quantity>10000)throw new Error('No hay unidades suficientes para añadir este artículo.');
  if(p?.id!=null){knownProducts.set(String(p.id),p);if(p.nativeProductId)knownProducts.set(String(p.nativeProductId),p);}
  if(existing){existing.temporaryLineNames=p.temporaryLineNames===true;existing.unitPriceOverride=p.unitPriceOverride===true;existing.allowOutOfStock=p.allowOutOfStock===true;existing.stock=p.stock;if(Array.isArray(p.quantityBreaks))existing.quantityBreaks=p.quantityBreaks;if(Number.isSafeInteger(p.originalPriceCents))existing.originalPriceCents=p.originalPriceCents;if(Number.isSafeInteger(p.costCents))existing.costCents=p.costCents;existing.qty=quantity;if(Number.isSafeInteger(p.netPriceCents))existing.netUnitCents=p.netPriceCents;if(Number.isSafeInteger(p.taxBasisPoints))existing.taxBasisPoints=p.taxBasisPoints;if(!existing.imageUrl&&p.imageUrl)existing.imageUrl=p.imageUrl;if(displayOptions.ticketNewestFirst){lines.splice(lines.indexOf(existing),1);lines.push(existing);}}
  else lines.push({productId:p.id,name:p.name,originalName:p.name,imageUrl:p.imageUrl||'',temporaryLineNames:p.temporaryLineNames===true,qty:quantity,costCents:p.costCents,unitCents:p.priceCents,originalPriceCents:Number.isSafeInteger(p.originalPriceCents)?p.originalPriceCents:null,quantityBreaks:Array.isArray(p.quantityBreaks)?p.quantityBreaks:null,netUnitCents:Number.isSafeInteger(p.netPriceCents)?p.netPriceCents:null,taxBasisPoints:Number.isSafeInteger(p.taxBasisPoints)?p.taxBasisPoints:null,stock:p.stock,allowOutOfStock:p.allowOutOfStock===true,minimumQty:p.minimumQty||1,unitPriceOverride:p.unitPriceOverride===true});
  void playAddFeedback();
  if(live())void refreshBasketPrices();
  if(displayOptions.returnToStart){const run=generation,operator=identity();const needsReload=search.trim()!==''||productPage!==0||variantProduct!==0||variantGroupId!==0||(initialCategoryId&&!visibleCategories(false).some(c=>c.id===initialCategoryId)?categoryId!==0:categoryId!==initialCategoryId);searchRevision++;clearTimeout(searchTimer);search='';if(initialCategoryId&&!visibleCategories(false).some(c=>c.id===initialCategoryId))initialCategoryId=0;categoryId=initialCategoryId;productPage=0;variantProduct=0;variantGroupId=0;catalogueSort=parentCatalogueSort||catalogueSort;parentCatalogueSort=null;
   if(needsReload){void reloadProducts().then(()=>{if(run===generation&&operator===identity()&&allowed())render();}).catch(()=>{if(run===generation&&operator===identity()&&allowed()){products=[];notice='Artículo añadido. No se ha podido cargar la categoría inicial. Vuelve a seleccionarla para reintentar.';render();}});}}return true;}
 function prepareAudio(){
  try{
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Audio)return null;
   audioFeedback??=new Audio();
   const context=audioFeedback;
   return context.resume().then(()=>context===audioFeedback&&context.state==='running'?context:null).catch(()=>null);
  }catch{return null;}
 }
 async function playAddFeedback(preview=false){
  if(!preview&&!displayOptions.beepOnAdd)return;
  const {tone,volume}=preview?{tone:host.querySelector('[data-tpv-sound-tone]').value,volume:Number(host.querySelector('[data-tpv-sound-volume]').value)}:deviceSound();
  const status=preview?host.querySelector('[data-tpv-sound-status]'):null;
  if(!volume){if(status)status.textContent='Sube el volumen para escuchar la muestra.';return;}
  const context=await prepareAudio();
  if(!context){if(status)status.textContent='El navegador no ha podido reproducir el sonido.';return;}
  const pattern=soundPatterns[tone];
  const peak=Math.max(0.05,Math.min(2.4,(volume/100)*1.2));
  try{
   const compressor=typeof context.createDynamicsCompressor==='function'?context.createDynamicsCompressor():null;
   if(compressor){compressor.threshold.value=-10;compressor.knee.value=12;compressor.ratio.value=8;compressor.connect(context.destination);}
   const outputNode=compressor||context.destination;
   pattern.notes.forEach((frequency,index)=>{
    const oscillator=context.createOscillator(),gain=context.createGain(),start=context.currentTime+.01+index*.135;
    oscillator.type=pattern.wave;oscillator.frequency.value=frequency;
    gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(peak,start+.012);
    gain.gain.setValueAtTime(peak,start+.07);gain.gain.exponentialRampToValueAtTime(.001,start+.125);
    oscillator.connect(gain);gain.connect(outputNode);
    oscillator.start(start);oscillator.stop(start+.13);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
   });}catch{if(status)status.textContent='El navegador no ha podido reproducir el sonido.';return;}
  if(status)status.textContent='Reproduciendo '+pattern.label.toLocaleLowerCase('es')+'.';
 }
 async function playPendingSaleAlert(){
  const context=await prepareAudio();
  if(!context)return;
  try{
   const compressor=typeof context.createDynamicsCompressor==='function'?context.createDynamicsCompressor():null;
   if(compressor){compressor.threshold.value=-12;compressor.knee.value=8;compressor.ratio.value=12;compressor.connect(context.destination);}
   const outputNode=compressor||context.destination;
   [980,1320,980].forEach((frequency,index)=>{
    const oscillator=context.createOscillator(),gain=context.createGain(),start=context.currentTime+.01+index*.28;
    oscillator.type='sawtooth';oscillator.frequency.value=frequency;
    gain.gain.setValueAtTime(.01,start);gain.gain.exponentialRampToValueAtTime(2.4,start+.015);
    gain.gain.setValueAtTime(2.4,start+.18);gain.gain.exponentialRampToValueAtTime(.001,start+.23);
    oscillator.connect(gain);gain.connect(outputNode);
    oscillator.start(start);oscillator.stop(start+.24);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
   });
  }catch{}
 }
 function syncPaymentReminder(){
  const key=payment&&!receipt&&!busy&&tab==='sale'?(payment.id||payment.reference||'open'):'';
  if(!key){clearTimeout(paymentReminderTimer);paymentReminderTimer=null;paymentReminderKey='';return;}
  if(key===paymentReminderKey&&paymentReminderTimer)return;
  clearTimeout(paymentReminderTimer);paymentReminderKey=key;
  void prepareAudio();
  const run=generation,owner=identity();
  const schedule=()=>{
   paymentReminderTimer=setTimeout(()=>{
    paymentReminderTimer=null;
    if(!host||run!==generation||owner!==identity()||!allowed()||!payment||receipt||tab!=='sale')return;
    void playPendingSaleAlert();
    schedule();
   },30000);
  };
  schedule();
 }
 async function keydown(event){if(event.key!=='Enter'||!event.target.matches('[data-tpv-search]')||!host||!allowed()||mountedActor!==identity()||
  !['sale','stock','inventory'].includes(tab)||tab==='sale'&&(payment||receipt||!canSell())||tab==='stock'&&!canReceiveStock()||tab==='inventory'&&!canInventory())return;
  event.preventDefault();clearTimeout(searchTimer);searchRevision++;const value=event.target.value.trim();if(!value)return;
  if(tab==='sale'&&(live()||central())&&/^R:/i.test(value)){
   if(!busy)return work(()=>lookupTicket(value,{counter:true}));
   return;
  }
  if(displayOptions.beepOnAdd&&tab!=='inventory')void prepareAudio();
  scanQueue.push({value,tab,generation,fromSearch:true});event.target.value='';if(!busy&&!scanning)await drainScans();
 }
 async function drainScans(){if(scanning||busy)return;scanning=true;const run=generation;let refocusSearch=false;
  const findLocalScan=code=>{const q=String(code||'').trim().toLocaleLowerCase('es');if(!q)return null;const idFields=searchOptions.fields.filter(key=>key!=='name');const exact=products.filter(item=>!item.chooseVariant&&idFields.some(key=>{const value=({reference:item.reference,ean13:item.barcode??item.ean13,upc:item.upc,isbn:item.isbn})[key];return value&&String(value).toLocaleLowerCase('es')===q;}));return exact.length===1?exact[0]:null;};
  try{while(scanQueue.length&&run===generation){const scan=scanQueue.shift();if(scan.generation!==generation||scan.tab!==tab)continue;
  if(scan.fromSearch)refocusSearch=true;
  const localP=tab==='sale'&&!displayOptions.requireQuantity?findLocalScan(scan.value):null;
  if(localP){try{await addProduct(localP);notice='Artículo añadido al ticket.';render();continue;}catch(err){failure=err?.message||'No se pudo añadir el artículo.';render();continue;}}
  await work(async()=>{const found=await catalogueSource().searchProducts({...(catalogueSession()?.id?{sessionId:catalogueSession().id}:{}),search:scan.value,searchFields:searchOptions.fields,catalogueFilters:currentCatalogueFilters(),groupVariants:false,...inventoryCatalogueQuery()});
   const query=scan.value.toLocaleLowerCase('es'),idFields=searchOptions.fields.filter(key=>key!=='name');
   const exactMatches=found.filter(item=>!item.chooseVariant&&idFields.some(key=>{const value=({reference:item.reference,ean13:item.barcode??item.ean13,upc:item.upc,isbn:item.isbn})[key];return value&&String(value).toLocaleLowerCase('es')===query;}));
   const p=exactMatches.length===1?exactMatches[0]:(found.length===1&&!found.hasMore&&!found[0].chooseVariant&&idFields.some(key=>{const value=({reference:found[0].reference,ean13:found[0].barcode??found[0].ean13,upc:found[0].upc,isbn:found[0].isbn})[key];return value&&String(value).toLocaleLowerCase('es')===query;})?found[0]:null);
   const hadSearch=search.trim()!==''||variantProduct!==0;
   if(p){
    let added=true;
    if(tab==='stock'){await addStockProduct(p);void playAddFeedback();notice='Unidad añadida a la entrada de mercancía.';}
    else if(tab==='inventory'){const previous=inventoryPanel.snapshot().find(r=>r.id===p.id);inventoryPanel.count(p,String((previous?.count||0)+1));void playAddFeedback();notice='Unidad añadida al recuento de inventario.';}
    else{added=await addProduct(p);notice=added?'Artículo añadido al ticket.':'Selección de cantidad cancelada.';}
    if(added){if(displayOptions.returnToStart||!hadSearch){search='';clearTimeout(searchTimer);searchRevision++;productPage=0;variantProduct=0;variantGroupId=0;if(hadSearch&&!scanQueue.length&&!displayOptions.returnToStart){void reloadProducts().catch(()=>{products=[];});}}}
    else{search=scan.value;products=found;}
   }else if(found.length){search=scan.value;products=found;notice='Selecciona el artículo y su variante entre las coincidencias.';}
   else{search='';clearTimeout(searchTimer);searchRevision++;productPage=0;variantProduct=0;variantGroupId=0;notice='No hay artículos con ese código.';if(hadSearch&&!scanQueue.length)await reloadProducts().catch(()=>{products=[];});}
  });
  }
  }finally{if(run===generation)scanning=false;}
  if(run===generation&&refocusSearch){const next=host?.querySelector('[data-tpv-search]');next?.focus();}
 }
 async function click(event){
  hideZoom();
  if(!event.target.closest('.tpv-actions'))host?.querySelector('.tpv-actions[open]')?.removeAttribute('open');
  if(!event.target.closest('.tpv-document-actions'))host?.querySelectorAll('.tpv-document-actions[open]').forEach(el=>el.removeAttribute('open'));
  const target=event.target.closest('button');if(!target||!host?.contains(target)||busy)return;
  if(!allowed()||mountedActor!==identity()){const root=host;dispose();root.innerHTML='<p role="alert">La sesión ha cambiado. Vuelve a entrar en TotusTPV.</p>';return;}
  syncPaymentReminder();
  const action=target.dataset.tpvAction;
  if(target.dataset.tpvInfo){const raw=target.dataset.tpvInfo,row=resolveTicketProduct(raw);if(!row)return;productInfo=structuredClone(row);host.insertAdjacentHTML('beforeend',productInformationHtml(productInfo));mountProductInformation();void loadProductInformation(row);return;}
  if(action==='close-product-info'){closeProductInformation();return;}
  if(target.dataset.tpvOrderDetail){const op=history.find(row=>String(row.id)===target.dataset.tpvOrderDetail);if(op)void openOrderDetail(op);return;}
  if(action==='close-order-detail'){closeOrderDetail();return;}
  if(action==='close-business-invoice'){businessInvoiceDoc=null;render();return;}
  if(action==='clear-order-search')return work(async()=>{orderLookup='';orderDateFrom='';orderDateTo='';if(failure==='La fecha «Desde» no puede ser posterior a «Hasta».')failure='';if(session)history=await adapter.history({sessionId:session.id});else await lookupTicket('',{dateFrom:'',dateTo:''});});
  if(central()&&target.dataset.creditSale)return work(()=>creditCollections.choose(target.dataset.creditSale));
  if(central()&&target.dataset.creditAction)return work(()=>creditCollections.action(target.dataset.creditAction));
  if((generalSetup.isOpen()||receiptSetup.isOpen()||(cashSetup.isOpen()||paymentSetup.isOpen()||permissionsSetup.isOpen()||Object.values(ownedSetups).some(panel=>panel.isOpen())))&&(action||target.dataset.tpvReferenceSection)){const panel=[generalSetup,receiptSetup,cashSetup,paymentSetup,permissionsSetup,...Object.values(ownedSetups)].find(panel=>panel.isOpen());if(!await panel.requestLeave())return;}
  if(settingsDrawerId&&['sale','reference-actions','history','session','stock','inventory','reports','drafts','budgets','exit','change-operator','show-workstation','barcodes','new-product','new-customer','customer-display','offline-pending','online-orders','order-notices','live','practice','central-appearance'].includes(action)){await work(restoreSaleSettings);if(settingsDrawerId)return;}
  if(action==='assign'&&central()&&tab==='settings'&&generalSetupInvoke&&canAssign()&&!target.closest('[data-tpv-web-setup]')){if(hasDraft())throw Error('Guarda o termina la edición antes de configurar la caja.');return cashSetup.open(host);}
  if(action==='entry-actions')return work(async()=>{if(!entryChoices)await loadEntryChoices();if(!adapter||!context){if(createLiveAdapter)await openLive(false);if((!adapter||!context)&&createCentralLocalAdapter)await openLive(false,createCentralLocalAdapter);}workstationOpen=false;tab='reference-actions';notice='';});
  if(action==='entry-settings'&&generalSetupInvoke&&canAssign())return work(()=>openSettingsFromEntry('General'));
  if(action==='general-setup'&&generalSetupInvoke&&canAssign()){if(hasDraft()&&!await askCurrent('¿Guardar o terminar el ticket antes de configurar General?',{acceptLabel:'Volver al ticket'}))return;if(hasDraft())return;return generalSetup.open(host);}
  const noticeAction=target.dataset.tpvOrderNotice;
  if(noticeAction&&live()){
   if(noticeAction==='refresh')return orderWatch.refresh();
   const id=Number(target.dataset.orderId);if(!Number.isSafeInteger(id)||id<=0)return;
   if(noticeAction==='print'){
    const row=orderWatch.snapshot().jobs.find(row=>row.orderId===id);if(!row)return;
    if(row.status!=='pending'&&!await askCurrent('Puede existir una copia de este pedido. ¿Solicitar otra impresión?',{acceptLabel:'Reimprimir copia'}))return;
    return orderWatch.requestPrint(id);
   }
   if(noticeAction==='view')return work(async()=>{if(!receiptStyle.showOnlineTickets)throw Error('Activa el ticket de pedidos online en Ticket antes de abrirlo.');const run=generation,owner=identity(),source=adapter,document=await source.webReceipt(id);if(run!==generation||owner!==identity()||source!==adapter)return;if(document?.external_order!==true||document.order_id!==id)throw Error('El ticket no corresponde al pedido seleccionado.');documentPreview=document;tab='order-notices';});
  }
  if(action==='order-notices'&&live())return work(async()=>{if(returnForm)throw Error('Termina o cancela la devolución antes de abrir los avisos.');tab='order-notices';});
  if(action==='show-workstation'&&!session&&tab==='sale'){orderWatch.stop();adapter=null;context=null;session=null;lines=[];payment=null;receipt=null;returnForm=null;formValues={};formDirty=false;selectedCustomer=null;customers.reset();reports.reset();stockIntake.reset();inventoryPanel.reset();productIntake.reset();draftInfo=null;parked=[];tab='sale';notice='';failure='';selectedStore='';selectedDrawer='';workstationStore='';workstationDrawer='';workstationOpen=false;entryChoices=null;render();void loadEntryChoices();return;}
  if(action==='show-workstation'&&central())return work(async()=>{if(hasDraft())throw Error('Termina o aparca el ticket y guarda los cambios antes de cambiar de puesto.');context=await adapter.context();if(canAssign()&&generalSetupInvoke){const available=await generalSetupInvoke('totus_tpv_general_setup_context',{});context=discoverWorkstations(context,available,identity());}workstationStore=session?.storeId||selectedStore||context.stores[0]?.id;workstationDrawer=session?.drawerId||selectedDrawer||context.drawers.find(row=>row.storeId===workstationStore)?.id;workstationOpen=true;});
  if(action==='show-workstation'){workstationStore=session?.storeId||selectedStore||context.stores[0]?.id;workstationDrawer=session?.drawerId||selectedDrawer||context.drawers.find(row=>row.storeId===workstationStore)?.id;workstationOpen=true;render();return;}
  if(action==='close-workstation'){workstationOpen=false;render();return;}
  if(target.dataset.tpvPickStore&&(!session||central())){const scope=allConfigScope(),store=scope.stores.find(row=>row.id===target.dataset.tpvPickStore);if(!store)return;workstationStore=store.id;workstationDrawer=scope.drawers.find(row=>row.storeId===store.id)?.id||'';render();return;}
  if(target.dataset.tpvPickDrawer&&(!session||central())){const scope=allConfigScope(),drawer=scope.drawers.find(row=>row.id===target.dataset.tpvPickDrawer&&row.storeId===workstationStore);if(!drawer)return;workstationDrawer=drawer.id;render();return;}
  if(action==='prepare-workstation'&&central()&&canAssign()&&generalSetupInvoke){const drawer=context.drawers.find(d=>d.id===workstationDrawer&&d.storeId===workstationStore&&d.requiresSetup);if(!drawer)return;workstationOpen=false;centralSettingsDrawerId=drawer.id;referenceSection='Permisos';tab='settings';render();return;}
  if(action==='apply-workstation'&&(!session||central())){const scope=allConfigScope(),drawer=scope.drawers.find(row=>row.id===workstationDrawer&&row.storeId===workstationStore);if(!drawer)return;workstationOpen=false;const keepTab=tab!=='sale';if(drawer.__mode&&(drawer.__mode!==(live()?'live':'central')))return work(()=>openDirectWorkstation(drawer.__mode,workstationStore,workstationDrawer,{keepTab}));return changeWorkstation(workstationStore,workstationDrawer,{keepTab});}
  if(action==='workstation-cash'){workstationOpen=false;return work(()=>changeTab('session'));}
  if(action==='workstation-user'){workstationOpen=false;render();const change=host.querySelector('[data-tpv-action=change-operator]');if(change)change.click();return;}
  if(action==='change-operator'&&onChangeOperator)return work(async()=>{
   if((live()||central())&&!operatorRules.switchEnabled)throw Error('El cambio de operador está desactivado en esta caja.');
   if(hasDraft()){
    // The existing draft warning is rendered in the ticket header.
    mobilePane='ticket';
    throw Error('Antes de cambiar de operador, termina o aparca el ticket y guarda o cancela los cambios pendientes. Los cobros enviados deben recuperarse antes de salir.');
   }
   const choicesReader=central()?adapter?.operatorChoices:readOperatorChoices;
   if(choicesReader){
    const run=generation,owner=identity(),drawer=(live()||central())?context?.drawers.find(d=>d.id===(session?.drawerId||selectedDrawer)):undefined;let items=[],unavailable=false,enabled=true;
    try{const data=await choicesReader(drawer);if(run!==generation||owner!==identity()||!host)return;guard();const availability=operatorAvailability(data,owner);items=availability.items.filter(row=>row.operatorId!==owner);enabled=availability.enabled;}catch{if(run!==generation||owner!==identity()||!host)return;if(central())throw Error('No se han podido comprobar los operadores de esta caja. Tu sesión sigue abierta.');unavailable=true;}
    if(!enabled){operatorRules={...operatorRules,switchEnabled:false};throw Error('El cambio de operador está desactivado en este puesto. Una persona autorizada puede revisarlo en Configuración.');}
    let selected=await operatorPicker.choose({items,unavailable});if(!selected||run!==generation||owner!==identity()||!host)return;
    if(!unavailable){
     let data;try{data=await choicesReader(drawer);}catch{throw Error('No se ha podido volver a comprobar el operador. Inténtalo de nuevo.');}
     if(run!==generation||owner!==identity()||!host)return;guard();const fresh=operatorAvailability(data,owner);
     if(!fresh.enabled){operatorRules={...operatorRules,switchEnabled:false};throw Error('El cambio de operador está desactivado en este puesto. Una persona autorizada puede revisarlo en Configuración.');}
     if(selected.operatorId){const verified=fresh.items.find(r=>r.operatorId===selected.operatorId&&r.loginEmail===selected.loginEmail);if(!verified)throw Error('El acceso de esa persona ha cambiado. Vuelve a elegir un operador.');selected=verified;}
    }
    const verified=await verifyOperatorHandoff(selected);if(verified===false)return;guard();await onChangeOperator(verified);return;
   }
   if(!await askCurrent('Se cerrará tu sesión de Central en este equipo. La caja seguirá abierta y la siguiente persona entrará con su propia cuenta y sus permisos. ¿Cambiar de operador?',{acceptLabel:'Cerrar sesión y cambiar'}))return;
   const verified=await verifyOperatorHandoff();if(verified===false)return;guard();await onChangeOperator(verified);
  });
  if(action==='refresh-sensitive-settings'&&live()&&settingsSource().actionPolicy)return work(async()=>{sensitiveRules=sensitiveSettings(await settingsSource().actionPolicy());delete formValues['sensitive-settings'];formDirty=Object.keys(formValues).length>0;notice='Confirmaciones de cuenta actualizadas.';});
  if(['customer-add-extra','customer-remove-extra'].includes(action))return work(()=>editCustomerExtras(target,action));
  if(action==='refresh-customer-settings'&&live()&&customerSettingsStore)return work(async()=>{
   if(formValues['customer-settings']&&!await askCurrent('¿Descartar los cambios de clientes?',{acceptLabel:'Volver a consultar'}))return;
   const run=generation,owner=identity(),drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer)),observed=await readCustomerRules(drawer);
   if(run!==generation||owner!==identity()||!host||drawer.id!==(settingsDrawerId||session?.drawerId||selectedDrawer))return;
   customerRules=observed;delete formValues['customer-settings'];formDirty=Object.keys(formValues).length>0;notice='Configuración de clientes actualizada.';
  });
  if(action==='refresh-budget-settings'&&live()&&budgetSettingsStore)return work(async()=>{if(formValues['budget-settings']&&!await askCurrent('¿Descartar los cambios de presupuestos?',{acceptLabel:'Volver a consultar'}))return;const drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer));budgetRules=await readBudgetRules(drawer);delete formValues['budget-settings'];formDirty=Object.keys(formValues).length>0;notice='Configuración de presupuestos actualizada.';});
  if(action==='refresh-operator-auth'&&live()&&settingsSource().operatorSwitchPolicy)return work(async()=>{if(formValues['operator-auth-settings']&&!await askCurrent('¿Descartar los cambios de contraseña del cambio de operador?',{acceptLabel:'Volver a consultar'}))return;operatorAuthRules=operatorSwitchPolicy(await settingsSource().operatorSwitchPolicy());delete formValues['operator-auth-settings'];formDirty=Object.keys(formValues).length>0;notice='Confirmación del cambio de operador actualizada.';});
  if(action==='refresh-operator-settings'&&live()&&operatorSettingsStore)return work(async()=>{
   if(formValues['operator-settings']&&!await askCurrent('¿Descartar los cambios de operadores sin guardar?',{acceptLabel:'Volver a consultar'}))return;
   const run=generation,owner=identity(),drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer));const observed=operatorSettings(await operatorSettingsStore(drawer));
   if(run!==generation||owner!==identity()||!host)return;operatorRules=observed;delete formValues['operator-settings'];formDirty=Object.keys(formValues).length>0;notice='Configuración de operadores actualizada.';
  });
  if(action==='offline-recheck'&&(live()||central()))return work(()=>offlinePanel.recheck(target.dataset.tpvOfflineId));
  if(action==='offline-pending'&&(live()||central()))return work(async()=>{if(payment&&receipt?.status!=='uncertain'||returnForm)throw Error('Termina la operación actual antes de consultar las ventas pendientes.');reports.reset();await offlinePanel.open();tab='offline-pending';});
  if(action==='offline-sync'&&(live()||central()))return work(()=>offlinePanel.synchronize());
  if(target.dataset.tpvBarcode)return barcodePanel.click(target);
  if(action==='barcodes'&&live())return work(async()=>{if(payment||returnForm)throw Error('Termina el cobro o la devolución antes de abrir los códigos.');barcodePanel.reset();await barcodePanel.load();tab='barcodes';});
  if(target.dataset.tpvLineTax)return work(async()=>{
   const line=lines.find(row=>row.productId===target.dataset.tpvLineTax),run=generation,owner=identity(),drawer=context?.drawers.find(row=>row.id===session?.drawerId);
   if(!(live()||central())||!line||payment||returnForm||!canSell()||!catalogueTaxChange||!canEditProductTax()||!taxRules.allowTaxChanges||!drawer)throw Error('No tienes acceso al cambio de impuesto de este producto.');
   const productId=String(line.productId).split(':')[0],review=central()?await adapter.reviewCatalogueTax(productId):await catalogueTaxChange.review(drawer,productId);
   if(run!==generation||owner!==identity()||!host)return;
   const selected=await taxGroupPicker.choose(review,line.originalName||line.name);
   if(selected===null||run!==generation||owner!==identity()||!host)return;guard();
   if(payment||returnForm||!lines.includes(line)||!canEditProductTax()||!taxRules.allowTaxChanges)throw Error('El ticket o los permisos han cambiado.');
   const result=central()?await adapter.applyCatalogueTax({review,rate:selected}):await catalogueTaxChange.apply(drawer,review,selected);
   if(run!==generation||owner!==identity()||!host)return;
   if(result.verified!==true)throw Error('No se ha confirmado el cambio de impuesto.');
   if(adapter.invalidateCatalogueProduct)await adapter.invalidateCatalogueProduct(productId);
   basketPriceRevision++;basketPreview=null;clearTimeout(basketPriceTimer);for(const row of lines){if(central()){const saved=result.rows?.find(item=>item.id===row.productId);if(saved){row.unitCents=saved.priceCents;row.pricePending=false;}}else row.pricePending=true;}
   await reloadProducts();notice='Impuesto del producto guardado y releído. El importe de la venta se comprobará antes del cobro.';
  });
  if(target.dataset.tpvLineName)return work(async()=>{const line=lines.find(line=>line.productId===target.dataset.tpvLineName),run=generation,owner=identity();if(!line||payment||!canSell())return;
   const answer=await lineNameEditor.choose({name:line.name,originalName:line.originalName||line.name,canRename:can('edit')&&priceRules.allowNameChanges&&(central()||line.temporaryLineNames!==false)});
   if(answer===null||run!==generation||owner!==identity()||!host)return;guard();if(!canSell()||payment||!lines.includes(line))throw Error('El ticket ya no está disponible.');
   if(answer!==''&&(!can('edit')||!priceRules.allowNameChanges||!(central()||line.temporaryLineNames!==false)))throw Error('La edición del nombre no está disponible. Puedes restaurar el nombre del catálogo.');
   line.customName=lineName(answer);line.name=line.customName??line.originalName??line.name;});
  if(action==='new-product'||action==='product-history')return work(async()=>{
   if(action==='new-product'&&(payment||returnForm||receipt?.status==='uncertain'||(!onNewProduct&&!session)))throw Error('Termina o recupera el cobro o la devolución antes de crear un producto.');
   if(onNewProduct){
    const storeId=selectedStore||session?.storeId||context?.stores?.[0]?.id||'';
    const modal=await onNewProduct({storeId,trigger:target});
    if(modal&&typeof modal.addEventListener==='function'){
     modal.addEventListener('close',()=>{if(session)void reloadProducts().catch(()=>{});},{once:true});
    }
    return;
   }
   if(!session){const storeId=host.querySelector('[data-tpv-store]').value,drawerId=host.querySelector('[data-tpv-drawer]').value;await adapter.selectWorkstation({storeId,drawerId});}
   await productIntake.open();
  });
  if(Object.keys(target.dataset).some(key=>key.startsWith('tpvProduct')||key==='tpvCategoryId'))return work(async()=>{
   await productIntake.click(target);
   if(!productIntake.isOpen()&&session){
    if(tab==='stock')await stockAdapter().invalidateCatalogue?.();
    await reloadProducts();
   }
  });
  if(action==='customer-display'){try{customerScreen.open();failure='';}catch(error){failure=error.message;}render();return;}
  if(target.hasAttribute('data-tpv-access-batch-open'))return work(async()=>{
   if((accessPanel.hasDraft()||formValues.configure)&&!await askCurrent('¿Descartar los cambios sin guardar?',{acceptLabel:'Descartar cambios'}))return;
   accessBatch.open(configuration);delete formValues.configure;formDirty=Object.keys(formValues).length>0;
  });
  if(target.hasAttribute('data-tpv-batch-back'))return work(()=>accessBatch.back());
  if(target.hasAttribute('data-tpv-batch-close'))return work(async()=>{
   if(accessBatch.hasDraft()&&!accessBatch.hasPending()&&!await askCurrent('¿Descartar los cambios de este bloque sin guardar?',{acceptLabel:'Descartar cambios'}))return;
   accessBatch.close();
  });
  if(target.hasAttribute('data-tpv-batch-save')||target.hasAttribute('data-tpv-batch-recover'))return work(async()=>{
   try{
    if(target.hasAttribute('data-tpv-batch-save'))await accessBatch.save();else await accessBatch.recover();
    notice='Bloque de accesos guardado y comprobado. El historial y las cajas abiertas se conservan.';
   }finally{
    if(accessBatch.affectsActor(identity())&&live()){adapter=null;context=null;session=null;products=[];tab='sale';reports.reset();customers.reset();}
   }
   configuration=await readConfiguration({connectionId:configuration?.connectionId||null});accessPanel.load(configuration);
  });
  if(target.hasAttribute('data-tpv-access-edit')||target.hasAttribute('data-tpv-access-cancel')||target.hasAttribute('data-tpv-access-refresh'))return work(async()=>{
   if(!canAssign())throw Error('No tienes permiso para gestionar los accesos.');
   if((accessPanel.hasDraft()||formValues.configure)&&!await askCurrent('¿Descartar los cambios sin guardar?',{acceptLabel:'Descartar cambios'}))return;
   if(target.hasAttribute('data-tpv-access-refresh')){configuration=await readConfiguration({connectionId:configuration?.connectionId||null});accessPanel.load(configuration);}
   else if(target.hasAttribute('data-tpv-access-edit'))accessPanel.edit(Number(target.dataset.tpvAccessEdit));
   else accessPanel.cancel();
   delete formValues.configure;formDirty=Object.keys(formValues).length>0;
  });
  if(catalogueTable.click(target))return;
  if(target.hasAttribute('data-tpv-columns-save'))return work(async()=>{
   const columns=catalogueTable.draft();if(live()){if(!workspacePreferences)throw Error('No se puede guardar la distribución.');
    const drawer=context.drawers.find(d=>d.id===(session?.drawerId||selectedDrawer));const saved=await workspacePreferences(drawer,{columns});
    if(JSON.stringify(saved.columns)!==JSON.stringify(columns))throw Error('No se ha confirmado la distribución guardada.');}
   catalogueTable.setColumns(columns);notice=live()?'Columnas guardadas en tu cuenta.':'Columnas de práctica aplicadas.';});
  if(target.dataset.tpvSort)return work(async()=>{
   const next={field:target.dataset.tpvSort,direction:catalogueSort.field===target.dataset.tpvSort&&catalogueSort.direction==='asc'?'desc':'asc'};
   await reloadProducts({sortField:next.field,sortDirection:next.direction,page:0});catalogueSort=next;productPage=0;scheduleCatalogueRefresh();
   if(!variantProduct&&live()&&workspacePreferences){const drawer=context.drawers.find(d=>d.id===(session?.drawerId||selectedDrawer));await workspacePreferences(drawer,{sortField:next.field,sortDirection:next.direction});}
  });
  if(action==='show-products'||action==='show-ticket'){mobilePane=action==='show-products'?'catalogue':'ticket';render();return;}
  if(action==='online-orders'&&onOnlineOrders&&canOnlineOrders()){
   event.stopPropagation();const run=generation,owner=identity();try{if(document.fullscreenElement===host)await document.exitFullscreen();if(run!==generation||owner!==identity()||!host||!allowed())return;await onOnlineOrders();}catch(error){if(run===generation&&owner===identity()){failure=error.message||'No se han podido abrir los avisos de pedidos.';render();}}return;
  }
  if(action==='fullscreen'){if(document.fullscreenElement===host)void document.exitFullscreen();else void host.requestFullscreen?.().catch(()=>{failure='No se pudo abrir la pantalla completa. Puedes seguir trabajando en esta ventana.';render();});return;}
  if(target.hasAttribute('data-tpv-stock-labels'))return work(()=>stockIntake.prepareLabels());
  if(target.hasAttribute('data-tpv-stock-label-print'))return work(()=>stockIntake.printLabels());
  if(target.hasAttribute('data-tpv-stock-refresh'))return work(()=>stockIntake.load());
  if(target.dataset.tpvStockReceipt)return work(()=>stockIntake.select(target.dataset.tpvStockReceipt));
  if(target.dataset.tpvStockRun)return work(async()=>{await stockIntake.run(target.dataset.tpvStockRun);await reloadProducts();notice='Entrada de mercancía verificada.';});
  if(target.dataset.tpvStockCancel)return work(()=>stockIntake.cancel(target.dataset.tpvStockCancel));
  if(target.dataset.tpvStockRetryUncertain)return work(async()=>{
   if(!await askCurrent('Se creará una entrada solo con las líneas pendientes de confirmar para aplicarlas en la tienda. Úsalo si comprobaste que no se sumaron al stock.',{acceptLabel:'Reintentar líneas pendientes'}))return;
   await stockIntake.retryUncertain(target.dataset.tpvStockRetryUncertain);await reloadProducts();notice='Líneas pendientes reintentadas y verificadas.';
  });
  if(target.dataset.tpvStockDownload){stockIntake.downloadReceipt(target.dataset.tpvStockDownload);return;}
  if(target.dataset.tpvStockPrint){const run=generation,owner=identity();stockIntake.printReceipt(target.dataset.tpvStockPrint,{current:()=>run===generation&&owner===identity()&&allowed()});return;}
  if(target.dataset.tpvStockRemove){if(canReceiveStock()){stockIntake.remove(target.dataset.tpvStockRemove);render();}return;}
  if(target.dataset.tpvReportAction==='central'&&live()&&onCash&&canCentralCash())return work(async()=>{
   if(hasDraft())throw Error('Aparca o termina el ticket y los cambios pendientes antes de abrir Cajas.');
   const drawer=context?.drawers.find(row=>row.id===(session?.drawerId||selectedDrawer)),sessionId=reports.selectedSession();
   if(!drawer?.connectionId||!drawer.shopId||!sessionId)throw Error('Selecciona el informe de caja antes de abrirlo en Central.');
   await onCash({connectionId:drawer.connectionId,shopId:drawer.shopId,sessionId});
  });
  if(target.dataset.tpvReportAction)return work(()=>{reports.click(target);if(target.dataset.tpvReportAction==='close'){tab=reportsReturnTab||'sale';reportsReturnTab='sale';}});
  if(action==='reports'&&live())return work(async()=>{if(customers.hasDraft())throw Error('Termina o descarta la edición del cliente antes de consultar informes.');
   reportsReturnTab=tab==='reports'?'sale':(tab==='reference-actions'||tab==='session'||!session)?tab||'reference-actions':'sale';
   customers.reset();tab='reports';if(!session){const storeId=host.querySelector('[data-tpv-store]')?.value||selectedStore||context?.stores?.[0]?.id,
   drawerId=host.querySelector('[data-tpv-drawer]')?.value||selectedDrawer||context?.drawers?.find(d=>d.storeId===storeId)?.id;if(storeId&&drawerId)await adapter.selectWorkstation({storeId,drawerId});}await reports.open();});
  if(action==='budgets'&&live())return work(async()=>{
   if(customers.hasDraft())throw Error('Termina o descarta la edición del cliente antes de consultar presupuestos.');
   customers.reset();reports.reset();if(!session){const storeId=host.querySelector('[data-tpv-store]')?.value||selectedStore||context?.stores?.[0]?.id,drawerId=host.querySelector('[data-tpv-drawer]')?.value||selectedDrawer||context?.drawers?.find(d=>d.storeId===storeId)?.id;if(storeId&&drawerId)await adapter.selectWorkstation({storeId,drawerId});}
   budgetEditing=false;selectedBudget=null;tab='budgets';await loadBudgets();
  });
  if(action==='save-budget'&&live()&&canSell()&&lines.length&&!payment)return work(async()=>{budgetPending=await adapter.pendingBudget?.()===true;budgetEditing=true;selectedBudget=null;tab='budgets';});
  if(action==='budget-back'){budgetEditing=false;delete formValues.budget;tab='sale';render();return;}
  if(action==='budget-refresh'){budgetQuery=host.querySelector('[data-tpv-budget-query]')?.value.trim()||'';return work(async()=>{selectedBudget=null;await loadBudgets();});}
  if(action==='budget-more')return work(()=>loadBudgets(true));
  if(action==='budget-recover')return work(async()=>{selectedBudget=await adapter.recoverBudgetPreparation();budgetEditing=false;delete formValues.budget;formDirty=Object.keys(formValues).length>0;await loadBudgets();notice='Presupuesto recuperado. El ticket que tengas abierto se conserva.';});
  if(action==='budget-discard')return work(async()=>{adapter.discardBudgetPreparation?.();budgetPending=false;notice='Intento de presupuesto pendiente descartado.';});
  if(target.dataset.tpvBudgetId)return work(async()=>{selectedBudget=await adapter.getBudget(target.dataset.tpvBudgetId);budgetEditing=false;});
  if(action==='budget-print'&&selectedBudget){const run=generation,owner=identity();printTpvMarkup(budgetDocumentHtml(selectedBudget),'TotusTPV · '+selectedBudget.reference,{current:()=>run===generation&&owner===identity()&&!!host&&allowed()});return;}
  if(action==='budget-convert'&&selectedBudget)return work(async()=>{
   if(!session||!canSell())throw Error('Abre una caja con permiso de venta antes de convertir el presupuesto.');
   if(lines.length||draftInfo||payment||returnForm||receipt?.status==='uncertain')throw Error('Aparca o descarta el ticket actual antes de abrir el presupuesto.');
   if(!await askCurrent('¿Abrir este presupuesto como ticket? Antes del cobro se comprobarán los precios, descuentos y existencias actuales.',{acceptLabel:'Abrir ticket'}))return;
   const restored=await adapter.openBudget({id:selectedBudget.id,version:selectedBudget.version});
   if(restored.checkoutId){await recover(restored.checkoutId);return;}
   lines=restored.lines;draftInfo=restored.draft;selectedCustomer=restored.customer;customers.reset();
   formValues.ticket={draftLabel:restored.draft.label,discountKind:restored.adjustment?.kind||'',discountValue:restored.adjustment?(restored.adjustment.value/100).toFixed(2).replace('.',','):'',coupon:restored.coupon||'',note:restored.note||''};
   receipt=null;tab='sale';notice='Presupuesto '+restored.budget.reference+' abierto. Revisa el cálculo antes de cobrar.';await reloadProducts();if(live())void refreshBasketPrices();
  });
  if(action==='budget-cancel'&&selectedBudget&&can('edit'))return work(async()=>{
   if(!await askCurrent('¿Anular este presupuesto? Su documento se conservará para consulta.',{acceptLabel:'Anular presupuesto'}))return;
   selectedBudget=await adapter.cancelBudget({id:selectedBudget.id,version:selectedBudget.version});await loadBudgets();notice='Presupuesto anulado. Su documento se conserva.';
  });
  if(action==='refresh-drafts')return work(async()=>{parked=await adapter.drafts();});
  if(target.dataset.tpvDraftId)return work(async()=>{const row=parked.find(row=>row.id===target.dataset.tpvDraftId);if(!canSell()||!row)throw Error('Necesitas permiso de venta para recuperar este ticket.');if(parkingExpiry(row).expired)throw Error('Este ticket ha caducado. Se conserva para consulta y archivo.');if(lines.length||payment||returnForm||customers.hasDraft())throw new Error('Aparca o descarta el ticket actual antes de recuperar otro.');
   const restored=await adapter.claimDraft({draftId:target.dataset.tpvDraftId});lines=restored.lines;draftInfo=restored.draft;selectedCustomer=restored.customer;customers.reset();
   formValues.ticket={draftLabel:restored.draft.label,discountKind:restored.adjustment?.kind||'',
    discountValue:restored.adjustment?(restored.adjustment.value/100).toFixed(2).replace('.',','):'',coupon:restored.coupon||'',note:restored.note||''};
   receipt=null;tab='sale';notice='Ticket recuperado. Revisa precios e importes antes de cobrar.';await reloadProducts();if(live())void refreshBasketPrices();});
  if(target.dataset.tpvArchiveDraft)return work(async()=>{const row=parked.find(row=>row.id===target.dataset.tpvArchiveDraft);if(!row||!await askCurrent('¿Archivar este ticket sin vender? Su historial se conserva.',{acceptLabel:'Archivar ticket'}))return;
   await adapter.archiveDraft({draftId:row.id,version:row.version});parked=await adapter.drafts();});
  if(Object.keys(target.dataset).some(key=>key.startsWith('tpvClient')))return work(()=>customers.click(target));
  if(action==='new-customer'&&live()&&!payment&&canCustomer('view')&&canCustomer('create'))return work(async()=>{await customers.open();await customers.click({dataset:{tpvClientAction:'new'}});}).then(()=>host?.querySelector('.tpv-customer-panel')?.scrollIntoView({behavior:'smooth',block:'nearest'}));
  if(action==='inventory-save')return work(async()=>{for(const input of host.querySelectorAll('[data-tpv-inventory-count]'))if(!input.checkValidity())throw Error('Corrige las cantidades no válidas antes de guardar.');inventoryPanel.save();notice='Recuento guardado en este equipo; las existencias no se han modificado.';});
  if(action==='inventory-apply')return work(async()=>{
   if(!live()||!canInventory()||!applyInventory)throw Error('Selecciona una caja conectada con permiso de inventario.');
   for(const input of host.querySelectorAll('[data-tpv-inventory-count]'))if(!input.checkValidity())throw Error('Corrige las cantidades del inventario.');
   const activeDrawerId=session?.drawerId||selectedDrawer||context?.drawers?.[0]?.id,drawer=context.drawers.find(r=>r.id===activeDrawerId),rows=inventoryPanel.snapshot();
   if(!drawer||!rows.length)throw Error('Selecciona la caja y cuenta los artículos.');
   if(!await askCurrent('¿Aplicar el recuento a las existencias de esta tienda? Se comprobará cada artículo antes de guardarlo.',{acceptLabel:'Aplicar inventario'}))return;
   const run=generation,owner=identity();inventoryPanel.save();
   const result=await applyInventory({...drawer,inventoryId:inventoryPanel.inventoryId()},rows);
   if(run!==generation||owner!==identity()||!host||(session?.drawerId||selectedDrawer||context?.drawers?.[0]?.id)!==drawer.id)throw Error('La sesión ha cambiado. Recupera el inventario para comprobar su resultado.');
   if(result?.verified!==true)throw Error('El inventario no ha quedado confirmado.');
   inventoryPanel.complete();await reloadProducts();notice='Inventario aplicado y verificado en PrestaShop: '+result.items+' artículos, '+result.adjusted+' ajustes.';
  });
  if(action==='inventory-new')return work(async()=>{inventoryPanel.newCount();await reloadProducts();notice='Nuevo recuento iniciado.';});
  if(action==='inventory-discard')return work(async()=>{if(!await askCurrent('¿Descartar el recuento guardado sin aplicar?',{acceptLabel:'Descartar recuento'}))return;inventoryPanel.discard();await reloadProducts();notice='Recuento descartado.';});
  if(target.dataset.tpvInventoryRemove){inventoryPanel.remove(target.dataset.tpvInventoryRemove);render();return;}
  if(target.dataset.tpvInvStep){const p=products.find(x=>x.id===target.dataset.tpvInvId);if(!p)return;const cur=inventoryPanel.snapshot().find(r=>r.id===p.id)?.count??(Number.isSafeInteger(p.stock)?p.stock:0);const next=Math.max(0,cur+Number(target.dataset.tpvInvStep));inventoryPanel.count(p,next);render();return;}
  if(action==='inventory-export'){if(!canInventory())return;const blob=new Blob([inventoryPanel.csv()],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='inventario.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
  if(target.dataset.tpvInventoryVariants)return work(async()=>{const p=products.find(r=>r.id===target.dataset.tpvInventoryVariants);if(!p?.chooseVariant||!canInventory())return;variantProduct=p.nativeProductId;productPage=0;await reloadProducts();});
  if(action==='ticket-options'){ticketOptionsOpen=true;render();return;}
  if(action==='close-ticket-options'){ticketOptionsOpen=false;render();return;}
  if(action==='apply-ticket-options'){const f=host.querySelector('.tpv-ticket-options-dialog [data-tpv-form="ticket"]');if(f)formValues.ticket=Object.fromEntries(new FormData(f));ticketOptionsOpen=false;render();return;}
  if(target.dataset.tpvStockAlert){stockAlertTarget=target.dataset.tpvStockAlert;render();return;}
  if(action==='close-stock-alert'){stockAlertTarget=null;render();return;}
  if(action==='ticket-columns'){ticketColumnsOpen=true;render();return;}
  if(action==='close-ticket-columns'){ticketColumnsOpen=false;render();return;}
  if(action==='reset-ticket-columns'){saveTicketColumns([...DEFAULT_TICKET_COLUMNS]);render();return;}
  if(action==='actions-config'){actionsConfigOpen=true;render();return;}
  if(action==='close-actions-config'){actionsConfigOpen=false;render();return;}
  if(action==='reset-actions-config'){savePinnedActions([]);render();return;}
  if(target.dataset.tpvLineDiscountOpen){lineDiscountTarget=target.dataset.tpvLineDiscountOpen;render();return;}
  if(action==='close-line-discount'){lineDiscountTarget=null;render();return;}
  if(action==='clear-line-discount'){const line=lines.find(l=>l.productId===lineDiscountTarget);if(line){line.discountKind='';line.discountValue='';}lineDiscountTarget=null;render();if(live())void refreshBasketPrices();return;}
  if(action==='apply-line-discount'){const line=lines.find(l=>l.productId===lineDiscountTarget),f=host.querySelector('.tpv-line-discount-dialog form');if(line&&f){const kind=f.elements.kind.value,raw=kind?f.elements.value.value.trim():'';if(kind&&raw){try{const v=inputCents(raw);const isFull=(kind==='percent'&&v===10000)||(kind==='price'&&v===0)||(kind==='amount'&&line.unitCents>0&&v>=line.unitCents);if(isFull){if(!displayOptions.allowFullDiscount){failure='Activa "Permitir descuentos del 100 %" en Configuración → Interfaz.';render();return;}if(!canFullDiscount()){failure='El descuento del 100 % requiere permiso para editar y borrar en TotusTPV / Ventas.';render();return;}}}catch{}}line.discountKind=kind;line.discountValue=raw;}lineDiscountTarget=null;render();if(live())void refreshBasketPrices();return;}
  if(action==='customers'&&central()&&!payment&&canCustomer('view'))return work(async()=>{const selected=await chooseNativeCustomer({adapter,current:()=>!!host&&allowed()&&central()});if(selected!==undefined){selectedCustomer=selected;await reloadProducts();}});
  if(action==='customers'&&live()&&!payment&&canCustomer('view'))return work(()=>customers.open());
  if(target.dataset.tpvBilling&&live()&&onBilling&&canBilling())return work(async()=>{
   if(hasDraft())throw Error('Aparca o termina el ticket y los cambios pendientes antes de abrir Facturación.');
   const drawer=context?.drawers.find(row=>row.id===(session?.drawerId||selectedDrawer));
   if(!drawer?.connectionId||!drawer.shopId)throw Error('Selecciona el establecimiento de esta venta antes de abrir su factura.');
   await onBilling({saleId:target.dataset.tpvBilling,connectionId:drawer.connectionId,shopId:drawer.shopId});
  });
  if(target.dataset.tpvSignatureSale&&live()&&typeof adapter.findInvoiceSignature==='function')return work(async()=>{
   if(payment||returnForm)throw Error('Termina el cobro o la devolución actual antes de abrir la firma.');
   tab='signature';await signaturePanel.open(target.dataset.tpvSignatureSale);
  });
  if(action==='signature-close'){
   if(signaturePanel.hasDraft()&&!await askCurrent('¿Volver a los documentos? La solicitud pendiente seguirá disponible para recuperar su resultado. La firma que todavía no se haya guardado tendrá que recogerse de nuevo.'))return;
   signaturePanel.reset();tab='history';render();return;
  }
  if(['signature-capture','signature-save','signature-recover','signature-cancel','signature-original','signature-download'].includes(action)&&signaturePanel.isOpen())return work(async()=>{
   if(action==='signature-capture')await signaturePanel.collect();
   else if(action==='signature-save')await signaturePanel.submit();
   else if(action==='signature-recover')await signaturePanel.recover();
   else if(action==='signature-cancel'){await signaturePanel.cancel();tab='history';}
   else await signaturePanel.download(action==='signature-original'?'original':'signed');
  });
  if(action==='web-orders'&&live()&&receiptStyle.showOnlineTickets&&typeof adapter.webOrders==='function')return work(async()=>{if(returnForm)throw Error('Termina o cancela la devolución actual antes de consultar otros pedidos.');const run=generation,owner=identity(),scope=JSON.stringify([selectedStore,selectedDrawer,session?.id]);history=[];documentPreview=null;webHistory=true;tab='history';const rows=await adapter.webOrders({});if(run!==generation||owner!==identity()||!host||scope!==JSON.stringify([selectedStore,selectedDrawer,session?.id]))return;history=rows;orderLookup='';orderDateFrom='';orderDateTo='';notice='Historial: últimos 100 pedidos de la web de esta tienda. Sus tickets no registran nuevos cobros en caja.';});
  if(target.dataset.tpvWebReceipt&&live())return work(async()=>{if(!receiptStyle.showOnlineTickets)throw Error('Activa los tickets de pedidos web en Configuración.');documentPreview=null;const run=generation,owner=identity(),scope=JSON.stringify([selectedStore,selectedDrawer,session?.id]),document=await adapter.webReceipt(Number(target.dataset.tpvWebReceipt));if(run!==generation||owner!==identity()||!allowed()||!host||scope!==JSON.stringify([selectedStore,selectedDrawer,session?.id]))return;documentPreview=document;});
  if(target.dataset.tpvDocument&&(live()||central()))return work(async()=>{const run=generation,owner=identity(),documentScope=JSON.stringify([session?.id,session?.storeId,session?.drawerId,selectedStore,selectedDrawer]),current=()=>run===generation&&owner===identity()&&allowed()&&!!host&&documentScope===JSON.stringify([session?.id,session?.storeId,session?.drawerId,selectedStore,selectedDrawer]);
   if(target.dataset.tpvDocument==='business-invoice'){
    const doc=await ticketDocument(adapter,{saleId:target.dataset.saleId,kind:'receipt'},session?.drawerId||selectedDrawer);
    if(!current())return;
    openBusinessInvoiceDialog(doc);return;
   }
   let doc;
   try{
    doc=target.dataset.tpvDocument==='return-ticket'?await thermalReturn(adapter,target.dataset.saleId,target.dataset.refundId,session?.drawerId||selectedDrawer):target.dataset.tpvDocument==='gift'?await loadGiftReceipt({getDocument:args=>ticketDocument(adapter,args,session?.drawerId||selectedDrawer),saleId:target.dataset.saleId,options:effectiveReceiptStyle(),current}):await ticketDocument(adapter,{saleId:target.dataset.saleId,kind:target.dataset.tpvDocument,refundId:target.dataset.refundId},session?.drawerId||selectedDrawer);
   }catch(error){
    if(target.dataset.tpvDocument==='invoice'&&current()){
     const fallbackDoc=await ticketDocument(adapter,{saleId:target.dataset.saleId,kind:'receipt'},session?.drawerId||selectedDrawer);
     if(!current())return;
     openBusinessInvoiceDialog(fallbackDoc);return;
    }
    throw error;
   }
   if(!current())return;
   if(doc.mime==='application/pdf'){await downloadNativePdf(doc);const number=receiptNumber(doc.ticket_number);notice=number?.kind==='return'?'Devolución '+number.label+' · abono nativo descargado.':'Documento nativo descargado.';}else {nativeReceiptHtml(doc,effectiveReceiptStyle());documentPreview=doc;}});
  if(action==='cancel-close-confirm'){closeConfirmState=null;render();return;}
  if(action==='print-close-confirm'&&closeConfirmState){
   const run=generation,owner=identity(),{report,options,closeOptions}=closeConfirmState;
   void printTpvMarkup(cashCloseTicketHtml(report,options,closeOptions),'TotusTPV · cierre de caja',{current:()=>run===generation&&owner===identity()&&allowed(),options});
   return;
  }
  if((action==='confirm-close-only'||action==='confirm-close-print')&&closeConfirmState&&session){
   const pendingClose=closeConfirmState,printNow=action==='confirm-close-print'||pendingClose.closeOptions.autoPrintOnClose;
   return work(async()=>{
    const closed=await adapter.closeSession({sessionId:session.id,countedCents:pendingClose.countedCents,note:pendingClose.note});
    lastClosingByDrawer.delete(session.drawerId);
    const closeReport={...pendingClose.report,differenceCents:closed.differenceCents??(pendingClose.countedCents-(pendingClose.report.expectedCashCents||0)),closedAt:closed.closedAt||pendingClose.report.closedAt,cashSummaryHidden:closed.cashSummaryHidden===true||pendingClose.report.cashSummaryHidden};
    closeConfirmState=null;
    if(printNow){const run=generation,owner=identity();void printTpvMarkup(cashCloseTicketHtml(closeReport,pendingClose.options,pendingClose.closeOptions),'TotusTPV · cierre de caja',{current:()=>run===generation&&owner===identity()&&allowed(),options:pendingClose.options});}
    notice=closed.cashSummaryHidden?'Caja cerrada. Tu recuento ha quedado registrado; los importes del resumen siguen ocultos.':wording('Caja de práctica cerrada. Diferencia: ','Caja cerrada. Diferencia: ')+money(closed.differenceCents);selectedStore=session.storeId;selectedDrawer=session.drawerId;session=null;cashRecoveryOnly=false;receipt=null;payment=null;lines=[];tab='sale';formValues={};formDirty=false;
   });
  }
  if(action==='close-ticket-preview-print'){
   const merchant=allConfigScope().stores.find(row=>row.id===settingsDrawer()?.storeId)||{};
   const opts=receiptSettingsPreviews().previewOptions||effectiveReceiptStyle();
   const run=generation,owner=identity();
   void printTpvMarkup(cashCloseTicketHtml(cashCloseSampleData(merchant),opts,getCloseTicketOptions()),'TotusTPV · prueba cierre de caja',{current:()=>run===generation&&owner===identity()&&allowed(),options:opts});
   return;
  }
  if(action==='close-document'){documentPreview=null;documentPreviewOptions=null;render();return;}
  if(action==='print-document'&&documentPreview?.kind==='close-ticket'){
   const run=generation,owner=identity(),opts=documentPreview.options||effectiveReceiptStyle(),co=documentPreview.closeOptions||getCloseTicketOptions();
   void printTpvMarkup(cashCloseTicketHtml(documentPreview.report,opts,co),'TotusTPV · cierre de caja',{current:()=>run===generation&&owner===identity()&&allowed(),options:opts});
   return;
  }
  if(action==='print-document'&&documentPreview&&tab==='order-notices'){const id=documentPreview.order_id,row=orderWatch.snapshot().jobs.find(row=>row.orderId===id);if(!row)return;if(row.status!=='pending'&&!await askCurrent('Puede existir una copia de este pedido. ¿Solicitar otra impresión?',{acceptLabel:'Reimprimir copia'}))return;return orderWatch.requestPrint(id);}
  if(action==='print-document'&&documentPreview){if(documentPreview.external_order&&!receiptStyle.showOnlineTickets){failure='Los tickets de pedidos web están desactivados.';documentPreview=null;documentPreviewOptions=null;render();return;}const run=generation,operator=identity();printReceipt(documentPreview,documentPreviewOptions||effectiveReceiptStyle(),{current:()=>run===generation&&operator===identity()&&allowed()});return;}
  if(['return-all','return-clear'].includes(action)&&returnForm&&!returnForm.prepared){
   if(!canSell()||busy)return;
   const form=host.querySelector('[data-tpv-form="refund"]');if(!form)return;
   for(const line of returnForm.lines){const field=form.elements.namedItem('qty-'+line.productId);if(field)field.value=String(action==='return-all'?line.remainingQty:0);}
   rememberForm(form);return;
  }
  if(action==='register-target'&&canAssign()&&readConfiguration&&configureWorkstation)return work(async()=>{
   if(configuration?.mode!=='register-target')throw Error('Vuelve a seleccionar la web que quieres preparar.');
   const selected=configuration,run=generation,owner=identity();
   if(!await askCurrent('¿Preparar '+selected.origin+' para configurar TotusTPV? Este paso no realiza ventas.',{acceptLabel:'Preparar esta web'}))return;
   if(configuration!==selected||run!==generation||owner!==identity()||!canAssign())throw Error('La selección ha cambiado. Vuelve a comprobar la web.');
   await configureWorkstation({action:'register-target',selection:{connectionId:selected.connectionId},revision:selected.revision,confirmed:true});
   guard();if(configuration!==selected||run!==generation||owner!==identity())throw Error('La selección ha cambiado. Actualiza la configuración.');
   configuration=await readConfiguration({connectionId:selected.connectionId});accessPanel.load(configuration);configurationId=crypto.randomUUID();
   notice='Web preparada. Configura ahora la tienda, la caja y sus usuarios.';
  });
  if(action==='assign'&&canAssign()&&readConfiguration)return work(async()=>{
   if(lines.length||payment||returnForm||customers.hasDraft()||stockIntake.hasDraft()||productIntake.hasDraft()||accessPanel.hasDraft()||accessBatch.hasDraft())throw Error('Aparca o termina el ticket y la edición actual antes de configurar el puesto.');
   configuration=await readConfiguration({connectionId:settingsDrawer()?.connectionId||configuration?.connectionId||null});accessPanel.load(configuration);configurationId=crypto.randomUUID();if(adapter&&context&&!(tab==='settings'&&['Permisos','Caja'].includes(referenceSection)))tab='configuration';});
  if(action==='refresh-configuration'&&canAssign()&&readConfiguration){
   const form=host.querySelector('[data-tpv-form="configure"]');if(form)rememberForm(form);
   return work(async()=>{
   const updated=await readConfiguration({connectionId:configuration?.connectionId||null});
   if(configuration.mode!=='connect-website'&&(updated.connectionId!==configuration.connectionId||updated.revision!==configuration.revision))throw Error('La conexión ha cambiado. Cancela esta preparación y vuelve a seleccionar el puesto.');
   if(formValues.configure){
    const selected=formValues.configure;
    if(!updated.stores.some(row=>row.id===selected.store)){selected.store=updated.stores[0]?.id||'';delete selected.drawer;}
    if(!updated.drawers.some(row=>row.id===selected.drawer&&row.store_id===selected.store))delete selected.drawer;
    if(!updated.operators.some(row=>row.id===selected.operator))delete selected.operator;
   }
   configuration=updated;accessPanel.load(configuration);notice='Tiendas y cajas actualizadas. Revisa la selección antes de asignar el puesto.';
  });}
  if(action==='cancel-configuration'){configuration=null;configurationId=null;delete formValues.configure;tab='sale';render();return;}
  if(target.dataset.tpvStock&&displayOptions.beepOnAdd)void prepareAudio();
  if(target.dataset.tpvStock)return work(async()=>{const p=products.find(p=>p.id===target.dataset.tpvStock);if(!p)return;
   if(p.chooseVariant){parentCatalogueSort={...catalogueSort};catalogueSort=variantOrder(displayOptions.variantOrder);variantProductName=p.name;variantGroupId=0;if(!variantView)variantView=window.matchMedia('(max-width:600px)').matches?'grid':'table';variantProduct=p.nativeProductId;productPage=0;products=[];await reloadProducts();}else {await addStockProduct(p);void playAddFeedback();}});
  if(target.hasAttribute('data-tpv-tender')||target.hasAttribute('data-tpv-tender-exact')){
   if(!payment||!canSell())return;const form=host.querySelector('[data-tpv-form="pay"]');if(!form||!['cash','mixed'].includes(form.elements.method.value))return;
   try{const method=form.elements.method.value,isFixed=target.hasAttribute('data-tpv-tender'),rawCash=paymentSelection(new FormData(form)).cash,exOffset=activeExchangeOffsetCents(),value=isFixed?Number(target.dataset.tpvTender):(exOffset>0?Math.max(0,rawCash-exOffset):rawCash);
    if(!Number.isSafeInteger(value)||value<0)throw new Error('Importe no válido.');
    const formatted=(value/100).toFixed(2).replace('.',',');
    if(method==='mixed'&&form.elements.firstMethod?.value==='cash'){
     let currentFirst=0;try{currentFirst=form.elements.firstAmount?.value?.trim()?inputCents(form.elements.firstAmount.value):0;}catch{currentFirst=0;}
     if(isFixed&&currentFirst===0&&value>0&&value<payment.totalCents){form.elements.firstAmount.value=formatted;mixedReceivedAuto=true;}
     else{mixedReceivedAuto=false;}
    }
    clearCashCount(form,'received');form.elements.received.value=formatted;rememberForm(form);reflectTender();
   }catch{reflectTender();}return;
  }
  if(target.dataset.tpvAdd){if(displayOptions.beepOnAdd&&tab==='sale')void prepareAudio();if((tab!=='inventory'&&(!canSell()||payment||receipt))||(tab==='inventory'&&!canInventory()))return;const p=products.find(p=>p.id===target.dataset.tpvAdd);
   if(!p)return;if(p.chooseVariant)return work(async()=>{parentCatalogueSort={...catalogueSort};catalogueSort=variantOrder(displayOptions.variantOrder);variantProductName=p.name;variantGroupId=0;if(!variantView)variantView=window.matchMedia('(max-width:600px)').matches?'grid':'table';variantProduct=p.nativeProductId;productPage=0;products=[];await reloadProducts();});
   if(tab==='inventory')return work(async()=>{const previous=inventoryPanel.snapshot().find(r=>r.id===p.id);inventoryPanel.count(p,String((previous?.count||0)+1));if(displayOptions.beepOnAdd)void playAddFeedback();notice='Unidad añadida al recuento de inventario.';if(variantProduct||search.trim()){search='';clearTimeout(searchTimer);searchRevision++;variantProduct=0;variantGroupId=0;catalogueSort=parentCatalogueSort||catalogueSort;parentCatalogueSort=null;productPage=0;try{await reloadProducts();}catch{products=[];}}});
   if(tab==='sale'&&!displayOptions.requireQuantity){
    try{
     const hadReset=displayOptions.returnToStart&&(variantProduct||search.trim());
     if(!await addProduct(p))return;
     if(hadReset){search='';clearTimeout(searchTimer);searchRevision++;variantProduct=0;variantGroupId=0;catalogueSort=parentCatalogueSort||catalogueSort;parentCatalogueSort=null;productPage=0;void reloadProducts().then(()=>updateCatalogueDom()).catch(()=>{products=[];notice='Artículo añadido. Actualiza el catálogo para continuar.';render();});}
     renderTicketSection();
    }catch(error){failure=error?.message||'No se pudo añadir el artículo.';render();}
    return;
   }
   return work(async()=>{if(!await addProduct(p))return;if(displayOptions.returnToStart&&(variantProduct||search.trim())){search='';clearTimeout(searchTimer);searchRevision++;variantProduct=0;variantGroupId=0;catalogueSort=parentCatalogueSort||catalogueSort;parentCatalogueSort=null;productPage=0;try{await reloadProducts();}catch{products=[];notice='Artículo añadido. Actualiza el catálogo para continuar.';}}});}
  if(target.dataset.tpvRemove){if(payment||!canSell())return;lines=lines.filter(l=>l.productId!==target.dataset.tpvRemove);renderTicketSection();if(live())void refreshBasketPrices();return;}
  if(target.dataset.tpvRecover)return work(()=>recover(target.dataset.tpvRecover));
  if(target.dataset.tpvDeleteOp)return work(async()=>{
   if(!live()||!canAssign())throw new Error('Necesitas permiso de administración para eliminar operaciones pendientes.');
   const id=target.dataset.tpvDeleteOp,op=history.find(r=>r.id===id),label=op?.reference||('Operación '+id.slice(0,8));
   if(!await askCurrent(`¿Eliminar ${label}? Se comprobará en la tienda que no se haya creado ningún pedido antes de eliminarla.`,{title:'Eliminar operación pendiente',acceptLabel:'Eliminar',acceptTone:'primary'}))return;
   await adapter.resolveIncident({operationId:id,reason:'Eliminada desde Pedidos y devoluciones',settlementReview:'not-collected',hideFromHistory:true});
   if(receipt?.id===id){receipt=null;incidentForm=false;payment=null;lines=[];}
   if(session&&adapter.history)history=await adapter.history();
   if(session&&adapter.cashSummary)try{summary=await adapter.cashSummary();}catch{}
   notice=`${label} eliminada sin pedido en la tienda.`;
  });
  if(target.dataset.tpvEditPayment){if(!canSell())throw new Error('Necesitas permiso de venta para modificar el cobro.');paymentEditTarget=history.find(r=>r.id===target.dataset.tpvEditPayment)||null;render();return;}
if(target.hasAttribute('data-tpv-close-payment-edit')){paymentEditTarget=null;render();return;}
if(target.dataset.tpvReturn)return work(async()=>{if(!session||!canSell())throw new Error('Necesitas una caja abierta y permiso de venta para devolver.');
   returnForm={...await adapter.returnable({sessionId:session.id,saleId:target.dataset.tpvReturn}),operationId:crypto.randomUUID()};delete formValues.refund;});
  if(target.dataset.tpvRefundVoucher)return work(async()=>{
   const id=target.dataset.tpvRefundVoucher,drawerId=voucherDrawer(id);
   if(!drawerId||!issueRefundVoucher||!can('edit'))return;
   await openRefundVoucher(id,drawerId);
  });
  if(action==='close-refund-voucher'){displayedVoucher=null;render();return;}
  if(action==='print-refund-voucher'&&displayedVoucher?.status==='available'){
   const voucher=displayedVoucher,run=generation,owner=identity();
   printTpvMarkup(`<article class="tpv-document"><h3>Vale para gastar en tienda</h3><p>${esc(context.stores.find(row=>row.id===session?.storeId)?.name||'')}</p><p><strong>${money(voucher.issuedCents)}</strong></p><p>Código: <strong>${esc(voucher.code)}</strong></p><p>Válido hasta ${new Date(voucher.expiresAt).toLocaleDateString('es-ES')}</p></article>`,'TotusTPV · Vale de devolución',{current:()=>run===generation&&owner===identity()&&allowed()});
   return;
  }
  if(target.dataset.tpvRefundRecover)return work(async()=>{const result=await adapter.recoverRefund(target.dataset.tpvRefundRecover);
   if(result.status==='confirmed'){notice='Devolución verificada: '+money(result.totalCents);history=await adapter.history();const drawerId=voucherDrawer(result.id);if(drawerId&&issueRefundVoucher&&can('edit'))await openRefundVoucher(result.id,drawerId);return;}
   returnForm={reference:'Devolución pendiente',operationId:result.id,prepared:{...result,refundAsVoucher:!!voucherDrawer(result.id)}};});
  if(action==='cancel-exchange')return work(async()=>{if(pendingExchange)await adapter.cancelRefund(pendingExchange.operationId);pendingExchange=null;exchangeCredit=null;});
  if(action==='prepare-exchange'){const form=host.querySelector('[data-tpv-form="refund"]');if(returnForm&&form){returnForm.isExchange=true;form.requestSubmit();}return;}
  if(action==='cancel-return')return work(async()=>{if((live()||central())&&(returnForm?.prepared||returnForm?.unboundPreparation)){if(returnForm.prepared&&returnForm.prepared.status!=='ready')throw new Error('Recupera la devolución pendiente antes de continuar.');await adapter.cancelRefund(returnForm.operationId);}
   returnForm=null;delete formValues.refund;formDirty=Object.keys(formValues).length>0;});
  if(action==='confirm-refund'||action==='recover-refund')return work(async()=>{if(action==='confirm-refund'&&!canSell())throw Error('No tienes permiso para confirmar devoluciones.');
   const refundId=returnForm.operationId,wasExchange=returnForm.isExchange===true,exchangeRef=returnForm.reference;
   const asVoucher=Boolean((returnForm.prepared?.refundAsVoucher||voucherDrawer(refundId))&&live()&&issueRefundVoucher);
   const voucherAt=asVoucher?(voucherDrawer(refundId)||session?.drawerId||selectedDrawer):null;
   const rememberVoucher=()=>{
    if(!asVoucher)return;
    try{(storage||globalThis.localStorage).setItem(voucherKey(refundId),voucherAt);}
    catch{throw Error('El navegador no puede guardar la emisión pendiente. Habilita el almacenamiento para preparar el vale.');}
   };
   const result=action==='confirm-refund'?await submitConfirmedRefund({operationId:refundId,totalCents:returnForm.prepared.totalCents},rememberVoucher):await adapter.recoverRefund(refundId);
   if(!result)return;
   if(result.status!=='confirmed'){returnForm.prepared={...returnForm.prepared,...result};return;}
   const reversedSaleId=returnForm.saleId,reversedItems=(returnForm.lines||[]).map(l=>({productId:l.productId,qty:l.qty||0})).filter(x=>x.qty>0);
   notice=wasExchange?`Devolución confirmada (${money(result.totalCents)}). Añade el nuevo producto para completar el cambio.`:'Devolución verificada: '+money(result.totalCents);
   returnForm=null;delete formValues.refund;formDirty=Object.keys(formValues).length>0;history=await adapter.history();
   if(wasExchange){exchangeCredit={cents:result.totalCents,reference:exchangeRef,saleId:reversedSaleId};lines=[];payment=null;receipt=null;tab='sale';}
   if(syncLoss&&session){
    void syncLoss({p_action:'reverse',p_sale_id:String(reversedSaleId),p_store_id:session.storeId,p_drawer_id:session.drawerId,p_items:reversedItems,p_refund_id:String(result.id||result.refundId||'')}).then(res=>{
     if(res?.reversed>0&&host){notice='Devolución verificada: producto recuperado y pérdida eliminada.';render();}
    }).catch(()=>{});
   }
   if(asVoucher){
    try{await openRefundVoucher(result.id||refundId,voucherAt);}
    catch{notice='Abono registrado. Usa «Ver o recuperar vale» en el historial para terminar la emisión.';}
   }
   await reloadProducts();});
  if(['catalogue-previous','catalogue-next','back-products'].includes(action)){
   if(action!=='back-products'&&!variantProduct&&tab==='sale'){productPage=Math.max(0,productPage+(action==='catalogue-next'?1:-1));return reloadCatalogueFast();}
   return work(async()=>{
   if(action==='back-products'){variantProduct=0;variantGroupId=0;catalogueSort=parentCatalogueSort||catalogueSort;parentCatalogueSort=null;productPage=0;}else productPage=Math.max(0,productPage+(action==='catalogue-next'?1:-1));await reloadProducts();});}
  if(action==='configure'&&onConfigure&&canConfigure())return work(()=>onConfigure());
  if(action==='refresh-workstation'&&live())return work(()=>openLive(true));
  if(action==='setup'&&readSetup)return work(async()=>{const run=generation;setup=null;render();let observed;
   try{observed=await readSetup();}catch(error){if(/^TPV_SETUP_/.test(error?.message||''))throw new Error('No se ha podido comprobar el puesto con la sesión y configuración actuales. Vuelve a intentarlo.');throw error;}
   if(run!==generation||!host)return;guard();
   if(observed?.mode!=='setup-read-only'||observed.checkoutEnabled!==false||!Array.isArray(observed.websites))throw new Error('No se ha podido comprobar la configuración del puesto.');
   setup=observed;});
  if(action==='practice')return work(async()=>{
   setup=null;notice='';
   adapter=bindPractice();context=await adapter.context();await ticketBranding.open(context.drawers[0],false);context.stores.sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true}));context.drawers.sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true}));
   categories=adapter.categories?await adapter.categories():[];categoryId=visibleCategories().some(row=>row.id===initialCategoryId)?initialCategoryId:0;session=context.sessions.find(s=>s.status==='open')||null;if(session)await reloadProducts();
  });
  if(action==='central-appearance'&&onAppearance&&canAppearance())return work(()=>onAppearance());
  if(action==='ticket-logo-remove')return work(async()=>{ticketBranding.remove();});
  if(action==='test-sound'){void playAddFeedback(true);return;}
  if(action==='receipt-preview-example'){receiptPreviewSource=null;render();return;}
  if(action==='receipt-preview-open'||action==='receipt-preview-print'){
   const form=host?.querySelector('[data-tpv-form="reference-preferences"]');
   const currentPrefs=form?applyReferencePreferences({viewMode:catalogueView,initialCategoryId,display:displayOptions,receipt:receiptStyle,customerDisplay:customerScreenOptions,search:searchOptions,catalogue:catalogueOptions},Array.from(new FormData(form))):{receipt:receiptStyle,display:displayOptions};
   const storeName=context?.stores?.find(row=>row.id===(settingsDrawer()?.storeId||selectedStore))?.name;
   const source=receiptPreviewSource?.drawerId===settingsDrawer()?.id?receiptPreviewSource:null;
   const doc=source?.receipt||receiptPreviewSampleDocument(storeName?{name:storeName}:{});
   const opts={...currentPrefs.receipt,showTaxBreakdown:currentPrefs.display.showTaxBreakdown,logoData:ticketBranding.logoData()};
   if(action==='receipt-preview-open'){documentPreview=doc;documentPreviewOptions=opts;render();return;}
   const run=generation,owner=identity();
   void printReceipt(doc,opts,{current:()=>run===generation&&owner===identity()&&!!host&&allowed()});
   return;
  }
  if(action==='receipt-preview-real')return work(async()=>{
   const source=settingsSource(),drawerId=settingsDrawer()?.id,owner=identity(),run=generation;
   const current=()=>run===generation&&owner===identity()&&!!host&&allowed()&&source===settingsSource()&&drawerId===settingsDrawer()?.id;
   const rows=await source.orders();
   const sale=rows.find(row=>row.status==='confirmed'&&!row.external);
   if(!sale)throw Error('Este puesto todavía no tiene un ticket confirmado para previsualizar.');
   const original=await ticketDocument(source,{saleId:sale.id,kind:'receipt'},drawerId);
   if(!current())return;
   nativeReceiptHtml(original,receiptStyle);
   let gift=null;
   try{gift=await loadGiftReceipt({getDocument:args=>ticketDocument(source,args,drawerId),saleId:sale.id,options:{...receiptStyle,showGiftDiscounts:true},current});}
   catch{if(current())notice='El documento de regalo no está disponible.';}
   if(!current())return;
   const returnedSale=rows.find(row=>row.status==='confirmed'&&row.refunds?.some(item=>item.status==='confirmed'));
   const returned=returnedSale?.refunds.find(item=>item.status==='confirmed');
   let refund=null;
   if(returned&&(source.mode==='central'||readThermalReturn)){
    try{refund=await thermalReturn(source,returnedSale.id,returned.id,drawerId,returnedSale.id===sale.id?original:null);}
    catch{if(current())notice='Ticket de compra cargado. El documento de devolución no está disponible.';}
   }
   if(current())receiptPreviewSource={drawerId,receipt:original,gift,refund:refund?.mime==='application/pdf'?null:refund};
  });
  if(action==='reference-clear-categories'){formValues['reference-preferences']={...formValues['reference-preferences'],'CFG-10-02':[]};formDirty=true;render();return;}
  if(target.dataset.tpvReferenceSection){referenceSection=target.dataset.tpvReferenceSection;reports.reset();tab='settings';
   if(live()&&['Permisos','Caja'].includes(referenceSection)&&canAssign()&&readConfiguration&&!configuration&&!configurationLoading){
    const run=generation,owner=identity(),current=settingsDrawer();configurationLoading=true;render();
    void readConfiguration({connectionId:current?.connectionId||null}).then(loaded=>{
     if(run!==generation||owner!==identity()||!host)return;
     configuration=loaded;accessPanel.load(configuration);configurationId=crypto.randomUUID();
    },error=>{
     if(run!==generation||owner!==identity()||!host)return;
     failure=error?.message||'No se pudieron cargar las tiendas, cajas y usuarios.';
    }).finally(()=>{
     if(run!==generation||owner!==identity()||!host)return;
     configurationLoading=false;render();
    });
    return;
   }
   render();return;}
  if(target.dataset.tpvQuickMethod){quickPaymentMethod=target.dataset.tpvQuickMethod;renderTicketSection();return;}
  if(action==='settings'){if(payment||returnForm){notice='Termina la operación actual antes de configurar el mostrador.';render();return;}return work(async()=>{if(tab==='stock'){await changeTab('settings');if(tab!=='settings')return;}if(!live()&&!ticketBranding.hasDraft())await ticketBranding.open(settingsDrawer()||context.drawers[0],false);reports.reset();tab='settings';});}
  if(action==='credits'&&central()&&canCustomer('view'))return work(async()=>{creditScope={generation,owner:identity(),drawer:session?.drawerId||selectedDrawer};reports.reset();tab='credits';await creditCollections.load();});
  if(action==='reference-actions')return work(()=>changeTab('reference-actions'));
  if(target.dataset.tpvReferenceCategory){categoryId=Number(target.dataset.tpvReferenceCategory);productPage=0;variantProduct=0;if(tab==='sale')return reloadCatalogueFast();return work(async()=>{products=[];await reloadProducts();});}
  if(action==='settings-functional'&&!live()){notice='Los ajustes conectados se abrirán al seleccionar una tienda. Esta vista no realiza cambios reales.';render();return;}
  if(action==='settings-functional'&&live())return work(async()=>{if(customers.hasDraft()||returnForm||payment)throw Error('Termina la operación actual antes de configurar el mostrador.');barcodePanel.reset();reports.reset();tab='settings-functional';});
  if(target.dataset.tpvDirectDrawer){const {tpvDirectMode,tpvDirectStore,tpvDirectDrawer,tpvDirectSession}=target.dataset;return work(()=>openDirectWorkstation(tpvDirectMode,tpvDirectStore,tpvDirectDrawer,{sessionId:tpvDirectSession||null}));}
  if(action==='live'&&createLiveAdapter)return work(()=>openLive(true));
  if(action==='central-local'&&createCentralLocalAdapter)return work(()=>openLive(true,createCentralLocalAdapter,true));
  if(action==='add-menu-link'){
   const row=host.querySelector('.tpv-menu-link-row[hidden]');if(row){row.hidden=false;row.querySelector('input')?.focus();}
   target.hidden=!host.querySelector('.tpv-menu-link-row[hidden]');return;
  }
  if(action==='remove-menu-link'){
   const row=target.closest('.tpv-menu-link-row'),form=row?.closest('form');if(!row||!form)return;
   const inputs=[...row.querySelectorAll('input')],changed=inputs.some(input=>input.value);for(const input of inputs)input.value='';row.hidden=true;
   if(!form.querySelector('.tpv-menu-link-row:not([hidden])'))form.querySelector('.tpv-menu-link-row').hidden=false;
   form.querySelector('[data-tpv-action="add-menu-link"]').hidden=false;if(changed)rememberForm(form);return;
  }
  if(target.hasAttribute('data-tpv-close-cash-counter')||target.classList?.contains('tpv-cash-counter-modal')){const counter=target.closest('details.tpv-cash-counter');if(counter)counter.open=false;return;}
  if(target.hasAttribute('data-tpv-quick-bill')||target.hasAttribute('data-tpv-quick-exact')){
   const total=previewTotal(),val=target.hasAttribute('data-tpv-quick-bill')?Number(target.dataset.tpvQuickBill):total;
   if(Number.isSafeInteger(val)&&val>=0){quickReceived=(val/100).toFixed(2).replace('.',',');const inp=host?.querySelector('[data-tpv-quick-received]');if(inp)inp.value=quickReceived;reflectQuickCash();}
   return;
  }
  if(action==='exit'){if(!await requestLeave())return;closedSessionTarget=null;cashRecoveryOnly=false;stockDestination=null;stockOriginalCategories=null;orderWatch.stop();operatorRules={switchEnabled:true,revision:0,requireAtCheckout:false};accessBatch.reset();barcodePanel.reset();adapter=null;context=null;session=null;lines=[];quickReceived='';payment=null;receipt=null;returnForm=null;formValues={};formDirty=false;selectedCustomer=null;customers.reset();reports.reset();stockIntake.reset();inventoryPanel.reset();productIntake.reset();draftInfo=null;parked=[];tab='sale';reportsReturnTab='sale';notice='';failure='';settingsDrawerId='';settingsAdapter=null;saleCatalogueBeforeSettings=null;centralSettingsDrawerId='';configuration=null;configurationId=null;setup=null;selectedStore='';selectedDrawer='';workstationOpen=false;render();void loadEntryChoices();return;}
  if(['sale','history','session','stock','drafts','inventory'].includes(action))return work(()=>changeTab(action));
  if(action==='park')return work(async()=>{if(!parkingRules.enabled)throw Error('El aparcado está desactivado para tu cuenta y esta caja. Puedes consultar los tickets anteriores desde Más acciones.');if(!(live()||central()&&adapter?.park)||!canSell()||!lines.length||payment||returnForm)throw new Error('Termina el cobro o la devolución antes de aparcar otro ticket.');
   const {adjustment,coupon,note}=ticketAdjustments(),label=formValues.ticket?.draftLabel?.trim()||draftInfo?.label||'Ticket '+new Date().toLocaleString('es-ES');
   await adapter.park({label,lines:copyLines().map(line=>({...line,name:lines.find(l=>l.productId===line.productId).name,originalName:lines.find(l=>l.productId===line.productId).originalName})),adjustment,coupon,note});
   lines=[];quickReceived='';search='';draftInfo=null;selectedCustomer=null;customers.reset();await adapter.setCustomer(null);delete formValues.ticket;formDirty=Object.keys(formValues).length>0;
   tab='drafts';parked=await adapter.drafts();notice='Ticket aparcado. No se ha creado una venta ni reservado existencias.';});
  if(action==='dismiss-notice'){failure='';notice='';renderTicketSection();return;}
  if(action==='payment'&&pendingExchange&&!lines.length){
   return work(async()=>{
    if(!canSell())throw new Error('No tienes permiso para confirmar devoluciones.');
    const ex=pendingExchange;
    const breakdown=ex.payments.map(row=>paymentLabel(row.method)+': '+money(row.amountCents)).join(' · ');
    const ok=await askCurrent(`Confirmar devolución de ${ex.reference} por −${money(ex.totalCents)}.${breakdown?' '+breakdown+'.':''}`,{title:'Confirmar devolución',acceptLabel:`Devolver −${money(ex.totalCents)}`,acceptTone:'primary'});
    if(!ok)return;
    const result=await submitConfirmedRefund(ex);
    if(!result)return;
    if(result.status!=='confirmed')throw Error('No se ha podido confirmar la devolución.');
    if(syncLoss&&session){
     const reversedItems=(ex.lines||[]).map(l=>({productId:l.productId,qty:l.qty||0})).filter(x=>x.qty>0);
     void syncLoss({p_action:'reverse',p_sale_id:String(ex.saleId),p_store_id:session.storeId,p_drawer_id:session.drawerId,p_items:reversedItems,p_refund_id:String(result.id||result.refundId||'')}).catch(()=>{});
    }
    pendingExchange=null;history=await adapter.history({sessionId:session.id});
    notice=`Devolución confirmada: −${money(result.totalCents)}.`;
    await reloadProducts();
   });
  }
  if(action==='payment'){
   const invalid=host.querySelector('[data-tpv-quantity]:invalid');if(invalid){invalid.reportValidity();return;}
   return work(async()=>{if(!canSell())throw new Error('No tienes permiso para crear ventas.');
   if(central()){
    const run=generation,operator=identity(),scopeSession=session.id;
    const [payments,policy]=await Promise.all([adapter.paymentOptions(),adapter.commercialPolicy()]);
    const beforeCentralWithExchange=async(...args)=>{
     await confirmCentralCheckout(...args);
     if(pendingExchange){
      const refundRes=await submitConfirmedRefund(pendingExchange);
      if(!refundRes)throw Error('Confirmación de la devolución cancelada. El ticket se conserva.');
      if(refundRes.status!=='confirmed')throw Error('No se ha podido confirmar la devolución del artículo anterior.');
     }
    };
    const outcome=await openCentralCheckoutDialog({beforeSubmit:beforeCentralWithExchange,adapter:()=>adapter,isCurrent:()=>run===generation&&operator===identity()&&!!host&&allowed()&&canSell()&&session?.id===scopeSession,scope:{initialMethod:quickPaymentMethod,showTaxBreakdown:displayOptions.showTaxBreakdown,sessionId:scopeSession,lines:copyLines(),customer:selectedCustomer,canCustomers:canCustomer('view'),methods:payments.options.enabledMethods,labels:payments.options.labels,allowMixed:checkoutStyle.allowMixed,policy}});
    if(run!==generation||operator!==identity()||!host)return;
    if(outcome){const completedEx=pendingExchange,hadCustomer=Boolean(selectedCustomer);receipt=outcome;lines=[];quickReceived='';payment=null;pendingExchange=null;draftInfo=null;delete formValues.ticket;selectedCustomer=null;if(hadCustomer)void adapter.setCustomer(null).catch(()=>{});
     if(completedEx){const diff=receipt.totalCents-completedEx.totalCents;receipt={...receipt,exchangeSummary:{refundCents:completedEx.totalCents,diffCents:diff}};notice=diff===0?'Cambio completado (0,00 €). Stock actualizado.':diff>0?`Cambio completado: devolución −${money(completedEx.totalCents)} y cobro de diferencia +${money(diff)}.`:`Cambio completado: devolución neta de ${money(-diff)} al cliente.`;}else{notice='Venta registrada en Central.';}
     if(adapter.document&&Number.isSafeInteger(receipt.orderId)){const saleForDelivery=receipt;void receiptDelivery.afterConfirmation({sale:saleForDelivery,options:effectiveReceiptStyle(),current:()=>run===generation&&operator===identity()&&allowed()}).then(delivery=>{if(run!==generation||operator!==identity()||!host||!allowed())return;if(delivery?.document&&receipt?.id===saleForDelivery.id){documentPreview=delivery.document;render();}else if(delivery?.warning){notice=delivery.warning;render();}}).catch(()=>{});}}
    return;
   }
   const {adjustment,coupon,note}=ticketAdjustments();
   if(live()&&priceRules.requireSaleNote&&!note)throw Error('Añade la nota interna antes de calcular el cobro.');
   const run=generation,operator=identity(),calculated=await adapter.quote({sessionId:session.id,lines:copyLines(),...(live()?{adjustment,coupon,note}:{})});
   if(run!==generation||operator!==identity()||!host)return;guard();if(!canSell())throw Error('Necesitas permiso de venta para continuar.');payment=calculated;
   if(live())for(const verified of payment.lines||[]){const line=lines.find(line=>line.productId===verified.productId+':'+verified.attributeId);if(line&&typeof verified.name==='string'){line.name=verified.name;if(typeof verified.catalogueName==='string')line.originalName=verified.catalogueName;}}
   const methods=allowedPaymentForms(payment.paymentMethods),chosenMethod=methods.includes(quickPaymentMethod)?quickPaymentMethod:methods[0];
   mixedReceivedAuto=true;
   paymentValues={method:chosenMethod,...(chosenMethod==='cash'&&quickReceived.trim()?{received:quickReceived.trim()}:{}),...(live()?{cardAccepted:'on'}:{})};
   if(!methods.includes(quickPaymentMethod))notice=methods.length?'El medio elegido no está disponible. Revisa la forma de pago antes de confirmar.':'Habilita un medio de cobro disponible en esta caja.';});}
  if(action==='cancel-payment')return work(async()=>{if(live()){const id=payment?.id||await adapter.pendingSale();if(id)await adapter.discardQuote(id);}payment=null;paymentValues={};mixedReceivedAuto=true;delete formValues.pay;formDirty=Object.keys(formValues).length>0;await reloadProducts();});
  if(action==='clear')return work(async()=>{if(!canSell()||payment)return;if((lines.length||draftInfo)&&!await askCurrent(wording('¿Vaciar el ticket de práctica?',
   '¿Descartar el ticket actual? Si procede de un aparcado, quedará archivado sin borrar su historial.'),{acceptLabel:'Descartar ticket'}))return;
   if(live()||central()){await adapter.abandonDraft();await adapter.setCustomer(null);}lines=[];quickReceived='';search='';draftInfo=null;selectedCustomer=null;customers.reset();notice='';delete formValues.ticket;formDirty=Object.keys(formValues).length>0;await reloadProducts();});
  if(action==='review-incident'&&canAssign()){incidentForm=true;render();return;}
  if(action==='recover')return work(()=>recover(receipt.id));
  if(action==='recover-uncertain')return work(async()=>{
   const sale=adapter.uncertainSales?.().find(row=>row.id===target.dataset.operationId);
   if(!sale||!canRecoverUncertain(sale))throw Error('Termina el ticket actual y comprueba la sesión de caja antes de recuperar esta venta.');
   await recover(sale.id);
  });
  if(action==='next'){
   const needsLeave=Boolean(live()&&receipt?.id&&((receipt.localQueued&&adapter.leaveLocalTicket)||(receipt.status!=='confirmed'&&receipt.status!=='cancelled'&&adapter.leaveUncertainSale)));
   if(!needsLeave){
    const hadCustomer=Boolean(selectedCustomer),hadSearch=Boolean(search.trim());
    mobilePane='catalogue';receipt=null;lines=[];quickReceived='';search='';payment=null;paymentValues={};mixedReceivedAuto=true;draftInfo=null;documentPreview=null;selectedCustomer=null;customers.reset();delete formValues.ticket;delete formValues.pay;formDirty=Object.keys(formValues).length>0;
    render();
    if((live()||central())&&hadCustomer)void adapter.setCustomer(null).catch(()=>{});
    if((live()||central())&&(hadSearch||!products.length))void reloadProducts().then(()=>updateCatalogueDom()).catch(()=>{});
    return;
   }
   return work(async()=>{if(live()&&receipt?.id){if(receipt.localQueued&&adapter.leaveLocalTicket)await adapter.leaveLocalTicket(receipt.id);else if(receipt.status!=='confirmed'&&receipt.status!=='cancelled'&&adapter.leaveUncertainSale)await adapter.leaveUncertainSale(receipt.id);}mobilePane='catalogue';receipt=null;lines=[];quickReceived='';search='';payment=null;paymentValues={};mixedReceivedAuto=true;draftInfo=null;documentPreview=null;selectedCustomer=null;customers.reset();if(live()||central()){await adapter.setCustomer(null);await reloadProducts();}delete formValues.ticket;delete formValues.pay;formDirty=Object.keys(formValues).length>0;});
  }
 }
 async function openLive(required,factory=createLiveAdapter,pick=false){
  if(settingsDrawerId){await restoreSaleSettings();if(settingsDrawerId)return false;}
  const candidate=bindAdapter(factory()),observed=await candidate.context();
  if(!observed.drawers?.length&&candidate.mode==='central'&&canAssign()&&generalSetupInvoke){const available=discoverWorkstations(observed,await generalSetupInvoke('totus_tpv_general_setup_context',{}),identity());if(available.drawers.length){adapter=candidate;context=available;session=null;selectedStore=workstationStore=context.drawers[0].storeId;selectedDrawer=workstationDrawer=context.drawers[0].id;workstationOpen=true;notice='Selecciona la tienda y configura el acceso a su caja para empezar.';return true;}}
  if(!observed.drawers?.length){if(required)throw Error('Todavía no tienes una caja asignada. Pide al responsable de tu tienda que te dé acceso desde Administrar tiendas y cajas.');notice='Todavía no tienes una caja asignada. En Tiendas, cajas y usuarios puedes crear tu puesto y autorizar tu acceso.';return false;}
  const visible=candidate.mode==='central'&&canAssign()&&generalSetupInvoke?discoverWorkstations(observed,await generalSetupInvoke('totus_tpv_general_setup_context',{}),identity()):observed;
  notice='';adapter=candidate;context=visible;session=context.sessions.find(s=>s.status==='open')||null;
  if(session){selectedStore=session.storeId;selectedDrawer=session.drawerId;await adapter.selectSession(session);}
  else {const drawer=observed.drawers[0];selectedStore=drawer.storeId;selectedDrawer=drawer.id;await adapter.selectWorkstation({storeId:selectedStore,drawerId:selectedDrawer});
   if(context.drawers.length>1){workstationStore=selectedStore;workstationDrawer=selectedDrawer;workstationOpen=true;}}
  if(pick&&context.drawers.length>1){workstationStore=selectedStore||context.drawers[0].storeId;workstationDrawer=selectedDrawer||context.drawers.find(d=>d.storeId===workstationStore)?.id||'';workstationOpen=true;}
  await loadWorkspacePreferences();
  if(session){
   const run=generation,owner=identity(),openId=session.id;
   const localPending=typeof adapter.pendingLocalSale==='function'?await adapter.pendingLocalSale():null;
   if(localPending){
    try{await recover(localPending);}catch(error){failure=error?.message||'No se pudo recuperar la operación pendiente. Puedes abrir un nuevo ticket.';await reloadProducts().catch(()=>{});}
   }else{
    await reloadProducts();
    if(adapter.pendingSale){
     void adapter.pendingSale().then(pending=>{
      if(!pending||run!==generation||owner!==identity()||!host||!allowed()||session?.id!==openId)return;
      if(lines.length||payment||receipt||tab!=='sale')return;
      void work(async()=>{try{await recover(pending);}catch(error){failure=error?.message||'No se pudo recuperar la operación pendiente. Puedes abrir un nuevo ticket.';}});
     }).catch(()=>{});
    }
   }
  }setup=null;if(session)onlineSyncRequested=true;return true;
 }
 async function editCustomerExtras(target,action){
  if(!live()||!customerSettingsStore||!canAssign())throw Error('No tienes permiso para configurar los clientes.');
  const current=customerSettingsFromForm(new Map(Object.entries(formValues['customer-settings']??customerSettingsFormValues(customerRules))),customerRules),{expectedRevision,...settings}=current;
  if(action==='customer-add-extra'){
   if(settings.extraFields.length>=20)throw Error('Puedes configurar hasta veinte campos adicionales.');
   settings.extraFields.push({id:crypto.randomUUID(),label:'Nuevo campo',target:'customer',type:'text',required:false,options:[]});
  }else{
   if(!settings.extraFields.some(f=>f.id===target.dataset.customerExtraId))throw Error('Vuelve a consultar el campo adicional.');
   if(!await askCurrent('¿Quitar este campo de los formularios?',{acceptLabel:'Quitar campo'}))return;
   settings.extraFields=settings.extraFields.filter(f=>f.id!==target.dataset.customerExtraId);
  }
  formValues['customer-settings']=customerSettingsFormValues({...settings,revision:expectedRevision});formDirty=true;
 }
 async function readCustomerRules(drawer,settings=null){try{return customerSettings(await customerSettingsStore(drawer,settings));}catch(error){throw customerSettingsError(error);}}
 async function readBudgetRules(drawer,settings=null){try{return budgetOptions(await budgetSettingsStore(drawer,settings));}catch(error){throw budgetSettingsError(error);}}
 async function loadWorkspacePreferences(){
  const run=generation,actor=identity(),source=settingsSource(),sourceContext=context,sourceDrawer=settingsDrawer()?.id;
  const current=()=>run===generation&&actor===identity()&&source===settingsSource()&&sourceContext===context&&settingsDrawer()?.id===sourceDrawer;
  const ensureCurrent=()=>{if(!current())throw Error('El puesto ha cambiado. Vuelve a abrir la caja para consultar su configuración.');};
  if(source.mode==='central'){
   const drawer=sourceContext.drawers.find(d=>d.id===sourceDrawer);
   const [saved,payments,cats,observedCheckout]=await Promise.all([
    source.workspaceOptions(),
    source.paymentOptions(),
    session?source.categories():Promise.resolve([]),
    storeCheckoutRules&&drawer?storeCheckoutRules(drawer):Promise.resolve(null),
    ticketBrandingStore&&drawer?ticketBranding.open(drawer,true):Promise.resolve()
   ]);
   ensureCurrent();
   drawerPayments=payments;categories=cats;
   displayOptions=displayPreferences(saved.display);receiptStyle=receiptOptions(saved.receipt);cashStyle=cashOptions(saved.cash);
   priceRules=lineOptions(saved.lineOptions);parkingRules=parkingOptions(saved.parking);operatorRules=saved.operators;
   checkoutStyle=observedCheckout?checkoutRules(observedCheckout.settings):{...CHECKOUT_DEFAULTS};
   searchOptions=searchPreferences();catalogueOptions=cataloguePreferences();stockRules=stockPolicy(saved.stockPolicy);taxRules=taxPreference(saved.taxPolicy);
   applySavedCataloguePrefs(saved);initialCategoryId=categories.some(row=>row.id===saved.initialCategoryId)?saved.initialCategoryId:0;categoryId=initialCategoryId;productPage=0;variantProduct=0;customMenuLinks=normalizeMenuLinks(saved.menuLinks);
   customerRules=customerSettings();budgetRules=budgetOptions();signatureRules=signatureOptions();returnRules={allowPartial:true};
   nativePromotion.reset();nativeLoyalty.reset();nativeCheckout.reset();
   return;
  }
  const drawer=sourceContext.drawers.find(d=>d.id===sourceDrawer);
  const [
   payments,
   loadedCategories,
   saved,
   sharedStock,
   checkoutResult
  ]=await Promise.all([
   source.paymentOptions?source.paymentOptions():Promise.resolve(null),
   source.categories?source.categories():Promise.resolve([]),
   workspacePreferences&&drawer?workspacePreferences(drawer):Promise.resolve(null),
   source.workspaceOptions?source.workspaceOptions():Promise.resolve(null),
   storeCheckoutRules&&drawer?storeCheckoutRules(drawer):Promise.resolve(null)
  ]);
  ensureCurrent();
  if(storeCheckoutRules&&drawer){if(checkoutResult?.drawerId!==drawer.id)throw Error('No se han verificado las opciones de cobro de la caja.');checkoutStyle=checkoutRules(checkoutResult.settings);}
  else{checkoutStyle={...CHECKOUT_DEFAULTS};nativeCheckout.reset();}
  barcodeRules=null;
  if(!canAssign()||!drawer){nativePromotion.reset();nativeLoyalty.reset();nativeCheckout.reset();}
  else{
   void Promise.all([
    storePromotionSetup?nativePromotion.open(drawer):Promise.resolve(),
    storeLoyaltySetup?nativeLoyalty.open(drawer):Promise.resolve(),
    storeCheckoutRules?nativeCheckout.open(drawer):Promise.resolve()
   ]).then(()=>{if(current()&&tab==='settings')render();}).catch(()=>{});
  }
  if(canReadCost()&&source.barcodeOptions){
   void source.barcodeOptions().then(raw=>{if(!current())return;barcodeRules=barcodeOptions(raw);if(tab==='settings')render();}).catch(()=>{});
  }
  drawerPayments=payments;categories=loadedCategories;
  displayOptions=displayPreferences(saved?.display);searchOptions=searchPreferences(saved?.search);includeDisabledStock=getCatalogueToggle('include-disabled-stock',searchOptions.includeDisabledStock);includeInactiveCatalogue=getCatalogueToggle('include-inactive',false);catalogueOptions=cataloguePreferences(saved?.catalogue);const savedOutOfStock=getCatalogueToggle('include-out-of-stock',null);if(savedOutOfStock!==null)catalogueOptions={...catalogueOptions,hideUnavailable:!savedOutOfStock};stockRules=stockPolicy(sharedStock?.stockPolicy??saved?.stockPolicy);priceRules=lineOptions(saved?.lineOptions);taxRules=taxPreference(saved?.taxPolicy);parkingRules=parkingOptions(saved?.parking);
  receiptStyle=receiptOptions(saved?.receipt);
  cashStyle=cashOptions(saved?.cash);
  customerScreenOptions=customerDisplayOptions(saved?.customerDisplay);
  catalogueTable.setColumns(saved?.columns);
  applySavedCataloguePrefs(saved);
  initialCategoryId=categories.some(c=>c.id===saved?.initialCategoryId)?saved.initialCategoryId:0;
  if(initialCategoryId&&!visibleCategories(false).some(row=>row.id===initialCategoryId))initialCategoryId=0;
  categoryId=initialCategoryId;productPage=0;variantProduct=0;
  void Promise.all([
   receiptNumbering&&drawer?receiptNumbering(drawer).catch(()=>null):Promise.resolve(null),
   customerSettingsStore&&drawer?readCustomerRules(drawer).catch(()=>customerSettings()):Promise.resolve(customerSettings()),
   budgetSettingsStore&&drawer?readBudgetRules(drawer).catch(()=>budgetOptions()):Promise.resolve(budgetOptions()),
   menuLinksStore&&drawer?menuLinksStore(drawer).catch(()=>[]):Promise.resolve([]),
   source.operatorSwitchPolicy?source.operatorSwitchPolicy().catch(()=>undefined):Promise.resolve(undefined),
   source.actionPolicy?source.actionPolicy().catch(()=>undefined):Promise.resolve(undefined),
   operatorSettingsStore&&drawer?operatorSettingsStore(drawer).catch(()=>undefined):Promise.resolve(undefined),
   cashVisibilityStore&&drawer?cashVisibilityStore(drawer).catch(()=>undefined):Promise.resolve(undefined),
   returnPolicyStore&&drawer?returnPolicyStore(drawer).catch(()=>undefined):Promise.resolve(undefined),
   signaturePolicyStore&&drawer?signaturePolicyStore(drawer).catch(()=>undefined):Promise.resolve(undefined),
   storeOrderNotices&&drawer?storeOrderNotices(drawer).catch(()=>undefined):Promise.resolve(undefined),
   ticketBrandingStore&&drawer?ticketBranding.open(drawer,true).catch(()=>{}):Promise.resolve()
  ]).then(([rawNumbering,loadedCustomerRules,loadedBudgetRules,rawLinks,rawOperatorAuth,rawSensitive,rawOperators,rawVisibility,rawReturns,rawSignature,rawNotices])=>{
   if(!current())return;
   numbering=rawNumbering?receiptSeries(rawNumbering):null;
   customMenuLinks=menuLinksStore&&drawer?normalizeMenuLinks(rawLinks):[];
   operatorAuthRules=operatorSwitchPolicy(rawOperatorAuth);
   sensitiveRules=sensitiveSettings(rawSensitive);
   operatorRules=rawOperators?operatorSettings(rawOperators):{switchEnabled:true,revision:0};
   cashVisibilityRules=rawVisibility?cashVisibility(rawVisibility):{hideSummary:false};
   returnRules=rawReturns?returnPolicy(rawReturns):{allowPartial:true};
   signatureRules=rawSignature?signatureOptions(rawSignature):signatureOptions();
   const loadedNotices=storeOrderNotices&&drawer?orderNoticePolicy(rawNotices,drawer.id):{settings:orderNoticeOptions(),revision:0};
   orderNotices=loadedNotices.settings;orderNoticeRevision=loadedNotices.revision;
   customerRules=loadedCustomerRules;budgetRules=loadedBudgetRules;
   if(!settingsDrawerId&&storeOrderNotices)void orderWatch.start();
   if(tab==='settings'||tab==='session'||tab==='budgets')render();
  }).catch(()=>{});
 }
 const copyLines=()=>{if(lines.some(line=>line.customName)&&(!priceRules.allowNameChanges||!can('edit')))throw Error('Restaura el nombre del catálogo o activa la edición de nombres y comprueba tu permiso para editar ventas.');if(lines.some(line=>line.discountKind==='price')&&(!priceRules.allowPriceChanges||!can('edit')))throw Error('Activa el cambio de precio en Configuración y comprueba tu permiso para editar ventas.');
  return lines.map(({productId,qty,discountKind,discountValue,customName})=>{const adjustment=(live()||central())&&discountKind?{kind:discountKind,value:inputCents(discountValue)}:undefined;try{lineAdjustment(adjustment);}catch{throw Error('Escribe un precio o descuento positivo válido (hasta el 100 %).');}if((adjustment?.kind==='percent'&&adjustment.value===10000)||(adjustment?.kind==='price'&&adjustment.value===0)){if(!displayOptions.allowFullDiscount)throw Error('Activa "Permitir descuentos del 100 %" en Configuración → Interfaz.');if(!canFullDiscount())throw Error('El descuento del 100 % requiere permiso para editar y borrar en TotusTPV / Ventas.');}return {productId,qty,...(adjustment?{discount:adjustment}:{}),...(customName?{displayName:lineName(customName)}:{})};});};
 const ticketAdjustments=()=>{const adjustment=formValues.ticket?.discountKind?{kind:formValues.ticket.discountKind,value:inputCents(formValues.ticket.discountValue)}:undefined;if(adjustment?.kind==='percent'&&adjustment.value===10000){if(!displayOptions.allowFullDiscount)throw Error('Activa "Permitir descuentos del 100 %" en Configuración → Interfaz.');if(!canFullDiscount())throw Error('El descuento del 100 % requiere permiso para editar y borrar en TotusTPV / Ventas.');}return {adjustment,coupon:formValues.ticket?.coupon?.trim()||undefined,note:saleNote(formValues.ticket?.note)};};
 async function loadBudgets(more=false){
  const last=more?budgetPage.items.at(-1):null,page=await adapter.budgets({search:budgetQuery,...(last?{cursor:{createdAt:last.createdAt,id:last.id}}:{})});
  if(!Array.isArray(page?.items)||typeof page.hasMore!=='boolean')throw Error('No se ha podido consultar la lista de presupuestos.');
  budgetPage={items:more?[...new Map([...budgetPage.items,...page.items].map(row=>[row.id,row])).values()]:page.items,hasMore:page.hasMore};
  budgetPending=await adapter.pendingBudget?.()===true;
 }
 function budgetsHtml(){
  const draft=formValues.budget||{},pending=budgetPending;
  return `<section class="card card-pad tpv-budgets" aria-label="Presupuestos"><header class="tpv-screen-heading"><div><h3>Presupuestos</h3><p class="small muted">Prepara una oferta, compártela con el cliente y conviértela en venta cuando corresponda.</p></div><div class="inline-actions">${button('reference-actions','← Gestión diaria')}${session&&lines.length&&canSell()&&!payment&&!budgetEditing?button('save-budget','Guardar ticket actual como presupuesto','primary'):''}${button('sale','Volver al mostrador')}</div></header>
   ${pending?`<p class="note" role="status">Hay un guardado pendiente de confirmar. Recupera o descarta su resultado antes de preparar otro presupuesto.</p><div class="inline-actions">${button('budget-recover','Recuperar presupuesto pendiente','primary')}${button('budget-discard','Descartar intento pendiente')}</div>`:''}
   ${budgetEditing?`<form data-tpv-form="budget" class="tpv-budget-editor"><h4>Guardar el ticket como presupuesto</h4><p>${lines.length} ${lines.length===1?'artículo':'artículos'} · Cliente: ${esc(selectedCustomer?.name||'Cliente de mostrador')} · Estimación ${money(previewTotal())}</p><p class="small muted">El importe final del presupuesto se calculará en la tienda al guardar. Las existencias se comprobarán cuando lo conviertas en venta.</p><label>Título<input name="title" required maxlength="120" value="${esc(draft.title??'Presupuesto')}"></label><label>Vigencia en días<input name="validDays" type="number" required min="1" max="365" step="1" value="${esc(draft.validDays??30)}"></label><label>Texto para el cliente<textarea name="publicNote" maxlength="1000" rows="3" ${busy?'disabled':''}>${esc(draft.publicNote??'')}</textarea><small>Se incluirá en el documento. La nota interna del ticket se mantiene privada.</small></label><div class="inline-actions"><button type="submit" class="btn primary" ${pending?'disabled':''}>Calcular y guardar presupuesto</button>${button('budget-back','Volver al ticket')}</div></form>`:''}
   ${selectedBudget?`<section class="tpv-budget-detail"><div class="inline-actions">${button('budget-print','Imprimir presupuesto')}${['saved','checkout'].includes(selectedBudget.status)&&!selectedBudget.expired?button('budget-convert',selectedBudget.status==='checkout'?'Continuar ticket':'Abrir como ticket','primary',!session||!canSell()||!!lines.length||!!draftInfo||!!payment||!!returnForm):''}${can('edit')&&['saved','checkout'].includes(selectedBudget.status)?button('budget-cancel','Anular presupuesto'):''}</div>${!session&&['saved','checkout'].includes(selectedBudget.status)?'<p class="small muted">Para vender este presupuesto, vuelve al mostrador y abre una caja.</p>':''}${budgetDocumentHtml(selectedBudget)}</section>`:''}
   <div class="inline-actions"><label>Buscar presupuesto<input data-tpv-budget-query maxlength="120" value="${esc(budgetQuery)}" placeholder="Número o título"></label>${button('budget-refresh','Buscar y actualizar')}</div>
   <div class="tpv-history">${budgetPage.items.map(row=>`<article><div><b>${esc(row.reference)} · ${esc(row.title)}</b><small>${esc(budgetStatus(row.status))}${row.expired?' · Caducado':''} · ${esc(new Date(row.createdAt).toLocaleDateString('es-ES'))}</small></div><strong>${money(row.totalCents)}</strong><button type="button" class="btn secondary" data-tpv-budget-id="${esc(row.id)}">Ver presupuesto</button></article>`).join('')||'<p>No hay presupuestos que coincidan con esta búsqueda. Para preparar uno nuevo, añade los artículos al ticket y pulsa Guardar presupuesto.</p>'}</div>${budgetPage.hasMore?button('budget-more','Ver más presupuestos'):''}</section>`;
 }
 async function submit(event){
  if(event.target.matches('[data-credit-collection]')&&host?.contains(event.target)){event.preventDefault();if(!busy)return work(()=>creditCollections.submit(event.target));return;}
  if(event.target.matches('[data-native-checkout]')&&host?.contains(event.target)){event.preventDefault();if(!busy&&canAssign())return work(async()=>{notice=await nativeCheckout.submit(event);checkoutStyle=checkoutRules(nativeCheckout.value());});return;}
  if(event.target.matches('[data-native-promotion]')&&host?.contains(event.target)){event.preventDefault();if(!busy&&canAssign())return work(async()=>{notice=await nativePromotion.submit(event);});return;}
  if(event.target.matches('[data-native-loyalty]')&&host?.contains(event.target)){event.preventDefault();if(!busy&&canAssign())return work(async()=>{notice=await nativeLoyalty.submit(event);});return;}
  const barcodeForm=event.target.closest('[data-tpv-barcode-form]');if(barcodeForm&&host?.contains(barcodeForm)){event.preventDefault();if(!busy){guard();return barcodePanel.submit(barcodeForm);}return;}
  const batchForm=event.target.closest('[data-tpv-access-batch-form]');if(batchForm&&host?.contains(batchForm)){event.preventDefault();if(!busy)return work(()=>accessBatch.review(batchForm));return;}
  const accessForm=event.target.closest('[data-tpv-access-form]');if(accessForm&&host?.contains(accessForm)){
   event.preventDefault();if(busy)return;accessPanel.capture(accessForm);
   return work(async()=>{const changed=await accessPanel.save();
    if(changed.operatorId===identity()&&live()){adapter=null;context=null;session=null;products=[];tab='sale';reports.reset();customers.reset();}
    notice='Acceso guardado. El historial y las cajas abiertas se conservan.';
    configuration=await readConfiguration({connectionId:configuration?.connectionId||null});accessPanel.load(configuration);
   });
  }
  const lookup=event.target.closest('[data-tpv-order-search]');if(lookup&&host?.contains(lookup)){
   event.preventDefault();if(busy||!(live()||central()))return;
   const fd=new FormData(lookup),value=String(fd.get('orderId')||'').trim(),dateFrom=String(fd.get('dateFrom')||'').trim(),dateTo=String(fd.get('dateTo')||'').trim();
   return work(()=>lookupTicket(value,{dateFrom,dateTo}));
  }
  const customerForm=event.target.closest('[data-tpv-client-form]');if(customerForm&&host?.contains(customerForm)){
   event.preventDefault();if(!busy)return work(()=>customers.submit(customerForm));return;}
  const categoryForm=event.target.closest('[data-tpv-category-form]');if(categoryForm&&host?.contains(categoryForm)){
   event.preventDefault();if(!busy)return work(()=>productIntake.prepareCategory());return;}
  const productForm=event.target.closest('[data-tpv-product-form]');if(productForm&&host?.contains(productForm)){
   event.preventDefault();if(!busy)return work(()=>productIntake.prepare());return;}
  const form=event.target.closest('[data-tpv-form]');if(!form||!host.contains(form))return;event.preventDefault();
  if(busy)return;const formKind=form.dataset.tpvForm;
  if(!['ticket-branding','order-notices','barcode-settings','tax-preference','reference-policy','reference-preferences','preferences','configure','receipt-series','budget-settings','customer-settings','menu-links','return-policy','signature-policy','cash-visibility','operator-settings','sensitive-settings','operator-auth-settings','payment-settings'].includes(formKind)&&!(formKind==='open'?canOpenCash():['movement','close'].includes(formKind)?canReconcileCash():canSell()))return;
  // Capture form values before work() redraws and disables controls.
  const fields=new FormData(form),kind=form.dataset.tpvForm,storeId=host.querySelector('[data-tpv-store]')?.value||selectedStore||context?.stores?.[0]?.id,
   drawerId=host.querySelector('[data-tpv-drawer]')?.value||selectedDrawer||context?.drawers?.find(d=>d.storeId===storeId)?.id;
  if(kind==='business-invoice'){
   if(!businessInvoiceDoc)return;
   const cname=String(fields.get('customerName')||'').trim(),cvat=String(fields.get('customerVat')||'').trim(),caddr=String(fields.get('customerAddress')||'').trim();
   const invoiceDoc={...businessInvoiceDoc,title:'FACTURA',customer_name:cname,customer_vat:cvat,customer_address:caddr};
   host?.querySelector('.tpv-business-invoice-dialog')?.remove();businessInvoiceDoc=null;
   documentPreview=invoiceDoc;documentPreviewOptions={...effectiveReceiptStyle(),title:'FACTURA',showCustomerDetails:true};render();return;
  }
  if(kind==='edit-payment'){
   if(!paymentEditTarget||!updateSalePayment||!canSell())throw Error('No se puede modificar el cobro de este pedido.');
   const method=String(fields.get('method')||''),rawRecv=String(fields.get('received')||'').trim();
   const recvCents=method==='cash'&&rawRecv?inputCents(rawRecv):null;
   return work(async()=>{
    await updateSalePayment(paymentEditTarget.id,method,recvCents);
    paymentEditTarget=null;
    history=session?await adapter.history({sessionId:session.id}):(central()?await adapter.history():await adapter.orders());
    notice='Forma de pago actualizada en Central y en la caja.';
   });
  }
  if(kind==='stock-batch')return work(async()=>{const {receipt,publications}=await stockIntake.save();const result=await stockIntake.run(receipt.id);await reloadProducts();if(result.status==='verified'){notice='Entrada de mercancía registrada y verificada.';if(publications.includes('pending'))notice+=' Hay cambios de catálogo pendientes de confirmar en PrestaShop. Consulta Productos → Historial.';else if(publications.length)notice+=' Cambios de catálogo comprobados en PrestaShop.';}});
  rememberForm(form);
  if(kind==='ticket')return;
  return work(async()=>{
   if(kind==='tax-preference'){
    const drawer=settingsDrawer(),owner=identity(),run=generation;
    if(!live()||!catalogueTaxChange||!canEditProductTax()||!workspacePreferences||!drawer)throw Error('No tienes permiso para configurar impuestos en este puesto.');
    const requested={allowTaxChanges:fields.get('allowTaxChanges')==='on'};
    const saved=await workspacePreferences(drawer,{taxPolicy:requested});guard();
    if(run!==generation||owner!==identity()||drawer!==settingsDrawer())throw Error('El puesto ha cambiado. Vuelve a consultar sus ajustes.');
    const observed=taxPreference(saved?.taxPolicy);if(observed.allowTaxChanges!==requested.allowTaxChanges)throw Error('No se ha confirmado la configuración de impuestos.');
    taxRules=observed;delete formValues['tax-preference'];formDirty=Object.keys(formValues).length>0;notice='Edición de impuestos guardada para tu cuenta y este puesto.';
   }else if(kind==='order-notices'){
    const drawer=settingsDrawer(),owner=identity(),run=generation;
    if(!live()||!storeOrderNotices||!canAssign()||!drawer)throw Error('No tienes permiso para configurar los avisos de esta caja.');
    const requested=orderNoticeOptions({enabled:fields.get('enabled')==='on',autoPrint:fields.get('autoPrint')==='on'});
    const saved=orderNoticePolicy(await storeOrderNotices(drawer,requested,orderNoticeRevision),drawer.id);guard();
    if(run!==generation||owner!==identity()||settingsDrawer()?.id!==drawer.id)throw Error('El puesto ha cambiado. Vuelve a consultar sus avisos.');
    const readback=orderNoticePolicy(await storeOrderNotices(drawer),drawer.id);guard();
    if(JSON.stringify(readback.settings)!==JSON.stringify(requested)||saved.revision!==readback.revision)throw Error('Los avisos han cambiado. Vuelve a consultar antes de guardar.');
    orderNotices=readback.settings;orderNoticeRevision=readback.revision;delete formValues['order-notices'];formDirty=Object.keys(formValues).length>0;
    notice='Avisos e impresión guardados y verificados para esta caja.';if(!settingsDrawerId)void orderWatch.start();
   }else if(kind==='barcode-settings'){if(!live()||!canStock()||settingsDrawer()?.canReconcile!==true||!settingsSource().barcodeOptions)throw Error('No tienes permiso para configurar los códigos de esta tienda.');const requested=barcodeOptionsFromForm(fields),saved=barcodeOptions(await settingsSource().barcodeOptions(requested));if(JSON.stringify(saved)!==JSON.stringify(requested))throw Error('No se ha confirmado la configuración de códigos.');barcodeRules=saved;delete formValues['barcode-settings'];formDirty=Object.keys(formValues).length>0;notice='Configuración de códigos guardada para la tienda seleccionada.';
   }else if(kind==='ticket-branding'){await ticketBranding.save();notice='Logo de la tienda guardado y comprobado.';delete formValues['ticket-branding'];formDirty=Object.keys(formValues).length>0;
   }else if(kind==='reference-policy'&&(central()||fields.getAll('policyGroups').join(',')==='stockPolicy'&&adapter.workspaceOptions)){
    if(!canAssign()||payment||returnForm)throw Error('Termina la operación y comprueba tu permiso para configurar este TPV.');
    if(fields.getAll('policyGroups').join(',')!=='stockPolicy')throw Error('Este ajuste no corresponde a la política de venta.');
    const requested=stockPolicyFromForm(fields,{central:true}),run=generation,owner=identity(),source=settingsSource(),drawerId=settingsDrawerId||session?.drawerId||selectedDrawer;
    const saved=await source.workspaceOptions({stockPolicy:requested});guard();
    if(run!==generation||owner!==identity()||source!==settingsSource()||drawerId!==(settingsDrawerId||session?.drawerId||selectedDrawer))throw Error('El puesto ha cambiado. Vuelve a consultar sus ajustes.');
    const readback=await source.workspaceOptions();guard();
    if(run!==generation||owner!==identity()||source!==settingsSource()||drawerId!==(settingsDrawerId||session?.drawerId||selectedDrawer)||JSON.stringify(stockPolicy(saved.stockPolicy))!==JSON.stringify(requested)||JSON.stringify(stockPolicy(readback.stockPolicy))!==JSON.stringify(requested))throw Error('No se ha confirmado la política guardada. Vuelve a consultar esta caja.');
    stockRules=stockPolicy(readback.stockPolicy);delete formValues['reference-policy'];formDirty=Object.keys(formValues).length>0;notice='';
   }else if(kind==='reference-policy'){
    if(!live()||!workspacePreferences||payment||returnForm)throw Error('Termina la operación y selecciona una caja conectada.');
    const payload=referencePolicyPayload(fields,{canSell:canSell(),canEdit:can('edit')}),run=generation,owner=identity(),source=adapter,drawerId=settingsDrawerId||session?.drawerId||selectedDrawer;
    const drawer=context.drawers.find(row=>row.id===drawerId);if(!drawer)throw Error('Selecciona una caja disponible.');
    const latest=await workspacePreferences(drawer);guard();
    if(run!==generation||owner!==identity()||source!==adapter||drawerId!==(settingsDrawerId||session?.drawerId||selectedDrawer))throw Error('El puesto ha cambiado. Vuelve a consultar sus ajustes.');
    referencePolicyPayload(fields,{canSell:canSell(),canEdit:can('edit')});
    if(payload.stockPolicy?.allowOutOfStock&&cataloguePreferences(latest?.catalogue).hideUnavailable)throw Error('Desactiva Ocultar sin stock antes de permitir vender sin existencias.');
    const observed=confirmReferencePolicy(await workspacePreferences(drawer,payload),payload);guard();
    if(run!==generation||owner!==identity()||source!==adapter||drawerId!==(settingsDrawerId||session?.drawerId||selectedDrawer))throw Error('El puesto ha cambiado. Vuelve a consultar sus ajustes.');
    if(observed.lineOptions)priceRules=observed.lineOptions;if(observed.parking)parkingRules=observed.parking;if(observed.stockPolicy)stockRules=observed.stockPolicy;if(observed.cash)cashStyle=observed.cash;
    delete formValues['reference-policy'];formDirty=Object.keys(formValues).length>0;notice='Ajustes guardados para tu cuenta y esta caja.';
   }else if(kind==='reference-preferences'){
    if(payment||returnForm)throw Error('Termina el cobro o la devolución antes de cambiar los ajustes.');
    const ticketSettings=referenceSection==='Ticket';
    const entries=ticketSettings?[...fields].filter(([id])=>REFERENCE_PREFERENCE_FIELDS[id]?.group==='receipt'):Object.entries(formValues['reference-preferences']||{});
    const requested=applyReferencePreferences({viewMode:catalogueView,initialCategoryId,display:displayOptions,receipt:receiptStyle,customerDisplay:customerScreenOptions,search:searchOptions,catalogue:catalogueOptions},entries);
    if(!ticketSettings&&requested.initialCategoryId&&(!categories.some(row=>row.id===requested.initialCategoryId)||!visibleCatalogueCategories(categories,requested.catalogue.excludedCategories).some(row=>row.id===requested.initialCategoryId)))throw Error('La categoría inicial no está disponible o está oculta. Elige otra.');
    if(!ticketSettings&&requested.catalogue.excludedCategories.some(id=>!categories.some(row=>row.id===id)))throw Error('Selecciona categorías disponibles en esta tienda.');
    if(!ticketSettings&&stockRules.allowOutOfStock&&requested.catalogue.hideUnavailable)throw Error('Para vender sin existencias, desactiva Ocultar sin stock.');
    const run=generation,owner=identity(),source=settingsSource(),drawerId=settingsDrawerId||session?.drawerId||selectedDrawer;
    const drawer=settingsDrawer();let observed;
    if(source?.mode==='central'){
     const display=Object.fromEntries(['showPrices','showStock','showReferences'].map(key=>[key,requested.display[key]]));
     const unchanged=normalizeReferencePreferences({viewMode:requested.viewMode,initialCategoryId:requested.initialCategoryId,display:{...displayOptions,...display},receipt:receiptStyle,customerDisplay:customerScreenOptions,search:searchOptions,catalogue:catalogueOptions});
     if(JSON.stringify(unchanged)!==JSON.stringify(requested))throw Error('Estos otros ajustes todavía no tienen guardado en Central. Los cambios se conservan en el formulario.');
     const saved=await source.workspaceOptions({initialCategoryId:requested.initialCategoryId,presentation:{viewMode:requested.viewMode,display}});
     observed={...requested,initialCategoryId:saved.initialCategoryId,viewMode:saved.viewMode,display:displayPreferences(saved.display)};
     if(JSON.stringify(observed)!==JSON.stringify(requested))throw Error('No se han confirmado las opciones del catálogo guardadas.');
    }else if(source?.mode==='qa'){
     if(!workspacePreferences||!drawer)throw Error('No se puede guardar la configuración de esta caja.');
     const saved=await workspacePreferences(drawer);guard();
     if(run!==generation||owner!==identity()||source!==settingsSource()||drawerId!==(settingsDrawerId||session?.drawerId||selectedDrawer))throw Error('El puesto ha cambiado. Vuelve a abrir su configuración.');
     const merged=applyReferencePreferences(saved||{},entries);
     const result=await workspacePreferences(drawer,ticketSettings?{receipt:merged.receipt}:merged);
     observed=normalizeReferencePreferences(ticketSettings?await workspacePreferences(drawer):result);
     if(JSON.stringify(ticketSettings?observed.receipt:observed)!==JSON.stringify(ticketSettings?merged.receipt:merged))throw Error('No se han confirmado los ajustes guardados. Conserva el formulario y vuelve a intentarlo.');
    }else{
     const local=storage||globalThis.localStorage,key='totus:tpv:reference-preferences:'+identity();
     local.setItem(key,JSON.stringify(requested));observed=normalizeReferencePreferences(JSON.parse(local.getItem(key)));
     if(JSON.stringify(observed)!==JSON.stringify(requested))throw Error('No se han confirmado los ajustes de práctica.');
    }
    guard();if(run!==generation||owner!==identity()||source!==settingsSource()||drawerId!==(settingsDrawerId||session?.drawerId||selectedDrawer))throw Error('El puesto ha cambiado. Vuelve a consultar sus ajustes.');
    const initialChanged=initialCategoryId!==observed.initialCategoryId,refreshSearch=initialChanged||JSON.stringify([searchOptions,catalogueOptions])!==JSON.stringify([observed.search,observed.catalogue]);
    catalogueView=observed.viewMode;initialCategoryId=observed.initialCategoryId;if(initialChanged)categoryId=initialCategoryId;
    displayOptions=observed.display;receiptStyle=observed.receipt;customerScreenOptions=observed.customerDisplay;searchOptions=observed.search;catalogueOptions=observed.catalogue;includeDisabledStock=searchOptions.includeDisabledStock;
    if(categoryId&&!visibleCategories(false).some(row=>row.id===categoryId))categoryId=0;
    if(session&&!settingsDrawerId&&refreshSearch){searchRevision++;clearTimeout(searchTimer);productPage=0;variantProduct=0;await reloadProducts();}
    if(ticketSettings){
     const pending=Object.entries(formValues['reference-preferences']||{}).filter(([id])=>REFERENCE_PREFERENCE_FIELDS[id]?.group!=='receipt');
     if(pending.length)formValues['reference-preferences']=Object.fromEntries(pending);else delete formValues['reference-preferences'];
    }else delete formValues['reference-preferences'];
    formDirty=Object.keys(formValues).length>0;
    notice=source?.mode==='central'?'Catálogo guardado y comprobado para esta caja.':source?.mode==='qa'?'Ajustes guardados en tu cuenta y esta caja.':'Ajustes de práctica guardados en este navegador.';
   }else if(kind==='budget'){
    if(!live()||!lines.length||payment)throw Error('Prepara los artículos del ticket antes de guardar el presupuesto.');
    const {adjustment,coupon,note}=ticketAdjustments();
    try{selectedBudget=await adapter.saveBudget({lines:copyLines(),adjustment,coupon,note,title:String(fields.get('title')||''),publicNote:String(fields.get('publicNote')||''),validDays:Number(fields.get('validDays'))});}
    catch(error){budgetPending=await adapter.pendingBudget?.()===true;throw error;}
    budgetEditing=false;delete formValues.budget;
    await adapter.abandonDraft();await adapter.setCustomer(null);lines=[];draftInfo=null;selectedCustomer=null;customers.reset();delete formValues.ticket;formDirty=Object.keys(formValues).length>0;
    tab='budgets';await loadBudgets();notice='Presupuesto '+selectedBudget.reference+' guardado. Puedes imprimirlo o abrirlo como ticket cuando corresponda.';return;
   }
   if(kind==='incident'){
    if(!live()||!canAssign()||fields.get('accepted')!=='on')throw Error('Revisa la incidencia antes de continuar.');
    receipt=await adapter.resolveIncident({operationId:receipt.id,reason:String(fields.get('reason')||'').trim(),settlementReview:fields.get('settlementReview')});
    incidentForm=false;payment=null;lines=[];
   }else if(kind==='customer-settings'){
    if(!live()||!customerSettingsStore||!canAssign())throw Error('No tienes permiso para configurar los clientes.');
    const run=generation,owner=identity(),drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer)),intent=customerSettingsFromForm(fields,customerRules);
    const observed=await readCustomerRules(drawer,intent);
    if(run!==generation||owner!==identity()||!host||drawer.id!==(settingsDrawerId||session?.drawerId||selectedDrawer))throw Error('La sesión ha cambiado. Vuelve a consultar los clientes.');
    const {expectedRevision,...requested}=intent;
    if(JSON.stringify(customerSettings({...requested,revision:observed.revision}))!==JSON.stringify(observed))throw Error('No se ha confirmado la configuración de clientes. Conserva los cambios y vuelve a consultarla.');
    customerRules=observed;delete formValues['customer-settings'];formDirty=Object.keys(formValues).length>0;notice='Clientes configurados para este establecimiento.';
   }else if(kind==='budget-settings'){
    if(!live()||!budgetSettingsStore||!canAssign())throw Error('No tienes permiso para configurar los presupuestos.');
    const drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer));
    budgetRules=await readBudgetRules(drawer,budgetOptionsFromForm(fields,budgetRules));
    delete formValues['budget-settings'];formDirty=Object.keys(formValues).length>0;notice='Presupuestos configurados para este establecimiento.';
   }else if(kind==='receipt-series'){
    if(!live()||!receiptNumbering||!can('edit'))throw Error('No tienes permiso para cambiar la numeración.');
    const drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer));
    try{numbering=receiptSeries(await receiptNumbering(drawer,receiptSeriesFromForm(fields)));}catch(error){throw receiptSeriesError(error);}notice='Numeración guardada para este establecimiento.';
   }else if(kind==='signature-policy'){
    if(!live()||!signaturePolicyStore||!canSignatureSettings())throw Error('No tienes permiso para cambiar la firma de facturas.');
    const run=generation,owner=identity(),drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer)),settings=signatureOptionsFromForm(fields);
    const observed=signatureOptions(await signaturePolicyStore(drawer,settings));
    if(run!==generation||owner!==identity()||!host)throw Error('La sesión ha cambiado. Vuelve a consultar la configuración.');
    if(JSON.stringify(observed)!==JSON.stringify(settings))throw Error('No se ha confirmado la configuración de firma. Conserva el formulario y vuelve a consultarla.');
    signatureRules=observed;notice='Configuración de firma guardada para esta caja.';
   }else if(kind==='operator-auth-settings'){
    if(!live()||!settingsSource().operatorSwitchPolicy||!canAssign())throw Error('No tienes permiso para configurar el cambio de operador.');
    const source=settingsSource(),run=generation,owner=identity(),drawerId=settingsDrawerId||session?.drawerId||selectedDrawer;
    const observed=await saveOperatorSwitchPolicy({current:operatorAuthRules,requested:fields.get('requireBeforeSwitch')==='on',save:settings=>source.operatorSwitchPolicy(settings),isCurrent:()=>!!host&&run===generation&&owner===identity()&&source===settingsSource()&&drawerId===(settingsDrawerId||session?.drawerId||selectedDrawer)&&canAssign()});
    operatorAuthRules=observed;
    delete formValues['operator-auth-settings'];formDirty=Object.keys(formValues).length>0;notice='Contraseña del cambio de operador guardada para esta caja.';
   }else if(kind==='sensitive-settings'){
    if(!live()||!settingsSource().actionPolicy||!canAssign())throw Error('No tienes permiso para configurar las confirmaciones de esta caja.');
    sensitiveRules=sensitiveSettings(await settingsSource().actionPolicy({requireRefund:fields.get('requireRefund')==='on',requirePrice:fields.get('requirePrice')==='on',expectedRevision:sensitiveRules.revision}));
    delete formValues['sensitive-settings'];formDirty=Object.keys(formValues).length>0;notice='Confirmaciones de cuenta guardadas para esta caja.';
   }else if(kind==='operator-settings'){
    if(!live()||!operatorSettingsStore||!canAssign())throw Error('No tienes permiso para configurar los operadores de esta caja.');
    const run=generation,owner=identity(),drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer)),settings={switchEnabled:fields.get('switchEnabled')==='on',requireAtCheckout:fields.get('requireAtCheckout')==='on',expectedRevision:operatorRules.revision};
    const observed=operatorSettings(await operatorSettingsStore(drawer,settings));
    if(run!==generation||owner!==identity()||!host)throw Error('La sesión ha cambiado. Vuelve a consultar los operadores.');
    if(observed.switchEnabled!==settings.switchEnabled||observed.requireAtCheckout!==settings.requireAtCheckout)throw Error('No se ha confirmado la configuración de operadores. Vuelve a consultarla.');
    operatorRules=observed;notice=observed.switchEnabled?'Cambio de operador activado en esta caja.':'Cambio de operador desactivado en esta caja.';
   }else if(kind==='cash-visibility'){
    if(!live()||!cashVisibilityStore||!canAssign())throw Error('No tienes permiso para configurar la visibilidad de esta caja.');
    const run=generation,owner=identity(),drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer)),settings={hideSummary:fields.get('hideSummary')==='on'};
    const observed=cashVisibility(await cashVisibilityStore(drawer,settings));
    if(run!==generation||owner!==identity()||!host)throw Error('La sesión ha cambiado. Vuelve a consultar la configuración.');
    if(observed.hideSummary!==settings.hideSummary)throw Error('No se ha confirmado la visibilidad de los importes. Vuelve a consultar la caja.');
    cashVisibilityRules=observed;summary=null;reports.reset();notice='Visibilidad de importes guardada para esta caja.';
   }else if(kind==='return-policy'){
    if(!live()||!returnPolicyStore||!canReturnPolicy())throw Error('No tienes permiso para cambiar las devoluciones.');
    const expiryRaw=Number(fields.get('voucherExpiryDays')||30);
    if(!Number.isSafeInteger(expiryRaw)||expiryRaw<1||expiryRaw>3650)throw Error('Indica una caducidad válida en días (entre 1 y 3650).');
    const run=generation,owner=identity(),drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer)),settings={allowPartial:fields.get('allowPartial')==='on',requireOriginalPayment:fields.get('requireOriginalPayment')==='on',voucherEnabled:fields.get('voucherEnabled')==='on',voucherExpiryDays:expiryRaw};
    const observed=returnPolicy(await returnPolicyStore(drawer,settings));
    if(run!==generation||owner!==identity()||!host)throw Error('La sesión ha cambiado. Vuelve a consultar la configuración.');
    if(observed.allowPartial!==settings.allowPartial||observed.requireOriginalPayment!==settings.requireOriginalPayment||observed.voucherEnabled!==settings.voucherEnabled||observed.voucherExpiryDays!==settings.voucherExpiryDays)throw Error('No se ha confirmado la regla de devoluciones. Conserva el formulario y vuelve a consultarla.');
    returnRules=observed;notice='Configuración de devoluciones guardada para esta caja.';
   }else if(kind==='menu-links'){
    if(!live()||!menuLinksStore)throw Error('No se pueden guardar los accesos de este puesto.');
    const run=generation,owner=identity(),drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer)),links=menuLinksFromForm(fields);
    const observed=normalizeMenuLinks(await menuLinksStore(drawer,links));
    if(run!==generation||owner!==identity()||!host)throw Error('La sesión ha cambiado. Vuelve a consultar los accesos del puesto.');
    if(JSON.stringify(observed)!==JSON.stringify(links))throw Error('No se han confirmado los accesos guardados. Conserva el formulario y vuelve a consultarlos.');
    customMenuLinks=observed;notice='Accesos guardados para tu cuenta y esta caja.';
   }else if(kind==='preferences'){
    if(!workspacePreferences)throw Error('No se puede guardar la configuración del mostrador.');
    const viewMode=fields.get('viewMode'),initial=Number(fields.get('initialCategoryId'));
    if(!['grid','compact','list','table'].includes(viewMode)||initial!==0&&!categories.some(c=>c.id===initial))throw Error('Selecciona una categoría disponible.');
    const drawer=context.drawers.find(d=>d.id===(settingsDrawerId||session?.drawerId||selectedDrawer));
    const display=displayPreferencesFromForm(fields);
    const receipt=receiptOptionsFromForm(fields,receiptStyle);
    const customerDisplay=customerDisplayOptionsFromForm(fields);
    const searchChoice=searchPreferencesFromForm(fields),catalogueChoice=cataloguePreferencesFromForm(fields);
    if(catalogueChoice.excludedCategories.some(id=>!categories.some(row=>row.id===id)))throw Error('Elige categorías disponibles en esta tienda.');
    if(initial&&!visibleCatalogueCategories(categories,catalogueChoice.excludedCategories).some(row=>row.id===initial))throw Error('La categoría inicial está oculta. Elige otra o Todas las categorías.');
    const rules=canSell()?stockPolicyFromForm(fields):stockRules,prices=can('edit')?lineOptionsFromForm(fields):priceRules,parking=canSell()?parkingOptionsFromForm(fields):parkingRules;
    if(rules.allowOutOfStock&&catalogueChoice.hideUnavailable)throw Error('Para seleccionar artículos sin existencias, desactiva Ocultar artículos y variantes agotados.');
    const cash=cashOptionsFromForm(fields),persisted=await workspacePreferences(drawer,{viewMode,initialCategoryId:initial,display,receipt,customerDisplay,cash,search:searchChoice,catalogue:catalogueChoice,...(canSell()?{stockPolicy:rules,parking}:{}),...(can('edit')?{lineOptions:prices}:{})});
    if(JSON.stringify(stockPolicy(persisted.stockPolicy))!==JSON.stringify(rules))throw Error('No se ha confirmado la regla de existencias. Vuelve a consultar la configuración.');
    if(JSON.stringify(lineOptions(persisted.lineOptions))!==JSON.stringify(prices))throw Error('No se ha confirmado la regla de precios. Vuelve a consultar la configuración.');
    if(JSON.stringify(parkingOptions(persisted.parking))!==JSON.stringify(parking))throw Error('No se ha confirmado la configuración de tickets aparcados. Vuelve a consultarla.');
    stockRules=rules;priceRules=prices;parkingRules=parking;
    if(!persisted?.cash||JSON.stringify(cashOptions(persisted.cash))!==JSON.stringify(cash))throw Error('No se han confirmado los billetes y monedas guardados. Vuelve a consultar la configuración.');
    if(JSON.stringify(searchPreferences(persisted.search))!==JSON.stringify(searchChoice))throw Error('No se ha confirmado la configuración del buscador. Vuelve a consultarla.');
    if(JSON.stringify(cataloguePreferences(persisted.catalogue))!==JSON.stringify(catalogueChoice))throw Error('No se ha confirmado la visibilidad guardada. Vuelve a consultarla.');
    if(persisted.initialCategoryId!==initial)throw Error('No se ha confirmado la categoría inicial. Vuelve a consultar la configuración.');
    const initialChanged=initialCategoryId!==initial,searchChanged=initialChanged||JSON.stringify(searchOptions.fields)!==JSON.stringify(searchChoice.fields)||catalogueOptions.hideUnavailable!==catalogueChoice.hideUnavailable||JSON.stringify(catalogueOptions.excludedCategories)!==JSON.stringify(catalogueChoice.excludedCategories);
    catalogueOptions=catalogueChoice;if(categoryId&&!visibleCategories(false).some(row=>row.id===categoryId))categoryId=0;
    searchRevision++;clearTimeout(searchTimer);searchOptions=searchChoice;includeDisabledStock=searchChoice.includeDisabledStock;receiptStyle=receipt;if(!receipt.showOnlineTickets&&webHistory){webHistory=false;history=[];}displayOptions=display;customerScreenOptions=customerDisplay;cashStyle=cash;catalogueView=viewMode;initialCategoryId=initial;if(initialChanged)categoryId=initialCategoryId;saveCataloguePref('catalogue-view',viewMode);saveCataloguePref('variant-grouping',display.variantGrouping);notice='Mostrador guardado en tu cuenta.';
    if(session&&searchChanged){productPage=0;variantProduct=0;products=[];
     try{await reloadProducts();}catch(error){failure='El mostrador se ha guardado. No se pudo actualizar el catálogo: '+error.message;}}
   }else if(kind==='configure'){
    if(!canAssign()||!configureWorkstation||!configuration||fields.get('accepted')!=='on')throw new Error('Revisa la configuración del puesto.');
    const result=await configureWorkstation({action:'configure',operationId:configurationId,revision:configuration.revision,
     selection:{connectionId:configuration.connectionId,shopId:Number(fields.get('shop')),drawerId:fields.get('drawer')},
     storeId:fields.get('store'),operatorId:fields.get('operator'),paymentMethods:['cash','card',...['bizum','transfer','cheque'].filter(method=>fields.get(method)==='on')],permissions:{sell:fields.get('role')==='sell',open:fields.get('cashAccess')==='on',reconcile:true},confirmQaSetup:true});
    if(result.configured!==true)throw new Error('El puesto sigue pendiente de verificación. Conserva esta solicitud para consultar su resultado.');
    configuration=null;configurationId=null;delete formValues.configure;notice='Puesto de pruebas configurado.';tab='sale';
    if(autoOpen||adapter&&context)await openLive(false);
   }else if(kind==='open'){
    const drawer=context.drawers.find(d=>d.storeId===storeId&&d.id===drawerId);if(!drawer)throw new Error('Selecciona una caja de esta tienda.');
    session=await adapter.openSession({storeId,drawerId:drawer.id,openingCents:inputCents(fields.get('opening'))});
    tab='sale';receipt=null;lines=[];quickReceived='';selectedCustomer=null;customers.reset();if(live()||central())await loadWorkspacePreferences();await reloadProducts();notice='';
   } else if(kind==='payment-settings'){
    if(!live()||!canAssign()||!settingsSource().paymentOptions||!drawerPayments)throw Error('No tienes permiso para configurar los cobros de esta caja.');
    if(payment)throw Error('Cancela el cálculo de cobro antes de cambiar los medios de pago.');
    const settings=paymentSettingsFromForm(fields,Object.keys(drawerPayments.options.labels));
    drawerPayments=await settingsSource().paymentOptions(settings);delete formValues['payment-settings'];formDirty=Object.keys(formValues).length>0;notice='Medios de cobro guardados para esta caja.';
   } else if(kind==='pay'){
    const payments=[];
    if(isZeroChargeExchange()){
     const settleMethod=exchangeSettlementMethod();
     payments.push({method:settleMethod,amountCents:payment.totalCents,...(settleMethod==='cash'?{receivedCents:payment.totalCents}:{simulatedAccepted:true})});
    }else{
     const {parts}=paymentSelection(fields),exOffset=activeExchangeOffsetCents();
     for(const part of parts){
      if(part.method==='cash'){
       if(part.amountCents===0&&parts.length>1)continue;
       const cashDue=exOffset>0?Math.max(0,part.amountCents-exOffset):part.amountCents;
       const userEntered=checkoutStyle.askReceived?inputCents(fields.get('received')):cashDue;
       const effectiveReceived=part.amountCents===0?0:(exOffset>0?checkoutReceived(checkoutStyle,cashDue,userEntered)+exOffset:checkoutReceived(checkoutStyle,part.amountCents,userEntered));
       payments.push({...part,receivedCents:effectiveReceived});
      }else{
       if(fields.get('cardAccepted')!=='on')throw Error('Confirma que has recibido los cobros externos.');
       const existing=payments.find(row=>row.method===part.method);
       // The receipt and cash ledger store one allocation per method.
       if(existing){existing.amountCents+=part.amountCents;continue;}
       const reference=referenceForTender(payment.referencePolicy,part.method,fields.get('reference:'+part.method)??undefined);
       payments.push({...part,simulatedAccepted:true,...(reference===undefined?{}:{reference})});
      }
     }
    }
    const submissionGeneration=generation,operator=identity();
    const isExpiredErr=err=>/caducad|TPV_QUOTE_EXPIRED|TPV_NATIVE_QUOTE_EXPIRED/i.test(String(err?.code||err?.message||''));
    const refreshExpiredQuote=async()=>{
     const quoteLines=lines.length?copyLines():(payment.lines||[]).map(l=>({productId:l.productId,qty:l.qty}));
     const freshQuote=await adapter.quote({sessionId:session.id,lines:quoteLines,...ticketAdjustments()});
     if(submissionGeneration!==generation||operator!==identity()||!host||!allowed())return false;
     if(freshQuote.totalCents!==payment.totalCents){
      payment=freshQuote;paymentValues={};
      notice=`El total ha cambiado a ${money(freshQuote.totalCents)} según la tarifa actual. Revisa y confirma el cobro.`;
      return false;
     }
     payment=freshQuote;
     return true;
    };
    if(Number.isFinite(payment.quoteExpiresAt)&&payment.quoteExpiresAt<=Date.now()&&typeof adapter.quote==='function'){
     try{if(!await refreshExpiredQuote())return;}catch{}
    }
    let operationId=payment.id;
    const acknowledgement=live()&&(operatorRules.requireAtCheckout||payment.requireOperatorAtCheckout)?{actorId:operator,accepted:true}:undefined;
    if(submissionGeneration!==generation||operator!==identity()||!host||!allowed())return;
    const approvalId=live()&&payment.hasPriceOverride&&!payment.localEstimate?await confirmSensitive('price',operationId,payment.totalCents):undefined;if(approvalId===false)return;
    if(submissionGeneration!==generation||operator!==identity()||!host||!allowed())return;
    const runConfirm=async(opId)=>{
     const submit=()=>adapter.submit({operationId:opId,payments,...(approvalId?{approvalId}:{}),scenario:fields.get('scenario'),...(acknowledgement?{operatorAcknowledgement:acknowledgement}:{})});
     const ticket=(live()||central())&&adapter.localSaleTicket?await adapter.localSaleTicket({operationId:opId,payments,...(acknowledgement?{operatorAcknowledgement:acknowledgement}:{})}):null;
     if(ticket){const deviceId=offlineDevice(storage),journal=localJournal(deviceId);
      return submitWithLocalReceipt({journal,operationId:opId,ticket,submit,isOnline:()=>payment?.localEstimate!==true&&globalThis.navigator?.onLine!==false,isCurrent:()=>submissionGeneration===generation&&operator===identity()&&allowed()&&!!host&&session?.id===ticket.cashSessionId});
     }
     return submit();
    };
    if(pendingExchange){
     const ex=pendingExchange;
     const refundRes=await submitConfirmedRefund(ex);
     if(!refundRes)return;
     if(refundRes.status!=='confirmed')throw Error('No se ha podido confirmar la devolución del artículo anterior.');
     if(syncLoss&&session){
      const reversedItems=(ex.lines||[]).map(l=>({productId:l.productId,qty:l.qty||0})).filter(x=>x.qty>0);
      void syncLoss({p_action:'reverse',p_sale_id:String(ex.saleId),p_store_id:session.storeId,p_drawer_id:session.drawerId,p_items:reversedItems,p_refund_id:String(refundRes.id||refundRes.refundId||'')}).catch(()=>{});
     }
    }
    let submitted;
    try{
     submitted=await runConfirm(operationId);
    }catch(err){
     if(isExpiredErr(err)&&typeof adapter.quote==='function'){
      if(!await refreshExpiredQuote())return;
      operationId=payment.id;
      submitted=await runConfirm(operationId);
     }else throw err;
    }
    const fullTicketLoss=formValues.ticket?.discountKind==='percent'&&(() => {try{return inputCents(formValues.ticket.discountValue)===10000;}catch{return false;}})();
    const lossItems=lines.filter(l=>fullTicketLoss||(l.discountKind==='percent'&&(() => {try{return inputCents(l.discountValue)===10000;}catch{return false;}})())).map(l=>({productId:l.productId,name:l.name,qty:l.qty,costCents:Number.isSafeInteger(l.costCents)?l.costCents:0,retailCents:Number.isSafeInteger(l.unitCents)?l.unitCents:0}));
    if(submissionGeneration!==generation||operator!==identity()||!allowed())return;
    const completedExchange=pendingExchange;
    receipt=submitted;if((live()||central())&&receipt.status==='uncertain')queueSyncRetry();
    if(receipt.status==='confirmed'){payment=null;lines=[];exchangeCredit=null;pendingExchange=null;quickReceived='';search='';draftInfo=null;delete formValues.ticket;
     if(completedExchange){const diff=receipt.totalCents-completedExchange.totalCents;receipt={...receipt,exchangeSummary:{refundCents:completedExchange.totalCents,diffCents:diff}};notice=diff===0?`Cambio completado (0,00 €). Stock actualizado.`:diff>0?`Cambio completado: devolución −${money(completedExchange.totalCents)} y cobro de diferencia +${money(diff)}.`:`Cambio completado: devolución neta de ${money(-diff)} al cliente.`;}
     if(lossItems.length&&syncLoss&&session){
      receipt={...receipt,hasLoss:true};
      void syncLoss({p_action:'record',p_sale_id:String(receipt.id),p_store_id:session.storeId,p_drawer_id:session.drawerId,p_items:lossItems}).catch(()=>{});
     }
     if(live()){
      const saleForDelivery=receipt;
      void receiptDelivery.afterConfirmation({sale:saleForDelivery,options:effectiveReceiptStyle(),current:()=>submissionGeneration===generation&&operator===identity()&&allowed()}).then(delivery=>{
       if(operator!==identity()||!allowed()){render();return;}
       if(submissionGeneration!==generation||!host)return;
       if(delivery?.document&&receipt?.id===saleForDelivery.id){documentPreview=delivery.document;render();}
       else if(delivery?.warning){notice=delivery.warning;render();}
      }).catch(()=>{});
     }
     void reloadProducts().catch(()=>{});}
   } else if(kind==='refund'){
    const items=returnForm.lines.flatMap(line=>{
     const qty=Number(fields.get('qty-'+line.productId));
     if(!qty)return [];
     const condition=fields.get('return-condition-'+line.productId);
     if(!['defect','resalable'].includes(condition))throw Error('Selecciona el estado de '+line.name+'.');
     return [{productId:line.productId,qty,restock:condition==='resalable'}];
    });
    if(!items.length)throw Error('Selecciona al menos una unidad para devolver.');
    if(live()||central()){
     const refundMethod=fields.get('refundMethod')||'original',reasonText=String(fields.get('reason')||'').trim()||(returnForm.isExchange?'Cambio de producto':'Devolución en mostrador');
     if(returnForm.unboundPreparation&&returnForm.unboundPreparation!==refundMethod)throw Error('Cancela la preparación pendiente antes de cambiar el medio de reintegro.');
     let prepared;
     try{ prepared=await adapter.prepareRefund({operationId:returnForm.operationId,saleId:returnForm.saleId,items,reason:reasonText,refundMethod}); }
     catch(error){
      if(error.refundPreparationCancelled){returnForm.operationId=crypto.randomUUID();returnForm.unboundPreparation=false;}
      if(error.refundPreparationPending)returnForm.unboundPreparation=refundMethod;
      throw error;
     }
     if(prepared?.status==='ready'){
      const totalQty=Math.max(1,items.reduce((sum,it)=>sum+it.qty,0));
      const unitEstimate=Math.round((prepared.totalCents||0)/totalQty);
      const returnedLines=returnForm.lines.flatMap(line=>{
       const qty=Number(fields.get('qty-'+line.productId));
       if(!qty)return [];
       const condition=fields.get('return-condition-'+line.productId);
       return [{productId:line.productId,name:line.name,qty,restock:condition==='resalable',unitCents:unitEstimate,totalCents:Math.round(unitEstimate*qty)}];
      });
      pendingExchange={operationId:returnForm.operationId,saleId:returnForm.saleId,reference:returnForm.reference,totalCents:prepared.totalCents,refundMethod,reason:reasonText,payments:Array.isArray(prepared.payments)?prepared.payments:[],asVoucher:Boolean(prepared.refundAsVoucher&&live()&&issueRefundVoucher),lines:returnedLines};
      returnForm=null;delete formValues.refund;formDirty=Object.keys(formValues).length>0;
      lines=[];payment=null;receipt=null;tab='sale';mobilePane='ticket';
      notice=`Devolución cargada en el TPV (−${money(pendingExchange.totalCents)}). Pulsa DEVOLVER para reintegrar o añade artículos para cambiarlo.`;
      return;
     }
     returnForm.prepared=prepared;
     returnForm.unboundPreparation=false;delete formValues.refund;formDirty=Object.keys(formValues).length>0;return;
    }
    const result=await adapter.refund({operationId:returnForm.operationId,sessionId:session.id,saleId:returnForm.saleId,items,
     refundConfirmed:fields.get('refundAccepted')==='on'});
    notice=`Devolución de práctica registrada: ${result.reference} · ${money(result.totalCents)}. Sin reintegro real.`;
    returnForm=null;history=await adapter.history({sessionId:session.id});await reloadProducts();
   } else if(kind==='movement'){
    await loadSessionSummary(await adapter.cashMovement({kind:fields.get('kind'),amountCents:inputCents(fields.get('amount')),reason:fields.get('reason')}));notice='Movimiento de caja registrado.';
   } else if(kind==='close'){
    if(signaturePanel.hasDraft())throw Error('Guarda, recupera o cancela la firma actual antes de cerrar la caja.');
    if(stockIntake.hasDraft()||stockIntake.pending())throw Error('Termina, guarda o cancela la entrada de mercancía antes de cerrar la caja.');
    if(lines.length||draftInfo||payment||returnForm||pendingExchange||customers.hasDraft()||productIntake.hasDraft())throw new Error('Termina, aparca o descarta el ticket o la devolución pendientes antes de cerrar la caja.');
    const countedCents=inputCents(fields.get('counted'));
    const noSales=!summary?.cashSummaryHidden&&Number(summary?.salesCents||0)===0&&Number(summary?.refundCents||0)===0;
    const note=String(fields.get('note')||'').trim();
    const expectedCash=summary?.expectedCashCents??countedCents;
    const closeSnapshot={
     storeName:context?.stores?.find(row=>row.id===session.storeId)?.name||'',
     drawerName:context?.drawers?.find(row=>row.id===session.drawerId)?.name||'',
     openedAt:session.openedAt||summary?.openedAt||null,
     closedAt:new Date().toISOString(),
     openedByName:summary?.openedByName||session.openedByName||actor()?.full_name||'',
     closedByName:actor()?.full_name||'',
     openingCents:summary?.openingCents??session.openingCents??0,
     salesCents:summary?.salesCents??0,
     refundCents:summary?.refundCents??0,
     cashCents:summary?.cashCents??0,
     refundCashCents:summary?.refundCashCents??0,
     cashInCents:summary?.cashInCents??0,
     cashOutCents:summary?.cashOutCents??0,
     expectedCashCents:expectedCash,
     countedCents,
     differenceCents:countedCents-expectedCash,
     orderCount:summary?.orderCount,
     refundCount:summary?.refundCount,
     payments:summary?.payments||{},
     refunds:summary?.refunds||{},
     marginRevenueCents:canReadCost()?summary?.marginRevenueCents:undefined,
     marginCostCents:canReadCost()?summary?.marginCostCents:undefined,
     cashSummaryHidden:summary?.cashSummaryHidden===true,
     note,
     merchant:context?.stores?.find(row=>row.id===session.storeId)||{}
    };
    closeConfirmState={report:closeSnapshot,noSales,countedCents,note,options:effectiveReceiptStyle(),closeOptions:getCloseTicketOptions()};
    render();
    return;
   }
   delete formValues[kind];formDirty=Object.keys(formValues).length>0;
  });
 }
 function reflectPaymentMethod(){const form=host?.querySelector('[data-tpv-form="pay"]');if(!form)return;
  if(isZeroChargeExchange()){
   for(const field of form.querySelectorAll('[data-tpv-split], [data-tpv-received], [data-tpv-denominations], [data-tpv-reference], [data-tpv-card-accept]'))field.hidden=true;
   if(form.elements.received)form.elements.received.disabled=true;
   reflectTender();return;
  }
  const method=form.elements.method.value,mixed=method==='mixed';
  const selected=mixed?[form.elements.firstMethod.value,form.elements.externalMethod.value]:[method];
  let hasValidSplit=!mixed;
  if(mixed){try{const v=String(form.elements.firstAmount?.value??'').trim();if(v){const c=inputCents(v);hasValidSplit=Number.isSafeInteger(c)&&c>0&&c<payment.totalCents;}}catch{hasValidSplit=false;}}
  const showReceived=checkoutStyle.askReceived&&selected.includes('cash')&&hasValidSplit;
  for(const field of form.querySelectorAll('[data-tpv-split]'))field.hidden=!mixed;
  for(const field of form.querySelectorAll('[data-tpv-received], [data-tpv-denominations]'))field.hidden=!showReceived;
  if(form.elements.received)form.elements.received.disabled=!showReceived;
  for(const input of form.querySelectorAll('[data-tpv-count="received"] input'))input.disabled=!showReceived;
  for(const field of form.querySelectorAll('[data-tpv-reference]')){
   const id=field.dataset.tpvReference,active=selected.includes(id);
   field.hidden=!active;field.querySelector('input').required=active&&payment.referencePolicy?.[id]==='required';
  }
  form.querySelector('[data-tpv-card-accept]').hidden=selected.every(id=>id==='cash');reflectTender();}
 /** En cobro mixto, los rotulos de importes siguen a los medios elegidos: el primer pago dice cual es,
  * se muestra el segundo importe resultante y "Efectivo recibido" nombra la parte que se cobra en efectivo. */
 function reflectSplitLabels(form){
  const firstLabel=form.querySelector('[data-tpv-first-label]'),secondLabel=form.querySelector('[data-tpv-second-label]'),receivedLabel=form.querySelector('[data-tpv-received-label]');
  if(!firstLabel||!receivedLabel)return;
  const labels=splitLabels({mixed:form.elements.method?.value==='mixed',first:form.elements.firstMethod?.value,second:form.elements.externalMethod?.value,
   firstAmountText:form.elements.firstAmount?.value,totalCents:payment.totalCents,name:id=>payment.paymentLabels?.[id]||paymentLabel(id),parseCents:inputCents,money});
  firstLabel.textContent=labels.first;receivedLabel.textContent=labels.received;
  if(secondLabel)secondLabel.textContent=labels.second;
  if(form.elements.secondAmount&&host?.ownerDocument?.activeElement!==form.elements.secondAmount)form.elements.secondAmount.value=labels.secondValue;
 } function reflectTender(){const form=host?.querySelector('[data-tpv-form="pay"]');if(!form||!payment)return;
  const output=form.querySelector('[data-tpv-tender-preview]'),confirm=form.querySelector('button[type="submit"]');
  if(isZeroChargeExchange()){
   const off=activeExchangeOffsetCents(),diff=payment.totalCents-off;
   output.textContent=diff===0?'Compensado con la devolución · 0,00 € a cobrar al cliente.':'Compensado con la devolución · Devolver '+money(-diff)+' al cliente.';
   output.dataset.state='ready';confirm.disabled=busy;return;
  }
  reflectSplitLabels(form);
  if(form.elements.method?.value==='mixed'&&!String(form.elements.firstAmount?.value??'').trim()){output.textContent='Indica el importe del primer pago para ver el desglose.';output.dataset.state='pending';confirm.disabled=true;return;}
  try{
   const {parts,cash}=paymentSelection(new FormData(form));
   const external=parts.filter(part=>part.method!=='cash');
   for(const {method} of external)referenceForTender(payment.referencePolicy,method,form.elements.namedItem('reference:'+method)?.value);
   const typed=form.elements.received.value.trim(),exOffset=activeExchangeOffsetCents();
   const cashDue=exOffset>0?Math.max(0,cash-exOffset):cash;
   const received=checkoutReceived(checkoutStyle,cashDue,cashDue&&checkoutStyle.askReceived&&typed?inputCents(typed):0);
   const tender=cashTenderPreview({totalCents:exOffset>0?Math.max(0,payment.totalCents-exOffset):payment.totalCents,cashPartCents:cashDue,receivedCents:received});
   const label=id=>esc(payment.paymentLabels?.[id]||paymentLabel(id));
   output.innerHTML=external.length===2
    ? parts.map(({method,amountCents},index)=>`<span>${index+1}. ${label(method)} <b>${money(amountCents)}</b></span>`).join('')
    : tenderSummaryHtml({totalCents:exOffset>0?Math.max(0,payment.totalCents-exOffset):payment.totalCents,cashPartCents:cashDue,receivedCents:tender.receivedCents,discountCents:payment.discountCents||0,externalLabel:payment.paymentLabels?.[external[0]?.method]||paymentLabel(external[0]?.method)});
   output.dataset.state=tender.cashCovered?'ready':'pending';confirm.disabled=busy||!tender.cashCovered||external.length>0&&!form.elements.cardAccepted.checked;
  }catch(error){output.textContent=error.message||'Revisa los importes del cobro.';output.dataset.state='invalid';confirm.disabled=true;}}
 function change(event){
  if(!host||busy||!allowed()||mountedActor!==identity())return;
  if(event.target.matches('[data-tpv-form="edit-payment"] select[name="method"]')){const form=event.target.form,isCash=event.target.value==='cash',row=form?.querySelector('[data-tpv-edit-received]');if(row){row.hidden=!isCash;const input=row.querySelector('input');if(input)input.disabled=!isCash;}return;}
  if(event.target.matches('[data-tpv-sound-tone], [data-tpv-sound-volume]')){saveDeviceSound();return;}
  if(event.target.matches('[data-tpv-inventory-filter]')){inventoryPanel.setFilter(event.target.value);render();return;}
  if(event.target.matches('[data-tpv-cat-page-size]')){const v=event.target.value;cataloguePageSize=v==='all'?'all':Number(v)||20;saveCataloguePref('catalogue-page-size',cataloguePageSize);productPage=0;if(tab==='sale'&&!variantProduct)return reloadCatalogueFast();return work(reloadProducts);}
  if(event.target.matches('[data-tpv-cat-page]')){productPage=Math.max(0,Number(event.target.value)||0);if(tab==='sale'&&!variantProduct)return reloadCatalogueFast();return work(reloadProducts);}
  if(event.target.hasAttribute('data-tpv-ticket-col')){const selected=[...host.querySelectorAll('[data-tpv-ticket-col]:checked')].map(el=>el.dataset.tpvTicketCol);if(!selected.includes('name'))selected.push('name');saveTicketColumns(ticketColumnOptions().filter(c=>selected.includes(c)));render();return;}
  if(event.target.hasAttribute('data-tpv-pinned-action')){const selected=[...host.querySelectorAll('[data-tpv-pinned-action]:checked')].map(el=>el.dataset.tpvPinnedAction);savePinnedActions(OPTIONAL_MENU_ACTIONS.map(([id])=>id).filter(id=>selected.includes(id)));render();return;}
  if(event.target.matches('[data-tpv-settings-section]')){const destination=event.target.value;event.target.value=referenceSection;Array.from(host.querySelectorAll('[data-tpv-reference-section]')).find(button=>button.dataset.tpvReferenceSection===destination)?.click();return;}
  if(event.target.dataset.tpvInventoryCount){event.target.reportValidity();return;}
  if(event.target.hasAttribute('data-signature-reviewed')){signaturePanel.review(event.target.checked,host);return;}
  if(updateCashCount(event.target)){rememberForm(event.target);reflectTender();return;}
  if(['opening','received','counted'].includes(event.target.name))clearCashCount(event.target.form,event.target.name);
  if(event.target.hasAttribute('data-tpv-product-images')){const files=[...event.target.files];return work(()=>productIntake.images(files));}
  if(productIntake.input(event.target))return;
  if(event.target.matches('[data-credit-method]')){creditCollections.capture(event.target.form);render();return;}
  if(event.target.hasAttribute('data-tpv-close-ticket-field')){
   const field=event.target.dataset.tpvCloseTicketField;
   const next={...getCloseTicketOptions(),[field]:event.target.type==='checkbox'?event.target.checked:event.target.value};
   const savedClose=saveCloseTicketOptions(next);
   const previewWrap=host.querySelector('[data-tpv-close-preview]');
   if(previewWrap){
    const merchant=allConfigScope().stores.find(row=>row.id===settingsDrawer()?.storeId)||{};
    const opts=effectiveReceiptStyle();
    previewWrap.innerHTML=cashClosePaperPreview(opts,savedClose,{merchant});
   }
   return;
  }
  if(event.target.matches('[data-tpv-order-search] [name=orderId]')){orderLookup=event.target.value;return;}
  if(event.target.matches('[data-tpv-order-search] [name=dateFrom],[data-tpv-order-search] [name=dateTo]')){
   const form=event.target.closest('[data-tpv-order-search]');
   orderDateFrom=String(form?.querySelector('[name=dateFrom]')?.value||'').trim();
   orderDateTo=String(form?.querySelector('[name=dateTo]')?.value||'').trim();
   if(orderDateFrom&&orderDateTo&&orderDateFrom>orderDateTo){failure='La fecha «Desde» no puede ser posterior a «Hasta».';render();return;}
   if(failure==='La fecha «Desde» no puede ser posterior a «Hasta».')failure='';
   if(live()||central())return work(()=>lookupTicket(orderLookup,{dateFrom:orderDateFrom,dateTo:orderDateTo}));
   render();return;
  }
  updateReceiptPreview(event.target);
  if(catalogueTable.change(event.target))return;
  if(barcodePanel.input(event.target))return;
  if(event.target.closest('[data-tpv-barcode-form]'))return;
  if(stockIntake.input(event.target))return;
  if(event.target.hasAttribute('data-tpv-report-id')||event.target.hasAttribute('data-tpv-report-from')||event.target.hasAttribute('data-tpv-report-to'))return work(()=>reports.change(event.target));
  if(event.target.matches('[data-tpv-config-connection]')){
   const connectionId=event.target.value;if(!canAssign()||!readConfiguration||!configuration?.connections?.some(row=>row.connectionId===connectionId)||connectionId===configuration.connectionId)return;
   return work(async()=>{
    if((formValues.configure||accessPanel.hasDraft()||accessBatch.hasDraft())&&!await askCurrent('¿Cambiar de web y descartar la preparación sin guardar?',{acceptLabel:'Cambiar de web'}))return;
    const run=generation,owner=identity(),next=await readConfiguration({connectionId});
    if(run!==generation||owner!==identity()||!host||!canAssign())throw Error('La sesión ha cambiado. Vuelve a abrir la configuración.');
    if(next.connectionId!==connectionId)throw Error('No se ha confirmado la web seleccionada.');
    accessBatch.reset();accessPanel.load(next);configuration=next;configurationId=crypto.randomUUID();delete formValues.configure;formDirty=Object.keys(formValues).length>0;notice='Web seleccionada. Revisa su tienda, caja y operador.';
   });
  }
  if(event.target.matches('[data-tpv-variant-group]')){const next=Number(event.target.value);if(!products.variantGroups?.some(row=>row.id===next)&&next!==0)return;return work(async()=>{await reloadProducts({variantGroupId:next,sortField:'name',sortDirection:'asc',page:0});variantGroupId=next;catalogueSort={field:'name',direction:'asc'};productPage=0;});}
  if(event.target.matches('[data-tpv-catalogue-sort]')){const [field,direction]=event.target.value.split(':');if(!['name','stock','price','createdAt'].includes(field)||!['asc','desc'].includes(direction))return;saveCataloguePref('catalogue-sort',`${field}:${direction}`);catalogueSort={field,direction};productPage=0;if(tab==='sale'&&!variantProduct)return reloadCatalogueFast().then(()=>scheduleCatalogueRefresh());return work(async()=>{await reloadProducts();scheduleCatalogueRefresh();});}
  if(event.target.matches('[data-tpv-variant-order]')){const [field,direction]=event.target.value.split(':');if(!['name','stock','price','reference'].includes(field)||!['asc','desc'].includes(direction))return;return work(async()=>{await reloadProducts({sortField:field,sortDirection:direction,page:0});catalogueSort={field,direction};productPage=0;scheduleCatalogueRefresh();});}
  if(event.target.matches('[data-tpv-view]')){if(variantProduct)variantView=event.target.value;else{catalogueView=event.target.value;saveCataloguePref('catalogue-view',catalogueView);}render();return;}
  if(event.target.matches('[data-tpv-disabled-stock]')){if(tab!=='stock'||!canReceiveStock())return;const value=event.target.checked;saveCatalogueToggle('include-disabled-stock',value);searchRevision++;clearTimeout(searchTimer);return work(async()=>{includeDisabledStock=value;products=[];variantProduct=0;variantGroupId=0;productPage=0;await reloadProducts();});}
  if(event.target.matches('[data-tpv-include-inactive]')){if(tab!=='sale')return;const value=event.target.checked;saveCatalogueToggle('include-inactive',value);searchRevision++;clearTimeout(searchTimer);return work(async()=>{includeInactiveCatalogue=value;products=[];variantProduct=0;variantGroupId=0;productPage=0;await reloadProducts();});}
  if(event.target.matches('[data-tpv-group-variants]')){if(tab!=='sale')return;const value=event.target.checked?'selector':'expanded';saveCataloguePref('variant-grouping',value);searchRevision++;clearTimeout(searchTimer);displayOptions={...displayOptions,variantGrouping:value};variantProduct=0;variantGroupId=0;productPage=0;return reloadCatalogueFast();}
  if(event.target.matches('[data-tpv-include-out-of-stock]')){if(tab!=='sale')return;const value=event.target.checked;saveCatalogueToggle('include-out-of-stock',value);searchRevision++;clearTimeout(searchTimer);return work(async()=>{catalogueOptions={...catalogueOptions,hideUnavailable:!value};products=[];variantProduct=0;variantGroupId=0;productPage=0;await reloadProducts();});}
  if(event.target.matches('[data-tpv-category]')){categoryId=Number(event.target.value);productPage=0;variantProduct=0;if(tab==='sale')return reloadCatalogueFast();products=[];return work(reloadProducts);}
  const batchForm=event.target.closest('[data-tpv-access-batch-form]');if(batchForm){if(event.type==='change'&&accessBatch.filter(event.target)){render();return;}accessBatch.capture(batchForm);return;}
  if(accessPanel.input(event.target))return;
  if(event.target.hasAttribute('data-tpv-customer-position'))changeCustomerFieldPosition(event.target);
  rememberForm(event.target);
  if(event.target.closest('[data-tpv-form="customer-settings"]')&&(event.target.hasAttribute('data-tpv-customer-position')||/^(customerFields|addressFields)-.*-visible$/.test(event.target.name))){render();return;}
  if(event.target.closest('[data-tpv-form="ticket"]'))reflectLineTotals();
  if(event.target.hasAttribute('data-tpv-client-country'))return work(()=>customers.change(event.target));
  if(event.target.matches('[data-tpv-config-store]')){if(formValues.configure)delete formValues.configure.drawer;render();return;}
  if(event.target.dataset.tpvLineKind&&!payment&&can('edit')){const line=lines.find(l=>l.productId===event.target.dataset.tpvLineKind);
   if(line){line.discountKind=event.target.value;line.discountValue='';render();if(live())void refreshBasketPrices();}return;}
  if(event.target.hasAttribute('data-tpv-ticket-logo')){const file=event.target.files?.[0];if(file)return work(()=>ticketBranding.change(file));return;}
  if(event.target.matches('[data-tpv-settings-store]'))return work(()=>changeSettingsScope(allConfigScope().drawers.find(row=>row.storeId===event.target.value)?.id));
  if(event.target.matches('[data-tpv-settings-drawer]'))return work(()=>changeSettingsScope(event.target.value));
  if(event.target.matches('[data-tpv-daily-store]')&&(!session||central())){const scope=allConfigScope(),store=event.target.value,drawer=scope.drawers.find(d=>d.storeId===store)?.id||'';return switchWorkstationKeepTab(store,drawer);}
  if(event.target.matches('[data-tpv-daily-drawer]')&&(!session||central())){const scope=allConfigScope(),drawerId=event.target.value,drawer=scope.drawers.find(d=>d.id===drawerId),store=drawer?.storeId||session?.storeId||selectedStore||scope.stores[0]?.id||'';return switchWorkstationKeepTab(store,drawerId);}
  if(event.target.matches('[data-tpv-store]')&&!session){const store=event.target.value,drawer=context.drawers.find(d=>d.storeId===store)?.id||'';return changeWorkstation(store,drawer);}
  if(event.target.matches('[data-tpv-drawer]')&&!session)return changeWorkstation(selectedStore||context.stores[0]?.id,event.target.value);
  if(event.target.matches('[data-tpv-method]')){
   reflectPaymentMethod();return;
  }
  if(['firstMethod','externalMethod'].includes(event.target.name)&&event.target.closest('[data-tpv-form="pay"]')){reflectPaymentMethod();return;}
  if(event.target.dataset.tpvQuantity&&!payment&&canSell()){const line=lines.find(l=>l.productId===event.target.dataset.tpvQuantity),value=Number(event.target.value),
   available=products.find(p=>p.id===line?.productId)?.stock??line?.stock;
   if(line&&event.target.value!==''&&Number.isSafeInteger(value)&&value>=(line.minimumQty||1)&&value<=10000&&(value<=available||canExceedStock(line,stockRules))){const changed=line.qty!==value;line.qty=value;failure='';if(live()&&changed)void refreshBasketPrices();}
   else {failure='La cantidad debe ser entera y no superar las existencias disponibles.';event.target.reportValidity();}}
 }
 function input(event){if(!host||busy||!allowed()||mountedActor!==identity())return;
  if(event.target.matches('[data-tpv-form="edit-payment"] select[name="method"]')){const form=event.target.form,isCash=event.target.value==='cash',row=form?.querySelector('[data-tpv-edit-received]');if(row){row.hidden=!isCash;const input=row.querySelector('input');if(input)input.disabled=!isCash;}return;}
  if(event.target.matches('[data-tpv-sound-tone], [data-tpv-sound-volume]')){saveDeviceSound();return;}
  if(event.target.closest('[data-native-checkout]')){nativeCheckout.input(event);return;}
  if(event.target.closest('[data-native-promotion]')){nativePromotion.input(event);return;}
  if(event.target.closest('[data-native-loyalty]')){nativeLoyalty.input(event);return;}
  if(event.target.dataset.tpvInventoryCount){const product=products.find(r=>r.id===event.target.dataset.tpvInventoryCount);if(!product)return;try{inventoryPanel.count(product,event.target.value);event.target.setCustomValidity('');const rows=inventoryPanel.snapshot(),row=rows.find(r=>r.id===product.id),difference=event.target.closest('tr')?.querySelector('[data-inventory-difference]');if(difference)difference.textContent=String(row.count-row.expected);const totals=host.querySelectorAll('.tpv-inventory-summary strong');[rows.length,rows.filter(r=>r.count!==r.expected).length,rows.reduce((n,r)=>n+r.count,0)].forEach((v,i)=>{if(totals[i])totals[i].textContent=String(v);});const save=host.querySelector('[data-tpv-action="inventory-save"]');if(save)save.disabled=false;const list=host.querySelector('.tpv-inventory-counted');if(list)list.innerHTML=rows.map(r=>'<div><strong>'+esc(r.name)+'</strong><span>'+r.expected+' → '+r.count+' <b>'+(r.count-r.expected)+'</b></span></div>').join('');}catch(error){event.target.setCustomValidity(error.message);}return;}

  if(event.target.matches('[data-tpv-settings-search]')){
   const normalize=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es'),terms=normalize(event.target.value).trim().split(/\s+/).filter(Boolean);
   let count=0;host.querySelectorAll('[data-tpv-settings-keywords]').forEach(item=>{item.hidden=!terms.every(term=>normalize(item.dataset.tpvSettingsKeywords).includes(term));if(!item.hidden)count++;});
   const status=host.querySelector('[data-tpv-settings-search-status]');if(status){status.hidden=!terms.length;status.textContent=count?`${count} apartados con coincidencias`:'No hay coincidencias. Prueba otro término.';}return;
  }
  if(barcodePanel.input(event.target))return;
  if(event.target.closest('[data-tpv-barcode-form]'))return;
  if(event.target.name==='note'&&event.target.closest('[data-tpv-form="ticket"]')){try{if(saleNote(event.target.value)&&failure==='Añade la nota interna antes de calcular el cobro.'){failure='';host.querySelector('.tpv-workarea>.note.bad')?.remove();}}catch{}}
  if(updateCashCount(event.target)){rememberForm(event.target);reflectTender();return;}
  if(['opening','received','counted'].includes(event.target.name))clearCashCount(event.target.form,event.target.name);
  if(productIntake.input(event.target))return;
  updateReceiptPreview(event.target);
  if(catalogueTable.input(event.target))return;
  if(event.target.matches('[data-tpv-stock-store]'))return work(()=>changeStockStore(event.target.value));
  if(stockIntake.input(event.target)){if(!event.target.matches('[data-tpv-stock-edit],[data-tpv-stock-quantity],[data-tpv-stock-reason]'))render();return;}
  if(event.target.dataset.tpvQuantity&&!payment&&canSell()){
   const target=event.target,line=lines.find(l=>l.productId===target.dataset.tpvQuantity),qty=Number(target.value),
    available=products.find(p=>p.id===line?.productId)?.stock??line?.stock,
    valid=line&&target.value!==''&&Number.isSafeInteger(qty)&&qty>=(line.minimumQty||1)&&qty<=10000&&(qty<=available||canExceedStock(line,stockRules));
   target.setCustomValidity(valid?'':'Indica unidades enteras dentro del stock disponible.');
   if(valid){line.qty=qty;if(live())void refreshBasketPrices();else reflectLineTotals();}
   return;
  }
  if(event.target.hasAttribute('data-tpv-quick-received')){quickReceived=event.target.value;reflectQuickCash();return;}
  if(event.target.closest('[data-tpv-client-form]')){customers.input(event.target.form);return;}
  if(event.target.dataset.tpvLineValue&&!payment&&can('edit')){const line=lines.find(l=>l.productId===event.target.dataset.tpvLineValue);if(line){line.discountValue=event.target.value;reflectLineTotals();}return;}
  const batchForm=event.target.closest('[data-tpv-access-batch-form]');if(batchForm){if(event.type==='change'&&accessBatch.filter(event.target)){render();return;}accessBatch.capture(batchForm);return;}
  if(accessPanel.input(event.target))return;
  if(!event.target.matches('[data-tpv-search]')){
   const payForm=event.target.closest('[data-tpv-form="pay"]');
   if(payForm&&payForm.elements.method?.value==='mixed'){
    if(event.target.name==='secondAmount'){
     const v=event.target.value.trim();let nextFirst='';
     if(v){try{const c=inputCents(v);if(c>0&&c<payment.totalCents)nextFirst=((payment.totalCents-c)/100).toFixed(2).replace('.',',');}catch{}}
     if(payForm.elements.firstAmount)payForm.elements.firstAmount.value=nextFirst;
    }
    const firstIsCash=payForm.elements.firstMethod?.value==='cash',secondIsCash=payForm.elements.externalMethod?.value==='cash';
    if(['firstAmount','secondAmount'].includes(event.target.name)&&(firstIsCash||secondIsCash)&&(mixedReceivedAuto||payForm.elements.received.value.trim()==='')){
     try{const c=inputCents(payForm.elements.firstAmount?.value||'');
      if(c>0&&c<payment.totalCents){payForm.elements.received.value=((firstIsCash?c:payment.totalCents-c)/100).toFixed(2).replace('.',',');mixedReceivedAuto=true;}
     }catch{}
    }
    else if(event.target.name==='received'){mixedReceivedAuto=false;}
   }
   rememberForm(event.target);if(event.target.closest('[data-tpv-form="ticket"]'))reflectLineTotals();if(payForm){if(['firstAmount','secondAmount'].includes(event.target.name))reflectPaymentMethod();else reflectTender();}return;
  }search=event.target.value;productPage=0;variantProduct=0;clearTimeout(searchTimer);
  const run=generation,request=++searchRevision,query=search,currentTab=tab,inventoryQuery=inventoryCatalogueQuery();searchTimer=setTimeout(async()=>{try{const found=await catalogueSource().searchProducts({...(catalogueSession()?.id?{sessionId:catalogueSession().id}:{}),search:query,pageSize:cataloguePageSize,categoryId:query.trim()?0:categoryId,sortField:catalogueSort.field,sortDirection:catalogueSort.direction,searchFields:searchOptions.fields,catalogueFilters:currentCatalogueFilters(),groupVariants:displayOptions.variantGrouping!=='expanded',...inventoryQuery});
   if(run!==generation||request!==searchRevision||busy||tab!==currentTab||!['sale','stock','inventory'].includes(tab))return;
   products=found;scheduleCatalogueRefresh();
   updateCatalogueDom({keepControls:true});
  }catch(error){if(run===generation&&request===searchRevision){failure=error.message;render();}}},(central()||live())?80:260);}
 function switchWorkstationKeepTab(store,drawerId){
  const scope=allConfigScope(),drawer=scope.drawers.find(d=>d.id===drawerId&&d.storeId===store)||scope.drawers.find(d=>d.id===drawerId);
  if(!drawer)return;
  if(drawer.__mode&&(drawer.__mode!==(live()?'live':'central')))return work(()=>openDirectWorkstation(drawer.__mode,drawer.storeId,drawer.id,{keepTab:true}));
  return changeWorkstation(drawer.storeId,drawer.id,{keepTab:true});
 }
 function changeWorkstation(store,drawer,{keepTab=false}={}){
  if(live()||central())return work(async()=>{
   if(central()){
    if(hasDraft())throw Error('Termina o aparca el ticket y guarda los cambios antes de cambiar de caja.');
    context=await adapter.context();
    if(!context.drawers.some(d=>d.id===drawer&&d.storeId===store))throw Error('Ya no tienes acceso a esa caja.');
    const nextSession=context.sessions.find(s=>s.drawerId===drawer&&s.status==='open')||null;
    if(nextSession)await adapter.selectSession(nextSession);else await adapter.selectWorkstation({storeId:store,drawerId:drawer});
    session=nextSession;selectedStore=store;selectedDrawer=drawer;centralSettingsDrawerId=drawer;closedSessionTarget=null;cashRecoveryOnly=false;delete formValues.open;
    products=[];categories=[];receipt=null;documentPreview=null;summary=null;reports.reset();if(!keepTab)tab='sale';notice='';
    await loadWorkspacePreferences();
    if(tab==='history'){history=session?await adapter.history({sessionId:session.id}):await adapter.history();orderLookup='';orderDateFrom='';orderDateTo='';notice=session?'':'Historial: últimos 100 pedidos confirmados de esta tienda.';focusOrderLookup=true;void ensureHistoryCatalog();}
    else if(tab==='session'&&session)await loadSessionSummary();
    else if(session&&tab==='sale')await reloadProducts();
    return;
   }
   if(formValues['customer-settings']&&!await askCurrent('¿Cambiar de caja y descartar los cambios de clientes sin guardar?'))return;
   if(formValues['payment-settings']&&!await askCurrent('¿Cambiar de caja y descartar los cambios de medios de cobro sin guardar?'))return;
   if(signaturePanel.hasDraft())throw Error('Guarda, recupera o cancela la firma actual antes de cambiar de caja.');
   await adapter.selectWorkstation({storeId:store,drawerId:drawer});
   signaturePanel.reset();if(tab==='signature')tab='sale';
   selectedStore=store;selectedDrawer=drawer;reports.reset();
   delete formValues['customer-settings'];delete formValues['payment-settings'];formDirty=Object.keys(formValues).length>0;
   await loadWorkspacePreferences();
   if(tab==='history'){history=session?await adapter.history({sessionId:session.id}):await adapter.orders();orderLookup='';orderDateFrom='';orderDateTo='';notice=session?'':'Historial: últimos 100 pedidos confirmados de esta tienda.';focusOrderLookup=true;void ensureHistoryCatalog();}
  });
  selectedStore=store;selectedDrawer=drawer;reports.reset();render();
 }
 function fitActionsMenu(){
  const details=host?.querySelector('.tpv-actions');if(!details?.open)return;
  const panel=details.querySelector(':scope > div'),anchor=details.querySelector('summary').getBoundingClientRect(),bounds=host.getBoundingClientRect();
  const below=Math.min(window.innerHeight,bounds.bottom)-anchor.bottom,above=anchor.top-Math.max(0,bounds.top),up=below<160&&above>below;
  panel.style.top=up?'auto':'100%';panel.style.bottom=up?'100%':'auto';panel.style.maxHeight=Math.max(44,Math.min(480,(up?above:below)-12))+'px';
 }
 let lastTpvHeight='';
 function sizeWorkspace(){if(host){const next=Math.max(360,window.innerHeight-Math.max(0,host.getBoundingClientRect().top)-12)+'px';if(next!==lastTpvHeight){lastTpvHeight=next;host.style.setProperty('--tpv-height',next);}fitActionsMenu();}}
 let zoomEl=null,thumbZoom=null;
 const hideZoom=()=>{if(zoomEl)zoomEl.hidden=true;if(thumbZoom){thumbZoom.remove();thumbZoom=null;}};
 function onZoomOver(event){
  if(event.pointerType==='touch'||!['sale','stock','inventory'].includes(tab)||event.target?.closest?.('.tpv-product-info-button')){hideZoom();return;}
  const card=event.target?.closest?.('.tpv-catalogue-card');
  const img=event.target?.closest?.('.tpv-line-thumb')||(event.target?.closest?.('.tpv-catalogue-card .tpv-product')?card?.querySelector?.('img'):null);
  if(!img||!img.src||typeof document==='undefined'||!document.body)return;
  if(!zoomEl){zoomEl=document.createElement('div');zoomEl.className='tpv-img-zoom-pop';zoomEl.innerHTML='<img alt="" referrerpolicy="no-referrer">';document.body.append(zoomEl);}
  const preview=zoomEl.querySelector('img');if(preview)preview.src=img.src;
  const anchor=card?card.getBoundingClientRect():img.getBoundingClientRect(),size=260,rightSpace=window.innerWidth-anchor.right-16;
  zoomEl.style.left=(rightSpace>=size?anchor.right+14:Math.max(12,anchor.left-size-14))+'px';
  zoomEl.style.top=Math.max(12,Math.min(window.innerHeight-size-12,anchor.top-20))+'px';
  zoomEl.hidden=false;
 }
 function onZoomOut(event){const leaving=event.target?.closest?.('.tpv-line-thumb, .tpv-catalogue-card .tpv-product');if(leaving&&!leaving.contains?.(event.relatedTarget))hideZoom();}
 function dispose(){lastTpvHeight='';onlineSyncRun=null;hideZoom();if(zoomEl){zoomEl.remove();zoomEl=null;}closedSessionTarget=null;cashRecoveryOnly=false;stockDestination=null;stockOriginalCategories=null;receiptPreviewSource=null;displayedVoucher=null;productInfo=null;orderDetail=null;businessInvoiceDoc=null;closeConfirmState=null;pendingExchange=null;orderWatch.stop();orderNotices=orderNoticeOptions();orderNoticeRevision=0;nativeCheckout.reset();nativePromotion.reset();nativeLoyalty.reset();centralSettingsDrawerId='';generalSetup.dispose();receiptSetup.dispose();cashSetup.dispose();paymentSetup.dispose();permissionsSetup.dispose();Object.values(ownedSetups).forEach(panel=>panel.dispose());taxGroupPicker.cancel();taxRules=taxPreference();ticketBranding.reset();settingsDrawerId='';settingsAdapter=null;saleCatalogueBeforeSettings=null;workstationOpen=false;basketPriceRevision++;basketPreview=null;clearTimeout(basketPriceTimer);catalogueBackground.stop();keepWarm.stop();clearTimeout(onlineSyncTimer);onlineSyncTimer=null;onlineSyncRequested=false;offlinePanel.reset();signaturePanel.reset();barcodePanel.reset();operatorPicker.cancel();passwordPrompt.cancel();quantityPicker.cancel();lineNameEditor.cancel();customerScreen.close();accessBatch.reset();accessPanel.reset();productIntake.reset();if(audioFeedback){void audioFeedback.close().catch(()=>{});audioFeedback=null;}clearTimeout(paymentReminderTimer);paymentReminderTimer=null;paymentReminderKey='';generation++;searchRevision++;clearTimeout(searchTimer);clearTimeout(catalogueRefreshTimer);abort?.abort();catalogueTable.dispose();host=null;busy=false;scanQueue=[];scanning=false;mobilePane='catalogue';}
 return {mount(root){dispose();host=root;mountedActor=identity();
   budgetPending=false;
   includeDisabledStock=getCatalogueToggle('include-disabled-stock',false);includeInactiveCatalogue=getCatalogueToggle('include-inactive',false);
   stockIntake.reset();inventoryPanel.reset();
   catalogueTable.setColumns();catalogueSort={field:'name',direction:'asc'};variantGroupId=0;variantProductName='';variantView='';parentCatalogueSort=null;
   checkoutStyle={...CHECKOUT_DEFAULTS};operatorRules={switchEnabled:true,revision:0,requireAtCheckout:false};cashVisibilityRules={hideSummary:false};drawerPayments=null;customMenuLinks=[];returnRules={allowPartial:true};signatureRules=signatureOptions();orderLookup='';orderDateFrom='';orderDateTo='';focusOrderLookup=false;webHistory=false;stockRules=stockPolicy();priceRules=lineOptions();parkingRules=parkingOptions();displayOptions=displayPreferences();searchOptions=searchPreferences();catalogueOptions=cataloguePreferences();receiptStyle=receiptOptions();cashStyle=cashOptions();customerScreenOptions=customerDisplayOptions();incidentForm=false;categories=[];categoryId=0;initialCategoryId=0;catalogueView='grid';adapter=null;context=null;session=null;lines=[];quickReceived='';receipt=null;payment=null;notice='';failure='';tab='sale';returnForm=null;paymentValues={};
   formValues={};formDirty=false;selectedStore='';selectedDrawer='';search='';products=[];history=[];summary=null;setup=null;productPage=0;variantProduct=0;stockProduct=null;configuration=null;configurationId=null;documentPreview=null;selectedCustomer=null;customers.reset();reports.reset();parked=[];draftInfo=null;budgetPage={items:[],hasMore:false};selectedBudget=null;budgetEditing=false;budgetQuery='';pendingExchange=null;exchangeCredit=null;
   if(!allowed()){host.innerHTML='<p role="alert">Necesitas acceso a Ventas y Cajas para usar TotusTPV.</p>';return;}
   abort=new AbortController();document.addEventListener('pointerdown',event=>{outsideClose(event,host,{busy:()=>busy});},{signal:abort.signal});for(const [type,handler] of [['click',click],['submit',submit],['change',change],['input',input],['keydown',keydown],['pointerover',onZoomOver],['pointerout',onZoomOut],['pointerleave',hideZoom],['pointerdown',hideZoom]])
   host.addEventListener(type,handler,{signal:abort.signal});
   let scanBuffer='',lastScanKeyAt=0;
   document.addEventListener('keydown',event=>{
    if(!host||!allowed()||mountedActor!==identity()||!session||workstationOpen||!['sale','stock','inventory'].includes(tab))return;
    if(tab==='sale'&&(payment||returnForm||!canSell())||tab==='stock'&&!canReceiveStock()||tab==='inventory'&&!canInventory())return;
    if(host.ownerDocument.querySelector('dialog[open]')||event.ctrlKey||event.metaKey||event.altKey)return;
    const target=event.target;
    if(target?.matches?.('input,textarea,select,[contenteditable]')||target?.isContentEditable){scanBuffer='';return;}
    const now=Date.now();
    if(event.key==='Enter'){
     const value=scanBuffer.trim();scanBuffer='';
     if(value.length>=3&&now-lastScanKeyAt<=250){
      lastScanKeyAt=0;event.preventDefault();event.stopPropagation();
      if(tab==='sale'&&receipt?.status==='confirmed'){receipt=null;lines=[];quickReceived='';search='';payment=null;documentPreview=null;selectedCustomer=null;customers.reset();delete formValues.ticket;formDirty=Object.keys(formValues).length>0;}
      if(tab==='sale'&&receipt)return;
      if(displayOptions.beepOnAdd&&tab!=='inventory')void prepareAudio();
      clearTimeout(searchTimer);searchRevision++;scanQueue.push({value,tab,generation,fromSearch:false});
      if(!busy&&!scanning)void drainScans();
     }
     return;
    }
    if(event.key.length===1){
     if(now-lastScanKeyAt>120)scanBuffer='';
     scanBuffer+=event.key;lastScanKeyAt=now;
    }
   },{signal:abort.signal,capture:true});
   host.addEventListener('error',e=>{const img=e.target;if(img?.tagName!=='IMG'||!img.closest?.('.tpv-product'))return;const alt=img.dataset.fallbackSrc;if(alt){img.removeAttribute('data-fallback-src');img.src=alt;return;}const box=host.ownerDocument.createElement('div');box.className='tpv-product-placeholder';box.innerHTML=productIcon;img.replaceWith(box);},{signal:abort.signal,capture:true});
   if(typeof ResizeObserver==='function'&&host.parentElement){const ro=new ResizeObserver(()=>sizeWorkspace());ro.observe(host.parentElement);abort.signal.addEventListener('abort',()=>ro.disconnect(),{once:true});}
   host.addEventListener('mouseover',e=>{if(!['sale','stock','inventory'].includes(tab))return;const img=e.target.closest?.('img.tpv-line-thumb');if(!img)return;hideZoom();thumbZoom=document.createElement('div');thumbZoom.className='tpv-thumb-zoom';thumbZoom.innerHTML=`<img src="${esc(img.src)}" alt="">`;const r=img.getBoundingClientRect();thumbZoom.style.left=Math.min(window.innerWidth-210,Math.max(8,r.right+10))+'px';thumbZoom.style.top=Math.min(window.innerHeight-210,Math.max(8,r.top-20))+'px';document.body.append(thumbZoom);},{signal:abort.signal});
   host.addEventListener('mouseout',e=>{const img=e.target.closest?.('img.tpv-line-thumb');if(img&&!img.contains?.(e.relatedTarget))hideZoom();},{signal:abort.signal});window.addEventListener('scroll',hideZoom,{signal:abort.signal,capture:true});window.addEventListener('blur',hideZoom,{signal:abort.signal});window.addEventListener('online',()=>{onlineSyncRequested=true;syncAfterReconnect();},{signal:abort.signal});window.addEventListener('pagehide',()=>customerScreen.close(),{signal:abort.signal});window.addEventListener('resize',sizeWorkspace,{signal:abort.signal});document.addEventListener('fullscreenchange',()=>{sizeWorkspace();const fsBtn=host?.querySelector('.tpv-header-actions [data-tpv-action="fullscreen"]');if(fsBtn)fsBtn.textContent=document.fullscreenElement===host?'Salir pantalla completa':'Pantalla completa';},{signal:abort.signal});render();if(referencePreview)void work(async()=>{adapter=bindPractice();context=await adapter.context();await ticketBranding.open(context.drawers[0],false);categories=await adapter.categories();session=context.sessions.find(s=>s.status==='open')||await adapter.openSession({storeId:context.stores[0].id,drawerId:context.drawers[0].id,openingCents:0});selectedStore=session.storeId;selectedDrawer=session.drawerId;categoryId=visibleCategories().some(row=>row.id===initialCategoryId)?initialCategoryId:0;await reloadProducts();});else if(pendingSessionTarget){const target=pendingSessionTarget;pendingSessionTarget=null;void work(()=>openExactSessionTarget(target));}else if(openAccessOnMount&&generalSetupInvoke&&canAssign()){openAccessOnMount=false;void work(()=>openSettingsFromEntry('Permisos'));}else if(autoOpen&&createLiveAdapter)void work(()=>openLive(false));else if(createLiveAdapter||createCentralLocalAdapter)void loadEntryChoices();},dispose,
  selectAccessSettings(){openAccessOnMount=true;},
  openSessionTarget(target){pendingSessionTarget=target?{...target}:null;if(host&&host.isConnected&&pendingSessionTarget){const next=pendingSessionTarget;pendingSessionTarget=null;void work(()=>openExactSessionTarget(next));}},
   hasDraft,requestLeave};
}