import { createStockIntakePanel } from './stock-intake-panel.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';
import { createStockInventoryPanel } from './stock-inventory-panel.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';
import { createStockManagePanel } from './stock-manage-panel.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';
import { createStockTransferPanel } from './stock-transfer-panel.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';
import {tablePagination} from './table-pagination.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';
import { moneyCents } from './utils.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = cents => Number.isSafeInteger(cents) ? moneyCents(cents) : '—';
const productIcon = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v9"/></svg>';
const storeIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M9 20v-6h6v6"/><path d="M3 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0"/></svg>';

function catalogueImageUrl(origin, path) {
  try {
    const base = new URL(origin);
    if (base.protocol === 'https:' && base.href === base.origin + '/' && typeof path === 'string' && /^\/img\/p\/(?:[0-9]\/)+[0-9]+\.jpg$/.test(path)) {
      return base.origin + path;
    }
  } catch {}
  return '';
}

export function createStockWorkspace({
  auth,
  url,
  key,
  actor = () => '',
  canView = () => false,
  canEdit = () => false,
  canReadCost = () => false,
  canCreateProduct = () => false,
  canDeleteProduct = () => false,
  onNewProduct = null,
  onCopyProduct = null,
  invokePrestashop = null,
  adjustStockSingle = null,
  saveStockProduct = null,
  deleteStockProduct = null,
  applyInventory = null,
  confirmAction = async msg => globalThis.confirm?.(msg) ?? false,
  request = fetch,
  storage = globalThis.localStorage,
  renderCotejo = null,
  onOpenCotejo = null
} = {}) {
  let host = null, generation = 0, tab = 'stock', busy = false, notice = '', failure = '';
  let stores = [], selectedStoreId = '', storePicked = false, categories = [], products = [], totalProducts = 0;
  let search = '', categoryId = 0, page = 0, pageSize = 20, variantProduct = 0, variantProductName = '', variantItems = [], variantLoading = false;
  const STOCK_SORT_MODES = ['alpha', 'newest', 'stock', 'stock_asc', 'price_desc', 'price_asc'];
  const normalizeStockSort = v => STOCK_SORT_MODES.includes(v) ? v : 'alpha';
  let catalogueView = 'grid', includeDisabled = true, sortOrder = (() => { try { return normalizeStockSort(storage?.getItem?.('totus_stock_sort')); } catch { return 'alpha'; } })(), mobilePane = 'catalogue', infoProduct = null, gunMatches = [];
  let searchTimer = null, searchRevision = 0, scanning = false, zoomEl = null, scanAbort = null, audioFeedback = null;
  const SOUND_PATTERNS = {
    scanner: { label: 'Escáner súper (potente)', wave: 'square', notes: [1800] },
    claro: { label: 'Pitido claro', wave: 'sine', notes: [1050] },
    doble: { label: 'Doble pitido', wave: 'sine', notes: [850, 1250] },
    doble_agudo: { label: 'Doble escáner', wave: 'square', notes: [1400, 1950] },
    campana: { label: 'Campana', wave: 'triangle', notes: [1318, 987] },
    caja: { label: 'Caja registradora', wave: 'triangle', notes: [1046, 1318, 1568] },
    suave: { label: 'Tono suave', wave: 'sine', notes: [587] },
    alerta: { label: 'Triple agudo', wave: 'sawtooth', notes: [1600, 1600, 2100] }
  };
  const scanQueue = [];
  const productImageMap = new Map();
  const categoriesCache = new Map();
  const variantsCache = new Map();
  const sortedStockCache = new Map();
  const cataloguePageCache = new Map();
  const barcodeIndex = new Map(); // storeId -> Map<codeLower, item | 'ambiguous'>
  const barcodeWarmStarted = new Set();
  const catCollator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

  const identity = () => actor()?.id || actor() || '';
  const storeObj = () => stores.find(s => s.id === selectedStoreId) || stores[0] || null;

  function readSoundPrefs() {
    try {
      const raw = storage?.getItem?.('totus:stock:sound:' + identity());
      const v = raw ? JSON.parse(raw) : null;
      if (v && Object.hasOwn(SOUND_PATTERNS, v.tone) && Number.isInteger(v.volume) && v.volume >= 0 && v.volume <= 100) {
        return { enabled: v.enabled !== false, tone: v.tone, volume: v.volume };
      }
    } catch {}
    return { enabled: true, tone: 'scanner', volume: 100 };
  }

  function saveSoundPrefs(next) {
    try {
      storage?.setItem?.('totus:stock:sound:' + identity(), JSON.stringify(next));
    } catch {}
  }

  function prepareAudio() {
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return null;
      audioFeedback ??= new Audio();
      const ctx = audioFeedback;
      return ctx.resume().then(() => (ctx === audioFeedback && ctx.state === 'running' ? ctx : null)).catch(() => null);
    } catch { return null; }
  }

  async function playStockBeep(preview = false) {
    const prefs = readSoundPrefs();
    if (!preview && !prefs.enabled) return;
    if (!prefs.volume) return;
    const ctx = await prepareAudio();
    if (!ctx) return;
    const pattern = SOUND_PATTERNS[prefs.tone] || SOUND_PATTERNS.scanner;
    const peak = Math.max(0.12, Math.min(2.2, (prefs.volume / 100) * 1.8));
    try {
      const out = ctx.destination;
      pattern.notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + 0.005 + idx * 0.145;
        osc.type = pattern.wave;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.008);
        gain.gain.setValueAtTime(peak, start + 0.105);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.135);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.14);
      });
    } catch {}
  }

  async function callStock(payload) {
    const { data, error } = await auth.getSession();
    const token = data?.session?.access_token;
    if (error || !token) throw Error('Inicia sesión para consultar Stock.');
    const base = new URL(url);
    const res = await request(`${base.origin}/functions/v1/totus-stock`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: key,
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload),
      credentials: 'omit',
      signal: AbortSignal.timeout(30000)
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json?.error) throw Error(json?.error || 'No se pudo completar la operación de Stock.');
    return json;
  }

  const normalizeReceiptPayload = payload => {
    const recoveredFromId = typeof payload?.recoveredFromId === 'string' && payload.recoveredFromId.trim() ? payload.recoveredFromId.trim() : null;
    return {
      reason: payload?.reason || '',
      ...(recoveredFromId ? { recoveredFromId } : {}),
      lines: (Array.isArray(payload?.lines) ? payload.lines : []).map(row => {
        if (Number.isSafeInteger(row.productId) && typeof row.label === 'string') return row;
        const [rawProduct, rawAttr = 0] = String(row.productId ?? '').split(':');
        return {
          productId: Number(rawProduct),
          attributeId: Number.isSafeInteger(row.attributeId) ? row.attributeId : Number(rawAttr || 0),
          quantity: Number(row.quantity),
          label: String(row.label ?? row.name ?? '')
        };
      })
    };
  };

  const stockAdapter = () => ({
    stockReceipts: () => selectedStoreId ? callStock({ action: 'stock-receipts', storeId: selectedStoreId }) : Promise.resolve([]),
    getStockReceipt: id => callStock({ action: 'stock-receipt-get', storeId: selectedStoreId, operationId: id }),
    createStockReceipt: payload => callStock({ action: 'stock-receipt-create', storeId: selectedStoreId, operationId: crypto.randomUUID(), payload: normalizeReceiptPayload(payload) }),
    advanceStockReceipt: id => callStock({ action: 'stock-receipt-step', storeId: selectedStoreId, operationId: id }),
    cancelStockReceipt: id => callStock({ action: 'stock-receipt-cancel', storeId: selectedStoreId, operationId: id })
  });

  const intake = createStockIntakePanel({
    adapter: stockAdapter,
    canEdit,
    canEditProduct: canEdit,
    canReadCost,
    getStores: () => stores,
    saveProduct: saveStockProduct
      ? (product, edits, expected) => saveStockProduct({ storeId: selectedStoreId, productId: product.productId, variantId: product.variantId, edits, expected })
      : null,
    resolveImage: line => productImageMap.get(`${selectedStoreId}:${line.productId}:${line.attributeId || 0}`)
      || productImageMap.get(`${selectedStoreId}:${line.productId}:0`)
      || productImageMap.get(`${selectedStoreId}:name:${String(line.label || '').trim().toLowerCase()}`)
      || '',
    findProduct: id => products.find(p => p.id === id) || variantItems.find(p => p.id === id) || null
  });

  const inventory = createStockInventoryPanel({
    storage: {
      getItem: k => storage?.getItem(k) ?? null,
      setItem: (k, v) => storage?.setItem(k, v),
      removeItem: k => storage?.removeItem(k)
    },
    actor: identity,
    can: canView,
    canApply: () => canEdit() && !!applyInventory
  });

  const loadVariantsForProduct = async productId => {
    const storeId = selectedStoreId;
    const key = `${storeId}:${productId}`;
    if (variantsCache.has(key)) return variantsCache.get(key);
    const res = await searchProducts({ productId, page: 0, pageSize: 50, inventoryOnly: true });
    variantsCache.set(key, res.items);
    return res.items;
  };

  const manage = createStockManagePanel({
    canEdit,
    invokePrestashop,
    adjustStockSingle,
    loadVariants: loadVariantsForProduct,
    onStockChanged: updates => {
      applyLocalStockUpdates(updates);
      invalidateCatalogueCaches();
    }
  });

  const TRANSFER_LINKS_STORAGE_KEY = 'totus.stock.transfer_links.v1';
  const transferResolvedMatches = new Map();
  function hydrateTransferLinks() {
    try {
      const storeObj = storage || (typeof globalThis !== 'undefined' ? globalThis.localStorage : null);
      const raw = JSON.parse(storeObj?.getItem?.(TRANSFER_LINKS_STORAGE_KEY) || '[]');
      if (!Array.isArray(raw)) return;
      for (const entry of raw) {
        if (!entry?.originStoreId || !entry?.destId || !entry?.destItem) continue;
        if (entry.originId) transferResolvedMatches.set(`${entry.originStoreId}|${entry.destId}|${entry.originId}`, entry.destItem);
        if (entry.originNativeId) transferResolvedMatches.set(`${entry.originStoreId}|${entry.destId}|prod:${entry.originNativeId}`, entry.destItem);
        if (entry.originProductId) transferResolvedMatches.set(`${entry.originStoreId}|${entry.destId}|uuid:${entry.originProductId}`, entry.destItem);
      }
    } catch {}
  }
  function persistTransferLink(originStoreId, destId, origin, destItem, manual = false) {
    if (!originStoreId || !destId || !origin || !destItem) return;
    transferResolvedMatches.set(`${originStoreId}|${destId}|${origin.id}`, destItem);
    if (origin.nativeProductId) transferResolvedMatches.set(`${originStoreId}|${destId}|prod:${origin.nativeProductId}`, destItem);
    if (origin.productId) transferResolvedMatches.set(`${originStoreId}|${destId}|uuid:${origin.productId}`, destItem);
    try {
      const storeObj = storage || (typeof globalThis !== 'undefined' ? globalThis.localStorage : null);
      const prev = JSON.parse(storeObj?.getItem?.(TRANSFER_LINKS_STORAGE_KEY) || '[]');
      const list = Array.isArray(prev) ? prev.filter(e => !(e?.originStoreId === originStoreId && e?.destId === destId && (e?.originId === origin.id || (origin.productId && e?.originProductId === origin.productId)))) : [];
      list.unshift({
        originStoreId,
        destId,
        originId: origin.id,
        originNativeId: origin.nativeProductId || null,
        originProductId: origin.productId || null,
        destItem: {
          id: destItem.id,
          productId: destItem.productId || null,
          variantId: destItem.variantId || null,
          name: destItem.name || '',
          reference: destItem.reference || '',
          ean13: destItem.ean13 || ''
        }
      });
      storeObj?.setItem?.(TRANSFER_LINKS_STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
    } catch {}
    if (manual && origin.productId && destItem.productId) {
      void callRpc('totus_store_product_link_save', {
        p_source_store: originStoreId,
        p_source_product: origin.productId,
        p_target_store: destId,
        p_target_product: destItem.productId,
        p_unified_reference: destItem.reference || origin.reference || null
      }).then(() => {
        transferLinksCache.delete(originStoreId);
        transferLinksCache.delete(destId);
      }).catch(() => {});
    }
  }
  hydrateTransferLinks();

  const transfer = createStockTransferPanel({
    canEdit,
    searchStore: (storeId, queryArgs = {}) => searchProducts({ ...queryArgs, storeId }),
    adjustStockSingle,
    createDestinationReceipt: (storeId, payload) => callStock({ action: 'stock-receipt-create', storeId, operationId: crypto.randomUUID(), payload: normalizeReceiptPayload(payload) }),
    advanceDestinationReceipt: (storeId, id) => callStock({ action: 'stock-receipt-step', storeId, operationId: id }),
    onCopyProduct,
    saveDestProduct: saveStockProduct
      ? (storeId, product, edits, expected) => saveStockProduct({ storeId, productId: product.productId, variantId: product.variantId, edits, expected })
      : null,
    onResolved: (origin, destItem, destId, meta = {}) => {
      persistTransferLink(selectedStoreId, destId, origin, destItem, Boolean(meta?.manual));
    },
    quickResolve: (origin, destId) => {
      if (!origin || !destId || destId === selectedStoreId) return null;
      const resolved = transferResolvedMatches.get(`${selectedStoreId}|${destId}|${origin.id}`)
        || (origin.nativeProductId ? transferResolvedMatches.get(`${selectedStoreId}|${destId}|prod:${origin.nativeProductId}`) : null)
        || (origin.productId ? transferResolvedMatches.get(`${selectedStoreId}|${destId}|uuid:${origin.productId}`) : null);
      if (resolved) return { status: 'matched', item: resolved };
      const destIdx = transferDestLookupCache.get(destId);
      if (!destIdx) return null;
      const links = transferLinksCache.get(selectedStoreId) || [];
      let candidate = null;
      if (origin.productId) {
        for (const l of links) {
          let targetId = null;
          if (l.sourceStoreId === selectedStoreId && String(l.sourceProductId) === String(origin.productId) && l.targetStoreId === destId) targetId = l.targetProductId;
          else if (l.targetStoreId === selectedStoreId && String(l.targetProductId) === String(origin.productId) && l.sourceStoreId === destId) targetId = l.sourceProductId;
          if (targetId) {
            candidate = destIdx.byId.get(String(targetId)) || null;
            break;
          }
        }
      }
      if (!candidate) {
        const ref = foldTransfer(origin.reference);
        if (ref && destIdx.byRef.has(ref)) candidate = destIdx.byRef.get(ref);
      }
      if (!candidate) {
        const ean = foldTransfer(origin.ean13);
        if (ean && ean !== '0' && destIdx.byEan.has(ean)) candidate = destIdx.byEan.get(ean);
      }
      if (!candidate) {
        const name = foldTransfer(origin.name);
        if (name && destIdx.byName.has(name)) candidate = destIdx.byName.get(name);
      }
      if (!candidate) return { status: 'missing' };
      return { status: 'checking', hintQuery: candidate.reference || candidate.ean13 || candidate.name || '' };
    },
    onLineUpdated: () => {
      if (tab === 'transfer' && host?.isConnected) {
        const active = document.activeElement;
        if (!host.contains(active) || !active.matches('input,select,textarea')) render();
      }
    }
  });

  const transferDestLookupCache = new Map();
  const transferLinksCache = new Map();
  const transferLookupLoading = new Map();
  const transferFullOriginCache = new Map();
  const transferFullOriginInFlight = new Map();
  const foldTransfer = v => String(v || '').normalize('NFKC').trim().toLocaleLowerCase('es');

  function readTransferFullSession(storeId) {
    try {
      const raw = globalThis.sessionStorage?.getItem?.(`totus_transfer_full_v1_${storeId}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items) && parsed.items.length && Date.now() - (parsed.at || 0) < 300000) {
        return { items: parsed.items, total: parsed.items.length };
      }
    } catch {}
    return null;
  }

  function writeTransferFullSession(storeId, entry) {
    try {
      if (entry?.items?.length) {
        globalThis.sessionStorage?.setItem?.(`totus_transfer_full_v1_${storeId}`, JSON.stringify({ at: Date.now(), items: entry.items }));
      }
    } catch {}
  }

  function ensureTransferDestIndex(originId, destId) {
    if (!originId || !destId || originId === destId) return Promise.resolve();
    const needDest = !transferDestLookupCache.has(destId);
    const needLinks = !transferLinksCache.has(originId);
    if (!needDest && !needLinks) return Promise.resolve();
    const loadKey = `${originId}|${destId}`;
    if (transferLookupLoading.has(loadKey)) return transferLookupLoading.get(loadKey);
    const run = generation;
    const promise = Promise.all([
      needDest ? callRpc('totus_store_products_lookup', { p_store: destId }).catch(() => null) : Promise.resolve(null),
      needLinks ? callRpc('totus_store_product_links_list', { p_store: originId }).catch(() => null) : Promise.resolve(null)
    ]).then(([lookup, links]) => {
      if (Array.isArray(lookup?.items)) {
        const byId = new Map(), byRef = new Map(), byEan = new Map(), byName = new Map();
        for (const item of lookup.items) {
          byId.set(String(item.id), item);
          const ref = foldTransfer(item.reference);
          if (ref && !byRef.has(ref)) byRef.set(ref, item);
          const ean = foldTransfer(item.ean13);
          if (ean && ean !== '0' && !byEan.has(ean)) byEan.set(ean, item);
          const name = foldTransfer(item.name);
          if (name && !byName.has(name)) byName.set(name, item);
        }
        transferDestLookupCache.set(destId, { byId, byRef, byEan, byName });
      }
      if (Array.isArray(links)) {
        transferLinksCache.set(originId, links);
      }
      if (run === generation && tab === 'transfer' && host?.isConnected) {
        const active = document.activeElement;
        if (!host.contains(active) || !active.matches('input,select,textarea')) render();
      }
    }).finally(() => {
      transferLookupLoading.delete(loadKey);
    });
    transferLookupLoading.set(loadKey, promise);
    return promise;
  }

  function transferDestMatchInfo(originProduct) {
    const destId = transfer.getDestStoreId() || stores.find(s => s.id !== selectedStoreId)?.id || '';
    if (!destId || destId === selectedStoreId) return { state: 'missing', text: 'Sin destino', title: '' };
    const destStoreName = stores.find(s => s.id === destId)?.name || 'destino';
    const resolved = transferResolvedMatches.get(`${selectedStoreId}|${destId}|${originProduct.id}`)
      || (originProduct.nativeProductId ? transferResolvedMatches.get(`${selectedStoreId}|${destId}|prod:${originProduct.nativeProductId}`) : null)
      || (originProduct.productId ? transferResolvedMatches.get(`${selectedStoreId}|${destId}|uuid:${originProduct.productId}`) : null);
    if (resolved) {
      return { state: 'matched', text: `En ${destStoreName}`, title: `Semejante en ${destStoreName}: ${resolved.name || ''}` };
    }
    const destIdx = transferDestLookupCache.get(destId);
    if (!destIdx) {
      ensureTransferDestIndex(selectedStoreId, destId);
      return { state: 'checking', text: 'Comprobando…', title: `Consultando catálogo de ${destStoreName}` };
    }
    const links = transferLinksCache.get(selectedStoreId) || [];
    if (originProduct.productId) {
      for (const l of links) {
        let targetId = null;
        if (l.sourceStoreId === selectedStoreId && String(l.sourceProductId) === String(originProduct.productId) && l.targetStoreId === destId) targetId = l.targetProductId;
        else if (l.targetStoreId === selectedStoreId && String(l.targetProductId) === String(originProduct.productId) && l.sourceStoreId === destId) targetId = l.sourceProductId;
        if (targetId) {
          const item = destIdx.byId.get(String(targetId));
          return { state: 'matched', text: `En ${destStoreName}`, title: `Semejante en ${destStoreName} (vinculado): ${item?.name || targetId}` };
        }
      }
    }
    const ref = foldTransfer(originProduct.reference);
    if (ref && destIdx.byRef.has(ref)) {
      const item = destIdx.byRef.get(ref);
      return { state: 'matched', text: `En ${destStoreName}`, title: `Semejante en ${destStoreName} (misma ref.): ${item.name || ref}` };
    }
    const ean = foldTransfer(originProduct.ean13);
    if (ean && ean !== '0' && destIdx.byEan.has(ean)) {
      const item = destIdx.byEan.get(ean);
      return { state: 'matched', text: `En ${destStoreName}`, title: `Semejante en ${destStoreName} (mismo EAN): ${item.name || ean}` };
    }
    const name = foldTransfer(originProduct.name);
    if (name && destIdx.byName.has(name)) {
      const item = destIdx.byName.get(name);
      return { state: 'matched', text: `En ${destStoreName}`, title: `Semejante en ${destStoreName} (mismo nombre): ${item.name}` };
    }
    return { state: 'missing', text: 'Sin semejante', title: `No existe en ${destStoreName}` };
  }

  function inferVatRate(item) {
    const explicit = Number(item?.tax_rate ?? item?.vat_rate);
    if (Number.isFinite(explicit) && explicit >= 0 && explicit <= 100) return Math.round(explicit * 100) / 100;
    const excl = Number(item?.unit_tax_excl), incl = Number(item?.unit_tax_incl);
    if (excl > 0 && incl >= excl) return Math.round(((incl / excl) - 1) * 100);
    return 21;
  }

  function equivalenceSurchargeRate(vat) {
    if (vat === 21) return 5.2;
    if (vat === 10) return 1.4;
    if (vat === 4) return 0.5;
    if (vat === 0) return 0;
    return 5.2;
  }

  function mapCatalogueItem(item, imageOrigin = '') {
    const pid = Number(item.product_id), aid = Number(item.attribute_id || 0);
    const ean = item.ean || item.ean13 || '';
    const vatRate = inferVatRate(item);
    return {
      id: `${pid}:${aid}`,
      nativeProductId: pid,
      nativeAttributeId: aid,
      productId: item.central_product_id || null,
      variantId: item.central_variant_id || null,
      name: (item.name || item.catalogue_name || `Producto #${pid}`) + (!item.choose_variant && item.variant_name ? ` · ${item.variant_name}` : ''),
      reference: item.reference || '',
      barcode: ean || item.upc || '',
      ean13: ean,
      upc: item.upc || '',
      stock: Number.isSafeInteger(item.stock) ? item.stock : Number(item.stock ?? 0),
      priceCents: Number.isSafeInteger(item.preview_cents) ? item.preview_cents : null,
      costCents: Number.isSafeInteger(item.cost_base_cents) ? item.cost_base_cents : (Number.isSafeInteger(item.cost_cents) ? item.cost_cents : null),
      vatRate,
      reRate: equivalenceSurchargeRate(vatRate),
      categoryId: Number(item.category_id || item.id_category_default || 0),
      imageUrl: item.image_url || catalogueImageUrl(imageOrigin, item.image_path) || '',
      chooseVariant: Boolean(item.choose_variant),
      variantCount: Number.isSafeInteger(item.variant_count) ? item.variant_count : 0,
      saleEnabled: item.active !== false
    };
  }

  async function searchProducts(queryArgs = {}) {
    const targetStoreId = queryArgs.storeId ?? selectedStoreId;
    if (!targetStoreId) return { items: [], total: 0 };
    const effectivePageSize = Number(queryArgs.pageSize ?? pageSize) || 50;
    const targetProductId = queryArgs.productId ?? variantProduct;
    const identityLookup = Number(targetProductId) > 0;
    const payload = {
      action: 'catalogue',
      storeId: targetStoreId,
      // A known parent/variant lookup is independent of the current list filter.
      // Keep explicitly requested filters, but never inherit unrelated text or
      // category while expanding variants, scanning or warming the cache.
      search: queryArgs.search ?? (identityLookup ? '' : search),
      categoryId: queryArgs.categoryId ?? (identityLookup ? 0 : categoryId),
      productId: targetProductId,
      page: queryArgs.page ?? page,
      pageSize: Math.min(50, Math.max(1, effectivePageSize)),
      inventoryOnly: queryArgs.inventoryOnly ?? (tab === 'inventory' || tab === 'manage' || tab === 'transfer' || includeDisabled)
    };
    let res;
    try {
      res = await callStock(payload);
    } catch (err) {
      if (!/connection closed|SendRequest|Failed to fetch|network/i.test(String(err?.message || ''))) throw err;
      await new Promise(r => setTimeout(r, 350));
      res = await callStock(payload);
    }
    const imageOrigin = res?.image_origin || storeObj()?.origin || '';
    const items = Array.isArray(res?.items) ? res.items.map(it => mapCatalogueItem(it, imageOrigin)) : [];
    if (sortOrder !== 'alpha' && !(queryArgs.productId ?? variantProduct)) {
      items.sort((a, b) => compareStockItems(a, b, sortOrder));
    }
    for (const item of items) {
      if (!item.chooseVariant) indexBarcodeItem(targetStoreId, item);
      if (!item.imageUrl) continue;
      productImageMap.set(`${targetStoreId}:${item.nativeProductId}:${item.nativeAttributeId}`, item.imageUrl);
      if (!productImageMap.has(`${targetStoreId}:${item.nativeProductId}:0`)) {
        productImageMap.set(`${targetStoreId}:${item.nativeProductId}:0`, item.imageUrl);
      }
      if (item.name) productImageMap.set(`${targetStoreId}:name:${item.name.trim().toLowerCase()}`, item.imageUrl);
    }
    const total = Number.isSafeInteger(res?.product_count)
      ? res.product_count
      : Number.isSafeInteger(res?.total_count)
        ? res.total_count
        : Number.isSafeInteger(res?.total)
          ? res.total
          : items.length;
    return { items, total };
  }

  function buildCategoryTree(raw = []) {
    const nodes = raw.map(c => ({
      id: Number(c.id),
      parentId: Number(c.parentId ?? c.id_parent ?? c.parent_id ?? 0),
      name: Array.isArray(c.name) ? (c.name[0]?.value || '') : (c.name || ''),
      label: Array.isArray(c.name) ? (c.name[0]?.value || '') : (c.name || '')
    })).filter(c => Number.isSafeInteger(c.id) && c.id > 0);
    const byId = new Map(nodes.map(c => [c.id, c]));
    const childrenMap = new Map();
    for (const c of nodes) {
      const pid = byId.has(c.parentId) && c.parentId !== c.id ? c.parentId : 0;
      if (!childrenMap.has(pid)) childrenMap.set(pid, []);
      childrenMap.get(pid).push(c);
    }
    const home = nodes.find(c => c.id === 2 && childrenMap.has(2));
    const rootPid = home ? 2 : 0;
    const out = [];
    const seen = new Set();
    if (home) {
      out.push({ ...home, parentId: 0, depth: 0, hasChildren: true, label: home.name });
      seen.add(home.id);
    }
    function visit(pid, depth) {
      const kids = (childrenMap.get(pid) || []).slice().sort((a, b) => catCollator.compare(a.name, b.name));
      for (const node of kids) {
        if (seen.has(node.id)) continue;
        seen.add(node.id);
        const hasChildren = (childrenMap.get(node.id) || []).length > 0;
        const prefix = depth > 0 ? `${'— '.repeat(depth)}` : '';
        out.push({ ...node, parentId: pid, depth, hasChildren, label: `${prefix}${node.name}` });
        if (hasChildren) visit(node.id, depth + 1);
      }
    }
    visit(rootPid, 0);
    for (const c of nodes.slice().sort((a, b) => catCollator.compare(a.name, b.name))) {
      if (home && c.id === home.id) continue;
      if (!seen.has(c.id)) out.push({ ...c, depth: 0, hasChildren: (childrenMap.get(c.id) || []).length > 0 });
    }
    return out;
  }

  async function callRpc(fn, payload) {
    const { data } = await auth.getSession();
    const token = data?.session?.access_token;
    if (!token) throw Error('Sesión caducada. Inicia sesión de nuevo.');
    const res = await request(`${url.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: key,
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    let parsed = {};
    try { parsed = text ? JSON.parse(text) : {}; } catch {}
    if (!res.ok) throw Error(parsed?.message || parsed?.error || `Error ${res.status}`);
    return parsed;
  }

  async function deleteSavedReceipts(ids = []) {
    const clean = [...new Set(ids.filter(Boolean))];
    if (!clean.length || !selectedStoreId) return;
    await callRpc('totus_tpv_stock_receipts_delete', { p_store_id: selectedStoreId, p_ids: clean });
    intake.clearReceiptSelection?.(clean);
    await intake.load();
    notice = clean.length === 1 ? 'Entrada eliminada.' : `${clean.length} entradas eliminadas.`;
  }

  async function loadCategories() {
    if (!selectedStoreId) { categories = []; return; }
    if (categoriesCache.has(selectedStoreId)) {
      categories = categoriesCache.get(selectedStoreId);
      return;
    }
    const cacheKey = `totus_stock_cats_v2_${selectedStoreId}`;
    try {
      const raw = storage?.getItem?.(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.items) && parsed.items.length) {
          categories = parsed.items;
          categoriesCache.set(selectedStoreId, categories);
          if (Date.now() - (parsed.at || 0) < 600000) return;
          void callStock({ action: 'categories', storeId: selectedStoreId }).then(res => {
            const next = buildCategoryTree(Array.isArray(res?.categories) ? res.categories : []);
            categoriesCache.set(selectedStoreId, next);
            try { storage?.setItem?.(cacheKey, JSON.stringify({ at: Date.now(), items: next })); } catch {}
          }).catch(() => {});
          return;
        }
      }
    } catch {}
    const res = await callStock({ action: 'categories', storeId: selectedStoreId });
    categories = buildCategoryTree(Array.isArray(res?.categories) ? res.categories : []);
    categoriesCache.set(selectedStoreId, categories);
    try { storage?.setItem?.(cacheKey, JSON.stringify({ at: Date.now(), items: categories })); } catch {}
  }

  function indexBarcodeItem(storeId, item) {
    if (!storeId || !item || item.chooseVariant) return;
    let map = barcodeIndex.get(storeId);
    if (!map) { map = new Map(); barcodeIndex.set(storeId, map); }
    for (const raw of [item.reference, item.barcode, item.ean13, item.upc]) {
      const code = String(raw || '').trim().toLocaleLowerCase('es');
      if (!code) continue;
      const existing = map.get(code);
      if (!existing) map.set(code, item);
      else if (existing !== 'ambiguous' && existing.id !== item.id) map.set(code, 'ambiguous');
    }
  }

  function warmBarcodeIndex(storeId) {
    if (!storeId || barcodeWarmStarted.has(storeId)) return;
    barcodeWarmStarted.add(storeId);
    const run = generation;
    try {
      const cachedRaw = globalThis.sessionStorage?.getItem?.(`totus_stock_bindex_${storeId}`);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && Array.isArray(parsed.items) && Date.now() - (parsed.at || 0) < 300000) {
          for (const it of parsed.items) indexBarcodeItem(storeId, it);
          return;
        }
      }
    } catch {}
    void (async () => {
      const collected = [];
      try {
        const first = await searchProducts({ storeId, search: '', categoryId: 0, productId: 0, page: 0, pageSize: 50, inventoryOnly: true });
        if (run !== generation || selectedStoreId !== storeId) return;
        collected.push(...first.items);
        const totalPages = Math.min(25, Math.ceil((first.total || first.items.length) / 50));
        for (let p = 1; p < totalPages; p += 2) {
          if (run !== generation || selectedStoreId !== storeId) return;
          const batch = [];
          for (let k = p; k < Math.min(p + 2, totalPages); k++) {
            batch.push(searchProducts({ storeId, search: '', categoryId: 0, productId: 0, page: k, pageSize: 50, inventoryOnly: true }).catch(() => null));
          }
          const results = await Promise.all(batch);
          for (const r of results) if (r?.items) collected.push(...r.items);
        }
        const varParents = collected.filter(it => it.chooseVariant).slice(0, 60);
        for (let i = 0; i < varParents.length; i += 4) {
          if (run !== generation || selectedStoreId !== storeId) return;
          await Promise.all(varParents.slice(i, i + 4).map(async vp => {
            const key = `${storeId}:${vp.nativeProductId}`;
            if (variantsCache.has(key)) return;
            try {
              const vr = await searchProducts({ storeId, productId: vp.nativeProductId, page: 0, pageSize: 50, inventoryOnly: true });
              if (run === generation && selectedStoreId === storeId) {
                variantsCache.set(key, vr.items);
                collected.push(...vr.items);
              }
            } catch {}
          }));
        }
        try {
          const compact = collected.filter(it => !it.chooseVariant).slice(0, 1500);
          globalThis.sessionStorage?.setItem?.(`totus_stock_bindex_${storeId}`, JSON.stringify({ at: Date.now(), items: compact }));
        } catch {}
      } catch {}
    })();
  }

  function applyLocalStockUpdates(updates = []) {
    if (!updates.length) return;
    const byId = new Map(updates.map(u => [String(u.id), u.stock]));
    if (products.length) {
      products = products.map(p => (byId.has(p.id) ? { ...p, stock: byId.get(p.id) } : p));
    }
    for (const [key, list] of variantsCache.entries()) {
      if (Array.isArray(list)) {
        variantsCache.set(key, list.map(v => (byId.has(v.id) ? { ...v, stock: byId.get(v.id) } : v)));
      }
    }
    if (variantItems.length) {
      variantItems = variantItems.map(v => (byId.has(v.id) ? { ...v, stock: byId.get(v.id) } : v));
    }
  }

  function prefetchVisibleVariants(list = []) {
    const storeId = selectedStoreId;
    if (!storeId) return;
    const targets = list.filter(p => p.chooseVariant && !variantsCache.has(`${storeId}:${p.nativeProductId}`));
    if (!targets.length) return;
    const run = generation;
    void (async () => {
      for (let i = 0; i < targets.length; i += 4) {
        if (run !== generation || selectedStoreId !== storeId) return;
        await Promise.all(targets.slice(i, i + 4).map(async p => {
          const key = `${storeId}:${p.nativeProductId}`;
          if (variantsCache.has(key)) return;
          try {
            const res = await searchProducts({ storeId, productId: p.nativeProductId, page: 0, pageSize: 50 });
            if (run === generation && selectedStoreId === storeId) variantsCache.set(key, res.items);
          } catch {}
        }));
      }
    })();
  }

  function readSortedSessionCache(cacheKey) {
    try {
      const raw = globalThis.sessionStorage?.getItem?.(`totus_stock_sorted_v2_${cacheKey}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items) && parsed.items.length === parsed.total && Date.now() - (parsed.at || 0) < 180000) return parsed;
    } catch {}
    return null;
  }

  function writeSortedSessionCache(cacheKey, value) {
    try {
      globalThis.sessionStorage?.setItem?.(`totus_stock_sorted_v2_${cacheKey}`, JSON.stringify({ at: Date.now(), items: value.items, total: value.total }));
    } catch {}
  }

  function compareStockItems(a, b, mode = sortOrder) {
    if (mode === 'newest') {
      const diff = (Number(b.nativeProductId) || 0) - (Number(a.nativeProductId) || 0);
      if (diff !== 0) return diff;
    } else if (mode === 'stock') {
      const diff = Number((b.stock || 0) > 0) - Number((a.stock || 0) > 0) || (b.stock || 0) - (a.stock || 0);
      if (diff !== 0) return diff;
    } else if (mode === 'stock_asc') {
      const diff = (Number(a.stock) || 0) - (Number(b.stock) || 0);
      if (diff !== 0) return diff;
    } else if (mode === 'price_desc') {
      const diff = (Number(b.priceCents) || 0) - (Number(a.priceCents) || 0);
      if (diff !== 0) return diff;
    } else if (mode === 'price_asc') {
      const diff = Number(a.priceCents ?? Number.MAX_SAFE_INTEGER) - Number(b.priceCents ?? Number.MAX_SAFE_INTEGER);
      if (diff !== 0) return diff;
    }
    return catCollator.compare(a.name || '', b.name || '');
  }

  async function warmSortedStockCache(cacheKey, storeId, firstRes, mode = sortOrder) {
    const run = generation;
    const all = [...firstRes.items];
    const total = firstRes.total;
    const totalPages = Math.ceil(total / 50);
    for (let p = 1; p < totalPages; p += 16) {
      if (run !== generation || selectedStoreId !== storeId) return null;
      const batch = [];
      for (let k = p; k < Math.min(p + 16, totalPages); k++) batch.push(searchProducts({ page: k, pageSize: 50 }).catch(() => null));
      const results = await Promise.all(batch);
      for (const r of results) if (r?.items) all.push(...r.items);
    }
    if (run !== generation || selectedStoreId !== storeId) return null;
    all.sort((a, b) => compareStockItems(a, b, mode));
    if (all.length !== total) return null;
    const cached = { items: all, total };
    sortedStockCache.set(cacheKey, cached);
    writeSortedSessionCache(cacheKey, cached);
    return cached;
  }

  async function loadTransferFullOrigin(cacheKey, storeId) {
    if (transferFullOriginCache.has(cacheKey)) return transferFullOriginCache.get(cacheKey);
    const isFullStore = cacheKey === `${storeId}:0:`;
    if (isFullStore) {
      const sess = readTransferFullSession(storeId);
      if (sess) {
        transferFullOriginCache.set(cacheKey, sess);
        return sess;
      }
    }
    if (transferFullOriginInFlight.has(cacheKey)) return transferFullOriginInFlight.get(cacheKey);
    const run = generation;
    const promise = (async () => {
      const first = await searchProducts({ storeId, page: 0, pageSize: 50, inventoryOnly: true });
      const total = Number(first?.total || 0);
      const all = [...(first?.items || [])];
      const totalPages = Math.ceil(total / 50);
      for (let p = 1; p < totalPages; p += 16) {
        if (run !== generation || selectedStoreId !== storeId) return null;
        const batch = [];
        for (let k = p; k < Math.min(p + 16, totalPages); k++) {
          batch.push(searchProducts({ storeId, page: k, pageSize: 50, inventoryOnly: true }));
        }
        const results = await Promise.all(batch);
        for (const r of results) if (r?.items?.length) all.push(...r.items);
      }
      if (run !== generation || selectedStoreId !== storeId) return null;
      const entry = { items: all, total: all.length };
      transferFullOriginCache.set(cacheKey, entry);
      if (isFullStore) writeTransferFullSession(storeId, entry);
      return entry;
    })().finally(() => {
      transferFullOriginInFlight.delete(cacheKey);
    });
    transferFullOriginInFlight.set(cacheKey, promise);
    return promise;
  }

  async function reloadCatalogue({ backgroundSort = false } = {}) {
    if (tab === 'transfer' && (transfer.getDestFilter() || transfer.getOriginSort())) {
      const size = Number(pageSize) || 20;
      const destId = transfer.getDestStoreId() || stores.find(s => s.id !== selectedStoreId)?.id || '';
      const cacheKey = `${selectedStoreId}:${categoryId}:${search.trim()}`;
      const [full] = await Promise.all([
        loadTransferFullOrigin(cacheKey, selectedStoreId),
        destId ? ensureTransferDestIndex(selectedStoreId, destId) : Promise.resolve()
      ]);
      if (full) {
        const destFilter = transfer.getDestFilter();
        const originSort = transfer.getOriginSort();
        const needMatchState = Boolean(destFilter || originSort === 'missing_first' || originSort === 'matched_first');
        const stateById = needMatchState ? new Map(full.items.map(p => [p.id, transferDestMatchInfo(p).state])) : null;
        const filtered = destFilter
          ? full.items.filter(p => stateById.get(p.id) === destFilter)
          : [...full.items];
        const rankMatch = state => (state === 'missing' ? 0 : state === 'checking' ? 1 : 2);
        const sorted = !originSort ? filtered : [...filtered].sort((a, b) => {
          if (originSort === 'missing_first' || originSort === 'matched_first') {
            const diff = (rankMatch(stateById.get(a.id)) - rankMatch(stateById.get(b.id))) * (originSort === 'missing_first' ? 1 : -1);
            if (diff !== 0) return diff;
          } else if (originSort === 'stock_desc') {
            const diff = (Number(b.stock) || 0) - (Number(a.stock) || 0);
            if (diff !== 0) return diff;
          } else if (originSort === 'stock_asc') {
            const diff = (Number(a.stock) || 0) - (Number(b.stock) || 0);
            if (diff !== 0) return diff;
          } else if (originSort === 'newest') {
            const diff = (Number(b.nativeProductId) || 0) - (Number(a.nativeProductId) || 0);
            if (diff !== 0) return diff;
          }
          return catCollator.compare(a.name || '', b.name || '');
        });
        totalProducts = sorted.length;
        const maxPage = Math.max(0, Math.ceil(totalProducts / size) - 1);
        if (page > maxPage) page = maxPage;
        products = sorted.slice(page * size, (page + 1) * size);
        prefetchVisibleVariants(products);
        return;
      }
    }
    if (sortOrder !== 'alpha' && tab === 'stock') {
      const size = Number(pageSize) || 20;
      const mode = sortOrder;
      const cacheKey = `${mode}:${selectedStoreId}:${categoryId}:${search.trim()}:${includeDisabled ? 1 : 0}`;
      let cached = sortedStockCache.get(cacheKey) || readSortedSessionCache(cacheKey);
      if (cached) {
        sortedStockCache.set(cacheKey, cached);
        totalProducts = cached.total;
        products = cached.items.slice(page * size, (page + 1) * size);
        prefetchVisibleVariants(products);
        return;
      }
      if (backgroundSort && page === 0) {
        const fast = await searchProducts({ page: 0, pageSize: 50 });
        products = fast.items.slice().sort((a, b) => compareStockItems(a, b, mode)).slice(0, size);
        totalProducts = fast.total;
        if (products.length && !search.trim() && Number(categoryId) === 0) {
          try { storage?.setItem?.(`totus_stock_p0_v1_${selectedStoreId}_${mode}_${includeDisabled ? 1 : 0}`, JSON.stringify({ at: Date.now(), items: products, total: totalProducts })); } catch {}
        }
        prefetchVisibleVariants(products);
        const storeId = selectedStoreId, expectedKey = cacheKey, run = generation;
        void warmSortedStockCache(cacheKey, storeId, fast, mode).then(done => {
          if (!done || run !== generation || selectedStoreId !== storeId || sortOrder !== mode || tab !== 'stock') return;
          const curKey = `${mode}:${selectedStoreId}:${categoryId}:${search.trim()}:${includeDisabled ? 1 : 0}`;
          if (curKey !== expectedKey || page !== 0) return;
          totalProducts = done.total;
          products = done.items.slice(0, size);
          render();
        }).catch(() => {});
        return;
      }
      const first = await searchProducts({ page: 0, pageSize: 50 });
      cached = await warmSortedStockCache(cacheKey, selectedStoreId, first, mode);
      if(cached){
        totalProducts = cached.total;
        products = cached.items.slice(page * size, (page + 1) * size);
      }else{
        const result = await searchProducts();
        products = result.items;
        totalProducts = result.total;
      }
      prefetchVisibleVariants(products);
      return;
    }
    const res = await searchProducts();
    products = res.items;
    totalProducts = res.total;
    if (res?.items?.length && page === 0 && !search.trim() && Number(categoryId) === 0 && tab === 'stock') {
      try { storage?.setItem?.(`totus_stock_p0_v1_${selectedStoreId}_${sortOrder}_${includeDisabled ? 1 : 0}`, JSON.stringify({ at: Date.now(), items: res.items, total: res.total })); } catch {}
    }
    prefetchVisibleVariants(products);
  }

  function invalidateCatalogueCaches() {
    sortedStockCache.clear();
    cataloguePageCache.clear();
    transferFullOriginCache.clear();
  }

  async function selectStore(nextId) {
    if (!nextId || nextId === selectedStoreId) return;
    if (tab === 'stock' && intake.hasDraft() && !await confirmAction('¿Descartar la entrada en curso y cambiar de tienda?')) return;
    if (tab === 'inventory' && inventory.hasDraft() && !await confirmAction('¿Descartar el recuento sin guardar y cambiar de tienda?')) return;

    selectedStoreId = nextId;
    search = '';
    categoryId = 0;
    page = 0;
    variantProduct = 0;
    variantProductName = '';
    variantItems = [];
    variantLoading = false;
    infoProduct = null;
    gunMatches = [];
    productImageMap.clear();
    variantsCache.clear();
    sortedStockCache.clear();
    categories = [];
    products = [];
    totalProducts = 0;
    intake.reset();
    inventory.reset();
    manage.reset(storeObj());
    transfer.reset(stores.find(s => s.id !== selectedStoreId)?.id || '');
    if (tab === 'inventory') {
      const s = storeObj();
      if (s) inventory.open({ storeId: s.id, storeName: s.name, connectionId: s.connectionId, shopId: s.shopId });
    }
    await Promise.all([
      loadCategories(),
      reloadCatalogue({ backgroundSort: true }),
      tab === 'stock' ? intake.load() : Promise.resolve()
    ]);
    warmBarcodeIndex(selectedStoreId);
  }

  function storeEntryScreenHtml() {
    return `<section class="tpv-activation" aria-busy="${busy}">
      <header class="tpv-entry-heading">
        <div>
          <span class="tpv-entry-eyebrow">GESTIÓN DE STOCK · ENTRADAS</span>
          <h3>${busy ? 'Abriendo tienda…' : 'Elige la tienda de destino'}</h3>
        </div>
      </header>
      <p class="small muted" style="margin:0 0 14px">Selecciona primero en qué tienda vas a introducir la mercancía. Así evitamos registrar stock en la tienda equivocada.</p>
      <div class="tpv-entry-stores">${stores.map((s, idx) => `<article class="tpv-entry-store-card" data-store-tone="${idx % 2}">
        <header>
          <div>
            <h4>${esc(s.name)}</h4>
            <span class="tpv-entry-badge is-web">Web conectada</span>
          </div>
        </header>
        <div class="tpv-entry-drawers">
          <button type="button" class="btn primary tpv-entry-drawer-btn" data-stock-entry-store="${esc(s.id)}" ${busy ? 'disabled' : ''}>
            <strong>Entrar en ${esc(s.name)}</strong>
            <small>Registrar entradas de stock en esta tienda</small>
          </button>
        </div>
      </article>`).join('')}</div>
    </section>`;
  }

  function storeSelectHtml(compact = false) {
    const idx = Math.max(0, stores.findIndex(s => s.id === selectedStoreId));
    return `<label class="tpv-stock-destination" data-store-tone="${idx % 2}">${compact ? '' : 'Tienda de destino'}<select data-stock-store aria-label="Tienda de destino" title="Tienda de destino">${stores.map(s =>
      `<option value="${esc(s.id)}" ${s.id === selectedStoreId ? 'selected' : ''}>${esc(s.name)}</option>`
    ).join('')}</select></label>`;
  }

  function pagerHtml(compact = false) {
    const size = Number(pageSize) || 50;
    const totalPages = Math.max(1, Math.ceil(totalProducts / size));
    const sizes = [10, 20, 50].map(n => '<option value="'+n+'" '+(n===size?'selected':'')+'>'+n+'</option>').join('');
    const pages = Array.from({length:totalPages},(_,i) => '<option value="'+i+'" '+(i===page?'selected':'')+'>'+(i+1)+'</option>').join('');
    return tablePagination({
      label:'Paginación de productos',classes:'tpv-cat-pager'+(compact?' tpv-cat-pager-compact':''),compact,
      controls:'<label class="tpv-cat-size">Mostrar<select data-stock-page-size aria-label="Productos por página">'+sizes+'</select></label><span class="small muted">'+products.length+' de '+totalProducts+' productos</span>',
      position:'<label class="tpv-cat-page-pick">Página<select data-stock-page-pick aria-label="Ir a página">'+pages+'</select></label>',
      previous:{attributes:'data-stock-page="prev"',disabled:page===0},
      next:{attributes:'data-stock-page="next"',disabled:page+1>=totalPages}
    });
  }

  function catalogueOptionsHtml({ forTransfer = false } = {}) {
    const view = `<label>Vista<select data-stock-view>${[['grid', 'Fotos'], ['compact', 'Compacta'], ['list', 'Lista']].map(([id, label]) => `<option value="${id}" ${id === catalogueView ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`;
    const currentTransferSort = transfer.getOriginSort();
    const sortCfg = forTransfer
      ? `<label>Ordenar por<select data-transfer-origin-sort data-preserve-option-order>${[['', 'Alfabético (A–Z)'], ['missing_first', 'Sin semejante primero'], ['matched_first', 'En destino primero'], ['stock_desc', 'Primero con stock'], ['stock_asc', 'Sin stock primero'], ['newest', 'Último ingresado']].map(([id, label]) => `<option value="${id}" ${id === currentTransferSort ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`
      : `<label>Ordenar por<select data-stock-sort>${[['alpha', 'Alfabético (A-Z)'], ['newest', 'Últimos creados'], ['stock', 'Primero con stock'], ['stock_asc', 'Sin stock primero'], ['price_desc', 'Mayor precio'], ['price_asc', 'Menor precio']].map(([id, label]) => `<option value="${id}" ${id === sortOrder ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`;
    const disabledCfg = `<label class="tpv-check" title="Reponer mercancía no activa estos artículos para la venta."><input type="checkbox" data-stock-disabled aria-describedby="stock-disabled-hint" ${includeDisabled ? 'checked' : ''} ${busy ? 'disabled' : ''}> Incluir artículos deshabilitados</label><span id="stock-disabled-hint" class="sr-only">Reponer mercancía no activa estos artículos para la venta.</span>`;
    const sp = readSoundPrefs();
    const soundCfg = `<div class="tpv-stock-sound-cfg"><label class="tpv-check"><input type="checkbox" data-stock-sound-enabled ${sp.enabled ? 'checked' : ''}> Pitido al añadir</label><label>Sonido<select data-stock-sound-tone>${Object.entries(SOUND_PATTERNS).map(([id, p]) => `<option value="${id}" ${id === sp.tone ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</select></label><div class="tpv-stock-sound-vol"><div class="tpv-stock-sound-vol-head"><span>Volumen</span><output data-stock-sound-vol-out>${sp.volume} %</output></div><input type="range" min="0" max="100" step="5" value="${sp.volume}" aria-label="Volumen del pitido" data-stock-sound-volume></div><button type="button" class="btn secondary" data-stock-sound-test>Escuchar</button></div>`;
    return `<details class="tpv-catalogue-options"><summary aria-label="Opciones del catálogo" title="Vista, orden, deshabilitados y sonido">⚙</summary><div>${view}${sortCfg}${disabledCfg}${soundCfg}</div></details>`;
  }

  function catalogueControlsHtml({ forTransfer = false } = {}) {
    const selectedCategory = categories.find(c => c.id === categoryId);
    const parentCategory = categories.find(c => c.id === selectedCategory?.parentId);
    return `<div class="tpv-catalogue-controls tpv-controls-compact">
      <label class="tpv-inline-search"><span aria-hidden="true">⌕</span><input type="search" data-stock-search placeholder="Buscar o escanear EAN / ref." aria-label="Buscar o escanear artículo" value="${esc(search)}" autocomplete="off"></label>
      <label aria-label="Categoría"><select data-stock-category data-preserve-option-order aria-label="Categoría" ${categories.length && !busy ? '' : 'disabled'}><option value="0" data-cat-depth="0" data-cat-parent="0" data-cat-has-children="0" data-cat-name="Todas las categorías">Todas las categorías</option>${categories.map(c => `<option value="${c.id}" data-cat-depth="${c.depth || 0}" data-cat-parent="${c.parentId || 0}" data-cat-has-children="${c.hasChildren ? '1' : '0'}" data-cat-name="${esc(c.name)}" ${c.id === categoryId ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>
      ${catalogueOptionsHtml({ forTransfer })}
      ${selectedCategory ? `<button type="button" class="btn secondary tpv-category-back" data-stock-parent-category="${parentCategory?.id || 0}" aria-label="← ${esc(parentCategory?.name || 'Todas las categorías')}" title="Volver a ${esc(parentCategory?.name || 'Todas las categorías')}">←</button>` : ''}
    </div>`;
  }

  function catalogueCardHtml(p) {
    const stockBadge = p.chooseVariant
      ? `${Number.isSafeInteger(p.stock) ? 'uds: ' + esc(p.stock) + ' · ' : ''}${p.variantCount ? p.variantCount + ' var.' : 'Variantes'}`
      : `uds: ${esc(p.stock)}`;
    return `<article class="tpv-catalogue-card"><button type="button" class="tpv-product" data-stock-pick="${esc(p.id)}" ${!canEdit() ? 'disabled' : ''} title="${esc(p.name)}"><small class="tpv-card-units">${stockBadge}</small>${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="" loading="lazy" decoding="async" width="88" height="88" referrerpolicy="no-referrer">` : `<div class="tpv-product-placeholder">${productIcon}</div>`}<span><strong>${esc(p.name)}</strong></span><b>${money(p.priceCents)}</b></button><button type="button" class="tpv-product-info-button" data-stock-info="${esc(p.id)}" aria-label="Información del artículo" title="Información de ${esc(p.name)}">i</button></article>`;
  }

  function openVariantsModal(p) {
    const storeId = selectedStoreId;
    const cacheKey = `${storeId}:${p.nativeProductId}`;
    variantProduct = p.nativeProductId;
    variantProductName = p.name;
    if (variantsCache.has(cacheKey)) {
      variantItems = variantsCache.get(cacheKey);
      variantLoading = false;
      render();
      return;
    }
    variantItems = [];
    variantLoading = true;
    render();
    const run = generation;
    void searchProducts({ productId: p.nativeProductId, page: 0, pageSize: 50 })
      .then(res => {
        if (run !== generation || selectedStoreId !== storeId) return;
        variantsCache.set(cacheKey, res.items);
        if (variantProduct === p.nativeProductId) {
          variantItems = res.items;
          variantLoading = false;
          render();
        }
      })
      .catch(err => {
        if (run !== generation || variantProduct !== p.nativeProductId) return;
        variantLoading = false;
        failure = err?.message || 'Error al cargar variantes.';
        render();
      });
  }

  function variantsDialogHtml() {
    if (!variantProduct) return '';
    const draftRows = tab === 'stock' ? intake.snapshot().rows : [];
    const invRows = tab === 'inventory' ? inventory.snapshot() : [];
    return `<dialog class="tpv-product-dialog tpv-stock-variants-dialog" aria-labelledby="stock-variants-title">
      <header class="tpv-product-heading">
        <div>
          <small>VARIANTES DEL ARTÍCULO</small>
          <h3 id="stock-variants-title">${esc(variantProductName)}</h3>
        </div>
        <button type="button" class="btn secondary" data-stock-close-variants aria-label="Cerrar variantes">×</button>
      </header>
      <div class="tpv-stock-receipt-body">
        <div class="tpv-stock-receipt-table-wrap">
          <table class="tpv-stock-history-table tpv-stock-variants-table">
            <thead>
              <tr>
                <th>Variante</th>
                <th>Stock</th>
                <th>Precio</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${variantItems.map(v => {
                const ean = v.ean13 || v.barcode || v.upc || '';
                const draftQty = draftRows.find(r => r.productId === v.id)?.quantity || 0;
                const invItem = invRows.find(r => r.id === v.id);
                const meta = [v.reference ? `Ref: ${v.reference}` : '', ean ? `EAN: ${ean}` : '', v.saleEnabled === false ? 'Deshabilitado' : ''].filter(Boolean).join(' · ');
                return `<tr>
                  <td>
                    <div class="tpv-stock-line-item">
                      ${v.imageUrl ? `<img src="${esc(v.imageUrl)}" width="44" height="44" alt="" referrerpolicy="no-referrer">` : `<span class="tpv-stock-line-placeholder">${productIcon}</span>`}
                      <div>
                        <strong>${esc(v.name)}</strong>
                        ${meta ? `<small class="muted">${esc(meta)}</small>` : ''}
                      </div>
                    </div>
                  </td>
                  <td><strong>${esc(v.stock)}</strong> uds.</td>
                  <td>
                    <strong>${money(v.priceCents)}</strong>
                    ${canReadCost() && Number.isSafeInteger(v.costCents) ? `<small class="muted">Coste: ${money(v.costCents)}</small>` : ''}
                  </td>
                  <td class="tpv-stock-history-action">
                    <div class="tpv-stock-variant-actions">
                      ${tab === 'inventory'
                        ? `<div class="tpv-inv-stepper"><button type="button" class="btn secondary tpv-inv-step" data-stock-inv-step="-1" data-stock-inv-id="${esc(v.id)}" aria-label="Restar 1" ${!canEdit() ? 'disabled' : ''}>−</button><input type="number" min="0" max="100000000" step="1" data-stock-inventory-count="${esc(v.id)}" aria-label="Unidades contadas de ${esc(v.name)}" value="${invItem ? esc(invItem.count) : ''}" placeholder="${Number.isSafeInteger(v.stock) ? esc(v.stock) : '0'}" ${!canEdit() ? 'disabled' : ''}><button type="button" class="btn secondary tpv-inv-step" data-stock-inv-step="1" data-stock-inv-id="${esc(v.id)}" aria-label="Sumar 1" ${!canEdit() ? 'disabled' : ''}>+</button></div><span data-stock-inventory-difference="${esc(v.id)}">${invItem ? `<span class="badge ${(invItem.count - invItem.expected) === 0 ? 'ok' : 'warn'}">${(invItem.count - invItem.expected) > 0 ? '+' : ''}${invItem.count - invItem.expected}</span>` : '<span class="badge">Sin contar</span>'}</span>`
                        : `<button type="button" class="btn primary" data-stock-pick-variant="${esc(v.id)}" ${!canEdit() ? 'disabled' : ''}>${draftQty ? `Añadido (${draftQty}) +1` : '+ Añadir'}</button>`}
                      <button type="button" class="btn secondary" data-stock-info-variant="${esc(v.id)}" aria-label="Información de ${esc(v.name)}" title="Información">i</button>
                    </div>
                  </td>
                </tr>`;
              }).join('') || (variantLoading ? '<tr><td colspan="4" class="muted">Cargando variantes…</td></tr>' : '<tr><td colspan="4" class="muted">No se han encontrado variantes.</td></tr>')}
            </tbody>
          </table>
        </div>
      </div>
      <footer class="tpv-product-footer tpv-stock-receipt-actions">
        <span class="small muted">${variantItems.length} ${variantItems.length === 1 ? 'variante' : 'variantes'}</span>
        <button type="button" class="btn secondary" data-stock-close-variants>Cerrar</button>
      </footer>
    </dialog>`;
  }

  function costWithTaxCents(costCents, vatRate = 21, reRate = 5.2) {
    if (!Number.isSafeInteger(costCents)) return null;
    return Math.round(costCents * (1 + (Number(vatRate) || 0) / 100 + (Number(reRate) || 0) / 100));
  }

  function marginSummary(priceCents, costRealCents) {
    if (!Number.isSafeInteger(priceCents) || !Number.isSafeInteger(costRealCents)) return '';
    const diff = priceCents - costRealCents;
    const pct = priceCents > 0 ? ((diff / priceCents) * 100).toFixed(1).replace('.', ',') : '0,0';
    return `${diff >= 0 ? '+' : ''}${money(diff)} (${pct} %)`;
  }

  function infoDialogHtml() {
    if (!infoProduct) return '';
    const p = infoProduct;
    const ean = p.ean13 || p.barcode || p.upc || '';
    const showCost = canReadCost() && Number.isSafeInteger(p.costCents);
    const costReal = showCost ? costWithTaxCents(p.costCents, p.vatRate, p.reRate) : null;
    const marginText = showCost ? marginSummary(p.priceCents, costReal) : '';
    const details = [
      ['Referencia', p.reference],
      ['Código EAN', ean],
      ['Existencias', p.chooseVariant ? 'Por variante' : `${p.stock} uds.`],
      ['Estado', p.saleEnabled === false ? 'Deshabilitado en la web' : 'Disponible'],
      ['Precio', money(p.priceCents) + ' con IVA'],
      ...(showCost ? [['Coste sin imp.', money(p.costCents)], ['Coste (IVA+RE)', money(costReal)]] : []),
      ...(marginText ? [['Margen', marginText]] : [])
    ].filter(([, v]) => v !== '' && v !== undefined);
    const cachedVariants = p.chooseVariant ? variantsCache.get(`${selectedStoreId}:${p.nativeProductId}`) : null;
    const variantsSection = p.chooseVariant
      ? `<div class="tpv-item-info-variants"><h4>Variaciones (${cachedVariants ? cachedVariants.length : p.variantCount || '…'})</h4>${
          !cachedVariants
            ? '<p class="small muted">Cargando variaciones…</p>'
            : cachedVariants.length
              ? `<div class="tpv-item-info-variants-wrap"><table class="tpv-stock-history-table"><thead><tr><th>Variación</th><th>Stock</th><th>Precio</th>${canReadCost() ? '<th>Margen</th>' : ''}<th>Estado</th></tr></thead><tbody>${cachedVariants.map(v => {
                  const vEan = v.ean13 || v.barcode || v.upc || '';
                  const vMeta = [v.reference ? `Ref: ${v.reference}` : '', vEan ? `EAN: ${vEan}` : ''].filter(Boolean).join(' · ');
                  const vHasCost = canReadCost() && Number.isSafeInteger(v.costCents);
                  const vCostReal = vHasCost ? costWithTaxCents(v.costCents, v.vatRate ?? p.vatRate, v.reRate ?? p.reRate) : null;
                  const vMargin = vHasCost ? marginSummary(v.priceCents, vCostReal) : '—';
                  return `<tr><td><strong>${esc(v.name)}</strong>${vMeta ? `<small class="muted" style="display:block">${esc(vMeta)}</small>` : ''}</td><td><strong>${esc(v.stock)}</strong></td><td>${money(v.priceCents)}${vHasCost ? `<small class="muted" style="display:block">Sin imp.: ${money(v.costCents)} · IVA+RE: ${money(vCostReal)}</small>` : ''}</td>${canReadCost() ? `<td><small>${esc(vMargin)}</small></td>` : ''}<td>${v.saleEnabled === false ? 'Deshabilitado' : 'Disponible'}</td></tr>`;
                }).join('')}</tbody></table></div>`
              : '<p class="small muted">Sin variaciones registradas.</p>'
        }</div>`
      : '';
    return `<dialog class="tpv-product-dialog tpv-item-info-dialog" aria-labelledby="stock-item-info-title"><header class="tpv-product-heading"><div><small>INFORMACIÓN DEL ARTÍCULO</small><h3 id="stock-item-info-title">${esc(p.name)}</h3></div><button type="button" class="btn secondary" data-stock-close-info aria-label="Cerrar información del artículo">×</button></header><div class="tpv-item-info-content">${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="" referrerpolicy="no-referrer">` : `<div class="tpv-item-info-image">${productIcon}</div>`}<dl>${details.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>${variantsSection}</div></dialog>`;
  }

  function renderIntakeOnly(updatedProductId = null, { includeHistory = false } = {}) {
    if (!host || tab !== 'stock') { render(); return; }
    const panel = host.querySelector('.tpv-stock-intake');
    const noticeSlot = host.querySelector('.tpv-stock-header-notice');
    if (!panel) { render(); return; }
    if (includeHistory || typeof intake.rowsHtml !== 'function' || typeof intake.footerHtml !== 'function') {
      panel.outerHTML = intake.html({ busy, error: failure });
    } else {
      const escId = updatedProductId && typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(updatedProductId)
        : String(updatedProductId || '').replace(/"/g, '\\"');
      const existingInput = updatedProductId ? panel.querySelector(`input[data-stock-quantity="${escId}"]`) : null;
      const snap = intake.snapshot();
      const row = updatedProductId ? snap.rows.find(r => r.productId === updatedProductId) : null;
      if (existingInput && row) {
        existingInput.value = String(row.quantity);
        const unitsEl = panel.querySelector('[data-stock-units]');
        if (unitsEl) unitsEl.textContent = String(snap.rows.reduce((n, r) => n + r.quantity, 0));
      } else {
        const rowsBox = panel.querySelector('.tpv-stock-rows');
        const footerBox = panel.querySelector('.tpv-stock-total');
        if (rowsBox && footerBox) {
          rowsBox.innerHTML = intake.rowsHtml();
          footerBox.innerHTML = intake.footerHtml();
        } else {
          panel.outerHTML = intake.html({ busy, error: failure });
        }
      }
    }
    if (noticeSlot) {
      noticeSlot.innerHTML = failure
        ? `<p class="note bad tpv-status-banner" role="alert" title="${esc(failure)}"><span>${esc(failure)}</span><button type="button" class="tpv-note-dismiss" data-stock-dismiss-notice aria-label="Cerrar aviso">×</button></p>`
        : notice
          ? `<p class="note tpv-status-banner" role="status" title="${esc(notice)}"><span>${esc(notice)}</span><button type="button" class="tpv-note-dismiss" data-stock-dismiss-notice aria-label="Cerrar aviso">×</button></p>`
          : '';
    }
  }

  function renderInventoryScanOnly() {
    if (!host || tab !== 'inventory' || inventory.getMode() !== 'scanner' || typeof document === 'undefined') { render(); return; }
    const gun = host.querySelector?.('[data-stock-scan-gun]');
    const sec = host.querySelector?.('.tpv-inventory');
    if (!gun || !sec) { render(); return; }
    const tmp = document.createElement('div');
    tmp.innerHTML = inventory.html(products, search, {
      storeSelectHtml: storeSelectHtml(true), categories, categoryId,
      pagerHtml: pagerHtml(true), canDelete: canDeleteProduct() && !!deleteStockProduct,
      canCreate: canCreateProduct() && !!onNewProduct, gunMatches, optionsHtml: catalogueOptionsHtml()
    });
    const nextSec = tmp.firstElementChild;
    if (!nextSec) { render(); return; }
    for (const sel of ['.tpv-inventory-kpis-inline', '.tpv-inventory-top-actions', '.tpv-inventory-table-wrap']) {
      const cur = sec.querySelector(sel);
      const nxt = nextSec.querySelector(sel);
      if (cur && nxt) cur.replaceWith(nxt);
    }
    const curBar = sec.querySelector('.tpv-inv-scanner-bar');
    const nxtBar = nextSec.querySelector('.tpv-inv-scanner-bar');
    if (curBar && nxtBar) {
      while (curBar.children.length > 1) curBar.lastElementChild.remove();
      while (nxtBar.children.length > 1) curBar.appendChild(nxtBar.children[1]);
    }
    const curMatches = sec.querySelector('.tpv-inv-gun-matches');
    const nxtMatches = nextSec.querySelector('.tpv-inv-gun-matches');
    if (curMatches && nxtMatches) curMatches.replaceWith(nxtMatches);
    else if (curMatches) curMatches.remove();
    else if (nxtMatches && curBar) curBar.insertAdjacentElement('afterend', nxtMatches);
    const noticeSlot = host.querySelector('.tpv-stock-header-notice');
    if (noticeSlot) {
      noticeSlot.innerHTML = (failure ? `<p class="note bad" role="alert">${esc(failure)}<button type="button" class="tpv-note-dismiss" data-stock-dismiss-notice aria-label="Cerrar aviso">×</button></p>` : '')
        + (notice ? `<p class="note" role="status">${esc(notice)}<button type="button" class="tpv-note-dismiss" data-stock-dismiss-notice aria-label="Cerrar aviso">×</button></p>` : '');
    }
    if (document.activeElement !== gun) gun.focus();
  }

  function render() {
    if (!host) return;
    hideZoom();
    const searchInput = host.querySelector('[data-stock-search]');
    const focusState = searchInput && document.activeElement === searchInput;
    const searchSelStart = focusState ? searchInput.selectionStart : null;
    const searchSelEnd = focusState ? searchInput.selectionEnd : null;
    const status = failure
      ? `<p class="note bad tpv-status-banner" role="alert" title="${esc(failure)}"><span>${esc(failure)}</span><button type="button" class="tpv-note-dismiss" data-stock-dismiss-notice aria-label="Cerrar aviso">×</button></p>`
      : notice
        ? `<p class="note tpv-status-banner" role="status" title="${esc(notice)}"><span>${esc(notice)}</span><button type="button" class="tpv-note-dismiss" data-stock-dismiss-notice aria-label="Cerrar aviso">×</button></p>`
        : '';

    const nav = `<nav class="module-tabs" aria-label="Stock">
      <button type="button" class="tab ${tab === 'stock' ? 'active' : ''}" data-stock-tab="stock">Entradas</button>
      <button type="button" class="tab ${tab === 'inventory' ? 'active' : ''}" data-stock-tab="inventory">Inventario</button>
      <button type="button" class="tab ${tab === 'manage' ? 'active' : ''}" data-stock-tab="manage">Gestión de stock</button>
      <button type="button" class="tab ${tab === 'transfer' ? 'active' : ''}" data-stock-tab="transfer">Transferencia entre tiendas</button>
      ${renderCotejo ? `<button type="button" class="tab ${tab === 'cotejo' ? 'active' : ''}" data-stock-tab="cotejo">Cotejo</button>` : ''}
    </nav>`;

    let body = '';
    if (tab === 'cotejo' && renderCotejo) {
      body = `<div data-stock-cotejo>${renderCotejo()}</div>`;
    } else if (!stores.length) {
      body = `<section class="tpv-activation" aria-busy="${busy}"><header class="tpv-entry-heading"><div><span class="tpv-entry-eyebrow">GESTIÓN DE STOCK</span><h3>${busy ? 'Cargando Stock…' : 'Stock'}</h3></div></header>${busy ? '<p class="tpv-entry-loading" role="status">Consultando tiendas y catálogo…</p>' : '<p class="note" role="status">No hay tiendas conectadas disponibles.</p>'}</section>`;
    } else if (tab === 'inventory') {
      body = inventory.html(products, search, { storeSelectHtml: storeSelectHtml(true), categories, categoryId, pagerHtml: pagerHtml(true), canDelete: canDeleteProduct() && !!deleteStockProduct, canCreate: canCreateProduct() && !!onNewProduct, gunMatches, optionsHtml: catalogueOptionsHtml() });
    } else if (tab === 'manage') {
      body = manage.html(products, search, { storeSelectHtml: storeSelectHtml(true), categories, categoryId, pagerHtml: pagerHtml(true), optionsHtml: catalogueOptionsHtml() });
    } else if (tab === 'transfer') {
      const destId = transfer.getDestStoreId() || stores.find(s => s.id !== selectedStoreId)?.id || '';
      if (destId) ensureTransferDestIndex(selectedStoreId, destId);
      if (selectedStoreId) void loadTransferFullOrigin(`${selectedStoreId}:0:`, selectedStoreId).catch(() => null);
      body = transfer.html({ stores, originStoreId: selectedStoreId, products, search, categories, categoryId, pagerHtml: pagerHtml(true), destMatchInfo: transferDestMatchInfo, serverPaged: !!(transfer.getDestFilter() || transfer.getOriginSort()), controlsHtml: catalogueControlsHtml({ forTransfer: true }), catalogueView });
    } else if (tab === 'stock' && !storePicked) {
      body = storeEntryScreenHtml();
    } else {
      const activeStore = storeObj();
      const storeIdx = Math.max(0, stores.findIndex(s => s.id === selectedStoreId));
      body = `<section class="card card-pad tpv-stock tpv-stock-screen tpv-stock-pane-${mobilePane}">
        <header class="tpv-screen-heading">
          <span>${storeIcon}</span>
          <div><h3>Entrada · ${esc(activeStore?.name || 'Tienda')}</h3></div>
          <div class="tpv-stock-header-notice">${status}</div>
          <div class="tpv-stock-heading-actions"><span class="tpv-stock-destination" data-store-tone="${storeIdx % 2}" style="display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;font-weight:700">${esc(activeStore?.name || '')}</span><button type="button" class="btn secondary" data-stock-switch-store ${busy ? 'disabled' : ''}>Cambiar tienda</button>${canCreateProduct() && onNewProduct ? '<button type="button" class="btn primary tpv-stock-new-btn" data-stock-new-product title="Nuevo producto" aria-label="Nuevo producto">+ Nuevo</button>' : ''}</div>
        </header>
        <div class="tpv-stock-switch" role="group" aria-label="Panel de entrada de mercancía">
          <button type="button" class="btn secondary" data-stock-pane="catalogue" aria-pressed="${mobilePane === 'catalogue'}">Productos</button>
          <button type="button" class="btn secondary" data-stock-pane="ticket" aria-pressed="${mobilePane === 'ticket'}">Mercancía recibida</button>
        </div>
        <div class="tpv-stock-layout">
          <section class="tpv-panel tpv-catalogue tpv-stock-catalogue" aria-label="Productos para reponer">
            ${catalogueControlsHtml()}
            <div class="tpv-product-list tpv-view-${catalogueView}">${products.map(catalogueCardHtml).join('') || '<p class="tpv-empty">No hay artículos con esa búsqueda.</p>'}</div>
            ${pagerHtml()}
          </section>
          ${intake.html({ busy, error: failure })}
        </div>
      </section>`;
    }

    host.innerHTML = `${nav}<div class="tpv-workarea" aria-busy="${busy}">${tab === 'stock' && stores.length ? '' : status}<div data-stock-body data-tpv-body>${body}</div></div>${variantsDialogHtml()}${infoDialogHtml()}`;
    if (!lastWorkspaceHeight) sizeWorkspace();
    if (tab === 'inventory' && typeof requestAnimationFrame === 'function') {
      const dockTools = () => {
        const bar = host?.querySelector('.tpv-inventory-toolbar');
        const tools = host?.querySelector('.tpv-inventory-main > .tc-table-tools');
        if (bar && tools && tools.parentElement !== bar) bar.append(tools);
      };
      requestAnimationFrame(() => { dockTools(); requestAnimationFrame(dockTools); });
    }
    const variantsDialog = host.querySelector('.tpv-stock-variants-dialog');
    if (variantsDialog && !variantsDialog.open && typeof variantsDialog.showModal === 'function') {
      variantsDialog.showModal();
      variantsDialog.addEventListener('cancel', event => { event.preventDefault(); variantProduct = 0; variantProductName = ''; variantItems = []; render(); });
    }
    const infoDialog = host.querySelector('.tpv-item-info-dialog');
    if (infoDialog && !infoDialog.open && typeof infoDialog.showModal === 'function') {
      infoDialog.showModal();
      infoDialog.addEventListener('cancel', event => { event.preventDefault(); infoProduct = null; render(); });
    }
    const receiptDialog = host.querySelector('.tpv-stock-receipt-dialog');
    if (receiptDialog && !receiptDialog.open && typeof receiptDialog.showModal === 'function') {
      receiptDialog.showModal();
      receiptDialog.addEventListener('cancel', event => { event.preventDefault(); intake.close(); render(); });
    }
    const summaryDialog = host.querySelector('.tpv-inv-summary-dialog');
    if (summaryDialog && !summaryDialog.open && typeof summaryDialog.showModal === 'function') {
      summaryDialog.showModal();
      summaryDialog.addEventListener('cancel', event => { event.preventDefault(); inventory.setSummaryOpen(false); render(); });
    }
    if (focusState || (scanning && tab === 'stock')) {
      const nextSearch = host.querySelector('[data-stock-search]');
      if (nextSearch) {
        nextSearch.focus();
        if (focusState && Number.isInteger(searchSelStart) && typeof nextSearch.setSelectionRange === 'function') {
          nextSearch.setSelectionRange(searchSelStart, searchSelEnd ?? searchSelStart);
        }
      }
    }
    if (tab === 'inventory' && inventory.getMode() === 'scanner' && !variantProduct && !infoProduct && !host.querySelector('.tpv-inv-summary-dialog')?.open) {
      const activeEl = document.activeElement;
      if (!activeEl || !host.contains(activeEl) || activeEl.matches('[data-stock-scan-gun]') || activeEl.matches('[data-stock-inventory-mode]')) {
        const gun = host.querySelector('[data-stock-scan-gun]');
        if (gun) {
          gun.focus();
          const len = gun.value.length;
          if (typeof gun.setSelectionRange === 'function') gun.setSelectionRange(len, len);
        }
      }
    }
  }

  async function work(fn) {
    const run = generation;
    busy = true;
    failure = '';
    render();
    try {
      await fn();
    } catch (err) {
      if (run === generation) failure = err?.message || 'Error en Stock.';
    } finally {
      if (run === generation) {
        busy = false;
        render();
        if (scanQueue.length && !scanning) void drainScans();
      }
    }
  }

  function findLocalCodeMatch(code) {
    const q = String(code || '').trim().toLocaleLowerCase('es');
    if (!q) return null;
    const indexed = barcodeIndex.get(selectedStoreId)?.get(q);
    if (indexed && indexed !== 'ambiguous') return indexed;
    const matchesCode = it => [it.reference, it.barcode, it.ean13, it.upc].some(v => v && String(v).toLocaleLowerCase('es') === q);
    const localPool = [];
    for (const p of products) {
      if (!p.chooseVariant) localPool.push(p);
      else {
        const cachedVars = variantsCache.get(`${selectedStoreId}:${p.nativeProductId}`);
        if (Array.isArray(cachedVars)) localPool.push(...cachedVars);
      }
    }
    const exact = localPool.filter(matchesCode);
    return exact.length === 1 ? exact[0] : null;
  }

  async function drainScans() {
    if (scanning) return;
    scanning = true;
    const run = generation;
    try {
      while (scanQueue.length && run === generation) {
        const code = scanQueue.shift();
        const localPicked = findLocalCodeMatch(code);
        if (localPicked) {
          if (tab === 'stock') {
            intake.add(localPicked);
            void playStockBeep();
            notice = 'Unidad añadida a la entrada de mercancía.';
            renderIntakeOnly(localPicked.id);
          } else {
            if (!Number.isSafeInteger(localPicked.stock)) {
              notice = 'Este artículo no tiene existencias verificadas todavía.';
            } else {
              const prev = inventory.snapshot().find(r => r.id === localPicked.id);
              inventory.count(localPicked, String((prev?.count || 0) + 1));
              inventory.setLastScanned(localPicked.id);
              void playStockBeep();
              notice = `Escaneado: ${localPicked.name} (${(prev?.count || 0) + 1} uds.)`;
            }
            renderInventoryScanOnly();
          }
          search = '';
          gunMatches = [];
          continue;
        }
        try {
          const { items } = await searchProducts({ search: code, categoryId: 0, productId: 0, page: 0, inventoryOnly: true });
          if (run !== generation) return;
          const q = code.toLocaleLowerCase('es');
          const matchesCode = it => [it.reference, it.barcode, it.ean13, it.upc].some(v => v && String(v).toLocaleLowerCase('es') === q);
          const exact = items.filter(it => !it.chooseVariant && matchesCode(it));
          let picked = exact.length === 1 ? exact[0] : (items.length === 1 && !items[0].chooseVariant ? items[0] : null);
          if (!picked && items.length === 1 && items[0].chooseVariant) {
            const cacheKey = `${selectedStoreId}:${items[0].nativeProductId}`;
            let vList = variantsCache.get(cacheKey);
            if (!vList) {
              const vRes = await searchProducts({ productId: items[0].nativeProductId, page: 0, pageSize: 50, inventoryOnly: true });
              if (run !== generation) return;
              vList = vRes.items;
              variantsCache.set(cacheKey, vList);
            }
            const exactVar = vList.filter(matchesCode);
            if (exactVar.length === 1) picked = exactVar[0];
          }
          if (picked) {
            indexBarcodeItem(selectedStoreId, picked);
            const prevSearch = search;
            search = '';
            gunMatches = [];
            page = 0;
            variantProduct = 0;
            if (tab === 'stock') {
              intake.add(picked);
              void playStockBeep();
              notice = 'Unidad añadida a la entrada de mercancía.';
              renderIntakeOnly(picked.id);
              if (prevSearch || !products.length) void reloadCatalogue().then(() => render()).catch(() => {});
            } else {
              if (!Number.isSafeInteger(picked.stock)) {
                notice = 'Este artículo no tiene existencias verificadas todavía.';
              } else {
                const prev = inventory.snapshot().find(r => r.id === picked.id);
                inventory.count(picked, String((prev?.count || 0) + 1));
                inventory.setLastScanned(picked.id);
                void playStockBeep();
                notice = `Escaneado: ${picked.name} (${(prev?.count || 0) + 1} uds.)`;
              }
              if (prevSearch || !products.length) await reloadCatalogue();
              render();
            }
          } else if (items.length === 1 && items[0].chooseVariant) {
            gunMatches = [];
            openVariantsModal(items[0]);
          } else if (items.length) {
            search = scanQueue.length ? '' : code;
            if (tab === 'inventory' && inventory.getMode() === 'scanner') {
              gunMatches = items;
            } else {
              products = items;
            }
            notice = 'Selecciona el artículo y su variante entre las coincidencias.';
            render();
          } else {
            search = '';
            page = 0;
            variantProduct = 0;
            notice = `No existe ningún artículo con el código "${code}".`;
            render();
            if (!products.length) void reloadCatalogue().then(() => render()).catch(() => {});
          }
        } catch (err) {
          if (run === generation) {
            failure = err?.message || 'Error al buscar el código.';
            render();
          }
        }
      }
    } finally {
      if (run === generation) scanning = false;
    }
    if (run === generation) {
      if (tab === 'inventory' && inventory.getMode() === 'scanner') host?.querySelector('[data-stock-scan-gun]')?.focus();
      else host?.querySelector('[data-stock-search]')?.focus();
    }
  }

  async function onKeydown(event) {
    const t = event.target;
    if (event.key === 'Enter' && t?.matches?.('input') && t?.closest?.('[data-stock-form="batch"]')) {
      event.preventDefault();
      return;
    }
    const isSearch = t?.matches?.('[data-stock-search]');
    const isGun = t?.matches?.('[data-stock-scan-gun]');
    if (event.key !== 'Enter' || (!isSearch && !isGun)) return;
    event.preventDefault();
    clearTimeout(searchTimer);
    searchRevision++;
    const value = event.target.value.trim();
    if (!value) return;
    scanQueue.push(value);
    if (isSearch || isGun) search = '';
    event.target.value = '';
    if (!busy && !scanning) await drainScans();
  }

  function onInput(event) {
    const t = event.target;
    if (t.matches('[data-stock-scan-gun]')) {
      search = t.value;
      const rev = ++searchRevision;
      clearTimeout(searchTimer);
      const q = search.trim();
      if (q.length < 2) {
        if (gunMatches.length) { gunMatches = []; render(); }
        return;
      }
      searchTimer = setTimeout(async () => {
        if (rev !== searchRevision) return;
        try {
          const res = await searchProducts({ search: q, categoryId: 0, productId: 0, page: 0, pageSize: 10 });
          if (rev === searchRevision) {
            gunMatches = res.items;
            render();
          }
        } catch {}
      }, 180);
      return;
    }
    if (t.matches('[data-stock-search]')) {
      search = t.value;
      const rev = ++searchRevision;
      clearTimeout(searchTimer);
      const delay = /^\d{5,14}$/.test(search.trim()) ? 550 : 180;
      searchTimer = setTimeout(() => {
        if (rev !== searchRevision) return;
        page = 0;
        void work(() => reloadCatalogue());
      }, delay);
      return;
    }
    if (t.matches('[data-stock-sound-volume]')) {
      const vol = Number(t.value);
      const out = host.querySelector('[data-stock-sound-vol-out]');
      if (out) out.textContent = `${vol} %`;
      saveSoundPrefs({ ...readSoundPrefs(), volume: vol });
      return;
    }
    if (t.matches('[data-mgr-qty]')) {
      manage.setDraft(t.dataset.mgrQty, t.value);
      const saveBtn = host.querySelector(`[data-mgr-save="${CSS?.escape ? CSS.escape(t.dataset.mgrQty) : t.dataset.mgrQty}"]`);
      const item = products.find(r => r.id === t.dataset.mgrQty) || manage.getExpandedVariants().find(r => r.id === t.dataset.mgrQty);
      if (saveBtn && item) {
        const changed = t.value.trim() !== '' && Number(t.value) !== Number(item.stock ?? 0);
        saveBtn.disabled = !canEdit() || !changed;
        saveBtn.className = `btn ${changed ? 'primary' : 'secondary'}`;
      }
      return;
    }
    if (t.matches('[data-mgr-mvt-query]')) {
      manage.setMovementQuery(t.value);
      clearTimeout(searchTimer);
      const rev = ++searchRevision;
      searchTimer = setTimeout(() => { if (rev === searchRevision) render(); }, 150);
      return;
    }
    if (t.matches('[data-transfer-qty]')) {
      transfer.setQuantity(t.dataset.transferQty, t.value);
      const snap = transfer.snapshot();
      const totalEl = host?.querySelector('.tpv-stock-total > span');
      if (totalEl) totalEl.innerHTML = `<b>${snap.length}</b> artículos · <b>${snap.reduce((n, l) => n + (Number(l.quantity) || 0), 0)}</b> unidades`;
      const row = snap.find(l => l.id === t.dataset.transferQty);
      const decBtn = t.previousElementSibling;
      if (decBtn && row) decBtn.disabled = Number(row.quantity) <= 1;
      return;
    }
    if (t.matches('[data-transfer-manual-input]')) {
      transfer.setManualQuery(t.value);
      return;
    }
    if (t.matches('[data-transfer-dest-field]')) {
      const lineId = t.dataset.transferLine;
      transfer.setDestField(lineId, t.dataset.transferDestField, t.value);
      const saveBtn = host?.querySelector(`[data-transfer-save-dest="${CSS?.escape ? CSS.escape(lineId) : lineId}"]`);
      if (saveBtn) saveBtn.disabled = !transfer.hasDestChanges(transfer.snapshot().find(l => l.id === lineId));
      return;
    }
    if (intake.input(t)) return;
    if (t.matches('[data-stock-inventory-count]')) {
      const id = t.dataset.stockInventoryCount;
      const snapRow = inventory.snapshot().find(r => r.id === id);
      const p = products.find(r => r.id === id) || variantItems.find(r => r.id === id) || (snapRow ? { id: snapRow.id, name: snapRow.name, reference: snapRow.reference, imageUrl: snapRow.imageUrl, stock: snapRow.expected, chooseVariant: false } : null);
      if (p) {
        try {
          if (String(t.value).trim() === '') {
            inventory.remove(p.id);
          } else {
            inventory.count(p, t.value);
          }
          failure = '';
        } catch (err) {
          failure = err.message;
          render();
          return;
        }
        const snap = inventory.snapshot();
        const row = snap.find(r => r.id === id);
        const escAttr = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(id) : String(id).replace(/"/g, '\\"');
        for (const diffCell of host.querySelectorAll(`[data-stock-inventory-difference="${escAttr}"]`)) {
          if (!row) {
            diffCell.innerHTML = '<span class="badge">Sin contar</span>';
          } else {
            const d = row.count - row.expected;
            diffCell.innerHTML = `<span class="badge ${d === 0 ? 'ok' : 'warn'}">${d > 0 ? '+' : ''}${d}</span>`;
          }
        }
        for (const tr of host.querySelectorAll(`[data-inv-row="${escAttr}"]`)) {
          tr.classList.toggle('is-counted', !!row);
          tr.classList.toggle('is-diff', !!row && row.count !== row.expected);
        }
        const countedEl = host.querySelector('[data-inv-kpi="counted"]');
        const diffEl = host.querySelector('[data-inv-kpi="diff"]');
        const unitsEl = host.querySelector('[data-inv-kpi="units"]');
        const summaryBtn = host.querySelector('[data-stock-inventory-summary]');
        if (countedEl) countedEl.textContent = String(snap.length);
        if (diffEl) diffEl.textContent = String(snap.filter(r => r.count !== r.expected).length);
        if (unitsEl) unitsEl.textContent = String(snap.reduce((n, r) => n + r.count, 0));
        if (summaryBtn) summaryBtn.textContent = `Resumen (${snap.length})`;
      }
    }
  }

  async function onChange(event) {
    const t = event.target;
    if (t.matches('[data-stock-confirm-store]')) {
      intake.setConfirmStore?.(t.value);
      if (failure) {
        failure = '';
        t.closest('dialog')?.querySelector('[role="alert"]')?.remove();
        const noticeSlot = host?.querySelector('[data-stock-notice-slot]');
        if (noticeSlot) noticeSlot.innerHTML = '';
      }
      return;
    }
    if (t.matches('[data-stock-receipt-select-all]')) {
      intake.toggleAllReceipts?.(t.checked);
      renderIntakeOnly(null, { includeHistory: true });
      return;
    }
    if (t.matches('[data-stock-receipt-check]')) {
      intake.toggleReceiptSelection?.(t.dataset.stockReceiptCheck, t.checked);
      renderIntakeOnly(null, { includeHistory: true });
      return;
    }
    if (t.matches('[data-stock-store]')) return work(() => selectStore(t.value));
    if (t.matches('[data-stock-category]')) return work(async () => { categoryId = Number(t.value) || 0; page = 0; await reloadCatalogue(); });
    if (t.matches('[data-stock-page-size]')) return work(async () => { pageSize = Number(t.value) || 20; page = 0; await reloadCatalogue(); });
    if (t.matches('[data-stock-page-pick]')) return work(async () => { page = Math.max(0, Number(t.value) || 0); await reloadCatalogue(); });
    if (t.matches('[data-stock-view]')) { catalogueView = t.value || 'grid'; render(); return; }
    if (t.matches('[data-stock-sort]')) {
      sortOrder = normalizeStockSort(t.value);
      try { storage?.setItem?.('totus_stock_sort', sortOrder); } catch {}
      page = 0;
      return work(() => reloadCatalogue());
    }
    if (t.matches('[data-stock-sound-enabled]')) { saveSoundPrefs({ ...readSoundPrefs(), enabled: t.checked }); return; }
    if (t.matches('[data-stock-sound-tone]')) { saveSoundPrefs({ ...readSoundPrefs(), tone: t.value }); return; }
    if (t.matches('[data-stock-disabled]')) {
      includeDisabled = t.checked;
      page = 0;
      variantProduct = 0;
      return work(() => reloadCatalogue());
    }
    if (t.matches('[data-stock-inventory-filter]')) { inventory.setFilter(t.value); render(); }
    if (t.matches('[data-stock-inventory-mode]')) { inventory.setMode(t.value); render(); }
    if (t.matches('[data-stock-inventory-count]')) { render(); }
    if (t.matches('[data-mgr-mvt-kind]')) { manage.setMovementFilter(t.value); render(); return; }
    if (t.matches('[data-transfer-dest]')) {
      transfer.setDestStore(t.value);
      ensureTransferDestIndex(selectedStoreId, t.value);
      if (transfer.getDestFilter() || transfer.getOriginSort()) {
        page = 0;
        void work(async () => {
          await reloadCatalogue();
          await transfer.recheckAll();
        });
        return;
      }
      render();
      void transfer.recheckAll().then(render).catch(() => {});
      return;
    }
    if (t.matches('[data-transfer-dest-filter]')) {
      transfer.setDestFilter(t.value);
      page = 0;
      return work(() => reloadCatalogue());
    }
    if (t.matches('[data-transfer-origin-sort]')) {
      transfer.setOriginSort(t.value);
      page = 0;
      return work(() => reloadCatalogue());
    }
    if (t.matches('[data-transfer-lines-sort]')) {
      transfer.setLinesSort(t.value);
      render();
      return;
    }
    if (t.matches('[data-transfer-dest-field]')) {
      const lineId = t.dataset.transferLine;
      transfer.setDestField(lineId, t.dataset.transferDestField, t.value);
      const line = transfer.snapshot().find(l => l.id === lineId);
      if (line && transfer.hasDestChanges(line) && !line.syncBusy) {
        return work(async () => {
          await transfer.saveDestFields(lineId);
          invalidateCatalogueCaches();
          notice = 'Datos de destino sincronizados automáticamente con PrestaShop.';
        });
      }
      return;
    }
  }

  async function onClick(event) {
    const btn = event.target.closest('button');
    if (!btn || !host?.contains(btn)) return;
    if (busy) {
      if (btn.dataset.stockTab === 'cotejo' && renderCotejo && tab !== 'cotejo') {
        generation++;
        busy = false;
        tab = 'cotejo';
        notice = '';
        failure = '';
        render();
        if (onOpenCotejo) void onOpenCotejo();
      }
      return;
    }
    if (btn.hasAttribute('data-stock-dismiss-notice')) { notice = ''; failure = ''; render(); return; }
    if (btn.dataset.stockPane) { mobilePane = btn.dataset.stockPane; render(); return; }
    if (btn.dataset.stockInfo) {
      infoProduct = products.find(r => r.id === btn.dataset.stockInfo) || null;
      render();
      if (infoProduct?.chooseVariant && !variantsCache.has(`${selectedStoreId}:${infoProduct.nativeProductId}`)) {
        const storeId = selectedStoreId, prodId = infoProduct.nativeProductId, run = generation;
        void searchProducts({ productId: prodId, page: 0, pageSize: 50 }).then(res => {
          if (run !== generation || selectedStoreId !== storeId) return;
          variantsCache.set(`${storeId}:${prodId}`, res.items);
          if (infoProduct?.nativeProductId === prodId) render();
        }).catch(() => {});
      }
      return;
    }
    if (btn.hasAttribute('data-stock-close-info')) { infoProduct = null; render(); return; }
    if (btn.hasAttribute('data-stock-close-variants')) { variantProduct = 0; variantProductName = ''; variantItems = []; render(); return; }
    if (btn.dataset.stockInfoVariant) {
      infoProduct = variantItems.find(r => r.id === btn.dataset.stockInfoVariant) || null;
      render();
      return;
    }
    if (btn.hasAttribute('data-stock-sound-test')) { void playStockBeep(true); return; }
    if (btn.dataset.stockPickVariant) {
      const v = variantItems.find(r => r.id === btn.dataset.stockPickVariant);
      if (!v) return;
      if (tab === 'transfer') {
        btn.textContent = 'Añadido';
        transfer.add(v);
        void playStockBeep();
        notice = 'Variante añadida a la transferencia.';
        render();
        return;
      }
      intake.add(v);
      void playStockBeep();
      notice = 'Variante añadida a la entrada de mercancía.';
      const row = intake.snapshot().rows.find(r => r.productId === v.id);
      if (row) btn.textContent = `Añadido (${row.quantity}) +1`;
      renderIntakeOnly(v.id);
      return;
    }
    if (btn.dataset.mgrVariants) {
      const p = products.find(r => String(r.nativeProductId) === btn.dataset.mgrVariants);
      if (!p) return;
      return work(() => manage.toggleVariants(p));
    }
    if (btn.dataset.mgrStep) {
      const id = btn.dataset.mgrId;
      const item = products.find(r => r.id === id) || manage.getExpandedVariants().find(r => r.id === id);
      if (!item) return;
      const next = Math.max(0, (Number(manage.getDraft(item)) || 0) + Number(btn.dataset.mgrStep));
      manage.setDraft(id, String(next));
      render();
      return;
    }
    if (btn.dataset.mgrSave) {
      const id = btn.dataset.mgrSave;
      const item = products.find(r => r.id === id) || manage.getExpandedVariants().find(r => r.id === id);
      if (!item) return;
      return work(async () => {
        const res = await manage.saveStock(item);
        if (res) {
          notice = Number.isSafeInteger(res.parentTotal)
            ? `Stock guardado (${res.quantity} uds. · total padre sincronizado a ${res.parentTotal} uds.).`
            : `Stock guardado (${res.quantity} uds.).`;
        }
      });
    }
    if (btn.dataset.mgrMovements) {
      const p = products.find(r => r.id === btn.dataset.mgrMovements);
      if (!p) return;
      return work(() => manage.loadMovements(p, manage.getExpandedVariants()));
    }
    if (btn.hasAttribute('data-mgr-close-movements')) { manage.closeMovements(); render(); return; }
    if (btn.dataset.transferPick) {
      const p = products.find(r => r.id === btn.dataset.transferPick);
      if (!p) return;
      if (p.chooseVariant) { openVariantsModal(p); return; }
      transfer.add(p);
      void playStockBeep();
      notice = 'Artículo añadido a la transferencia.';
      render();
      return;
    }
    if (btn.dataset.stockQtyStep) {
      intake.stepQuantity?.(btn.dataset.stockQtyId, btn.dataset.stockQtyStep, btn);
      return;
    }
    if (btn.dataset.transferQtyStep) {
      const lineId = btn.dataset.transferQtyLine;
      const line = transfer.snapshot().find(l => l.id === lineId);
      if (line) {
        const next = Math.max(1, Math.min(10000, Number(line.quantity || 1) + Number(btn.dataset.transferQtyStep)));
        transfer.setQuantity(lineId, next);
        render();
      }
      return;
    }
    if (btn.dataset.transferRemove) { transfer.remove(btn.dataset.transferRemove); render(); return; }
    if (btn.dataset.transferManualOpen) {
      transfer.openManualSearch(btn.dataset.transferManualOpen);
      render();
      const input = host?.querySelector('[data-transfer-manual-input]');
      if (input) input.focus();
      return;
    }
    if (btn.hasAttribute('data-transfer-manual-close')) { transfer.closeManualSearch(); render(); return; }
    if (btn.dataset.transferManualSearch) {
      const input = host?.querySelector(`[data-transfer-manual-input="${btn.dataset.transferManualSearch}"]`);
      return work(() => transfer.searchManual(input ? input.value : undefined));
    }
    if (btn.dataset.transferManualPick) {
      transfer.selectManualMatch(btn.dataset.transferManualLine, btn.dataset.transferManualPick);
      notice = 'Producto semejante vinculado en destino.';
      render();
      return;
    }
    if (btn.dataset.transferSaveDest) {
      return work(async () => {
        await transfer.saveDestFields(btn.dataset.transferSaveDest);
        invalidateCatalogueCaches();
        notice = 'Datos de destino guardados y sincronizados.';
      });
    }
    if (btn.hasAttribute('data-transfer-recheck')) return work(() => transfer.recheckAll());
    if (btn.dataset.transferCopy) {
      const line = transfer.snapshot().find(l => l.id === btn.dataset.transferCopy);
      if (!line || !onCopyProduct) return;
      const destId = transfer.getDestStoreId();
      return work(() => onCopyProduct({
        storeId: selectedStoreId,
        productId: line.origin.productId,
        targetStoreId: destId,
        onAfterCopy: async () => {
          transferDestLookupCache.delete(destId);
          transferLinksCache.delete(selectedStoreId);
          ensureTransferDestIndex(selectedStoreId, destId);
          await transfer.recheckAll();
          render();
        }
      }));
    }
    if (btn.hasAttribute('data-transfer-execute')) {
      const originStore = storeObj();
      const destStore = stores.find(s => s.id === transfer.getDestStoreId());
      return work(async () => {
        const res = await transfer.execute({ originStore, destStore });
        if (res?.originUpdates?.length) applyLocalStockUpdates(res.originUpdates);
        invalidateCatalogueCaches();
        notice = res?.summary || 'Transferencia completada.';
      });
    }
    if (btn.dataset.stockEntryStore) {
      const nextId = btn.dataset.stockEntryStore;
      return work(async () => {
        const changed = nextId !== selectedStoreId;
        storePicked = true;
        if (changed) {
          await selectStore(nextId);
        } else {
          await Promise.all([
            loadCategories(),
            reloadCatalogue({ backgroundSort: true }),
            intake.load()
          ]);
          warmBarcodeIndex(selectedStoreId);
        }
      });
    }
    if (btn.hasAttribute('data-stock-switch-store')) {
      return work(async () => {
        if (intake.hasDraft() && !await confirmAction('¿Descartar la entrada en curso y cambiar de tienda?')) return;
        intake.reset();
        storePicked = false;
        notice = '';
        failure = '';
      });
    }
    if (btn.hasAttribute('data-stock-close-receipt')) { intake.close(); render(); return; }
    if (btn.dataset.stockParentCategory !== undefined) {
      return work(async () => { categoryId = Number(btn.dataset.stockParentCategory) || 0; page = 0; await reloadCatalogue(); });
    }
    if (btn.dataset.stockTab) {
      const next = btn.dataset.stockTab;
      if (next === tab) return;
      return work(async () => {
        tab = next;
        notice = '';
        failure = '';
        page = 0;
        variantProduct = 0;
        variantProductName = '';
        variantItems = [];
        gunMatches = [];
        infoProduct = null;
        const ensureCategories = () => (categories.length || !selectedStoreId) ? Promise.resolve() : loadCategories();
        if (tab === 'cotejo') {
          render();
          if (onOpenCotejo) await onOpenCotejo();
        } else if (tab === 'inventory') {
          const s = storeObj();
          if (s) inventory.open({ storeId: s.id, storeName: s.name, connectionId: s.connectionId, shopId: s.shopId });
          await Promise.all([ensureCategories(), reloadCatalogue()]);
        } else if (tab === 'manage') {
          manage.reset(storeObj());
          await Promise.all([ensureCategories(), reloadCatalogue()]);
        } else if (tab === 'transfer') {
          await Promise.all([ensureCategories(), reloadCatalogue()]);
        } else {
          if (storePicked && selectedStoreId) {
            await Promise.all([intake.load(), reloadCatalogue()]);
          }
        }
      });
    }
    if (btn.dataset.stockPage) {
      return work(async () => {
        page = Math.max(0, page + (btn.dataset.stockPage === 'next' ? 1 : -1));
        await reloadCatalogue();
      });
    }
    if (btn.dataset.stockPick) {
      const p = products.find(r => r.id === btn.dataset.stockPick);
      if (!p) return;
      if (p.chooseVariant) {
        openVariantsModal(p);
        return;
      }
      intake.add(p);
      void playStockBeep();
      notice = 'Unidad añadida a la entrada de mercancía.';
      renderIntakeOnly(p.id);
      return;
    }
    if (btn.hasAttribute('data-stock-variant-back')) { variantProduct = 0; variantProductName = ''; variantItems = []; render(); return; }
    if (btn.hasAttribute('data-stock-new-product') && onNewProduct) return work(async () => {
      const modal = await onNewProduct({ storeId: selectedStoreId });
      if (modal && typeof modal.addEventListener === 'function') {
        modal.addEventListener('close', () => { void reloadCatalogue(); }, { once: true });
      }
    });
    if (btn.hasAttribute('data-stock-refresh')) return work(() => intake.load());
    if (btn.dataset.stockReceipt) return work(async () => {
      const receipt = await intake.select(btn.dataset.stockReceipt);
      const lines = Array.isArray(receipt?.lines) ? receipt.lines : [];
      const missingIds = [...new Set(lines.map(l => Number(l.productId)).filter(id => Number.isSafeInteger(id) && id > 0 && !productImageMap.has(`${selectedStoreId}:${id}:0`)))];
      if (missingIds.length) {
        const storeId = selectedStoreId, run = generation;
        void (async () => {
          for (let i = 0; i < missingIds.length; i += 4) {
            if (run !== generation || selectedStoreId !== storeId) return;
            await Promise.all(missingIds.slice(i, i + 4).map(id => searchProducts({ productId: id, search: '', categoryId: 0, inventoryOnly: true, page: 0, pageSize: 50 }).catch(() => null)));
          }
          if (run === generation && selectedStoreId === storeId) render();
        })();
      }
    });
    if (btn.dataset.stockRun) {
      return work(async () => {
        const receipt = await intake.run(btn.dataset.stockRun);
        const updates = (receipt?.lines || [])
          .filter(l => l.status === 'verified' && Number.isFinite(Number(l.result?.after)))
          .map(l => ({ id: `${l.productId}:${l.attributeId || 0}`, stock: Number(l.result.after) }));
        applyLocalStockUpdates(updates);
        void reloadCatalogue().catch(() => {});
        notice = 'Entrada de mercancía verificada.';
      });
    }
    if (btn.dataset.stockRetryUncertain) return work(async () => {
      if (!await confirmAction('Se creará una entrada solo con las líneas pendientes de confirmar para aplicarlas en la tienda.')) return;
      const receipt = await intake.retryUncertain(btn.dataset.stockRetryUncertain);
      const updates = (receipt?.lines || [])
        .filter(l => l.status === 'verified' && Number.isFinite(Number(l.result?.after)))
        .map(l => ({ id: `${l.productId}:${l.attributeId || 0}`, stock: Number(l.result.after) }));
      applyLocalStockUpdates(updates);
      void reloadCatalogue().catch(() => {});
      notice = 'Líneas pendientes reintentadas y verificadas.';
    });
    if (btn.dataset.stockReceiptDelete) return work(async () => {
      if (!await confirmAction('¿Eliminar esta entrada guardada? Esta acción no modifica el stock ya aplicado.')) return;
      await deleteSavedReceipts([btn.dataset.stockReceiptDelete]);
    });
    if (btn.hasAttribute('data-stock-receipt-bulk-delete')) return work(async () => {
      const ids = intake.selectedReceipts?.() || [];
      if (!ids.length) return;
      if (!await confirmAction(`¿Eliminar ${ids.length} ${ids.length === 1 ? 'entrada seleccionada' : 'entradas seleccionadas'}? Esta acción no modifica el stock ya aplicado.`)) return;
      await deleteSavedReceipts(ids);
    });
    if (btn.dataset.stockCancel) return work(() => intake.cancel(btn.dataset.stockCancel));
    if (btn.dataset.stockRecoverCancelled) return work(async () => {
      if (intake.hasDraft() && !await confirmAction('Hay un borrador de entrada sin registrar. ¿Sustituirlo por las líneas de la entrada cancelada?')) return;
      await intake.recoverCancelled(btn.dataset.stockRecoverCancelled);
      notice = 'Entrada cancelada recuperada en el borrador. Corrige las líneas y vuelve a registrarla.';
    });
    if (btn.dataset.stockDownload) { intake.downloadReceipt(btn.dataset.stockDownload); return; }
    if (btn.dataset.stockPrint) { intake.printReceipt(btn.dataset.stockPrint); return; }
    if (btn.dataset.stockRemove) { intake.remove(btn.dataset.stockRemove); renderIntakeOnly(); return; }

    if (btn.dataset.stockInvStep) {
      const snapRow = inventory.snapshot().find(r => r.id === btn.dataset.stockInvId);
      const p = products.find(r => r.id === btn.dataset.stockInvId) || variantItems.find(r => r.id === btn.dataset.stockInvId) || (snapRow ? { id: snapRow.id, name: snapRow.name, reference: snapRow.reference, imageUrl: snapRow.imageUrl, stock: snapRow.expected, chooseVariant: false } : null);
      if (!p) return;
      const prev = inventory.snapshot().find(r => r.id === p.id);
      const nextVal = Math.max(0, (prev ? prev.count : (Number.isSafeInteger(p.stock) ? p.stock : 0)) + Number(btn.dataset.stockInvStep));
      inventory.count(p, String(nextVal));
      render();
      return;
    }
    if (btn.hasAttribute('data-stock-inventory-summary')) { inventory.setSummaryOpen(true); render(); return; }
    if (btn.hasAttribute('data-stock-inventory-summary-close')) { inventory.setSummaryOpen(false); render(); return; }
    if (btn.dataset.stockGunPick) {
      const m = gunMatches.find(r => r.id === btn.dataset.stockGunPick);
      if (!m) return;
      if (m.chooseVariant) { openVariantsModal(m); return; }
      if (!Number.isSafeInteger(m.stock)) { notice = 'Este artículo no tiene existencias verificadas todavía.'; render(); return; }
      const prev = inventory.snapshot().find(r => r.id === m.id);
      inventory.count(m, String((prev?.count || 0) + 1));
      inventory.setLastScanned(m.id);
      void playStockBeep();
      search = '';
      gunMatches = [];
      notice = `Añadido: ${m.name} (${(prev?.count || 0) + 1} uds.)`;
      render();
      return;
    }
    if (btn.dataset.stockDeleteProduct && deleteStockProduct) {
      const p = products.find(r => r.id === btn.dataset.stockDeleteProduct) || variantItems.find(r => r.id === btn.dataset.stockDeleteProduct) || gunMatches.find(r => r.id === btn.dataset.stockDeleteProduct);
      if (!p) return;
      const storeName = storeObj()?.name || 'la tienda';
      if (!await confirmAction(`¿Eliminar «${p.name}» de Totus Central y de ${storeName}? Esta acción es permanente y no se puede deshacer.`, { acceptLabel: 'Eliminar producto', acceptTone: 'danger' })) return;
      return work(async () => {
        await deleteStockProduct({
          storeId: selectedStoreId,
          connectionId: storeObj()?.connectionId,
          productId: p.productId,
          nativeProductId: p.nativeProductId,
          name: p.name
        });
        inventory.remove(p.id);
        const sameDeleted = r => (p.productId && r.productId === p.productId) || (p.nativeProductId && r.nativeProductId === p.nativeProductId) || r.id === p.id;
        products = products.filter(r => !sameDeleted(r));
        gunMatches = gunMatches.filter(r => !sameDeleted(r));
        totalProducts = Math.max(0, totalProducts - 1);
        variantsCache.delete(`${selectedStoreId}:${p.nativeProductId}`);
        notice = `Producto «${p.name}» eliminado de Totus Central y de ${storeName}.`;
      });
    }
    if (btn.dataset.stockInventoryRemove) { inventory.remove(btn.dataset.stockInventoryRemove); render(); return; }
    if (btn.dataset.stockInventoryVariants) {
      const p = products.find(r => r.id === btn.dataset.stockInventoryVariants);
      if (p?.chooseVariant) openVariantsModal(p);
      return;
    }
    if (btn.dataset.stockAction === 'inventory-save') { inventory.save(); notice = 'Recuento guardado en este equipo; las existencias no se han modificado.'; render(); return; }
    if (btn.dataset.stockAction === 'inventory-export') {
      const csv = inventory.csv();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = `inventario-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 30000);
      return;
    }
    if (btn.dataset.stockAction === 'inventory-discard') {
      return work(async () => {
        const wasSummaryOpen = !!host.querySelector('.tpv-inv-summary-dialog')?.open;
        if (wasSummaryOpen) { inventory.setSummaryOpen(false); render(); }
        if (!await confirmAction('¿Descartar el recuento guardado sin aplicar?')) {
          if (wasSummaryOpen) inventory.setSummaryOpen(true);
          return;
        }
        inventory.discard();
        await reloadCatalogue();
        notice = 'Recuento descartado.';
      });
    }
    if (btn.dataset.stockAction === 'inventory-new') return work(async () => { inventory.newCount(); await reloadCatalogue(); notice = 'Nuevo recuento iniciado.'; });
    if (btn.dataset.stockAction === 'inventory-apply' && applyInventory) {
      return work(async () => {
        const s = storeObj();
        const counts = inventory.snapshot();
        const res = await applyInventory({
          inventoryId: inventory.inventoryId(),
          storeId: s.id,
          storeName: s.name,
          connectionId: s.connectionId,
          shopId: s.shopId,
          items: counts
        });
        applyLocalStockUpdates(counts.map(c => ({ id: c.id, stock: c.count })));
        inventory.complete();
        try { await reloadCatalogue(); } catch {}
        notice = `Inventario aplicado: ${res?.items ?? counts.length} artículos.`;
      });
    }
  }

  async function onSubmit(event) {
    const form = event.target;
    if (!form.matches('[data-stock-form="batch"]')) return;
    event.preventDefault();
    return work(async () => {
      const saved = await intake.save();
      const hasPublications = Array.isArray(saved?.publications) && saved.publications.length > 0;
      if (hasPublications) {
        try { await reloadCatalogue(); } catch {}
      } else {
        void reloadCatalogue().catch(() => {});
      }
      const pendingSync = Array.isArray(saved?.publications) && saved.publications.includes('pending');
      notice = pendingSync
        ? 'Entrada guardada. Los cambios de producto quedan pendientes de confirmar en la tienda. Pulsa Confirmar y registrar mercancía para aplicar el stock.'
        : 'Entrada guardada. Pulsa Confirmar y registrar mercancía para aplicarla en la tienda.';
    });
  }

  function hideZoom() {
    if (zoomEl) zoomEl.hidden = true;
  }

  function onPointerOver(event) {
    if (event.target?.closest?.('.tpv-product-info-button')) { hideZoom(); return; }
    const card = event.target?.closest?.('.tpv-catalogue-card');
    const img = event.target?.closest?.('.tpv-inv-item img, .tpv-stock-line-item img')
      || (event.target?.closest?.('.tpv-catalogue-card .tpv-product') ? card?.querySelector?.('img') : null);
    if (!img || !img.src || typeof document === 'undefined' || !document.body) { hideZoom(); return; }
    if (!zoomEl) {
      zoomEl = document.createElement('div');
      zoomEl.className = 'tpv-img-zoom-pop';
      zoomEl.style.pointerEvents = 'none';
      zoomEl.innerHTML = '<img alt="" referrerpolicy="no-referrer">';
      document.body.append(zoomEl);
    }
    const preview = zoomEl.querySelector('img');
    if (preview) preview.src = img.src;
    const anchor = card ? card.getBoundingClientRect() : img.getBoundingClientRect();
    const size = 260;
    const rightSpace = window.innerWidth - anchor.right - 16;
    const left = rightSpace >= size ? anchor.right + 14 : Math.max(12, anchor.left - size - 14);
    const top = Math.max(12, Math.min(window.innerHeight - size - 12, anchor.top - 20));
    zoomEl.style.left = `${left}px`;
    zoomEl.style.top = `${top}px`;
    zoomEl.hidden = false;
  }

  function onPointerOut(event) {
    const leaving = event.target?.closest?.('.tpv-inv-item img, .tpv-stock-line-item img, .tpv-catalogue-card .tpv-product');
    if (leaving && !leaving.contains?.(event.relatedTarget)) hideZoom();
  }

  let lastWorkspaceHeight = '';
  function sizeWorkspace() {
    if (!host || typeof window === 'undefined' || typeof host.getBoundingClientRect !== 'function') return;
    const next = Math.max(360, window.innerHeight - Math.max(0, host.getBoundingClientRect().top) - 12) + 'px';
    if (next !== lastWorkspaceHeight) { lastWorkspaceHeight = next; host.style.setProperty('--tpv-height', next); }
  }

  return {
    mount(container) {
      if (!container) return;
      if (host === container) return;
      this.dispose();
      generation++;
      host = container;
      sizeWorkspace();
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', sizeWorkspace);
      }
      host.addEventListener('click', onClick);
      host.addEventListener('change', onChange);
      host.addEventListener('input', onInput);
      host.addEventListener('keydown', onKeydown);
      host.addEventListener('submit', onSubmit);
      host.addEventListener('pointerover', onPointerOver);
      host.addEventListener('pointerout', onPointerOut);
      host.addEventListener('pointerleave', hideZoom);
      host.addEventListener('pointerdown', hideZoom, true);
      host.addEventListener('scroll', hideZoom, true);
      host.addEventListener('toggle', event => {
        if (event.target?.matches?.('.tpv-stock-history-details')) intake.setHistoryOpen?.(event.target.open);
      }, true);
      scanAbort = typeof AbortController !== 'undefined' ? new AbortController() : null;
      let scanBuffer = '', lastScanKeyAt = 0;
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('keydown', event => {
          if (!host || !stores.length || !canView() || (tab === 'stock' && !canEdit())) return;
          if (host.querySelector('dialog[open]') || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey) return;
          const target = event.target;
          if (target?.matches?.('input,textarea,select,[contenteditable]') || target?.isContentEditable) { scanBuffer = ''; return; }
          const now = Date.now();
          if (event.key === 'Enter') {
            const value = scanBuffer.trim();
            scanBuffer = '';
            if (value.length >= 3 && now - lastScanKeyAt <= 250) {
              lastScanKeyAt = 0;
              event.preventDefault();
              event.stopPropagation();
              clearTimeout(searchTimer);
              searchRevision++;
              scanQueue.push(value);
              if (!busy && !scanning) void drainScans();
            }
            return;
          }
          if (event.key.length === 1) {
            if (now - lastScanKeyAt > 120) scanBuffer = '';
            scanBuffer += event.key;
            lastScanKeyAt = now;
          }
        }, scanAbort ? { signal: scanAbort.signal, capture: true } : { capture: true });
      }
      storePicked = false;
      let hydrated = false;
      try {
        const rawCtx = storage?.getItem?.('totus_stock_ctx_v1');
        const parsedCtx = rawCtx ? JSON.parse(rawCtx) : null;
        if (Array.isArray(parsedCtx?.stores) && parsedCtx.stores.length) {
          stores = parsedCtx.stores;
          if (!selectedStoreId || !stores.some(s => s.id === selectedStoreId)) selectedStoreId = stores[0]?.id || '';
          if (tab === 'stock' && !storePicked) {
            hydrated = true;
            render();
          } else {
            const rawP0 = selectedStoreId ? storage?.getItem?.(`totus_stock_p0_v1_${selectedStoreId}_${sortOrder}_${includeDisabled ? 1 : 0}`) : null;
            const parsedP0 = rawP0 ? JSON.parse(rawP0) : null;
            if (parsedP0 && Array.isArray(parsedP0.items) && parsedP0.items.length) {
              products = parsedP0.items;
              totalProducts = Number(parsedP0.total) || products.length;
              hydrated = true;
              render();
            }
          }
        }
      } catch {}
      const syncInitial = async () => {
        const ctx = await callStock({ action: 'context' });
        stores = Array.isArray(ctx?.stores) ? ctx.stores : [];
        try { storage?.setItem?.('totus_stock_ctx_v1', JSON.stringify({ at: Date.now(), stores })); } catch {}
        if (!selectedStoreId || !stores.some(s => s.id === selectedStoreId)) {
          selectedStoreId = stores[0]?.id || '';
        }
        if (selectedStoreId && !(tab === 'stock' && !storePicked)) {
          if (tab === 'inventory') {
            const s = storeObj();
            if (s) inventory.open({ storeId: s.id, storeName: s.name, connectionId: s.connectionId, shopId: s.shopId });
          }
          await Promise.all([
            loadCategories(),
            reloadCatalogue({ backgroundSort: true }),
            tab === 'stock' ? intake.load() : Promise.resolve()
          ]);
        }
      };
      if (hydrated) void syncInitial().then(render).catch(() => {});
      else void work(syncInitial);
    },
    dispose() {
      generation++;
      storePicked = false;
      lastWorkspaceHeight = '';
      clearTimeout(searchTimer);
      if (scanAbort) { scanAbort.abort(); scanAbort = null; }
      if (audioFeedback) { void audioFeedback.close?.().catch(() => {}); audioFeedback = null; }
      hideZoom();
      if (zoomEl) { zoomEl.remove(); zoomEl = null; }
      infoProduct = null;
      categoriesCache.clear();
      variantsCache.clear();
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('resize', sizeWorkspace);
      }
      if (host) {
        host.removeEventListener('click', onClick);
        host.removeEventListener('change', onChange);
        host.removeEventListener('input', onInput);
        host.removeEventListener('keydown', onKeydown);
        host.removeEventListener('submit', onSubmit);
        host.removeEventListener('pointerover', onPointerOver);
        host.removeEventListener('pointerout', onPointerOut);
        host.innerHTML = '';
        host = null;
      }
      intake.reset();
      inventory.reset();
    },
    hasDraft: () => intake.hasDraft() || inventory.hasDraft(),
    requestLeave: () => confirmAction('Hay cambios de Stock o Inventario sin guardar. ¿Salir de todos modos?'),
    refreshCotejo: () => {
      if (tab !== 'cotejo' || !renderCotejo) return;
      const box = host?.querySelector('[data-stock-cotejo]');
      if (box) box.innerHTML = renderCotejo();
      else render();
    },
    openTab: next => {
      if (['stock', 'inventory', 'cotejo'].includes(next)) tab = next;
    }
  };
}
