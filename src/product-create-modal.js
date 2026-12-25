import {esc} from './utils.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {WEBSITE_CHOICES} from './website-registry.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {normalizeProductImage} from './productos-image-editor.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {renderImportReview,reviewDefaults,applyImportReview} from './product-import-review.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {hasExplicitParentBaseNet,productReviewFields,resolveInitialProductStock,resolveVariantSaveCostNet,saveCentralProduct} from './central-product-save.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {centralParentEan} from './central-product-adapter.js?v=757f64b8ac611b2880445f544a03de7defa8576e';
import {grossFromNet,marginPercent,netFromGross} from './calculations.js?v=757f64b8ac611b2880445f544a03de7defa8576e';

const h = value => esc(String(value ?? ''));
const pendingImagesByProduct = new Map();

const stripPrestashopWatermark = url => String(url || '').trim().replace(
  /-(?:large_default|home_default|thickbox_default|medium_default|small_default|cart_default)(?=\/|$)/gi,
  ''
);

const slugify = text => String(text || '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 128);

const round2 = n => Math.round((Number(n) || 0) * 100) / 100;
const toNum = v => {
  const n = Number(String(v ?? '').replace(',', '.').trim());
  return Number.isFinite(n) ? n : 0;
};

const locStr = v => {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) {
    const es = v.find(x => String(x?.id ?? x?.language_id ?? '') === '2') || v[0];
    return locStr(es?.value ?? es ?? '');
  }
  if (typeof v === 'object') {
    if (Array.isArray(v.language)) return locStr(v.language);
    if ('value' in v) return locStr(v.value);
  }
  return '';
};

function ensureModalStyles() {
  if (document.getElementById('totus-odoo-product-modal-css')) return;
  const link = document.createElement('link');
  link.id = 'totus-odoo-product-modal-css';
  link.rel = 'stylesheet';
  const moduleUrl = new URL(import.meta.url);
  const stylesheet = new URL('./product-create-modal.css', moduleUrl);
  stylesheet.search = moduleUrl.search;
  link.href = stylesheet.href;
  document.head.append(link);
}

/**
 * Monta la Súper Tarjeta estilo Odoo en un contenedor (modal o vista inline de #tab-ficha).
 */
function mountOdooCard(container, options = {}) {
  const {
    stores = [],
    defaultStore = '',
    initialProduct = null,
    initialDraft = null,
    inlineDraft = null,
    rpc,
    importSupplierUrl = null,
    readRemoteImage = null,
    startImport = false,
    startPrices = false,
    startTab = '',
    initialImportUrl = '',
    onImportReview = null,
    catalogLookup = null,
    metaLookup = null,
    onSaved = async () => {},
    onPublish = null,
    onPullNow = null,
    onOpenShop = null,
    onOpenPrestashop = null,
    onClose = null,
    onBack = null,
    isModal = true,
    initialStatus = '',
    initialStatusKind = ''
  } = options;
  const listeners = new AbortController();
  ensureModalStyles();

  const availableStores = (stores || []).filter(s => s && s.key);
  const firstStore = availableStores.find(s => s.key === defaultStore)?.key || availableStores[0]?.key || '';

  const review = initialProduct ? {} : productReviewFields(initialDraft);
  const initDetails = initialProduct?.details || review;
  const initRaw = initDetails.sourceData || {};
  const initName = locStr(initialProduct?.name || initRaw.name || review.name || '');
  const initRef = initialProduct?.sku || initialProduct?.reference || review.reference || '';
  const initCatalogue = Array.isArray(initialProduct?.catalogue) ? initialProduct.catalogue : [];
  const initCatBase = initCatalogue.find(c => !c.variant_id && Number(c.price_cents) > 0) || initCatalogue.find(c => Number(c.price_cents) > 0) || null;
  const initTaxPct = review.taxBasisPoints!==undefined
    ? review.taxBasisPoints / 100
    : initialProduct?.__taxBasisPoints != null
    ? initialProduct.__taxBasisPoints / 100
    : (initCatBase && Number.isFinite(Number(initCatBase.tax_basis_points)) && Number(initCatBase.tax_basis_points) > 0 ? Number(initCatBase.tax_basis_points) / 100 : 21);
  const rawBaseNet = initDetails.basePriceNet ?? initRaw.price;
  // En fichas con variantes que usan PVP padre 0 € intencionado, conservar 0 en vez de caer al PVP de variante.
  const hasRawBaseNet = hasExplicitParentBaseNet(initialProduct, rawBaseNet);
  // El precio nunca debe quedar a 0 por no haber leído la ficha: se recurre al PVP de Central y, si falta, al del catálogo.
  const initFallbackGross = review.priceCents!==undefined
    ? review.priceCents / 100
    : initialProduct?.current_pvp != null && Number(initialProduct.current_pvp) > 0
    ? round2(initialProduct.current_pvp)
    : (initialProduct?.__grossCents != null && Number(initialProduct.__grossCents) > 0
      ? round2(initialProduct.__grossCents / 100)
      : (initCatBase ? round2(Number(initCatBase.price_cents) / 100) : 0));
  const initNet = hasRawBaseNet
    ? Number(Number(rawBaseNet).toFixed(6))
    : (initFallbackGross > 0 ? netFromGross(initFallbackGross,initTaxPct) : 0);
  const initGross = hasRawBaseNet
    ? round2(grossFromNet(initNet,initTaxPct))
    : initFallbackGross;
  const initCost = toNum(initDetails.wholesalePrice ?? initDetails.suppliers?.[0]?.costNet ?? initialProduct?.wholesale_price ?? initRaw.wholesale_price ?? 0);

  const resolveModalImages = (detailsObj, fallbackName, storeKey, websiteKey) => {
    const det = detailsObj || {};
    const siteObj = WEBSITE_CHOICES.find(s =>
      s.key === storeKey || s.business_id === storeKey || s.key === websiteKey
    ) || availableStores.find(s =>
      s.key === storeKey || s.business_id === storeKey || s.key === websiteKey
    );
    const origin = siteObj?.origin || '';
    const coverId = String(det.sourceData?.id_default_image || '');
    const fromDetails = Array.isArray(det.images) ? det.images : [];
    const fromAssoc = Array.isArray(det.sourceData?.associations?.images) ? det.sourceData.associations.images : [];
    const mergedList = [...fromDetails];
    const knownIds = new Set(fromDetails.map(x => String(x?.id || '')).filter(Boolean));
    for (const a of fromAssoc) {
      const aid = String(a?.id || '');
      if (aid && !knownIds.has(aid)) {
        knownIds.add(aid);
        mergedList.push(a);
      }
    }
    const rawList = mergedList.length ? mergedList : fromAssoc;
    const mapped = rawList.map((img, i) => {
      if (typeof img === 'string') {
        return { url: img, name: `imagen-${i + 1}.png`, legend: String(fallbackName || '').slice(0, 128), isCover: i === 0 };
      }
      const directUrl = img.url || img.src || '';
      const iid = String(img.id || '');
      const resolvedUrl = directUrl || (/^[1-9]\d{0,14}$/.test(iid) && origin ? `${origin}/${iid}-home_default/product.jpg` : '');
      return {
        id: iid || undefined,
        url: resolvedUrl,
        name: img.name || (iid ? `prestashop-${iid}.jpg` : `imagen-${i + 1}.png`),
        legend: img.legend || img.alt || String(fallbackName || '').slice(0, 128),
        isCover: coverId ? iid === coverId : (img.isCover ?? i === 0)
      };
    }).filter(item => item.url);
    if (mapped.length) return mapped;
    if (Array.isArray(det.imageUrls) && det.imageUrls.length) {
      return det.imageUrls.map((u, i) => ({
        url: String(u),
        name: `imagen-${i + 1}.png`,
        legend: String(fallbackName || '').slice(0, 128),
        isCover: i === 0
      }));
    }
    return [];
  };

  const startsAsDraft = Boolean(initialProduct?.is_draft || initDetails.draftOnly || (!initialProduct && initialDraft));
  const state = {
    tab: startTab || (startImport && typeof importSupplierUrl === 'function' ? 'import' : startPrices ? 'prices' : 'general'),
    editingVariantIndex: null,
    busy: false,
    syncDirection: '',
    importUrl: initialImportUrl || '',
    status: initialStatus,
    statusKind: initialStatusKind,
    selectedStores: new Set(firstStore && !startsAsDraft ? [firstStore] : []),
    activeStoreTab: firstStore,
    initialStore: initialProduct?.id ? firstStore : '',
    variantIdByStore: {},
    metaByStore: new Map(),
    relatedNames: new Map(),
    relatedQuery: '',
    relatedResults: [],
    relatedSearchStatus: 'idle',
    productIdByStore: initialProduct?.id && firstStore ? { [firstStore]: initialProduct.id } : {},
    expectedRevisionByStore: initialProduct?.updated_at && firstStore ? { [firstStore]: initialProduct.updated_at } : {},
    catalogueRevisionsByStore: Array.isArray(initialProduct?.catalogue) && firstStore
      ? { [firstStore]: Object.fromEntries(initialProduct.catalogue.map(c => [String(c.id), c.revision])) }
      : {},

    // Campos comunes / base
    name: initName,
    reference: initRef,
    ean: ((initialProduct?.variants?.length || 0) > 0 || initialProduct?.product_type === 'variants') ? '' : (initialProduct ? centralParentEan(initialProduct, initRaw) : (initDetails.productEan || initDetails.ean || '')),
    mpn: initDetails.mpn || '',
    upc: initDetails.upc || '',
    isbn: initDetails.isbn || '',
    productType: ((initialProduct?.variants?.length || 0) > 0 || initialProduct?.product_type === 'variants') ? 'variants' : 'simple',
    active: initialProduct
      ? (initCatalogue.length
        ? initCatalogue.some(c => c.active)
        : (initDetails.active !== false && String(initRaw.active ?? '1') !== '0'))
      : false,
    availableForOrder: initDetails.availableForOrder !== false,
    showPrice: initDetails.showPrice !== false,
    onlineOnly: Boolean(initDetails.onlineOnly),
    visibility: initDetails.visibility || 'both',
    condition: initDetails.condition || 'new',

    // Precios
    taxPct: initTaxPct,
    priceNet: initNet,
    priceGross: initGross,
    costNet: initCost,
    onSale: Boolean(initDetails.onSale),
    ecotax: toNum(initDetails.ecotax),
    specificPrices: Array.isArray(initDetails.specificPrices) ? initDetails.specificPrices.map(sp => ({ ...sp })) : [],

    // Organización por tienda (por defecto usa la tienda activa)
    brandId: initialProduct?.brand_id || '',
    supplierId: initialProduct?.supplier_id || '',
    taxGroupId: initDetails.taxGroupId || '',
    defaultCategory: String(initDetails.defaultCategory || ''),
    categories: Array.isArray(initDetails.categories) ? initDetails.categories.map(String) : [],

    // Textos y SEO
    descriptionShort: locStr(initDetails.descriptionShort ?? initRaw.description_short),
    description: locStr(initDetails.description ?? initRaw.description),
    metaTitle: locStr(initDetails.metaTitle ?? initRaw.meta_title),
    metaDescription: locStr(initDetails.metaDescription ?? initRaw.meta_description),
    slug: locStr(initDetails.slug ?? initRaw.link_rewrite) || (initName ? slugify(initName) : ''),
    shortIndexTitle: initDetails.shortIndexTitle || '',
    tags: Array.isArray(initDetails.tags) ? [...initDetails.tags] : [],
    tagDraft: '',
    relatedProductIds: Array.isArray(initDetails.relatedProductIds) ? initDetails.relatedProductIds.map(String) : [],

    // Override por tienda adicional (anti-duplicado Google cuando hay 2+ webs)
    perStoreOverrides: {},

    // Variaciones
    variants: Array.isArray(initialProduct?.variants)
      ? (() => {
          const filtered = initialProduct.variants.filter(v => initialProduct.is_draft === true || initDetails.draftOnly === true || v.active !== false || v.source_id != null);
          const defId = String(initDetails.defaultVariantId || '');
          const anyDef = filtered.some(x => x.is_default || (initDetails.variantMeta?.[x.id]||initDetails.variantMeta?.[x.sku])?.isDefault || x.id === defId);
          return filtered.map((v, idx) => {
            const catEntry = Array.isArray(initialProduct?.catalogue)
              ? initialProduct.catalogue.find(c => c.variant_id === v.id)
              : null;
            const meta = initDetails.variantMeta?.[v.id] || initDetails.variantMeta?.[v.sku] || {};
            return {
              id: v.id || null,
              sourceId: v.source_id != null ? String(v.source_id) : '',
              isDefault: anyDef ? (v.id === defId || Boolean(v.is_default) || Boolean(meta.isDefault)) : idx === 0,
              attributesText: v.name || Object.entries(v.attributes || {}).map(([k, val]) => `${k}: ${val}`).join('; '),
              reference: v.sku || '',
              ean: catEntry?.ean || '',
              costNet: toNum(v.cost_net),
              impactNet: (() => {
                if (meta.priceImpact !== undefined && meta.priceImpact !== null && meta.priceImpact !== '' && Number.isFinite(Number(meta.priceImpact))) {
                  return Number(Number(meta.priceImpact).toFixed(6));
                }
                if (!catEntry || !Number.isFinite(Number(catEntry.price_cents))) return 0;
                const baseCents = Math.round(initGross * 100);
                if (Number(catEntry.price_cents) === baseCents) return 0;
                const rawBaseNet = netFromGross(initGross,initTaxPct);
                const diff = netFromGross(Number(catEntry.price_cents) / 100,initTaxPct) - rawBaseNet;
                return Math.abs(diff) < 0.0005 ? 0 : Number(diff.toFixed(6));
              })(),
              weight: toNum(meta.weightImpact ?? v.weight_impact ?? 0),
              minimalQuantity: Math.max(1, Math.round(toNum(meta.minimalQuantity ?? 1))),
              upc: String(meta.upc || ''),
              isbn: String(meta.isbn || ''),
              mpn: String(meta.mpn || ''),
              ecotax: toNum(meta.ecotax || 0),
              stock: Number.isFinite(Number(catEntry?.stock)) ? Number(catEntry.stock) : 0,
              imageId: String(v.image_id || initDetails.variantImages?.[v.id] || initDetails.variantImages?.[v.sku] || ''),
              imageIndex: ''
            };
          });
        })()
      : [],

    // Galería
    removeBackground: true,
    images: (() => {
      const pendingKey = initialProduct?.id ? `${firstStore}|${initialProduct.id}` : '';
      const pendingImgs = pendingKey ? pendingImagesByProduct.get(pendingKey) : null;
      if (Array.isArray(pendingImgs) && pendingImgs.length) {
        return pendingImgs.map(x => ({ ...x }));
      }
      return resolveModalImages(initDetails, initName, firstStore, initialProduct?.source_website);
    })(),
    imageUrlDraft: '',

    // Proveedores múltiples
    suppliers: Array.isArray(initDetails.suppliers) && initDetails.suppliers.length
      ? initDetails.suppliers.map(s => ({
          supplierId: s.supplierId || initialProduct?.supplier_id || '',
          reference: s.reference || '',
          costNet: toNum(s.costNet),
          currency: s.currency || 'EUR'
        }))
      : (initialProduct?.supplier_id ? [{ supplierId: initialProduct.supplier_id, reference: '', costNet: initCost, currency: 'EUR' }] : []),

    // Transporte y stock
    weight: toNum(initDetails.weight),
    width: toNum(initDetails.width),
    height: toNum(initDetails.height),
    depth: toNum(initDetails.depth),
    additionalShippingCost: toNum(initDetails.additionalShippingCost),
    additionalDeliveryTimes: String(initDetails.additionalDeliveryTimes ?? '1'),
    deliveryInStock: initDetails.deliveryInStock || '',
    deliveryOutStock: initDetails.deliveryOutStock || '',
    stock: resolveInitialProductStock(initialProduct, initDetails),
    minimalQuantity: Math.max(1, Number(initDetails.minimalQuantity) || 1),
    lowStockThreshold: String(initDetails.lowStockThreshold ?? ''),
    lowStockAlert: Boolean(initDetails.lowStockAlert),
    outOfStock: String(initDetails.outOfStock ?? '2'),
    availableNow: initDetails.availableNow || '',
    availableLater: initDetails.availableLater || '',
    availableDate: initDetails.availableDate || '',
    location: initDetails.location || '',
    redirectType: initDetails.redirectType || '404',
    redirectTargetId: String(initDetails.redirectTargetId || '0'),
    notes: initialProduct?.notes || '',
    isDraft: startsAsDraft,
    importHintCost: '',
    importHintImpacts: '',
    impactAttrGroup: '',
    impactAttrValue: '',
    impactAttrAmount: '',
    importHintPrice: '',
    importHintAmount: '',
    importRefUsed: null,
    importNotes: '',
    importReview: null,
    pendingUrlImport: null,
    importPicks: {},
    importReferenceId: '',
    importPriceMode: 'max',
    importAppliedId: null,
    importExistingRefs: [],
    importB2bCookie: '',
    removeBackground: true
  };

  const dialog = container;
  // Preserve editable fields across product selection and rendering. Connection
  // metadata and supplier-session credentials stay with the current card.
  const editableFields = [
    'name', 'reference', 'ean', 'mpn', 'upc', 'isbn', 'productType', 'active', 'availableForOrder',
    'showPrice', 'onlineOnly', 'visibility', 'condition', 'taxPct', 'priceNet', 'priceGross', 'costNet',
    'onSale', 'ecotax', 'specificPrices', 'brandId', 'supplierId', 'taxGroupId', 'defaultCategory',
    'categories', 'descriptionShort', 'description', 'metaTitle', 'metaDescription', 'slug',
    'shortIndexTitle', 'tags', 'relatedProductIds', 'perStoreOverrides', 'variants', 'images', 'suppliers',
    'weight', 'width', 'height', 'depth', 'additionalShippingCost', 'additionalDeliveryTimes',
    'deliveryInStock', 'deliveryOutStock', 'stock', 'minimalQuantity', 'lowStockThreshold', 'lowStockAlert',
    'outOfStock', 'availableNow', 'availableLater', 'availableDate', 'location', 'redirectType',
    'redirectTargetId', 'notes'
  ];
  const editableState = () => ({
    ...Object.fromEntries(editableFields.map(key => [key, state[key]])),
    selectedStores: [...state.selectedStores]
  });
  let originalDraft = structuredClone(editableState());
  const changedFields = () => Object.fromEntries(Object.entries(editableState())
    .filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(originalDraft[key])));
  if (!isModal) {
    if (inlineDraft) {
      for (const key of editableFields) if (Object.hasOwn(inlineDraft.fields, key)) state[key] = structuredClone(inlineDraft.fields[key]);
      const permitted = new Set(availableStores.map(item => item.key));
      if (inlineDraft.fields.selectedStores) {
        const selected = inlineDraft.fields.selectedStores.filter(key => permitted.has(key));
        if (selected.length || state.isDraft) state.selectedStores = new Set(selected);
      }
      state.activeStoreTab = state.selectedStores.has(inlineDraft.store) ? inlineDraft.store : [...state.selectedStores][0] || firstStore;
      if (!startPrices) state.tab = inlineDraft.tab;
      state.expectedRevisionByStore = {...state.expectedRevisionByStore, ...inlineDraft.expectedRevisionByStore};
      state.catalogueRevisionsByStore = structuredClone({...state.catalogueRevisionsByStore, ...inlineDraft.catalogueRevisionsByStore});
    }
    dialog.getProductDraft = () => {
      const fields = changedFields();
      return Object.keys(fields).length ? structuredClone({
        fields, store: state.activeStoreTab, tab: state.tab,
        expectedRevisionByStore: state.expectedRevisionByStore, catalogueRevisionsByStore: state.catalogueRevisionsByStore
      }) : null;
    };
    dialog.isProductBusy = () => state.busy;
  }

  const currentStoreMeta = () => state.metaByStore.get(state.activeStoreTab) || { brands: [], suppliers: [], categories: [], taxGroups: [], attributes: [] };

  async function loadStoreMeta(storeId, force = false) {
    if (!storeId || (!force && state.metaByStore.has(storeId)) || (typeof rpc !== 'function' && typeof metaLookup !== 'function')) return;
    try {
      let meta = null;
      if (!force && typeof metaLookup === 'function') {
        try { meta = await metaLookup(storeId); } catch {}
      }
      if (!meta && typeof rpc === 'function') {
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            meta = await rpc('totus_central_product_workspace_meta', { p_store: storeId });
            break;
          } catch (err) {
            if (attempt < 2 && /failed to fetch|networkerror|load failed|fetch failed/i.test(String(err?.message || err || ''))) {
              await new Promise(resolve => setTimeout(resolve, 250 * (attempt + 1)));
              continue;
            }
            if (typeof metaLookup === 'function') {
              try { meta = await metaLookup(storeId); } catch {}
            }
            if (!meta) throw err;
          }
        }
      }
      // Algunas tiendas devuelven el nombre en todos los idiomas de PrestaShop ([{id,value}]):
      // se usa el español (idioma 2 en Hortimatic y NewOldSmok) y, si no está, el primero con texto.
      const plainName = v => {
        if (Array.isArray(v)) {
          const es = v.find(x => String(x?.id) === '2' && String(x?.value || '').trim());
          return String((es || v.find(x => String(x?.value || '').trim()) || {}).value || '');
        }
        if (v && typeof v === 'object') return String(v.value ?? v.es ?? '');
        return String(v ?? '');
      };
      const rawCategories = (Array.isArray(meta?.categories) ? meta.categories : []).map(c => ({ ...c, name: plainName(c?.name) }));
      // "Inicio" (categoría raíz de la tienda, id 2) debe poder elegirse siempre.
      const hasInicio = rawCategories.some(c => /^inicio$/i.test(String(c?.name || '').trim()));
      const categories = hasInicio || !meta?.website ? rawCategories : [{ id: '2', name: 'Inicio' }, ...rawCategories];
      state.metaByStore.set(storeId, {
        brands: Array.isArray(meta?.brands) ? meta.brands : [],
        suppliers: Array.isArray(meta?.suppliers) ? meta.suppliers : [],
        categories,
        taxGroups: Array.isArray(meta?.taxGroups) ? meta.taxGroups : [],
        attributes: Array.isArray(meta?.attributes) ? meta.attributes : []
      });
      state.metaLoadedAt = Date.now();
      if (!state.taxGroupId && meta?.taxGroups?.length) {
        const es21 = meta.taxGroups.find(t => /21/.test(String(t.name || '')));
        if (es21) {
          const syncDraft = originalDraft && originalDraft.taxGroupId === state.taxGroupId;
          state.taxGroupId = String(es21.id);
          if (syncDraft) originalDraft.taxGroupId = state.taxGroupId;
        }
      }
      if (!state.defaultCategory && storeId === state.activeStoreTab) {
        const inicio = categories.find(c => /^inicio$/i.test(String(c?.name || '').trim()));
        if (inicio) {
          const syncDef = originalDraft && originalDraft.defaultCategory === state.defaultCategory;
          const syncCats = originalDraft && JSON.stringify(originalDraft.categories) === JSON.stringify(state.categories);
          state.defaultCategory = String(inicio.id);
          if (!state.categories.length) state.categories = [String(inicio.id)];
          if (syncDef) originalDraft.defaultCategory = state.defaultCategory;
          if (syncCats) originalDraft.categories = structuredClone(state.categories);
        }
      }
      render();
    } catch (err) {
      state.status = 'No se pudieron cargar los catálogos de la tienda: ' + (err?.message || 'error');
      state.statusKind = 'error';
      render();
    }
  }

  let relatedSearchTimer;
  let relatedSearchRun = 0;
  const relatedNativeId = /^\d{1,15}$/;
  const relatedUuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

  function renderRelatedResults() {
    if (state.relatedSearchStatus === 'loading') return '<p>Buscando en el catálogo de esta tienda…</p>';
    if (state.relatedSearchStatus === 'error') return '<p>No se pudo consultar el catálogo. Pulsa «Buscar» para reintentar.</p>';
    if (state.relatedSearchStatus === 'idle') return '<p>Escribe un nombre, una referencia o un ID.</p>';
    if (!state.relatedResults.length) return '<p>No hay coincidencias en esta tienda.</p>';
    return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${state.relatedResults.map(product =>
      `<button type="button" class="odoo-btn" data-odoo-add-rel="${h(product.id)}" ${state.relatedProductIds.includes(product.id) ? 'disabled' : ''}>+ ${h(product.name)} (#${h(product.id)})</button>`
    ).join('')}</div>`;
  }

  function refreshRelatedResults() {
    const results = dialog.querySelector('[data-odoo-related-results]');
    if (results) results.innerHTML = renderRelatedResults();
  }

  function queueRelatedSearch(immediate = false) {
    clearTimeout(relatedSearchTimer);
    const run = ++relatedSearchRun;
    const storeId = state.activeStoreTab;
    const query = state.relatedQuery.trim().slice(0, 100);
    state.relatedResults = [];
    state.relatedSearchStatus = !query ? 'idle' : 'loading';
    refreshRelatedResults();
    if (!query) return;
    const search = async () => {
      const current = () => !listeners.signal.aborted && run === relatedSearchRun && state.activeStoreTab === storeId;
      try {
        const byNumber = relatedNativeId.test(query);
        const byUuid = relatedUuid.test(query);
        const result = await (byNumber ? rpc('totus_store_products_lookup', { p_store: storeId }) :
          rpc('totus_local_store_read_page', { p_store: storeId, p_kind: 'products', p_search: byUuid ? '' : query, p_after: null, p_limit: 15, p_id: byUuid ? query : null }));
        if (!current()) return;
        if (result?.storeId !== storeId || !Array.isArray(result.items)) throw Error('Búsqueda no disponible');
        const self = state.productIdByStore[storeId];
        const matchesId = p => [p.__sourceProductId, p.source_id, p.display_number].some(id => String(id ?? '') === query);
        const matchesText = p => [p.name, p.sku, p.reference].some(value => String(value ?? '').includes(query));
        const items = result.items.filter(p => p.store_id === storeId && p.id !== self &&
          (!state.reference || String(p.sku || p.reference || '').toLowerCase() !== state.reference.trim().toLowerCase()));
        const candidates = byNumber
          ? [...items.filter(matchesId), ...items.filter(matchesText)]
          : items;
        const unique = new Map();
        for (const p of candidates) {
          const id = String(p.source_id || p.__sourceProductId || p.id);
          if ((!relatedNativeId.test(id) && !relatedUuid.test(id)) || !p.name || unique.has(id)) continue;
          unique.set(id, { id, name: String(p.name) });
          if (unique.size === 12) break;
        }
        state.relatedResults = [...unique.values()];
        for (const product of state.relatedResults) state.relatedNames.set(product.id, product.name);
        state.relatedSearchStatus = 'done';
      } catch {
        if (!current()) return;
        state.relatedSearchStatus = 'error';
      }
      refreshRelatedResults();
    };
    if (immediate) void search();
    else relatedSearchTimer = setTimeout(search, 320);
  }

  function parseAttributes(text) {
    const out = {};
    for (const part of String(text || '').split(/[;|,]/)) {
      const idx = part.indexOf(':');
      if (idx > 0) {
        const k = part.slice(0, idx).trim();
        const v = part.slice(idx + 1).trim();
        if (k && v) out[k] = v;
      } else if (part.trim()) {
        out['Acabado'] = part.trim();
      }
    }
    return Object.keys(out).length ? out : { Variante: 'Estándar' };
  }

  function storeValues(storeId) {
    if (storeId === state.activeStoreTab || state.selectedStores.size <= 1) {
      return {
        name: state.name,
        descriptionShort: state.descriptionShort,
        description: state.description,
        metaTitle: state.metaTitle,
        metaDescription: state.metaDescription,
        slug: state.slug,
        shortIndexTitle: state.shortIndexTitle,
        tags: state.tags
      };
    }
    const ov = state.perStoreOverrides[storeId] || {};
    return {
      name: ov.name ?? state.name,
      descriptionShort: ov.descriptionShort ?? state.descriptionShort,
      description: ov.description ?? state.description,
      metaTitle: ov.metaTitle ?? state.metaTitle,
      metaDescription: ov.metaDescription ?? state.metaDescription,
      slug: ov.slug ?? state.slug,
      shortIndexTitle: ov.shortIndexTitle ?? state.shortIndexTitle,
      tags: Array.isArray(ov.tags) ? ov.tags : state.tags
    };
  }

  function counterHtml(len, max, rec = null) {
    const cls = len > max ? 'over' : (rec && len > rec ? 'warn' : '');
    return `<span class="odoo-counter ${cls}">${len} / ${max}${rec ? ` (rec. ${rec})` : ''}</span>`;
  }

  function renderTabs() {
    const tabs = [
      ...(typeof importSupplierUrl === 'function' ? [['import', 'Importar IA / URL']] : []),
      ['general', 'Información General'],
      ['prices', 'Precios'],
      ['variants', `Atributos y Variaciones (${state.variants.length})`],
      ['seo', 'Descripciones & SEO'],
      ['gallery', `Galería & Fotos (${state.images.length})`],
      ['suppliers', `Compra & Proveedores (${state.suppliers.length})`],
      ['shipping', 'Transporte & Stock'],
      ['stores', `Tiendas de destino (${state.selectedStores.size})`]
    ];
    return `<nav class="odoo-tabs" role="tablist">${tabs.map(([id, label]) =>
      `<button type="button" class="odoo-tab-btn" role="tab" aria-selected="${state.tab === id}" data-odoo-tab="${id}">${h(label)}</button>`
    ).join('')}</nav>`;
  }

  function renderImportTab() {
    const meta = currentStoreMeta();
    return `<div class="odoo-grid-2">
      <div class="odoo-col">
        <div class="odoo-field">
          <span>URL pública del proveedor</span>
          <input type="url" data-odoo-field="importUrl" value="${h(state.importUrl)}" placeholder="https://proveedor.com/producto.html" ${state.busy ? 'disabled' : ''}>
        </div>
        <div class="odoo-field">
          <span>Marca (opcional, la IA la detecta si se deja vacío)</span>
          <select data-odoo-field="brandId">
            <option value="">Auto-detectar con IA</option>
            ${(meta.brands || []).map(b => `<option value="${h(b.id)}" ${String(b.id) === String(state.brandId) ? 'selected' : ''}>${h(b.name)}</option>`).join('')}
          </select>
        </div>
        <div class="odoo-field">
          <span>Proveedor (opcional, se detecta por la URL)</span>
          <select data-odoo-field="supplierId">
            <option value="">Auto-detectar por URL</option>
            ${(meta.suppliers || []).map(s => `<option value="${h(s.id)}" ${String(s.id) === String(state.supplierId) ? 'selected' : ''}>${h(s.name)}</option>`).join('')}
          </select>
        </div>
        <div class="odoo-field">
          <span>Categoría principal (opcional)</span>
          <select data-odoo-field="defaultCategory">
            <option value="">Auto-detectar con IA</option>
            ${(meta.categories || []).map(c => `<option value="${h(c.id)}" ${String(c.id) === String(state.defaultCategory) ? 'selected' : ''}>${h(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="odoo-field">
          <span>Coste neto (€) y PVP (IVA incl. €) (opcional)</span>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
            <input type="number" step="0.01" min="0" data-odoo-field="importHintCost" value="${h(state.importHintCost || '')}" placeholder="Coste neto € (ej. 3.70)">
            <input type="number" step="0.01" min="0" data-odoo-field="importHintPrice" value="${h(state.importHintPrice || '')}" placeholder="PVP € (ej. 7.27)">
          </div>
        </div>
        <div class="odoo-field stack" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px">
          <span>Impactos de precio por variación (neto sin IVA €, opcional)</span>
          ${(() => {
            const attrGroups = Array.isArray(meta.attributes) ? meta.attributes : [];
            const activeGroup = attrGroups.find(g => g.group === state.impactAttrGroup) || attrGroups[0] || null;
            const groupValues = activeGroup?.values || [];
            const activeValue = groupValues.includes(state.impactAttrValue) ? state.impactAttrValue : (groupValues[0] || '');
            const impactPairs = String(state.importHintImpacts || '').split(/;|\n|,(?!\d)/).map(s => {
              const idx = s.lastIndexOf(':');
              if (idx <= 0) return null;
              return { key: s.slice(0, idx).trim(), val: s.slice(idx + 1).trim() };
            }).filter(x => x && x.key);
            return `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px">
              <select data-odoo-field="impactAttrGroup">
                ${attrGroups.length ? attrGroups.map(g => `<option value="${h(g.group)}" ${activeGroup && g.group === activeGroup.group ? 'selected' : ''}>${h(g.group)}</option>`).join('') : '<option value="">Sin atributos</option>'}
              </select>
              <select data-odoo-field="impactAttrValue">
                ${groupValues.length ? groupValues.map(v => `<option value="${h(v)}" ${v === activeValue ? 'selected' : ''}>${h(v)}</option>`).join('') : '<option value="">—</option>'}
              </select>
            </div>
            <div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:6px">
              <input type="number" step="0.01" data-odoo-field="impactAttrAmount" value="${h(state.impactAttrAmount || '')}" placeholder="Impacto neto € sin IVA (ej. 1.50)">
              <button type="button" class="odoo-btn" data-odoo-action="add-impact-hint" ${!activeValue ? 'disabled' : ''}>+ Añadir impacto</button>
            </div>
            ${impactPairs.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${impactPairs.map(p => `<span style="display:inline-flex;align-items:center;gap:6px;background:#e0f2fe;color:#0c4a6e;border:1px solid #bae6fd;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600">${h(p.key)}: ${Number(p.val) >= 0 ? '+' : ''}${h(p.val)} € <button type="button" data-odoo-remove-impact="${h(p.key)}" style="border:none;background:none;cursor:pointer;color:#0369a1;font-weight:700;padding:0 2px;line-height:1" title="Quitar">×</button></span>`).join('')}</div>` : ''}
            <p class="odoo-inline-note" style="margin:6px 0 0">Ej.: elige <strong>Nicotina</strong> → <strong>10 mg</strong> → <code>1.50</code> y pulsa <strong>+ Añadir impacto</strong>. Si todas las variantes valen igual, déjalo vacío.</p>`;
          })()}
        </div>
        <div class="odoo-field">
          <span>Peso (kg) y medidas (cm: ancho × alto × fondo)</span>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">
            <input type="number" step="0.001" min="0" data-odoo-field="weight" value="${h(state.weight || '')}" placeholder="kg">
            <input type="number" step="0.1" min="0" data-odoo-field="width" value="${h(state.width || '')}" placeholder="Ancho">
            <input type="number" step="0.1" min="0" data-odoo-field="height" value="${h(state.height || '')}" placeholder="Alto">
            <input type="number" step="0.1" min="0" data-odoo-field="depth" value="${h(state.depth || '')}" placeholder="Fondo">
          </div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin:8px 0">
          <input type="checkbox" data-odoo-check="removeBackground" ${state.removeBackground ? 'checked' : ''}>
          Quitar fondo blanco de las fotos automáticamente (PNG transparente)
        </label>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px">
          <button type="button" class="odoo-btn accent" data-odoo-action="import-url" ${state.busy ? 'disabled' : ''}>Importar ficha y completar con IA Gemini</button>
          <button type="button" class="odoo-btn" data-odoo-action="reset-import-hints" ${state.busy ? 'disabled' : ''}>Limpiar campos</button>
        </div>
        ${state.importRefUsed ? `<p class="odoo-inline-note" style="margin:8px 0 0;color:#0369a1">Referencia usada de tu catálogo: <strong>${h(state.importRefUsed.name)}</strong>${state.importRefUsed.pvp > 0 ? ` · PVP ${h(state.importRefUsed.pvp.toFixed(2))} €` : ''}${state.importRefUsed.cost > 0 ? ` · Coste ${h(state.importRefUsed.cost.toFixed(2))} €` : ''}</p>` : ''}
      </div>
      <div class="odoo-col">
        <div class="odoo-field stack">
          <span>Detalles e indicaciones para la IA antes de importar</span>
          <textarea rows="10" data-odoo-field="importNotes" placeholder="Añade aquí datos que no aparezcan en la web del proveedor o instrucciones concretas para este producto (ej.: formato 10ml con nicotina 5/10/15/20mg, compatibilidades, material, advertencias TPD, enfoque SEO...).">${h(state.importNotes)}</textarea>
        </div>
        <details class="odoo-field stack" style="margin-top:10px" ${state.importB2bCookie ? 'open' : ''}>
          <summary style="cursor:pointer;font-weight:600">Sesión B2B manual (solo si la web pide captcha)</summary>
          <p class="odoo-inline-note" style="margin:6px 0">Inicia sesión tú en la web de la proveedora. En esa pestaña pulsa F12 › Red, recarga, abre la primera petición y copia el valor de <strong>Cookie</strong>. Pégalo aquí. Si da acceso, Totus la guarda cifrada y la reutiliza en las próximas importaciones de esa web hasta que caduque (máx. 14 días); solo hay que volver a pegarla cuando lo pida.</p>
          <input type="password" autocomplete="off" data-odoo-field="importB2bCookie" value="${h(state.importB2bCookie)}" placeholder="PrestaShop-xxxx=...; PHPSESSID=...">
        </details>
      </div>
      ${renderImportReview(state.importReview, state, { h, meta, picks: state.importPicks })}
    </div>`;
  }

  function generalMargin() {
    const defVar = state.productType === 'variants' && state.variants.length
      ? (state.variants.find(v => v.isDefault) || state.variants[0])
      : null;
    const effectiveSellNet = toNum(state.priceNet) + (defVar ? toNum(defVar.impactNet) : 0);
    const effectiveCostNet = toNum(defVar?.costNet) > 0 ? toNum(defVar.costNet) : toNum(state.costNet);
    const percent = effectiveSellNet > 0 ? marginPercent(effectiveSellNet,effectiveCostNet) : 0;
    return {
      amount: (effectiveSellNet - effectiveCostNet).toFixed(2) + ' €',
      percent: percent.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2}) + ' %'
    };
  }

  function refreshGeneralPrices() {
    const labels = generalMargin();
    for (const [field,text] of Object.entries(labels)) {
      const label = dialog.querySelector('[data-odoo-margin="'+field+'"]');
      if (label) label.textContent = text;
    }
    const note = dialog.querySelector('[data-odoo-gross-note]');
    if (note) note.textContent = '(= '+state.priceGross.toFixed(2)+' € impuestos incluidos)';
  }

  function renderPriceFields() {
    const margin = generalMargin();
    return `        <div class="odoo-field">
          <span>Precio venta (sin IVA)</span>
          <div>
            <input type="number" step="0.01" min="0" data-odoo-price="net" value="${h(round2(state.priceNet))}">
            <p class="odoo-inline-note" data-odoo-gross-note>(= ${h(state.priceGross.toFixed(2))} € impuestos incluidos)</p>
          </div>
        </div>
        <div class="odoo-field">
          <span>Impuestos (IVA)</span>
          <select data-odoo-field="taxPct">
            <option value="21" ${Number(state.taxPct) === 21 ? 'selected' : ''}>IVA 21 % (General)</option>
            <option value="10" ${Number(state.taxPct) === 10 ? 'selected' : ''}>IVA 10 % (Reducido)</option>
            <option value="4" ${Number(state.taxPct) === 4 ? 'selected' : ''}>IVA 4 % (Superreducido)</option>
            <option value="0" ${Number(state.taxPct) === 0 ? 'selected' : ''}>Exento (0 %)</option>
          </select>
        </div>
        <div class="odoo-field">
          <span>PVP Final (IVA incl.)</span>
          <input type="number" step="0.01" min="0" data-odoo-price="gross" value="${h(state.priceGross)}">
        </div>
        <div class="odoo-field">
          <span>Coste neto proveedor (€)</span>
          <input type="number" step="0.01" min="0" data-odoo-field="costNet" value="${h(state.costNet)}">
        </div>
        <div class="odoo-field">
          <span>Margen estimado</span>
          <div>
            <strong data-odoo-margin="amount">${h(margin.amount)}</strong> · <strong data-odoo-margin="percent">${h(margin.percent)}</strong>
            <label style="margin-left:12px;font-weight:500"><input type="checkbox" data-odoo-check="onSale" ${state.onSale ? 'checked' : ''}> Indicador ¡En oferta!</label>
          </div>
        </div>
        <div class="odoo-field stack">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span>Descuentos y ofertas web</span>
            <button type="button" class="odoo-btn" data-odoo-action="add-offer" style="padding:3px 8px;font-size:11px">+ Añadir oferta</button>
          </div>
          ${state.specificPrices.length ? `<div style="display:flex;flex-direction:column;gap:6px;margin-top:4px">
            ${state.specificPrices.map((sp, oi) => `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              ${state.variants.length ? `<select data-odoo-offer="${oi}" data-key="attributeId" style="max-width:190px" title="Combinación">
                <option value="0" ${!sp.attributeId || String(sp.attributeId) === '0' ? 'selected' : ''}>Todas las combinaciones</option>
                ${state.variants.map((v, vi) => { const attrVal = v.sourceId || String(v.id || v.reference || ''); return `<option value="${h(attrVal)}" ${String(sp.attributeId || '0') === attrVal ? 'selected' : ''}>${h(v.attributesText || v.reference || `Variación #${vi + 1}`)}</option>`; }).join('')}
              </select>` : ''}
              <input type="number" step="0.01" min="0" data-odoo-offer="${oi}" data-key="reduction" value="${h(sp.reductionType === 'amount' ? sp.reduction : Number((Number(sp.reduction || 0) <= 1 ? Number(sp.reduction || 0) * 100 : Number(sp.reduction || 0)).toFixed(4)))}" style="width:75px" placeholder="0">
              <select data-odoo-offer="${oi}" data-key="reductionType" style="width:60px">
                <option value="percentage" ${sp.reductionType !== 'amount' ? 'selected' : ''}>%</option>
                <option value="amount" ${sp.reductionType === 'amount' ? 'selected' : ''}>€</option>
              </select>
              <select data-odoo-offer="${oi}" data-key="reductionTax" style="width:86px" title="Impuestos del descuento">
                <option value="1" ${sp.reductionTax !== false ? 'selected' : ''}>Con IVA</option>
                <option value="0" ${sp.reductionTax === false ? 'selected' : ''}>Sin IVA</option>
              </select>
              <input type="number" step="1" min="1" data-odoo-offer="${oi}" data-key="fromQuantity" value="${h(sp.fromQuantity || 1)}" style="width:55px" title="Desde unidades">
              <input type="date" data-odoo-offer="${oi}" data-key="from" value="${h((sp.from || '').slice(0, 10))}" style="width:120px" title="Desde fecha">
              <input type="date" data-odoo-offer="${oi}" data-key="to" value="${h((sp.to || '').slice(0, 10))}" style="width:120px" title="Hasta fecha">
              <button type="button" class="odoo-btn" data-odoo-remove-offer="${oi}" style="padding:2px 6px">✕</button>
            </div>`).join('')}
          </div>` : '<p class="odoo-inline-note" style="margin:2px 0 0">Sin ofertas activas. Pulsa «+ Añadir oferta» para crear descuentos por % o €.</p>'}
        </div>`;
  }

  function renderGeneralTab() {
    const meta = currentStoreMeta();

    return `<div class="odoo-grid-2">
      <div class="odoo-col">
        <div class="odoo-field">
          <span>Tipo de producto</span>
          <select data-odoo-field="productType">
            <option value="simple" ${state.productType === 'simple' ? 'selected' : ''}>Producto simple</option>
            <option value="variants" ${state.productType === 'variants' ? 'selected' : ''}>Producto con variaciones</option>
          </select>
        </div>
        <div class="odoo-field">
          <span>Fabricante / Marca</span>
          <select data-odoo-field="brandId">
            <option value="">Sin marca asignada</option>
            ${meta.brands.map(b => `<option value="${h(b.id)}" ${String(b.id) === String(state.brandId) ? 'selected' : ''}>${h(b.name)}</option>`).join('')}
          </select>
        </div>
        <div class="odoo-field">
          <span>Categoría principal</span>
          <select data-odoo-field="defaultCategory">
            <option value="">Seleccionar categoría</option>
            ${meta.categories.map(c => `<option value="${h(c.id)}" ${String(c.id) === String(state.defaultCategory) || (!state.defaultCategory && /^inicio$/i.test(String(c?.name || '').trim())) ? 'selected' : ''}>${h(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="odoo-field">
          <span>Referencia interna (SKU)</span>
          <input data-odoo-field="reference" value="${h(state.reference)}" placeholder="Común entre webs (ej. K-XROS-6)">
        </div>
        <div class="odoo-field">
          <span>Código de barras (EAN-13)</span>
          <div>
            <input data-odoo-field="ean" value="${h((state.variants.length || state.productType === 'variants') ? '' : state.ean)}" maxlength="13" ${(state.variants.length || state.productType === 'variants') ? 'disabled' : ''} placeholder="${(state.variants.length || state.productType === 'variants') ? 'Sin EAN en el padre (solo en variantes)' : 'Opcional (13 dígitos)'}">
            <p class="odoo-inline-note">${(state.variants.length || state.productType === 'variants') ? 'Cuando existen variaciones, el padre no tiene EAN; indícalo en cada variante.' : 'Si aún no tienes el producto físico, déjalo vacío.'}</p>
          </div>
        </div>
        <div class="odoo-field">
          <span>MPN / UPC / ISBN</span>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">
            <input data-odoo-field="mpn" value="${h(state.mpn)}" placeholder="MPN">
            <input data-odoo-field="upc" value="${h(state.upc)}" placeholder="UPC">
            <input data-odoo-field="isbn" value="${h(state.isbn)}" placeholder="ISBN">
          </div>
        </div>
        <div class="odoo-field">
          <span>Estado / Visibilidad</span>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
            <select data-odoo-field="condition">
              <option value="new" ${state.condition === 'new' ? 'selected' : ''}>Nuevo</option>
              <option value="used" ${state.condition === 'used' ? 'selected' : ''}>Usado</option>
              <option value="refurbished" ${state.condition === 'refurbished' ? 'selected' : ''}>Reacondicionado</option>
            </select>
            <select data-odoo-field="visibility">
              <option value="both" ${state.visibility === 'both' ? 'selected' : ''}>Catálogo y búsqueda</option>
              <option value="catalog" ${state.visibility === 'catalog' ? 'selected' : ''}>Solo catálogo</option>
              <option value="search" ${state.visibility === 'search' ? 'selected' : ''}>Solo búsqueda</option>
              <option value="none" ${state.visibility === 'none' ? 'selected' : ''}>Oculto</option>
            </select>
          </div>
        </div>
      </div>

      <div class="odoo-col">
        ${renderPriceFields()}
        <div class="odoo-field stack">
          <span>Resumen corto (Teaser) ${counterHtml(state.descriptionShort.length, 800)}</span>
          <textarea rows="4" data-odoo-field="descriptionShort" placeholder="Párrafo breve + lista con <strong>palabras clave</strong> y enlace interno a la web...">${h(state.descriptionShort)}</textarea>
        </div>
      </div>
    </div>
    <div class="odoo-field stack" style="margin-top:14px">
      <span>Notas internas</span>
      <textarea rows="2" data-odoo-field="notes" placeholder="Notas internas de compra, almacén o revisión...">${h(state.notes)}</textarea>
    </div>`;
  }

  function resolveVariantImgIndex(v) {
    if (v.imageIndex === '' && v.imageId) {
      const matchedIdx = state.images.findIndex(img => String(img.id || '') === String(v.imageId) || (img.url && img.url === String(v.imageId)));
      if (matchedIdx >= 0) v.imageIndex = String(matchedIdx);
    }
    return v.imageIndex;
  }

  function renderVariantsTab() {
    if (state.editingVariantIndex != null && state.variants[state.editingVariantIndex]) {
      const i = state.editingVariantIndex;
      const v = state.variants[i];
      const imgIdx = resolveVariantImgIndex(v);
      const finalNet = round2(toNum(state.priceNet) + toNum(v.impactNet));
      const finalGross = round2(finalNet * (1 + toNum(state.taxPct) / 100));
      return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">
        <button type="button" class="odoo-btn" data-odoo-action="back-variants">← Volver a combinaciones</button>
        <strong>Editando combinación: ${h(v.attributesText || `Variación #${i + 1}`)}</strong>
        <label style="font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;cursor:pointer">
          <input type="radio" name="odooDefaultVarDetail" data-odoo-var-default="${i}" ${v.isDefault ? 'checked' : ''}> Combinación predeterminada
        </label>
      </div>
      <div class="odoo-grid-2">
        <div class="odoo-col">
          <div class="odoo-field"><span>Atributos</span><input data-odoo-var="${i}" data-key="attributesText" value="${h(v.attributesText)}" placeholder="Color: Negro"></div>
          <div class="odoo-field"><span>Referencia</span><input data-odoo-var="${i}" data-key="reference" value="${h(v.reference)}" placeholder="${h((state.reference || 'REF') + '-V' + (i + 1))}"></div>
          <div class="odoo-field"><span>EAN-13</span><input data-odoo-var="${i}" data-key="ean" maxlength="13" value="${h(v.ean)}" placeholder="Opcional"></div>
          <div class="odoo-field"><span>UPC / ISBN / MPN</span><div style="display:flex;gap:6px"><input data-odoo-var="${i}" data-key="upc" value="${h(v.upc || '')}" placeholder="UPC"><input data-odoo-var="${i}" data-key="isbn" value="${h(v.isbn || '')}" placeholder="ISBN"><input data-odoo-var="${i}" data-key="mpn" value="${h(v.mpn || '')}" placeholder="MPN"></div></div>
          <div class="odoo-field"><span>Cantidad mínima venta</span><input type="number" step="1" min="1" data-odoo-var="${i}" data-key="minimalQuantity" value="${h(v.minimalQuantity || 1)}"></div>
        </div>
        <div class="odoo-col">
          <div class="odoo-field"><span>Coste neto (€)</span><input type="number" step="0.01" data-odoo-var="${i}" data-key="costNet" value="${h(v.costNet)}"></div>
          <div class="odoo-field"><span>Impacto precio (sin IVA €)</span><div><input type="number" step="0.000001" data-odoo-var="${i}" data-key="impactNet" value="${h(v.impactNet)}"><p class="odoo-inline-note">Precio final: <strong data-odoo-var-final-net="${i}">${h(finalNet.toFixed(2))} €</strong> sin IVA (<strong data-odoo-var-final-gross="${i}">${h(finalGross.toFixed(2))} €</strong> IVA incl.)</p></div></div>
          <div class="odoo-field"><span>PVP final deseado (IVA incl. €)</span><input type="number" step="0.01" min="0" data-odoo-var-pvp="${i}" value="${h(finalGross.toFixed(2))}"></div>
          <div class="odoo-field"><span>Impacto peso (kg)</span><input type="number" step="0.001" data-odoo-var="${i}" data-key="weight" value="${h(v.weight)}"></div>
          <div class="odoo-field"><span>Ecotasa (€)</span><input type="number" step="0.01" min="0" data-odoo-var="${i}" data-key="ecotax" value="${h(v.ecotax || 0)}"></div>
          <div class="odoo-field"><span>Stock (Cantidad)</span><input type="number" step="1" data-odoo-var="${i}" data-key="stock" value="${h(v.stock)}"></div>
        </div>
      </div>
      <div style="margin-top:14px">
        <strong style="display:block;margin-bottom:6px">Imagen asociada a esta combinación</strong>
        ${state.images.length ? `<div style="display:flex;flex-wrap:wrap;gap:10px">
          <button type="button" class="odoo-btn ${imgIdx === '' ? 'primary' : ''}" data-odoo-pick-var-img="${i}" data-img-idx="" style="height:64px">Sin foto fija<br><small>(Portada)</small></button>
          ${state.images.map((img, idx) => `<button type="button" data-odoo-pick-var-img="${i}" data-img-idx="${idx}" style="padding:4px;border-radius:8px;border:2px solid ${String(imgIdx) === String(idx) ? '#0f62fe' : '#cbd5e1'};background:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px">
            <img src="${h(img.url)}" alt="" style="width:52px;height:52px;object-fit:contain" referrerpolicy="no-referrer">
            <span style="font-size:11px;font-weight:600">Foto #${idx + 1}</span>
          </button>`).join('')}
        </div>` : '<p class="odoo-inline-note">Sube primero imágenes en la pestaña Galería & Fotos.</p>'}
      </div>`;
    }

    return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px">
      <p class="odoo-inline-note" style="margin:0">Vista de combinaciones estilo PrestaShop. Pulsa el lápiz ✏️ para editar todos los campos e imagen de cada variación.</p>
      <button type="button" class="odoo-btn primary" data-odoo-action="add-variant">+ Añadir variación</button>
    </div>
    ${state.variants.length === 0
      ? '<p class="odoo-inline-note">No hay variaciones añadidas. Pulsa «+ Añadir variación» para convertir este producto en producto con combinaciones.</p>'
      : `<div class="odoo-table-scroll"><table class="odoo-table">
          <thead>
            <tr>
              <th>Foto</th>
              <th>Combinación</th>
              <th>Referencia / EAN</th>
              <th>Impacto (sin IVA €)</th>
              <th>PVP Final (IVA incl. €)</th>
              <th>Cantidad</th>
              <th>Pred.</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${state.variants.map((v, i) => {
              const imgIdx = resolveVariantImgIndex(v);
              const chosenImg = imgIdx !== '' ? state.images[Number(imgIdx)] : (state.images.find(img => img.isCover) || state.images[0]);
              const thumbUrl = chosenImg?.url || '';
              const finalNet = Number((toNum(state.priceNet) + toNum(v.impactNet)).toFixed(6));
              const finalGross = round2(finalNet * (1 + toNum(state.taxPct) / 100));
              const varOffers = state.specificPrices.filter(sp => (Number(sp.reduction || 0) > 0 || Number(sp.price ?? -1) >= 0) && (String(sp.attributeId || '0') === '0' || (v.sourceId && String(sp.attributeId) === v.sourceId) || String(sp.attributeId) === String(v.id || '')));
              const offerBadge = varOffers.map(sp => sp.reductionType === 'amount'
                ? `-${Number(sp.reduction || 0).toFixed(2)} € (${sp.reductionTax === false ? 'sin IVA' : 'con IVA'})`
                : `-${Number((Number(sp.reduction || 0) <= 1 ? Number(sp.reduction || 0) * 100 : Number(sp.reduction || 0)).toFixed(2))}%`).join(', ');
              return `<tr>
                <td style="text-align:center;width:54px">${thumbUrl ? `<img src="${h(thumbUrl)}" alt="" style="width:40px;height:40px;object-fit:contain;border-radius:6px;background:transparent" referrerpolicy="no-referrer">` : '—'}</td>
                <td><button type="button" class="odoo-btn" data-odoo-edit-var="${i}" style="text-align:left;font-weight:600;background:transparent;border:none;padding:0;color:#0f172a;cursor:pointer">${h(v.attributesText || `Variación #${i + 1}`)}</button>${offerBadge ? `<div style="font-size:11px;color:#047857;font-weight:600">Oferta: ${h(offerBadge)}</div>` : ''}</td>
                <td><div style="font-size:12px;font-weight:600">${h(v.reference || '—')}</div><div style="font-size:11px;color:#64748b">${h(v.ean || 'Sin EAN')}</div></td>
                <td><input type="number" step="0.000001" data-odoo-var="${i}" data-key="impactNet" value="${h(v.impactNet)}" style="width:105px"><div style="font-size:11px;color:#64748b" data-odoo-var-final-net="${i}">${h(finalNet.toFixed(2))} € neto</div></td>
                <td><input type="number" step="0.01" min="0" data-odoo-var-pvp="${i}" value="${h(finalGross.toFixed(2))}" style="width:95px;font-weight:600"></td>
                <td><input type="number" step="1" data-odoo-var="${i}" data-key="stock" value="${h(v.stock)}" style="width:80px"></td>
                <td style="text-align:center"><input type="radio" name="odooDefaultVar" data-odoo-var-default="${i}" ${v.isDefault ? 'checked' : ''}></td>
                <td style="white-space:nowrap">
                  <button type="button" class="odoo-btn" data-odoo-edit-var="${i}" title="Editar combinación">✏️</button>
                  <button type="button" class="odoo-btn" data-odoo-remove-var="${i}" title="Eliminar combinación">✕</button>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table></div>`}`;
  }

  function renderSeoTab() {
    return `<div class="odoo-col">
      <div class="odoo-field stack">
        <span>Descripción detallada (HTML) ${counterHtml(state.description.length, 21844)}</span>
        <textarea rows="8" data-odoo-field="description" placeholder="HTML completo con <h2>, <h3>, <strong> en palabras clave, enlaces internos a la web e imágenes propias...">${h(state.description)}</textarea>
      </div>
      <div class="odoo-grid-2">
        <div class="odoo-col">
          <div class="odoo-field stack">
            <span>Meta-título ${counterHtml(state.metaTitle.length, 128, 60)}</span>
            <input data-odoo-field="metaTitle" maxlength="128" value="${h(state.metaTitle)}">
          </div>
          <div class="odoo-field stack">
            <span>URL amigable (slug) ${counterHtml(state.slug.length, 128)}</span>
            <div style="display:flex;gap:6px">
              <input data-odoo-field="slug" maxlength="128" value="${h(state.slug)}">
              <button type="button" class="odoo-btn" data-odoo-action="gen-slug">Generar</button>
            </div>
          </div>
          <div class="odoo-field stack">
            <span>Módulo SEO · Frase corta (máx. 4 palabras en orden del nombre)</span>
            <input data-odoo-field="shortIndexTitle" value="${h(state.shortIndexTitle)}" placeholder="Ej. Vaporesso XROS 6 1800mAh">
          </div>
        </div>
        <div class="odoo-col">
          <div class="odoo-field stack">
            <span>Meta descripción ${counterHtml(state.metaDescription.length, 512, 160)}</span>
            <textarea rows="3" data-odoo-field="metaDescription" maxlength="512">${h(state.metaDescription)}</textarea>
          </div>
          <div class="odoo-field stack">
            <span>Etiquetas (palabras sueltas del nombre, máx. 32 car./etiqueta)</span>
            <div style="display:flex;gap:6px">
              <input data-odoo-field="tagDraft" maxlength="32" value="${h(state.tagDraft)}" placeholder="Escribe una etiqueta y pulsa Añadir">
              <button type="button" class="odoo-btn" data-odoo-action="add-tag">Añadir</button>
            </div>
            <div class="odoo-chips">
              ${state.tags.map((t, idx) => `<span class="odoo-chip">${h(t)} <button type="button" data-odoo-remove-tag="${idx}">×</button></span>`).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="odoo-field stack" style="margin-top:8px">
        <span>Productos relacionados — ${state.relatedProductIds.length} seleccionados</span>
        <div style="display:flex;gap:6px">
          <input data-odoo-field="relatedQuery" autocomplete="off" maxlength="100" aria-label="Buscar productos relacionados" value="${h(state.relatedQuery)}" placeholder="Buscar por nombre, referencia o ID en el catálogo de esta tienda...">
          <button type="button" class="odoo-btn" data-odoo-action="search-related">Buscar</button>
        </div>
        <div class="odoo-chips">
          ${state.relatedProductIds.map((rid, idx) => {
            const name = state.relatedNames.get(String(rid));
            return `<span class="odoo-chip">#${h(rid)}${name ? ' · ' + h(name) : ''} <button type="button" data-odoo-remove-rel="${idx}">×</button></span>`;
          }).join('')}
        </div>
        <div data-odoo-related-results aria-live="polite">${renderRelatedResults()}</div>
      </div>
    </div>`;
  }

  function renderGalleryTab() {
    const ruleHint = `${state.images.length} foto${state.images.length === 1 ? '' : 's'} en la galería.`;
    return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px">
      <label class="odoo-btn primary odoo-gallery-upload">
        + Subir imagen(es)
        <input type="file" accept="image/*" multiple data-odoo-upload="gallery" hidden>
      </label>
      <label style="font-size:12px;display:inline-flex;align-items:center;gap:6px;cursor:pointer">
        <input type="checkbox" data-odoo-check="removeBackground" ${state.removeBackground ? 'checked' : ''}> Quitar fondo uniforme (PNG transparente)
      </label>
      <input style="flex:1;min-width:220px;padding:7px 9px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px" data-odoo-field="imageUrlDraft" value="${h(state.imageUrlDraft)}" placeholder="O pega URL limpia (se quita -large_default automáticamente)">
      <button type="button" class="odoo-btn" data-odoo-action="add-image-url">Añadir URL</button>
      <button type="button" class="odoo-btn" data-odoo-action="insert-gallery-html" ${!state.images.length ? 'disabled' : ''}>Insertar galería en descripción</button>
    </div>
    <p class="odoo-inline-note"><strong>${h(ruleHint)}</strong> Leyenda obligatoria de máximo 128 caracteres (sin &lt; &gt; = { }).</p>
    <div class="odoo-gallery-grid">
      ${state.images.map((img, i) => `<div class="odoo-gallery-card">
        <img src="${h(img.url)}" alt="${h(img.legend || img.name)}">
        <label style="font-size:11px;display:flex;align-items:center;gap:6px">
          <input type="radio" name="odooCoverImg" data-odoo-cover="${i}" ${img.isCover ? 'checked' : ''}> Imagen de portada
        </label>
        <div class="odoo-field stack">
          <span>Leyenda ${counterHtml((img.legend || '').length, 128)}</span>
          <input maxlength="128" data-odoo-img-legend="${i}" value="${h(img.legend || '')}" placeholder="Descripción SEO de la imagen">
        </div>
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px">
          <label class="odoo-btn" style="cursor:pointer;padding:4px 8px">
            Sustituir
            <input type="file" accept="image/*" data-odoo-replace-img="${i}" hidden>
          </label>
          <button type="button" class="odoo-btn" style="padding:4px 8px" data-odoo-img-remove-bg="${i}" ${state.busy ? 'disabled' : ''}>Quitar fondo</button>
          <button type="button" class="odoo-btn" style="padding:4px 8px" data-odoo-img-move="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="odoo-btn" style="padding:4px 8px" data-odoo-img-move="${i}" data-dir="1" ${i === state.images.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="odoo-btn" style="padding:4px 8px" data-odoo-img-del="${i}">Eliminar</button>
        </div>
      </div>`).join('')}
    </div>`;
  }

  function renderSuppliersTab() {
    const meta = currentStoreMeta();
    return `<div class="odoo-field" style="max-width:520px;margin-bottom:14px">
      <span>Proveedor principal</span>
      <select data-odoo-field="supplierId">
        <option value="">Sin proveedor asignado</option>
        ${meta.suppliers.map(s => `<option value="${h(s.id)}" ${String(s.id) === String(state.supplierId) ? 'selected' : ''}>${h(s.name)}</option>`).join('')}
      </select>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <strong>Proveedores asociados y precios de coste (pestaña Opciones en PrestaShop)</strong>
      <button type="button" class="odoo-btn primary" data-odoo-action="add-supplier">+ Añadir proveedor</button>
    </div>
    <table class="odoo-table">
      <thead>
        <tr>
          <th>Proveedor</th>
          <th>Ref. proveedor</th>
          <th>Precio de compra (imp. excl. €)</th>
          <th>Moneda</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${state.suppliers.map((row, i) => `<tr>
          <td>
            <select data-odoo-sup="${i}" data-key="supplierId">
              <option value="">Seleccionar proveedor</option>
              ${meta.suppliers.map(s => `<option value="${h(s.id)}" ${String(s.id) === String(row.supplierId) ? 'selected' : ''}>${h(s.name)}</option>`).join('')}
            </select>
          </td>
          <td><input data-odoo-sup="${i}" data-key="reference" value="${h(row.reference)}" placeholder="Ref. en proveedor"></td>
          <td><input type="number" step="0.01" min="0" data-odoo-sup="${i}" data-key="costNet" value="${h(row.costNet)}"></td>
          <td><input data-odoo-sup="${i}" data-key="currency" value="${h(row.currency)}" readonly></td>
          <td><button type="button" class="odoo-btn" data-odoo-remove-sup="${i}">✕</button></td>
        </tr>`).join('')}
      </tbody>
    </table>`;
  }

  function renderShippingTab() {
    return `<div class="odoo-grid-2">
      <div class="odoo-col">
        <div class="odoo-field"><span>Peso (kg)</span><input type="number" step="0.001" min="0" data-odoo-field="weight" value="${h(state.weight)}"></div>
        <div class="odoo-field"><span>Anchura (cm)</span><input type="number" step="0.1" min="0" data-odoo-field="width" value="${h(state.width)}"></div>
        <div class="odoo-field"><span>Altura (cm)</span><input type="number" step="0.1" min="0" data-odoo-field="height" value="${h(state.height)}"></div>
        <div class="odoo-field"><span>Profundidad (cm)</span><input type="number" step="0.1" min="0" data-odoo-field="depth" value="${h(state.depth)}"></div>
        <div class="odoo-field"><span>Gastos envío adic. (€)</span><input type="number" step="0.01" min="0" data-odoo-field="additionalShippingCost" value="${h(state.additionalShippingCost)}"></div>
        <div class="odoo-field">
          <span>Tipo plazo entrega</span>
          <select data-odoo-field="additionalDeliveryTimes">
            <option value="0" ${state.additionalDeliveryTimes === '0' ? 'selected' : ''}>Ninguno</option>
            <option value="1" ${state.additionalDeliveryTimes === '1' ? 'selected' : ''}>Plazo predeterminado de tienda</option>
            <option value="2" ${state.additionalDeliveryTimes === '2' ? 'selected' : ''}>Plazo específico del producto</option>
          </select>
        </div>
        <div class="odoo-field"><span>Plazo con stock</span><input data-odoo-field="deliveryInStock" value="${h(state.deliveryInStock)}" placeholder="Ej. Entrega 24-48 h"></div>
        <div class="odoo-field"><span>Plazo sin stock</span><input data-odoo-field="deliveryOutStock" value="${h(state.deliveryOutStock)}" placeholder="Ej. Entrega 5-7 días"></div>
      </div>
      <div class="odoo-col">
        <div class="odoo-field"><span>Stock inicial</span><input type="number" step="1" data-odoo-field="stock" value="${h(state.stock)}"></div>
        <div class="odoo-field"><span>Cantidad mínima</span><input type="number" step="1" min="1" data-odoo-field="minimalQuantity" value="${h(state.minimalQuantity)}"></div>
        <div class="odoo-field">
          <span>Sin existencias</span>
          <select data-odoo-field="outOfStock">
            <option value="2" ${state.outOfStock === '2' ? 'selected' : ''}>Preferencia de la tienda</option>
            <option value="0" ${state.outOfStock === '0' ? 'selected' : ''}>Denegar pedidos</option>
            <option value="1" ${state.outOfStock === '1' ? 'selected' : ''}>Permitir pedidos</option>
          </select>
        </div>
        <div class="odoo-field"><span>Umbral stock bajo</span><input type="number" step="1" min="0" data-odoo-field="lowStockThreshold" value="${h(state.lowStockThreshold)}" placeholder="Opcional"></div>
        <div class="odoo-field"><span>Alerta stock bajo</span><label style="font-weight:500"><input type="checkbox" data-odoo-check="lowStockAlert" ${state.lowStockAlert ? 'checked' : ''}> Avisar por email</label></div>
        <div class="odoo-field"><span>Etiqueta en stock</span><input data-odoo-field="availableNow" value="${h(state.availableNow)}" placeholder="En stock"></div>
        <div class="odoo-field"><span>Etiqueta agotado</span><input data-odoo-field="availableLater" value="${h(state.availableLater)}" placeholder="Bajo pedido"></div>
        <div class="odoo-field"><span>Fecha disponibilidad</span><input type="date" data-odoo-field="availableDate" value="${h(state.availableDate)}"></div>
        <div class="odoo-field"><span>Ubicación almacén</span><input data-odoo-field="location" value="${h(state.location)}" placeholder="Ej. Estantería A-3"></div>
      </div>
    </div>`;
  }

  function renderStoresTab() {
    const selectedList = [...state.selectedStores];
    return `<p class="odoo-inline-note" style="margin-bottom:10px">${state.isDraft
      ? 'El borrador se guarda en Central. Elige una o varias tiendas cuando quieras publicarlo.'
      : 'Selecciona en qué tiendas publicar este producto.'}</p>
    <div class="odoo-store-cards">
      ${availableStores.map(s => {
        const checked = state.selectedStores.has(s.key);
        return `<label class="odoo-store-card ${checked ? 'selected' : ''}">
          <input type="checkbox" data-odoo-store-toggle="${h(s.key)}" ${checked ? 'checked' : ''}>
          <div>
            <strong>${h(s.label || s.name || s.key)}</strong>
            <div class="odoo-inline-note">${h(s.origin || 'Tienda local')}</div>
          </div>
        </label>`;
      }).join('')}
    </div>
    ${selectedList.length > 1 ? selectedList.filter(k => k !== state.activeStoreTab).map(storeId => {
      const storeLabel = availableStores.find(s => s.key === storeId)?.label || storeId;
      const ov = storeValues(storeId);
      return `<fieldset style="border:1px solid #cbd5e1;border-radius:8px;padding:12px;margin-top:10px">
        <legend style="font-weight:700;font-size:12px;padding:0 6px">Textos y SEO independientes para ${h(storeLabel)}</legend>
        <div class="odoo-grid-2">
          <div class="odoo-field stack"><span>Nombre único (${h(storeLabel)})</span><input data-odoo-ov="${h(storeId)}" data-key="name" value="${h(ov.name)}"></div>
          <div class="odoo-field stack"><span>URL amigable (${h(storeLabel)})</span><input data-odoo-ov="${h(storeId)}" data-key="slug" value="${h(ov.slug)}"></div>
          <div class="odoo-field stack"><span>Meta-título (${h(storeLabel)})</span><input data-odoo-ov="${h(storeId)}" data-key="metaTitle" value="${h(ov.metaTitle)}"></div>
          <div class="odoo-field stack"><span>Meta descripción (${h(storeLabel)})</span><input data-odoo-ov="${h(storeId)}" data-key="metaDescription" value="${h(ov.metaDescription)}"></div>
        </div>
        <div class="odoo-field stack" style="margin-top:8px"><span>Resumen corto (${h(storeLabel)})</span><textarea rows="2" data-odoo-ov="${h(storeId)}" data-key="descriptionShort">${h(ov.descriptionShort)}</textarea></div>
        <div class="odoo-field stack" style="margin-top:8px"><span>Descripción HTML (${h(storeLabel)})</span><textarea rows="4" data-odoo-ov="${h(storeId)}" data-key="description">${h(ov.description)}</textarea></div>
      </fieldset>`;
    }).join('') : ''}`;
  }

  function render() {
    if(listeners.signal.aborted)return;
    const coverImg = state.images.find(i => i.isCover) || state.images[0] || null;
    const bodyByTab = {
      import: renderImportTab,
      general: renderGeneralTab,
      prices: () => `<div class="odoo-col">${renderPriceFields()}</div>`,
      variants: renderVariantsTab,
      seo: renderSeoTab,
      gallery: renderGalleryTab,
      suppliers: renderSuppliersTab,
      shipping: renderShippingTab,
      stores: renderStoresTab
    }[state.tab]();

    dialog.innerHTML = `
      <header class="odoo-topbar">
        <div class="odoo-breadcrumb">
          <span>Productos / ${state.name ? h(state.name) : 'Nuevo'}</span>
          <span class="odoo-badge ${initialProduct?.source_id ? 'published' : ''}">${initialProduct?.source_id ? 'Publicado #' + h(initialProduct.source_id) : 'Borrador'}</span>
        </div>
        <div class="odoo-actions">
          ${onBack ? '<button type="button" class="odoo-btn" data-odoo-action="back">← Volver</button>' : ''}
          ${initialProduct?.source_id && typeof onPullNow === 'function' ? `
            <label class="odoo-sync-direction">
              <span>Dirección de sincronización</span>
              <select data-odoo-field="syncDirection" ${state.busy ? 'disabled' : ''}>
                <option value="">Elige una dirección…</option>
                <option value="pull" ${state.syncDirection === 'pull' ? 'selected' : ''}>PrestaShop → Totus Central</option>
                ${typeof onPublish === 'function' ? `<option value="push" ${state.syncDirection === 'push' ? 'selected' : ''}>Totus Central → PrestaShop</option>` : ''}
              </select>
            </label>
            <button type="button" class="odoo-btn" data-odoo-action="sync-direction" ${state.busy ? 'disabled' : ''}>Sincronizar</button>` : ''}
          ${initialProduct?.source_id && typeof onOpenShop === 'function' ? `<button type="button" class="odoo-btn" data-odoo-action="view-shop" ${state.busy ? 'disabled' : ''} title="Abrir ficha pública en la tienda web">Ver en tienda</button>` : ''}
          ${initialProduct?.source_id && typeof onOpenPrestashop === 'function' ? `<button type="button" class="odoo-btn" data-odoo-action="view-prestashop" ${state.busy ? 'disabled' : ''} title="Abrir ficha en el administrador de PrestaShop">Ver en PrestaShop</button>` : ''}
          <button type="button" class="odoo-btn primary" data-odoo-action="save-central" ${state.busy ? 'disabled' : ''}>Guardar en Central</button>
          <button type="button" class="odoo-btn accent" data-odoo-action="save-publish" ${state.busy ? 'disabled' : ''}>Publicar en web</button>
          ${isModal ? `<button type="button" class="odoo-btn" data-odoo-action="close" ${state.busy ? 'disabled' : ''}>Cerrar</button>` : ''}
        </div>
      </header>

      <div class="odoo-scroll">
        <section class="odoo-header">
          <div>
            <span class="odoo-title-label">Nombre del producto</span>
            <input class="odoo-title-input" data-odoo-field="name" value="${h(state.name)}" placeholder="Ej. Vaporesso XROS 6 1800mAh Kit Pod">
            <div class="odoo-quick-flags">
              ${state.isDraft ? '<span class="odoo-badge">Borrador</span>' : ''}
              <label><input type="checkbox" data-odoo-check="active" ${state.active ? 'checked' : ''}> Activo / En línea</label>
              <label><input type="checkbox" data-odoo-check="availableForOrder" ${state.availableForOrder ? 'checked' : ''}> Puede ser comprado</label>
              <label><input type="checkbox" data-odoo-check="showPrice" ${state.showPrice ? 'checked' : ''}> Mostrar precio</label>
              <label><input type="checkbox" data-odoo-check="onlineOnly" ${state.onlineOnly ? 'checked' : ''}> Solo venta online</label>
            </div>
          </div>
          <label class="odoo-cover-box" title="Subir imagen principal sin fondo">
            ${coverImg ? `<img src="${h(coverImg.url)}" alt="Portada">` : '<span>📷 +<br>Portada</span>'}
            <input type="file" accept="image/*" data-odoo-upload="cover" hidden>
          </label>
        </section>

        ${renderTabs()}
        <section>${bodyByTab}</section>
      </div>

      <footer class="odoo-status-bar ${h(state.statusKind)}">
        <span>${h(state.status || 'Completa los datos y guarda en Totus Central FINAL o publica directamente en PrestaShop.')}</span>
        <span>Tiendas: ${h([...state.selectedStores].map(k => availableStores.find(s => s.key === k)?.label || k).join(', ') || 'Ninguna')}</span>
      </footer>
    `;
  }

  const pendingProductSaves = new Map();

  async function saveToCentral({ publishDraft = false } = {}) {
    if (!state.name.trim()) {
      throw Error('Indica el nombre del producto.');
    }
    const destinations = state.isDraft && !publishDraft ? [firstStore].filter(Boolean) : [...state.selectedStores];
    if (!destinations.length) {
      if (publishDraft) state.tab = 'stores';
      throw Error(publishDraft ? 'Elige una o varias tiendas para publicar.' : 'No hay un catálogo de Central disponible.');
    }
    if (!state.reference.trim()) state.reference = 'TC-' + crypto.randomUUID().slice(0, 12).toUpperCase();
    for (const v of state.variants) resolveVariantImgIndex(v);
    const results = [];
    for (const storeId of destinations) {
      await loadStoreMeta(storeId);
      const sv = storeValues(storeId);
      const storeMeta = state.metaByStore.get(storeId) || { brands: [], suppliers: [], categories: [] };
      const activeMeta = currentStoreMeta();
      let resolvedBrandId = state.brandId || '';
      if (storeId !== state.activeStoreTab && resolvedBrandId) {
        const activeBrandName = activeMeta.brands.find(b => String(b.id) === String(resolvedBrandId))?.name;
        resolvedBrandId = activeBrandName
          ? (storeMeta.brands.find(b => String(b.name).trim().toLowerCase() === String(activeBrandName).trim().toLowerCase())?.id || '')
          : '';
      }
      let resolvedSupplierId = state.supplierId || '';
      if (storeId !== state.activeStoreTab && resolvedSupplierId) {
        const activeSupName = activeMeta.suppliers.find(s => String(s.id) === String(resolvedSupplierId))?.name;
        resolvedSupplierId = activeSupName
          ? (storeMeta.suppliers.find(s => String(s.name).trim().toLowerCase() === String(activeSupName).trim().toLowerCase())?.id || '')
          : '';
      }
      // Cada tienda tiene sus propios IDs de categoría, impuesto y combinación: nunca se reutilizan los de otra tienda.
      const isActiveStore = storeId === state.activeStoreTab;
      const mapByName = (rows, id) => {
        if (!id) return '';
        if (isActiveStore) return String(id);
        const name = String((activeMeta.categories || []).find(c => String(c.id) === String(id))?.name || '').trim().toLowerCase();
        return name ? String((rows || []).find(c => String(c.name || '').trim().toLowerCase() === name)?.id || '') : '';
      };
      const inicioId = String((storeMeta.categories || []).find(c => /^inicio$/i.test(String(c.name || '').trim()))?.id || '');
      const storeCategories = [...new Set((state.categories.length ? state.categories : (state.defaultCategory ? [state.defaultCategory] : []))
        .map(id => mapByName(storeMeta.categories, id)).filter(Boolean))];
      let storeDefaultCategory = mapByName(storeMeta.categories, state.defaultCategory);
      if (!storeDefaultCategory) storeDefaultCategory = storeCategories[0] || inicioId || '';
      if (storeDefaultCategory && !storeCategories.includes(storeDefaultCategory)) storeCategories.unshift(storeDefaultCategory);
      const storeTaxGroups = storeMeta.taxGroups || [];
      const activeTaxName = String((activeMeta.taxGroups || []).find(t => String(t.id) === String(state.taxGroupId))?.name || '').trim().toLowerCase();
      const storeTaxGroupId = String(
        (isActiveStore ? storeTaxGroups.find(t => String(t.id) === String(state.taxGroupId)) : null)?.id
        || (activeTaxName ? storeTaxGroups.find(t => String(t.name || '').trim().toLowerCase() === activeTaxName)?.id : '')
        || (Math.round(toNum(state.taxPct)) === 21 ? storeTaxGroups.find(t => /21/.test(String(t.name || '')))?.id : '')
        || ''
      );
      const variantRef = (v, idx) => (v.reference || `${state.reference.trim()}-V${idx + 1}`).trim();
      const ownsVariantIds = storeId === state.initialStore;
      const knownVariantIds = state.variantIdByStore[storeId] || {};
      const variantIdFor = (v, idx) => (ownsVariantIds && v.id) ? v.id : (knownVariantIds[variantRef(v, idx)] || null);
      const priceCents = Math.max(0, Math.round(toNum(state.priceGross) * 100));
      const taxBasisPoints = Math.round(toNum(state.taxPct) * 100);
      const effectiveCostNet = toNum(state.costNet) || toNum(state.suppliers.find(s => String(s.supplierId || '') === String(resolvedSupplierId || ''))?.costNet) || toNum(state.suppliers[0]?.costNet) || 0;
      const payload = {
        name: sv.name.trim(),
        reference: state.reference.trim(),
        productType: state.variants.length ? 'variants' : (state.productType || 'simple'),
        priceCents,
        taxBasisPoints,
        stock: Math.round(toNum(state.stock)),
        unit: 'unit',
        ean: (state.variants.length || state.productType === 'variants') ? '' : state.ean.trim(),
        productEan: (state.variants.length || state.productType === 'variants') ? '' : state.ean.trim(),
        brandId: resolvedBrandId,
        supplierId: resolvedSupplierId,
        active: (!publishDraft && state.isDraft) ? false : state.active,
        ...(publishDraft ? { publishDraft: true, draftOnly: false } : (state.isDraft ? { draftOnly: true } : {})),
        notes: state.notes,
        wholesalePrice: effectiveCostNet,
        weight: toNum(state.weight),
        width: toNum(state.width),
        height: toNum(state.height),
        depth: toNum(state.depth),
        additionalShippingCost: toNum(state.additionalShippingCost),
        additionalDeliveryTimes: state.additionalDeliveryTimes,
        deliveryInStock: state.deliveryInStock,
        deliveryOutStock: state.deliveryOutStock,
        minimalQuantity: state.minimalQuantity,
        lowStockThreshold: state.lowStockThreshold,
        lowStockAlert: state.lowStockAlert,
        outOfStock: state.outOfStock,
        availableNow: state.availableNow,
        availableLater: state.availableLater,
        availableDate: state.availableDate,
        location: state.location,
        redirectType: state.redirectType,
        redirectTargetId: state.redirectTargetId,
        visibility: state.visibility,
        condition: state.condition,
        availableForOrder: state.availableForOrder,
        showPrice: state.showPrice,
        onlineOnly: state.onlineOnly,
        onSale: state.onSale,
        descriptionShort: sv.descriptionShort,
        description: sv.description,
        metaTitle: sv.metaTitle,
        metaDescription: sv.metaDescription,
        slug: sv.slug || slugify(sv.name),
        shortIndexTitle: sv.shortIndexTitle,
        tags: sv.tags,
        defaultCategory: storeDefaultCategory,
        categories: storeCategories,
        taxRulesGroupId: storeTaxGroupId,
        relatedProductIds: state.relatedProductIds,
        images: state.images.map(img => ({
           ...(img.id && storeId === state.initialStore ? { id: img.id } : {}),
          url: img.url || (img.base64 ? `data:image/png;base64,${img.base64}` : ''),
          name: img.name || 'imagen.png',
          legend: (img.legend || '').slice(0, 128),
          isCover: Boolean(img.isCover),
          ...(img.pendingReplace ? { pendingReplace: true } : {})
        })),
        suppliers: state.suppliers.map(s => ({
          ...s,
          reference: s.reference || state.reference.trim(),
          costNet: toNum(s.costNet) || effectiveCostNet
        })),
        basePriceNet: toNum(state.priceNet),
        specificPrices: state.specificPrices.map(sp => ({
          ...sp,
          reduction: sp.reductionType !== 'amount' && Number(sp.reduction || 0) > 1 ? Number(sp.reduction) / 100 : toNum(sp.reduction)
        })),
        defaultVariantId: (() => { const i = state.variants.findIndex(v => v.isDefault); return i >= 0 ? (variantIdFor(state.variants[i], i) || '') : ''; })(),
        variantMeta: {
          ...Object.fromEntries(
            state.variants.map((v, idx) => [variantIdFor(v, idx), v]).filter(([vid]) => vid).map(([vid, v]) => [vid, { priceImpact: toNum(v.impactNet), weightImpact: toNum(v.weight), isDefault: Boolean(v.isDefault), minimalQuantity: Math.max(1, Math.round(toNum(v.minimalQuantity || 1))), upc: String(v.upc || ''), isbn: String(v.isbn || ''), mpn: String(v.mpn || ''), ecotax: toNum(v.ecotax || 0) }])
          ),
          ...Object.fromEntries(
            state.variants.map((v, idx) => [(v.reference || `${state.reference.trim()}-V${idx + 1}`).trim(), { priceImpact: toNum(v.impactNet), weightImpact: toNum(v.weight), isDefault: Boolean(v.isDefault), minimalQuantity: Math.max(1, Math.round(toNum(v.minimalQuantity || 1))), upc: String(v.upc || ''), isbn: String(v.isbn || ''), mpn: String(v.mpn || ''), ecotax: toNum(v.ecotax || 0) }])
          )
        },
        variantImages: {
          ...Object.fromEntries(
            state.variants
              .filter(v => v.id && v.imageIndex !== '' && state.images[Number(v.imageIndex)])
              .map(v => {
                const im = state.images[Number(v.imageIndex)];
                 return [v.id, String((storeId === state.initialStore && im.id) || im.url || '')];
              })
          ),
          ...Object.fromEntries(
            state.variants
              .map((v, idx) => [v, (v.reference || `${state.reference.trim()}-V${idx + 1}`).trim()])
              .filter(([v]) => v.imageIndex !== '' && state.images[Number(v.imageIndex)])
              .map(([v, refKey]) => {
                const im = state.images[Number(v.imageIndex)];
                 return [refKey, String((storeId === state.initialStore && im.id) || im.url || '')];
              })
          )
        },
        variants: state.variants.map((v, idx) => ({
          ...(variantIdFor(v, idx) ? { id: variantIdFor(v, idx) } : {}),
          reference: (v.reference || `${state.reference.trim()}-V${idx + 1}`).trim(),
          attributes: parseAttributes(v.attributesText),
          priceCents: Math.max(0, Math.round(grossFromNet(toNum(state.priceNet) + toNum(v.impactNet),toNum(state.taxPct)) * 100)),
          costNet: resolveVariantSaveCostNet(v.costNet, effectiveCostNet),
          stock: Math.round(toNum(v.stock)),
          ean: (v.ean || '').trim(),
          active: v.active !== false
        }))
      };
      const existingId = state.productIdByStore[storeId] || null;
      if (existingId && state.expectedRevisionByStore[storeId]) {
        payload.expectedRevision = state.expectedRevisionByStore[storeId];
      }
      const intent = JSON.stringify([existingId, payload]);
      const pending = pendingProductSaves.get(storeId);
      // Al reintentar la misma ficha, Central debe poder devolver el resultado anterior.
      const requestId = pending?.intent === intent ? pending.requestId : crypto.randomUUID();
      pendingProductSaves.set(storeId, { intent, requestId });
      const res = await saveCentralProduct(rpc, { store: storeId, id: existingId, requestId, data: payload });
      if (res?.saved !== true || !res.id || res.storeId !== storeId) {
        throw Error('Central no confirmó el producto guardado. Vuelve a intentar el mismo guardado.');
      }
      pendingProductSaves.delete(storeId);
      if (res?.id) state.productIdByStore[storeId] = res.id;
      const savedId = res?.id || existingId;
      if (savedId) {
        if (state.images.some(img => img.base64)) {
          pendingImagesByProduct.set(`${storeId}|${savedId}`, state.images.map(img => ({ ...img })));
        }
        else pendingImagesByProduct.delete(`${storeId}|${savedId}`);
      }
      delete state.expectedRevisionByStore[storeId];
      delete state.catalogueRevisionsByStore[storeId];
      let savedProduct = null;
      if (savedId && typeof rpc === 'function') {
        try {
          const fresh = await rpc('totus_central_product_detail', { p_store: storeId, p_product: savedId });
          if (fresh?.id === savedId && fresh?.store_id === storeId) savedProduct = fresh;
          if (fresh?.updated_at) state.expectedRevisionByStore[storeId] = fresh.updated_at;
          if (Array.isArray(fresh?.variants)) {
            for (let vi = 0; vi < state.variants.length; vi++) {
              const sv = state.variants[vi];
              const vRef = (sv.reference || `${state.reference.trim()}-V${vi + 1}`).trim();
              const matched = fresh.variants.find(fv => fv.active !== false && String(fv.sku || '').trim() === vRef);
              // Los ids de combinación son propios de cada tienda: se guardan por tienda y nunca se comparten.
              if (matched?.id) (state.variantIdByStore[storeId] ||= {})[vRef] = matched.id;
              if (matched?.id && !sv.id && !state.initialStore && state.selectedStores.size <= 1) sv.id = matched.id;
            }
          }
        } catch {}
      }
      results.push({ storeId, id: savedId, res, product: savedProduct, published: publishDraft });
    }
    return results;
  }

  dialog.addEventListener('click', async e => {
    const tabBtn = e.target.closest('[data-odoo-tab]');
    if (tabBtn) {
      state.tab = tabBtn.dataset.odooTab;
      render();
      // Refresca marcas, proveedores y categorías para que aparezcan los elementos recién creados.
      if (Date.now() - (state.metaLoadedAt || 0) > 8000) loadStoreMeta(state.activeStoreTab, true);
      return;
    }
    const actionBtn = e.target.closest('[data-odoo-action]');
    if (actionBtn) {
      let action = actionBtn.dataset.odooAction;
      if (action === 'sync-direction') {
        if (state.busy) return;
        const selectedDir = state.syncDirection || dialog.querySelector('[data-odoo-field="syncDirection"]')?.value || '';
        state.syncDirection = selectedDir;
        if (!selectedDir) {
          dialog.querySelector('[data-odoo-field="syncDirection"]')?.focus();
          return;
        }
        action = selectedDir === 'pull' ? 'pull-now' : 'save-publish';
      }
      if (action === 'search-related') { queueRelatedSearch(true); return; }
      if (action === 'close') {
        onClose?.();
        return;
      }
      if (action === 'back') {
        onBack?.();
        return;
      }
      if (action === 'add-variant') {
        state.productType = 'variants';
        state.variants.push({
          id: null,
          isDefault: state.variants.length === 0,
          attributesText: '',
          reference: `${state.reference || 'VAR'}-V${state.variants.length + 1}`,
          ean: '',
          upc: '',
          isbn: '',
          mpn: '',
          ecotax: 0,
          minimalQuantity: 1,
          costNet: state.costNet,
          impactNet: 0,
          weight: 0,
          stock: 0,
          imageIndex: ''
        });
        state.editingVariantIndex = state.variants.length - 1;
        render();
        return;
      }
      if (action === 'back-variants') {
        state.editingVariantIndex = null;
        render();
        return;
      }
      if (action === 'gen-slug') {
        state.slug = slugify(state.name);
        render();
        return;
      }
      if (action === 'add-tag') {
        const t = state.tagDraft.trim().slice(0, 32);
        if (t && !state.tags.includes(t)) state.tags.push(t);
        state.tagDraft = '';
        render();
        return;
      }
      if (action === 'add-image-url') {
        const u = stripPrestashopWatermark(state.imageUrlDraft);
        if (u) {
          state.images.push({ url: u, name: 'imagen.png', legend: state.name.slice(0, 128), isCover: state.images.length === 0 });
          state.imageUrlDraft = '';
        }
        render();
        return;
      }
      if (action === 'insert-gallery-html') {
        const galleryTags = state.images.map(img =>
          `<p><img src="${h(img.url)}" alt="${h(img.legend || state.name)}" style="max-width:100%;height:auto;" /></p>`
        ).join('\n');
        state.description = (state.description ? state.description + '\n' : '') + galleryTags;
        state.status = 'Galería insertada en la Descripción HTML.';
        state.statusKind = 'ok';
        render();
        return;
      }
      if (action === 'reset-import-hints') {
        state.importUrl = '';
        state.importHintCost = '';
        state.importHintPrice = '';
        state.importHintImpacts = '';
        state.impactAttrAmount = '';
        state.importNotes = '';
        state.importRefUsed = null;
        state.importReview = null;
        state.importReferenceId = '';
        state.status = 'Campos de importación limpiados.';
        state.statusKind = '';
        render();
        return;
      }
      if (action === 'import-apply' && state.importReview) {
        const summary = applyImportReview(state.importReview, state, { picks: state.importPicks, round2, toNum, slugify }); if (!initialProduct) state.isDraft = true;
        state.importReview = null;
        state.status = `Aplicado al formulario: ${summary.applied.length} bloque(s), ${summary.variants} variación(es), ${summary.photos} foto(s). Revisa las pestañas antes de guardar.`;
        state.statusKind = 'ok';
        render();
        return;
      }
      if (action === 'import-discard') {
        state.importReview = null;
        state.status = 'Importación descartada; el formulario no ha cambiado.';
        state.statusKind = '';
        render();
        return;
      }
      if (action === 'add-impact-hint') {
        const meta = currentStoreMeta();
        const attrGroups = Array.isArray(meta.attributes) ? meta.attributes : [];
        const activeGroup = attrGroups.find(g => g.group === state.impactAttrGroup) || attrGroups[0] || null;
        const groupValues = activeGroup?.values || [];
        const attrVal = groupValues.includes(state.impactAttrValue) ? state.impactAttrValue : (groupValues[0] || '');
        const amt = toNum(state.impactAttrAmount);
        if (!attrVal) return;
        const pairs = new Map();
        for (const part of String(state.importHintImpacts || '').split(/;|\n|,(?!\d)/)) {
          const idx = part.lastIndexOf(':');
          if (idx > 0) {
            const k = part.slice(0, idx).trim();
            const v = part.slice(idx + 1).trim();
            if (k) pairs.set(k, v);
          }
        }
        pairs.set(activeGroup?.group ? `${activeGroup.group}: ${attrVal}` : attrVal, String(round2(amt)));
        state.importHintImpacts = [...pairs.entries()].map(([k, v]) => `${k}: ${v}`).join(', ');
        state.impactAttrAmount = '';
        render();
        return;
      }
      if (action === 'add-supplier') {
        state.suppliers.push({ supplierId: '', reference: '', costNet: state.costNet, currency: 'EUR' });
        render();
        return;
      }
      if (action === 'add-offer') {
        state.specificPrices.push({ attributeId: '0', shopId: '0', reduction: 0, reductionType: 'percentage', reductionTax: true, price: -1, fromQuantity: 1, from: '', to: '' });
        render();
        return;
      }
      if (action === 'view-shop' && typeof onOpenShop === 'function') {
        const sid = state.activeStoreTab || [...state.selectedStores][0] || defaultStore;
        onOpenShop(sid, initialProduct.source_id);
        return;
      }
      if (action === 'view-prestashop' && typeof onOpenPrestashop === 'function') {
        const sid = state.activeStoreTab || [...state.selectedStores][0] || defaultStore;
        onOpenPrestashop(sid, initialProduct.source_id);
        return;
      }
      if (action === 'pull-now' && typeof onPullNow === 'function') {
        if (Object.keys(changedFields()).length) {
          state.status = 'Guarda los cambios de la ficha antes de traer la versión de PrestaShop.';
          state.statusKind = 'error';
          render();
          return;
        }
        state.busy = true;
        state.status = 'Trayendo los datos de PrestaShop a Totus Central…';
        state.statusKind = '';
        render();
        try {
          const pullStore = state.activeStoreTab || firstStore;
          const pullProductId = state.productIdByStore[pullStore] || initialProduct.id;
          const fresh = await onPullNow(pullStore, pullProductId);
          if (fresh?.id !== pullProductId || fresh?.store_id !== pullStore) {
            throw Error('Central no pudo recargar la misma ficha después de traer los datos.');
          }
          if (listeners.signal.aborted || !container.isConnected) return;
          pendingImagesByProduct.delete(`${pullStore}|${fresh.id}`);
          listeners.abort();
          mountOdooCard(container, {
            ...options, defaultStore: pullStore, initialProduct: fresh, inlineDraft: null,
            startTab: state.tab, initialStatus: 'Datos traídos de PrestaShop a Totus Central.', initialStatusKind: 'ok'
          });
        } catch (err) {
          state.status = err?.message || 'No se pudieron traer los cambios de PrestaShop.';
          state.statusKind = 'error';
        } finally {
          state.busy = false;
          render();
        }
        return;
      }
      if (action === 'import-url' && typeof importSupplierUrl === 'function') {
        const url = String(state.importUrl || '').trim();
        if (!/^https:\/\/.+/i.test(url)) {
          state.status = 'Introduce una URL HTTPS pública válida del proveedor.';
          state.statusKind = 'error';
          render();
          return;
        }
        state.busy = true;
        state.status = 'Importando ficha, fotos y completando datos con IA Gemini...';
        state.statusKind = '';
        render();
        try {
          if (state.activeStoreTab) await loadStoreMeta(state.activeStoreTab);
          const meta = currentStoreMeta();
          const catalogContext = {
            brands: (meta.brands || []).map(b => ({ id: String(b.id), name: String(b.name || '') })),
            suppliers: (meta.suppliers || []).map(s => ({ id: String(s.id), name: String(s.name || '') })),
            categories: (meta.categories || []).map(c => ({ id: String(c.id), name: String(c.name || '') })),
            attributes: (Array.isArray(meta.attributes) ? meta.attributes : []).map(g => ({ group: String(g.group || ''), values: (g.values || []).map(String) })).filter(g => g.group)
          };
          const userHints = {
            costNet: toNum(state.importHintCost) > 0 ? toNum(state.importHintCost) : null,
            priceGross: toNum(state.importHintPrice) > 0 ? toNum(state.importHintPrice) : null,
            variantImpacts: String(state.importHintImpacts || '').trim() || null,
            brandId: state.brandId || null,
            supplierId: state.supplierId || null,
            defaultCategory: !initialProduct && String(state.defaultCategory) === '2' ? null : state.defaultCategory || null,
            weight: toNum(state.weight) > 0 ? toNum(state.weight) : null,
            width: toNum(state.width) > 0 ? toNum(state.width) : null,
            height: toNum(state.height) > 0 ? toNum(state.height) : null,
            depth: toNum(state.depth) > 0 ? toNum(state.depth) : null,
            notes: String(state.importNotes || '').trim(),
            taxPct: toNum(state.taxPct),
            priceGrossMode: state.importPriceMode === 'base' ? 'base' : 'max',
            referenceProductId: state.importReferenceId || null,
            storeId: state.activeStoreTab || null,
            reference: !initialProduct && String(state.reference || '').trim() ? String(state.reference).trim() : null,
            b2bCookie: String(state.importB2bCookie || '').trim() || null
          };
          let creation=null;
          const destinationIds=[state.activeStoreTab||firstStore].filter(Boolean);
          if(!destinationIds.length)throw Error('No hay un catálogo de Central disponible.');
          const savedDrafts=[],errors=[];
          let res;
          for(const storeId of destinationIds){
            if(!initialProduct){
              if(state.pendingUrlImport?.url!==url)state.pendingUrlImport={url,requests:new Map(),results:new Map()};
              const pending=state.pendingUrlImport;
              if(!pending.requests.has(storeId))pending.requests.set(storeId,crypto.randomUUID());
              creation={requestId:pending.requests.get(storeId)};
              if(pending.results.has(storeId)){
                res=pending.results.get(storeId);
                savedDrafts.push(res.saved_draft);
                continue;
              }
            }
            try{
              const sameStore=storeId===state.activeStoreTab;
              res=await importSupplierUrl(url,state.removeBackground?'auto':'false',sameStore?catalogContext:null,
                sameStore?userHints:{notes:userHints.notes},storeId,creation);
              if(res?.saved_draft){savedDrafts.push(res.saved_draft);state.pendingUrlImport.results.set(storeId,res);}
            }catch(error){
              errors.push((availableStores.find(store=>store.key===storeId)?.label||storeId)+' · '+error.message);
            }
          }
          if(!savedDrafts.length&&errors.length)throw Error(errors.join(' '));
          if(savedDrafts.length){
            const first=savedDrafts.find(item=>item.storeId===state.activeStoreTab)||savedDrafts[0];
            res=state.pendingUrlImport.results.get(first.storeId);
            const message='Borrador guardado en Central. Elige el destino cuando quieras publicarlo. '+errors.join(' ');
            const fresh=await rpc('totus_central_product_detail',{p_store:first.storeId,p_product:first.id});
            if(fresh?.id!==first.id||fresh.store_id!==first.storeId)
              throw Error(message+' No se pudo reabrir el borrador guardado.');
            onImportReview?.(res);
            listeners.abort();
            mountOdooCard(container,{...options,defaultStore:first.storeId,initialProduct:fresh,
              startImport:false,initialImportUrl:'',inlineDraft:null,initialStatus:message,initialStatusKind:errors.length?'error':'ok'});
            await onSaved(savedDrafts);
            return;
          }
          state.importRefUsed = res?.ref_used || null;
          if (res?.plan) {
            state.importReview = res;
            state.importPicks = reviewDefaults(res, state);
            // Rellena el borrador nuevo con los datos básicos y conserva la revisión del plan.
            if (!initialProduct) {
              const { product = {}, draft = {}, fields = {} } = res;
              if (!state.name && (draft.name || product.title)) {
                state.name = String(draft.name || product.title).slice(0, 128);
                state.slug = String(draft.slug || slugify(state.name)).slice(0, 128);
                if (!state.metaTitle) state.metaTitle = String(draft.metaTitle || state.name).slice(0, 255);
              }
              if (!state.reference && (draft.reference || product.reference)) state.reference = String(draft.reference || product.reference).slice(0, 64);
              if (!state.ean && !(state.variants.length || state.productType === 'variants') && (draft.ean || product.ean)) state.ean = String(draft.ean || product.ean);
              if (!state.brandId && fields.brandId?.value) state.brandId = String(fields.brandId.value);
              if (!state.description && draft.description) state.description = String(draft.description);
              if (!state.descriptionShort && draft.descriptionShort) state.descriptionShort = String(draft.descriptionShort);
              // Regla de Diego: el alta por URL se completa sola, sin pedirle revisar ni aplicar.
              // Se aplica todo lo leído/deducido (fotos, precios, variaciones) si el borrador está vacío;
              // lo deducido queda anotado en la revisión, sin bloquear.
              if (!state.variants.length && !state.images.length &&
                  !toNum(state.priceGross) && !toNum(state.costNet)) {
                applyImportReview(res, state, { picks: state.importPicks, round2, toNum, slugify }); if (!initialProduct) state.isDraft = true;
              }
            }
            if (res.ref_used?.id) state.importReferenceId = res.ref_used.id;
            const errCount = (res.plan.errors || []).length + (res.validation?.errors || []).length;
            const applied = Boolean(state.importApplied);
            const hasNotes = errCount || res.plan.warnings?.length;
            state.status = `Ficha ${applied ? 'rellenada' : 'leída'}: ${state.images.length || (res.photos || []).filter(p => p?.pngUrl).length} foto(s) y ${(res.plan.combinations || []).length} variación(es).${hasNotes ? ' Observaciones anotadas en la ficha.' : ''}`;
            state.statusKind = errCount || res.ai_status === 'error' ? 'error' : 'ok';
            onImportReview?.(res);
            return;
          }
          const p = res?.product || {};
          const ai = res?.ai || null;
          if (ai?.name || p.title) {
            state.name = String(ai?.name || p.title).slice(0, 128);
            state.slug = String(ai?.slug || slugify(state.name)).slice(0, 128);
            state.metaTitle = String(ai?.metaTitle || state.name).slice(0, 255);
          }
          if ((ai?.reference || p.reference) && !state.reference) state.reference = String(ai?.reference || p.reference).slice(0, 64);
          if (p.ean && !state.ean && !(state.variants.length || state.productType === 'variants')) state.ean = String(p.ean);
          if ((ai?.mpn || p.mpn) && !state.mpn) state.mpn = String(ai?.mpn || p.mpn);
          if (ai?.deliveryInStock) state.deliveryInStock = String(ai.deliveryInStock);
          if (ai?.deliveryOutStock) state.deliveryOutStock = String(ai.deliveryOutStock);
          if (ai?.availableNow) state.availableNow = String(ai.availableNow);
          if (ai?.availableLater) state.availableLater = String(ai.availableLater);
          if (ai?.descriptionShort || p.short_description) state.descriptionShort = String(ai?.descriptionShort || p.short_description);
          if (ai?.description || p.description) state.description = String(ai?.description || p.description);
          if (ai?.metaDescription || p.short_description) state.metaDescription = String(ai?.metaDescription || p.short_description).slice(0, 512);
          if (ai?.shortIndexTitle) state.shortIndexTitle = String(ai.shortIndexTitle).slice(0, 128);
          if (Array.isArray(ai?.tags) && ai.tags.length) state.tags = ai.tags.map(t => String(t).trim()).filter(Boolean).slice(0, 12);
          if ((ai?.weight != null || p.weight != null) && !state.weight) state.weight = toNum(ai?.weight ?? p.weight);
          if ((ai?.width != null || p.width != null) && !state.width) state.width = toNum(ai?.width ?? p.width);
          if ((ai?.height != null || p.height != null) && !state.height) state.height = toNum(ai?.height ?? p.height);
          if ((ai?.depth != null || p.depth != null) && !state.depth) state.depth = toNum(ai?.depth ?? p.depth);
          const safeScraperPrice = p.b2b_logged_in ? null : p.price;
          const rawGross = ai?.priceGross ?? (toNum(state.importHintPrice) > 0 ? toNum(state.importHintPrice) : safeScraperPrice);
          if (rawGross != null && (toNum(state.importHintPrice) > 0 || !state.priceGross || Number(ai?.priceGross) > 0)) {
            const gross = round2(toNum(rawGross));
            if (gross > 0) {
              state.priceGross = gross;
              state.priceNet = Number(ai?.priceNet) > 0 ? Number(Number(ai.priceNet).toFixed(6)) : netFromGross(gross,toNum(state.taxPct));
            }
          }
          const importedCost = toNum(state.importHintCost) > 0
            ? toNum(state.importHintCost)
            : (toNum(p.wholesale_price) > 0 ? toNum(p.wholesale_price) : toNum(ai?.costNet ?? 0));
          if (importedCost > 0) {
            state.costNet = round2(importedCost);
          }
          const brands = meta.brands || [];
          const titleUrlLow = `${state.name || ''} ${p.title || ''} ${p.brand || ''} ${url}`.toLowerCase();
          const brandStop = new Set(['by', 'de', 'del', 'the', 'and', 'con', 'sin']);
          const scoreBrand = b => {
            const bn = String(b?.name || '').trim().toLowerCase();
            const brandLow = String(p.brand || '').trim().toLowerCase();
            if (bn.length < 3) return 0;
            if (brandLow && bn === brandLow) return 1000 + bn.length;
            if (titleUrlLow.includes(bn)) return 500 + bn.length;
            const words = bn.split(/[\s\-_./]+/).filter(w => w.length >= 3 && !brandStop.has(w));
            if (words.length >= 2 && words.every(w => titleUrlLow.includes(w))) return 200 + words.length * 50 + bn.length;
            return 0;
          };
          const bestLocalBrand = [...brands].map(b => ({ b, s: scoreBrand(b) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s)[0];
          const aiBrand = ai?.brandId ? brands.find(b => String(b.id) === String(ai.brandId)) : null;
          if (bestLocalBrand && (!aiBrand || bestLocalBrand.s > scoreBrand(aiBrand))) {
            state.brandId = String(bestLocalBrand.b.id);
          } else if (aiBrand) {
            state.brandId = String(aiBrand.id);
          } else if (!state.brandId && bestLocalBrand) {
            state.brandId = String(bestLocalBrand.b.id);
          }
          const suppliersList = meta.suppliers || [];
          if (ai?.supplierId && suppliersList.some(s => String(s.id) === String(ai.supplierId))) {
            state.supplierId = String(ai.supplierId);
          } else if (!state.supplierId) {
            const hostBase = new URL(url).hostname.replace(/^www\./, '').split('.')[0].toLowerCase();
            const matchedSup = suppliersList.find(s => String(s.name || '').toLowerCase().includes(hostBase));
            if (matchedSup) state.supplierId = String(matchedSup.id);
          }
          if (state.supplierId) {
            const existingSup = state.suppliers.find(s => String(s.supplierId) === state.supplierId);
            if (existingSup) {
              if (!existingSup.reference && state.reference) existingSup.reference = state.reference;
              if (!toNum(existingSup.costNet) && toNum(state.costNet) > 0) existingSup.costNet = toNum(state.costNet);
            } else {
              state.suppliers.push({ supplierId: state.supplierId, reference: state.reference || '', costNet: toNum(state.costNet), currency: 'EUR' });
            }
          }
          if (ai?.defaultCategory && (meta.categories || []).some(c => String(c.id) === String(ai.defaultCategory))) {
            state.defaultCategory = String(ai.defaultCategory);
          }
          if (Array.isArray(ai?.categoryIds) && ai.categoryIds.length) {
            const validCats = ai.categoryIds.map(String).filter(cid => (meta.categories || []).some(c => String(c.id) === cid));
            if (validCats.length) state.categories = [...new Set([state.defaultCategory, ...validCats].filter(Boolean))];
          }
          const importedPhotos = (Array.isArray(res?.photos) ? res.photos : []).filter(ph => ph?.pngUrl);
          const importedIdxToStateIdx = {};
          if (importedPhotos.length) {
            const existingUrls = new Set(state.images.flatMap(img => [img.sourceUrl, img.url].filter(Boolean)));
            const existingHashes = new Set(state.images.map(img => img.sha256).filter(Boolean));
            const hasCover = state.images.some(img => img.isCover);
            for (let pi = 0; pi < importedPhotos.length; pi++) {
              const ph = importedPhotos[pi];
              const existingIdx = state.images.findIndex(img => (ph.url && (img.sourceUrl === ph.url || img.url === ph.url)) || (ph.sha256 && img.sha256 === ph.sha256) || img.url === ph.pngUrl);
              if (existingIdx >= 0) {
                importedIdxToStateIdx[pi] = existingIdx;
                continue;
              }
              if ((ph.url && existingUrls.has(ph.url)) || (ph.sha256 && existingHashes.has(ph.sha256)) || existingUrls.has(ph.pngUrl)) continue;
              if (ph.url) existingUrls.add(ph.url);
              if (ph.sha256) existingHashes.add(ph.sha256);
              state.images.push({
                url: ph.pngUrl,
                sourceUrl: ph.url || '',
                sha256: ph.sha256 || '',
                name: ph.name || `producto-${pi + 1}.png`,
                legend: (state.name || 'Producto').slice(0, 128),
                isCover: !hasCover && state.images.length === 0
              });
              importedIdxToStateIdx[pi] = state.images.length - 1;
            }
          }
          const detectedVars = p.variants_detected && typeof p.variants_detected === 'object' && Object.keys(p.variants_detected).length
            ? p.variants_detected
            : (ai?.variants_suggested && typeof ai.variants_suggested === 'object' ? ai.variants_suggested : {});
          const varGroups = Object.entries(detectedVars);
          let addedVariants = 0;
          if (varGroups.length) {
            let combos = [{}];
            for (const [group, values] of varGroups) {
              if (!Array.isArray(values) || !values.length) continue;
              const next = [];
              for (const baseCombo of combos) {
                for (const val of values) {
                  next.push({ ...baseCombo, [group]: String(val) });
                  if (next.length >= 50) break;
                }
                if (next.length >= 50) break;
              }
              combos = next;
            }
            const baseRef = (state.reference || slugify(state.name).toUpperCase() || 'PROD').slice(0, 44);
            const hasDef = state.variants.some(v => v.isDefault);
            const manualImpacts = {};
            for (const part of String(state.importHintImpacts || '').split(/[,;\n]+/)) {
              const idx = part.indexOf(':');
              if (idx > 0) {
                const k = part.slice(0, idx).trim().toLowerCase();
                const v = Number(part.slice(idx + 1).trim().replace(',', '.'));
                if (k && Number.isFinite(v)) manualImpacts[k] = round2(v);
              }
            }
            const aiImpacts = ai?.variantImpacts && typeof ai.variantImpacts === 'object'
              ? Object.fromEntries(Object.entries(ai.variantImpacts).map(([k, v]) => [String(k).trim().toLowerCase(), round2(toNum(v))]))
              : {};
            const normTok = s => String(s || '').trim().toLowerCase().replace(/\s+/g, '');
            const lookupImpact = attrs => {
              const vals = Object.values(attrs).map(v => normTok(v)).filter(Boolean);
              for (const val of vals) {
                const mKey = Object.keys(manualImpacts).find(k => normTok(k) === val);
                if (mKey) return manualImpacts[mKey];
              }
              return 0;
            };
            const aiImageMap = ai?.variantImageMap && typeof ai.variantImageMap === 'object' ? ai.variantImageMap : {};
            const lookupImageIndex = attrs => {
              const vals = Object.values(attrs).map(v => normTok(v)).filter(Boolean);
              for (const val of vals) {
                const iKey = Object.keys(aiImageMap).find(k => normTok(k) === val);
                if (iKey !== undefined) {
                  const rawIdx = Number(aiImageMap[iKey]);
                  const mapped = importedIdxToStateIdx[rawIdx];
                  if (Number.isInteger(mapped) && state.images[mapped]) return String(mapped);
                }
              }
              for (const val of vals) {
                if (val.length < 3) continue;
                const pi = importedPhotos.findIndex(ph => `${ph.name || ''} ${ph.url || ''}`.toLowerCase().replace(/\s+/g, '').includes(val));
                if (pi >= 0 && importedIdxToStateIdx[pi] !== undefined) return String(importedIdxToStateIdx[pi]);
              }
              return '';
            };
            combos.forEach((attrs, ci) => {
              const attrText = Object.entries(attrs).map(([k, v]) => `${k}: ${v}`).join('; ');
              if (!attrText || state.variants.some(v => v.attributesText === attrText)) return;
              const suffix = Object.values(attrs).map(v => String(v).replace(/[^a-z0-9]/gi, '').toUpperCase()).filter(Boolean).join('-').slice(0, 16) || `V${state.variants.length + 1}`;
              state.variants.push({
                id: null,
                sourceId: '',
                isDefault: !hasDef && state.variants.length === 0 && ci === 0,
                attributesText: attrText,
                reference: `${baseRef}-${suffix}`.slice(0, 64),
                ean: '',
                costNet: state.costNet || 0,
                impactNet: lookupImpact(attrs),
                weight: 0,
                minimalQuantity: 1,
                upc: '',
                isbn: '',
                mpn: '',
                ecotax: 0,
                stock: 0,
                imageId: '',
                imageIndex: lookupImageIndex(attrs)
              });
              addedVariants++;
            });
            if (state.variants.length) state.productType = 'variants';
          }
          if (!toNum(state.importHintCost) && toNum(state.costNet) > 0) state.importHintCost = String(state.costNet);
          const maxVarImpact = state.variants.reduce((m, v) => Math.max(m, toNum(v.impactNet)), 0);
          const effectiveHintPvp = maxVarImpact > 0
            ? round2(grossFromNet(toNum(state.priceNet) + maxVarImpact,toNum(state.taxPct)))
            : toNum(state.priceGross);
          if (!toNum(state.importHintPrice) && effectiveHintPvp > 0) state.importHintPrice = String(effectiveHintPvp);
          if (!state.importHintBrandId && state.brandId) state.importHintBrandId = state.brandId;
          if (!state.importHintSupplierId && state.supplierId) state.importHintSupplierId = state.supplierId;
          if (!state.importHintCategory && state.defaultCategory && state.defaultCategory !== '2') state.importHintCategory = state.defaultCategory;
          if (!toNum(state.importHintWeight) && toNum(state.weight) > 0) state.importHintWeight = String(state.weight);
          if (!toNum(state.importHintWidth) && toNum(state.width) > 0) state.importHintWidth = String(state.width);
          if (!toNum(state.importHintHeight) && toNum(state.height) > 0) state.importHintHeight = String(state.height);
          if (!toNum(state.importHintDepth) && toNum(state.depth) > 0) state.importHintDepth = String(state.depth);
          if (!state.importHintImpacts && ai?.variantImpacts && typeof ai.variantImpacts === 'object' && Object.keys(ai.variantImpacts).length) {
            state.importHintImpacts = Object.entries(ai.variantImpacts).map(([k, v]) => `${k}: ${v}`).join(', ');
          }
          const aiNote = res?.ai_status === 'ok'
            ? 'Completado con IA Gemini.'
            : (res?.ai_status === 'no_key' ? 'Falta clave de Gemini en APIs.' : (res?.ai_error ? `IA Gemini falló: ${res.ai_error}` : ''));
          const b2bNote = res?.b2b?.browserReading
            ? 'Coste leído en tu sesión del navegador.'
            : p.b2b_logged_in
            ? 'Sesión B2B activa.'
            : (p.b2b_reason === 'captcha' ? 'Login B2B bloqueado por CAPTCHA: introduce el coste neto manualmente.' : '');
          state.status = `Ficha importada: ${importedPhotos.length} foto(s) y ${addedVariants} variación(es). ${b2bNote} ${aiNote}`.replace(/\s+/g, ' ').trim();
          state.statusKind = res?.ai_status === 'error' ? 'error' : 'ok';
        } catch (err) {
          state.status = err?.message || 'No se pudo importar la ficha del proveedor.';
          state.statusKind = 'error';
        } finally {
          state.busy = false;
          render();
        }
        return;
      }
      if (action === 'save-central' || action === 'save-publish') {
        const isPublish = action === 'save-publish';
        state.busy = true;
        state.status = isPublish
          ? 'Guardando en Central y sincronizando con PrestaShop...'
          : (state.isDraft ? 'Guardando borrador en Central (sin enviar a PrestaShop)...' : 'Guardando en Central...');
        state.statusKind = '';
        render();
        try {
          // A second save of the same version can supersede an outgoing job
          // whose before snapshot still contains the original web image.
          const destinations = [...state.selectedStores].map(storeId => ({ storeId, id: state.productIdByStore[storeId] }));
          const sendExisting = isPublish && initialProduct?.source_id && typeof onPublish === 'function' &&
            destinations.length && destinations.every(item => item.id) && !Object.keys(changedFields()).length;
          let saved = sendExisting ? destinations : await saveToCentral({ publishDraft: isPublish });
          if (isPublish) {
            state.isDraft = false;
            if (typeof onPublish === 'function') {
              const pubRes = await onPublish(saved, state);
              if (sendExisting && pubRes?.needsQueue) {
                saved = await saveToCentral({ publishDraft: true });
                await onPublish(saved, state);
              }
              for (const img of state.images) delete img.pendingReplace;
              for (const item of saved) pendingImagesByProduct.delete(`${item.storeId}|${item.id}`);
            }
          }
          originalDraft = structuredClone(editableState());
          await onSaved(saved);
          if (state.importAppliedId && typeof rpc === 'function') {
            // Registro de lo que se guardó frente a lo propuesto (si la migración aún no existe, no pasa nada).
            const first = saved.find(x => x?.id) || saved[0];
            Promise.resolve().then(() => rpc('totus_product_ai_import_saved', { p_import: state.importAppliedId, p_product: String(first?.id || ''), p_values: { name: state.name, reference: state.reference, priceNet: toNum(state.priceNet), costNet: toNum(state.costNet), brandId: state.brandId, defaultCategory: state.defaultCategory, variants: state.variants.map(v => ({ attributes: v.attributesText, reference: v.reference, impactNet: toNum(v.impactNet), costNet: toNum(v.costNet) })) } })).catch(() => {});
            state.importAppliedId = null;
          }
          const queuedTotal = saved.reduce((acc, r) => acc + (Number(r.res?.queued) || 0), 0);
          state.status = isPublish && typeof onPublish === 'function'
            ? 'Sincronización de Totus Central a PrestaShop completada.'
            : queuedTotal > 0
            ? `Guardado y encolado para sincronizar con PrestaShop (${queuedTotal} envío/s).`
            : 'Guardado correctamente en Totus Central FINAL.';
          state.statusKind = 'ok';
        } catch (err) {
          state.status = err?.message || 'No se pudo guardar el producto.';
          state.statusKind = 'error';
        } finally {
          state.busy = false;
          render();
        }
        return;
      }
    }

    const editVar = e.target.closest('[data-odoo-edit-var]');
    if (editVar) { state.editingVariantIndex = Number(editVar.dataset.odooEditVar); render(); return; }
    const pickVarImg = e.target.closest('[data-odoo-pick-var-img]');
    if (pickVarImg) {
      const vi = Number(pickVarImg.dataset.odooPickVarImg);
      if (state.variants[vi]) {
        state.variants[vi].imageIndex = String(pickVarImg.dataset.imgIdx ?? '');
        state.variants[vi].imageId = state.variants[vi].imageIndex !== '' ? String(state.images[Number(state.variants[vi].imageIndex)]?.id || '') : '';
      }
      render();
      return;
    }
    const delVar = e.target.closest('[data-odoo-remove-var]');
    if (delVar) { state.variants.splice(Number(delVar.dataset.odooRemoveVar), 1); state.editingVariantIndex = null; render(); return; }
    const delTag = e.target.closest('[data-odoo-remove-tag]');
    if (delTag) { state.tags.splice(Number(delTag.dataset.odooRemoveTag), 1); render(); return; }
    const addRel = e.target.closest('[data-odoo-add-rel]');
    if (addRel) {
      const rid = addRel.dataset.odooAddRel;
      if (!state.relatedProductIds.includes(rid)) state.relatedProductIds.push(rid);
      render();
      return;
    }
    const delRel = e.target.closest('[data-odoo-remove-rel]');
    if (delRel) { state.relatedProductIds.splice(Number(delRel.dataset.odooRemoveRel), 1); render(); return; }
    const removeBg = e.target.closest('[data-odoo-img-remove-bg]');
    if (removeBg) {
      const img = state.images[Number(removeBg.dataset.odooImgRemoveBg)];
      if (!img || state.busy) return;
      const originalUrl = img.url;
      state.busy = true;
      state.status = 'Quitando el fondo de la imagen…';
      state.statusKind = '';
      render();
      try {
        let blob;
        try {
          const response = await fetch(originalUrl, { signal: AbortSignal.any([listeners.signal, AbortSignal.timeout(10000)]) });
          if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw Error();
          blob = await response.blob();
        } catch {
          if (listeners.signal.aborted) return;
          if (!readRemoteImage || !/^https:\/\//i.test(originalUrl)) throw Error('No se pudo leer la foto guardada.');
          blob = await readRemoteImage(originalUrl);
        }
        const file = new File([blob], img.name || 'imagen.png', { type: blob.type });
        try {
          const processed = await normalizeProductImage(file, { requireBackgroundRemoval: true });
          if (listeners.signal.aborted || !state.images.includes(img) || img.url !== originalUrl) return;
          const url = `data:image/png;base64,${processed.base64}`;
          for (const variant of state.variants) {
            if (variant.imageId === originalUrl) variant.imageId = url;
          }
          Object.assign(img, { url, base64: processed.base64, name: processed.name, pendingReplace: true });
          state.status = 'Fondo eliminado. Guarda la ficha para aplicar el cambio.';
          state.statusKind = 'ok';
        } catch (bgErr) {
          if (originalUrl.startsWith('data:image/png;base64,') && /fondo uniforme/i.test(String(bgErr?.message || ''))) {
            img.pendingReplace = true;
            state.status = 'La imagen ya tiene fondo transparente. Guarda o sincroniza para enviarla a PrestaShop.';
            state.statusKind = 'ok';
          } else {
            throw bgErr;
          }
        }
      } catch (error) {
        state.status = error?.message || 'No se pudo quitar el fondo de la imagen.';
        state.statusKind = 'error';
      } finally {
        state.busy = false;
        if (!listeners.signal.aborted) render();
      }
      return;
    }
    const delImg = e.target.closest('[data-odoo-img-del]');
    if (delImg) { state.images.splice(Number(delImg.dataset.odooImgDel), 1); render(); return; }
    const moveImg = e.target.closest('[data-odoo-img-move]');
    if (moveImg) {
      const idx = Number(moveImg.dataset.odooImgMove), dir = Number(moveImg.dataset.dir), to = idx + dir;
      if (to >= 0 && to < state.images.length) {
        const [item] = state.images.splice(idx, 1);
        state.images.splice(to, 0, item);
      }
      render();
      return;
    }
    const delSup = e.target.closest('[data-odoo-remove-sup]');
    if (delSup) { state.suppliers.splice(Number(delSup.dataset.odooRemoveSup), 1); render(); return; }
    const delImpact = e.target.closest('[data-odoo-remove-impact]');
    if (delImpact) {
      const targetKey = String(delImpact.dataset.odooRemoveImpact || '').trim().toLowerCase();
      const kept = String(state.importHintImpacts || '').split(/;|\n|,(?!\d)/).map(s => s.trim()).filter(Boolean).filter(part => {
        const idx = part.lastIndexOf(':');
        return idx <= 0 || part.slice(0, idx).trim().toLowerCase() !== targetKey;
      });
      state.importHintImpacts = kept.join(', ');
      render();
      return;
    }
    const delOffer = e.target.closest('[data-odoo-remove-offer]');
    if (delOffer) { state.specificPrices.splice(Number(delOffer.dataset.odooRemoveOffer), 1); render(); }
  },{signal:listeners.signal});

  dialog.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing && e.target.dataset.odooField === 'relatedQuery') {
      e.preventDefault();
      queueRelatedSearch(true);
    }
  },{signal:listeners.signal});

  dialog.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.odooField === 'relatedQuery') {
      state.relatedQuery = t.value;
      queueRelatedSearch();
      return;
    }
    if (t.dataset.odooPrice === 'net') {
      state.priceNet = toNum(t.value);
      state.priceGross = round2(grossFromNet(state.priceNet,toNum(state.taxPct)));
      const grossInput = dialog.querySelector('[data-odoo-price="gross"]');
      if (grossInput) grossInput.value = state.priceGross;
      refreshGeneralPrices();
      return;
    }
    if (t.dataset.odooPrice === 'gross') {
      state.priceGross = toNum(t.value);
      state.priceNet = netFromGross(state.priceGross,toNum(state.taxPct));
      const netInput = dialog.querySelector('[data-odoo-price="net"]');
      if (netInput) netInput.value = round2(state.priceNet);
      refreshGeneralPrices();
      return;
    }
    if (t.dataset.odooOffer !== undefined) {
      const idx = Number(t.dataset.odooOffer);
      const sp = state.specificPrices[idx];
      if (!sp) return;
      const key = t.dataset.key;
      if (key === 'attributeId') sp.attributeId = String(t.value || '0');
      else if (key === 'reduction') sp.reduction = sp.reductionType === 'amount' ? toNum(t.value) : toNum(t.value) / 100;
      else if (key === 'reductionType') {
        const prev = sp.reductionType === 'amount' ? 'amount' : 'percentage';
        sp.reductionType = t.value === 'amount' ? 'amount' : 'percentage';
        if (prev !== sp.reductionType && toNum(sp.reduction) > 0) {
          sp.reduction = sp.reductionType === 'amount' ? round2(toNum(sp.reduction) * 100) : toNum(sp.reduction) / 100;
        }
      }
      else if (key === 'reductionTax') sp.reductionTax = t.value !== '0';
      else if (key === 'fromQuantity') sp.fromQuantity = Math.max(1, Math.round(toNum(t.value)));
      else if (key === 'from') sp.from = t.value ? `${t.value} 00:00:00` : '';
      else if (key === 'to') sp.to = t.value ? `${t.value} 23:59:59` : '';
      return;
    }
    if (t.dataset.odooField) {
      const prevCost = toNum(state.costNet);
      state[t.dataset.odooField] = t.value;
      if (t.dataset.odooField === 'costNet') {
        const nextCost = toNum(t.value);
        state.suppliers.forEach(s => {
          if (!toNum(s.costNet) || toNum(s.costNet) === prevCost) s.costNet = nextCost;
        });
        const isExisting = Boolean(initialProduct?.id || Object.values(state.productIdByStore || {}).some(Boolean));
        state.variants.forEach(v => {
          const isBlank = v.costNet === '' || v.costNet === null || v.costNet === undefined;
          if (isExisting ? (isBlank || (prevCost > 0 && toNum(v.costNet) === prevCost)) : (!toNum(v.costNet) || toNum(v.costNet) === prevCost)) {
            v.costNet = nextCost;
          }
        });
        refreshGeneralPrices();
      }
      if (t.dataset.odooField === 'supplierId' && t.value) {
        if (!state.suppliers.some(s => String(s.supplierId || '') === String(t.value))) {
          const emptyRow = state.suppliers.find(s => !s.supplierId);
          if (emptyRow) emptyRow.supplierId = String(t.value);
          else state.suppliers.push({ supplierId: String(t.value), reference: '', costNet: toNum(state.costNet), currency: 'EUR' });
        }
      }
      if (t.dataset.odooField === 'impactAttrGroup') {
        const meta = currentStoreMeta();
        const grp = (meta.attributes || []).find(g => g.group === t.value);
        state.impactAttrValue = grp?.values?.[0] || '';
        render();
        return;
      }
      if (t.dataset.odooField === 'taxPct') {
        state.priceGross = round2(grossFromNet(state.priceNet,toNum(state.taxPct)));
        render();
      }
      return;
    }
    if (t.dataset.odooVarPvp !== undefined) {
      const idx = Number(t.dataset.odooVarPvp);
      const v = state.variants[idx];
      if (!v) return;
      const targetPvp = toNum(t.value);
      const targetNet = netFromGross(targetPvp,toNum(state.taxPct));
      const nextImpact = Number((targetNet - toNum(state.priceNet)).toFixed(6));
      v.impactNet = nextImpact;
      const impInput = dialog.querySelector(`[data-odoo-var="${idx}"][data-key="impactNet"]`);
      if (impInput) impInput.value = nextImpact;
      const netLabel = dialog.querySelector(`[data-odoo-var-final-net="${idx}"]`);
      if (netLabel) netLabel.textContent = `${targetNet.toFixed(2)} €` + (state.editingVariantIndex === idx ? '' : ' neto');
      const grossLabel = dialog.querySelector(`[data-odoo-var-final-gross="${idx}"]`);
      if (grossLabel) grossLabel.textContent = `${targetPvp.toFixed(2)} €`;
      return;
    }
    if (t.dataset.odooVar !== undefined) {
      const idx = Number(t.dataset.odooVar);
      state.variants[idx][t.dataset.key] = t.value;
      if (t.dataset.key === 'impactNet') {
        const finalNet = toNum(state.priceNet) + toNum(t.value);
        const finalGross = round2(grossFromNet(finalNet,toNum(state.taxPct)));
        const pvpInput = dialog.querySelector(`[data-odoo-var-pvp="${idx}"]`);
        if (pvpInput) pvpInput.value = finalGross.toFixed(2);
        const netLabel = dialog.querySelector(`[data-odoo-var-final-net="${idx}"]`);
        if (netLabel) netLabel.textContent = `${finalNet.toFixed(2)} €` + (state.editingVariantIndex === idx ? '' : ' neto');
        const grossLabel = dialog.querySelector(`[data-odoo-var-final-gross="${idx}"]`);
        if (grossLabel) grossLabel.textContent = `${finalGross.toFixed(2)} €`;
      }
      if (t.dataset.key === 'imageIndex') render();
      return;
    }
    if (t.dataset.odooImgLegend !== undefined) {
      state.images[Number(t.dataset.odooImgLegend)].legend = t.value;
      return;
    }
    if (t.dataset.odooSup !== undefined) {
      const idx = Number(t.dataset.odooSup);
      const prevSupCost = toNum(state.suppliers[idx]?.costNet);
      state.suppliers[idx][t.dataset.key] = t.value;
      if (t.dataset.key === 'costNet' && (idx === 0 || String(state.suppliers[idx]?.supplierId || '') === String(state.supplierId || ''))) {
        const nextSupCost = toNum(t.value);
        if (!toNum(state.costNet) || toNum(state.costNet) === prevSupCost) {
          state.costNet = nextSupCost;
          const costInp = dialog.querySelector('[data-odoo-field="costNet"]');
          if (costInp) costInp.value = nextSupCost;
          state.variants.forEach(v => {
            if (!toNum(v.costNet) || toNum(v.costNet) === prevSupCost) v.costNet = nextSupCost;
          });
        }
      }
      return;
    }
    if (t.dataset.odooOv) {
      state.perStoreOverrides[t.dataset.odooOv] ??= {};
      state.perStoreOverrides[t.dataset.odooOv][t.dataset.key] = t.value;
    }
  },{signal:listeners.signal});

  dialog.addEventListener('change', async e => {
    const t = e.target;
    if (t.dataset.odooField === 'syncDirection') { state.syncDirection = t.value; return; }
    if (t.dataset.odooCheck) { state[t.dataset.odooCheck] = t.checked; return; }
    if (t.dataset.odooImportPick) { state.importPicks = { ...state.importPicks, [t.dataset.odooImportPick]: t.checked }; return; }
    if (t.dataset.odooVarDefault !== undefined) {
      const idx = Number(t.dataset.odooVarDefault);
      state.variants.forEach((v, i) => { v.isDefault = i === idx; });
      return;
    }
    if (t.dataset.odooCover !== undefined) {
      const idx = Number(t.dataset.odooCover);
      state.images.forEach((img, i) => { img.isCover = i === idx; });
      return;
    }
    if (t.dataset.odooStoreToggle) {
      const sid = t.dataset.odooStoreToggle;
      if (t.checked) {
        state.selectedStores.add(sid);
        await loadStoreMeta(sid);
      } else if (state.isDraft || state.selectedStores.size > 1) {
        state.selectedStores.delete(sid);
      }
      render();
      return;
    }
    if (t.dataset.odooReplaceImg !== undefined && t.files?.[0]) {
      const idx = Number(t.dataset.odooReplaceImg);
      const file = t.files[0];
      try {
        const processed = await normalizeProductImage(file, { removeBackground: state.removeBackground });
        state.images[idx] = {
          ...state.images[idx],
          url: `data:image/png;base64,${processed.base64}`,
          base64: processed.base64,
          name: processed.name,
          pendingReplace: true
        };
      } catch (err) {
        state.status = err?.message || 'No se pudo procesar la imagen.';
        state.statusKind = 'error';
      }
      render();
      return;
    }
    if (t.dataset.odooUpload && t.files?.length) {
      for (const file of t.files) {
        try {
          const processed = await normalizeProductImage(file, { removeBackground: state.removeBackground });
          const isCover = t.dataset.odooUpload === 'cover' || state.images.length === 0;
          if (isCover) state.images.forEach(img => { img.isCover = false; });
          state.images.unshift({
            url: `data:image/png;base64,${processed.base64}`,
            base64: processed.base64,
            name: processed.name,
            legend: state.name.slice(0, 128),
            isCover
          });
        } catch (err) {
          state.status = err?.message || 'No se pudo procesar la imagen.';
          state.statusKind = 'error';
        }
      }
      render();
    }
  },{signal:listeners.signal});

  render();
  if (firstStore) {
    void loadStoreMeta(firstStore);
    if (initialProduct?.id && typeof rpc === 'function') {
      void rpc('totus_central_product_detail', { p_store: firstStore, p_product: initialProduct.id }).then(fresh => {
        if (!fresh?.id) return;
        const fd = fresh.details || {};
        const draft = dialog.getProductDraft?.();
        if (Array.isArray(fresh.variants) && !draft?.fields.variants) {
          const defId = String(fd.defaultVariantId || '');
          const anyDef = fresh.variants.some(x => x.is_default || fd.variantMeta?.[x.id]?.isDefault || x.id === defId);
          for (const sv of state.variants) {
            const fv = fresh.variants.find(x => x.id === sv.id);
            if (!fv) continue;
            const catE = Array.isArray(fresh.catalogue) ? fresh.catalogue.find(c => c.variant_id === fv.id) : null;
            if (!sv.imageId && (fv.image_id || fd.variantImages?.[fv.id])) {
              sv.imageId = String(fv.image_id || fd.variantImages?.[fv.id] || '');
              sv.imageIndex = '';
            }
            if (catE?.ean && !sv.ean) sv.ean = catE.ean;
            if (anyDef) sv.isDefault = fv.id === defId || Boolean(fv.is_default) || Boolean(fd.variantMeta?.[fv.id]?.isDefault);
            const wImp = fd.variantMeta?.[fv.id]?.weightImpact ?? fv.weight_impact;
            if (wImp != null && sv.weight === 0) sv.weight = toNum(wImp);
          }
          for (const sv of state.variants) resolveVariantImgIndex(sv);
        }
        if (originalDraft && !draft?.fields.variants) originalDraft.variants = structuredClone(state.variants);
        if (Array.isArray(fd.specificPrices) && !draft?.fields.specificPrices && !state.specificPrices.length) {
          state.specificPrices = fd.specificPrices.map(sp => ({ ...sp }));
          if (originalDraft) originalDraft.specificPrices = structuredClone(state.specificPrices);
        }
        render();
      }).catch(() => {});
    }
  }
  return dialog;
}

/**
 * Abre la Súper Tarjeta emergente estilo Odoo como modal.
 */
export function openProductCreateModal(options = {}) {
  const existing = document.getElementById('totusOdooProductModal');
  if (existing) existing.remove();
  const dialog = document.createElement('dialog');
  dialog.id = 'totusOdooProductModal';
  dialog.className = 'totus-odoo-modal';
  mountOdooCard(dialog, {
    ...options,
    isModal: true,
    onClose: () => {
      dialog.close();
      dialog.remove();
      options.trigger?.focus?.();
    }
  });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

/**
 * Monta la Súper Tarjeta estilo Odoo dentro de #tab-ficha (sustituyendo las 10 pestañas antiguas).
 */
export function mountProductOdooInline(host, options = {}) {
  if (!host) return null;
  host.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'totus-odoo-inline-card';
  host.append(card);
  return mountOdooCard(card, { ...options, isModal: false });
}
