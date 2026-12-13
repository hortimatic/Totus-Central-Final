const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const placeholderIcon = '<div class="tpv-product-placeholder" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg></div>';

/**
 * Inter-store stock transfer panel.
 * Missing destination products delegate to the existing Productos/Copia flow.
 */
export function createStockTransferPanel({
  canEdit = () => false,
  searchStore = null,
  adjustStockSingle = null,
  createDestinationReceipt = null,
  advanceDestinationReceipt = null,
  onCopyProduct = null,
  onResolved = null,
  saveDestProduct = null,
  quickResolve = null,
  onLineUpdated = null
}) {
  let destStoreId = '';
  let destFilter = '';
  let originSort = '';
  let linesSort = 'recent';
  let lines = []; // { id, origin, quantity, destStatus: 'checking'|'matched'|'missing'|'error', destItem: null, destError: '', done: false }
  let running = false;
  let resultSummary = '';
  let manualLineId = '';
  let manualQuery = '';
  let manualResults = [];
  let manualBusy = false;
  let manualError = '';

  function reset(nextDestStoreId = '') {
    destStoreId = nextDestStoreId;
    destFilter = '';
    originSort = '';
    linesSort = 'recent';
    lines = [];
    running = false;
    resultSummary = '';
    manualLineId = '';
    manualQuery = '';
    manualResults = [];
    manualBusy = false;
    manualError = '';
  }

  function setDestFilter(val = '') {
    destFilter = ['matched', 'missing'].includes(val) ? val : '';
  }

  function setOriginSort(val = '') {
    originSort = ['missing_first', 'matched_first', 'stock_desc', 'stock_asc', 'newest'].includes(val) ? val : '';
  }

  function setLinesSort(val = 'recent') {
    linesSort = ['recent', 'missing_first', 'matched_first', 'stock_desc', 'stock_asc', 'alpha'].includes(val) ? val : 'recent';
  }

  function setDestStore(id) {
    if (destStoreId === id) return;
    destStoreId = id;
    manualLineId = '';
    manualResults = [];
    manualError = '';
    for (const line of lines) {
      line.destStatus = 'checking';
      line.destItem = null;
      line.destError = '';
      line.manualMatch = false;
      line.manualDestStoreId = '';
      line.done = false;
    }
  }

  const fold = v => String(v || '').normalize('NFKC').trim().toLocaleLowerCase('es');
  const formatCents = c => (Number.isSafeInteger(c) ? (c / 100).toFixed(2) : '');
  const parseCents = raw => {
    const clean = String(raw ?? '').trim().replace(',', '.');
    if (!clean) return null;
    if (!/^\d+(?:\.\d{1,2})?$/.test(clean)) throw Error('Introduce un importe válido (ej. 12.50).');
    return Math.round(Number(clean) * 100);
  };
  function initDestDraft(line, item) {
    line.draftCost = formatCents(item?.costCents);
    line.draftPrice = formatCents(item?.priceCents);
    line.draftEan = String(item?.ean13 || '');
    line.draftRef = String(item?.reference || '');
    line.syncBusy = false;
    line.syncStatus = '';
    line.syncMessage = '';
  }
  function hasDestChanges(line) {
    if (!line?.destItem) return false;
    const origCost = formatCents(line.destItem.costCents);
    const origPrice = formatCents(line.destItem.priceCents);
    const origEan = String(line.destItem.ean13 || '');
    const origRef = String(line.destItem.reference || '');
    return String(line.draftCost ?? '').trim() !== origCost
      || String(line.draftPrice ?? '').trim() !== origPrice
      || String(line.draftEan ?? '').trim() !== origEan
      || String(line.draftRef ?? '').trim() !== origRef;
  }

  async function resolveDestinationMatch(line, hintQuery = '') {
    if (!destStoreId || !searchStore) {
      line.destStatus = 'missing';
      line.destItem = null;
      return;
    }
    if (line.manualMatch && line.destItem && line.manualDestStoreId === destStoreId) {
      line.destStatus = 'matched';
      line.destError = '';
      const q = String(line.destItem.reference || line.destItem.name || '').trim();
      if (q.length >= 2) {
        try {
          const res = await searchStore(destStoreId, { search: q, page: 0, pageSize: 20, inventoryOnly: true });
          const refreshed = (res?.items || []).find(it => !it.chooseVariant && it.id === line.destItem.id);
          if (refreshed) {
            const changed = hasDestChanges(line);
            line.destItem = refreshed;
            if (!changed) initDestDraft(line, refreshed);
          }
        } catch {}
      }
      return;
    }
    line.destStatus = 'checking';
    line.destError = '';
    const p = line.origin;
    const queries = [hintQuery, p.reference, p.ean13, p.upc, p.name].filter(v => String(v || '').trim().length >= 2);
    const seen = new Set();
    const candidates = [];
    try {
      for (const q of queries) {
        const key = fold(q);
        if (seen.has(key)) continue;
        seen.add(key);
        const res = await searchStore(destStoreId, { search: q, page: 0, pageSize: 20, inventoryOnly: true });
        for (const item of res?.items || []) {
          if (!item.chooseVariant) {
            candidates.push(item);
          } else {
            const varRes = await searchStore(destStoreId, { productId: item.nativeProductId, page: 0, pageSize: 50, inventoryOnly: true });
            candidates.push(...(varRes?.items || []));
          }
        }
        const matched = pickBestMatch(p, candidates);
        if (matched) {
          line.destStatus = 'matched';
          line.destItem = matched;
          initDestDraft(line, matched);
          onResolved?.(line.origin, matched, destStoreId);
          return;
        }
      }
      line.destStatus = 'missing';
      line.destItem = null;
    } catch (err) {
      line.destStatus = 'error';
      line.destError = err?.message || 'Error al comprobar destino.';
    }
  }

  function variantStrength(item) {
    const text = fold([item?.variantName, item?.name].filter(Boolean).join(' '));
    const m = text.match(/\b(\d+(?:[.,]\d+)?)\s*mg\b/);
    return m ? m[1].replace(',', '.') + 'mg' : '';
  }

  function pickBestMatch(origin, candidates) {
    const origMg = variantStrength(origin);
    const sameStrength = c => {
      if (!origMg) return true;
      const candMg = variantStrength(c);
      return !candMg || candMg === origMg;
    };
    const byCode = (field, val) => {
      const target = fold(val);
      if (!target) return null;
      return candidates.find(c => !c.chooseVariant && fold(c[field]) === target && sameStrength(c)) || null;
    };
    return byCode('reference', origin.reference)
      || byCode('ean13', origin.ean13)
      || byCode('upc', origin.upc)
      || candidates.find(c => !c.chooseVariant && fold(c.name) === fold(origin.name) && sameStrength(c))
      || null;
  }

  function add(product) {
    if (!canEdit()) throw Error('No tienes permiso para transferir mercancía.');
    if (product.chooseVariant) throw Error('Elige la variante del artículo.');
    const existing = lines.find(l => l.id === product.id);
    if (existing) {
      existing.quantity = Math.min(10000, existing.quantity + 1);
      return existing;
    }
    const line = {
      id: product.id,
      origin: product,
      quantity: 1,
      destStatus: 'checking',
      destItem: null,
      destError: '',
      done: false
    };
    lines.unshift(line);
    const quick = quickResolve?.(product, destStoreId);
    if (quick?.status === 'matched' && quick.item) {
      line.destStatus = 'matched';
      line.destItem = quick.item;
      initDestDraft(line, quick.item);
      return line;
    }
    if (quick?.status === 'missing') {
      line.destStatus = 'missing';
      line.destItem = null;
      return line;
    }
    void resolveDestinationMatch(line, quick?.hintQuery || '').then(() => onLineUpdated?.());
    return line;
  }

  async function recheckAll() {
    await Promise.all(lines.map(l => resolveDestinationMatch(l)));
  }

  function setQuantity(id, qty) {
    const line = lines.find(l => l.id === id);
    if (line && Number.isSafeInteger(Number(qty)) && Number(qty) >= 1) {
      line.quantity = Math.min(10000, Number(qty));
    }
  }

  function remove(id) {
    lines = lines.filter(l => l.id !== id);
    if (manualLineId === id) {
      manualLineId = '';
      manualResults = [];
      manualError = '';
    }
  }

  function openManualSearch(lineId) {
    const line = lines.find(l => l.id === lineId);
    if (!line) return;
    manualLineId = lineId;
    manualQuery = line.origin.reference || line.origin.name || '';
    manualResults = [];
    manualError = '';
  }

  function closeManualSearch() {
    manualLineId = '';
    manualResults = [];
    manualError = '';
  }

  function setManualQuery(q = '') {
    manualQuery = String(q);
  }

  async function searchManual(q = manualQuery) {
    manualQuery = String(q ?? '');
    if (!destStoreId || !searchStore) return;
    const term = manualQuery.trim();
    if (term.length < 2) {
      manualError = 'Escribe al menos 2 caracteres para buscar en destino.';
      manualResults = [];
      return;
    }
    manualBusy = true;
    manualError = '';
    try {
      const res = await searchStore(destStoreId, { search: term, page: 0, pageSize: 20, inventoryOnly: true });
      const expanded = [];
      for (const item of res?.items || []) {
        if (!item.chooseVariant) {
          expanded.push(item);
        } else if (expanded.length < 25) {
          const varRes = await searchStore(destStoreId, { productId: item.nativeProductId, page: 0, pageSize: 50, inventoryOnly: true });
          expanded.push(...(varRes?.items || []));
        }
      }
      manualResults = expanded.slice(0, 30);
      if (!manualResults.length) manualError = 'Sin resultados en destino para esa búsqueda.';
    } catch (err) {
      manualError = err?.message || 'Error al buscar en destino.';
      manualResults = [];
    } finally {
      manualBusy = false;
    }
  }

  function selectManualMatch(lineId, itemId) {
    const line = lines.find(l => l.id === lineId);
    const chosen = manualResults.find(it => it.id === itemId);
    if (!line || !chosen) return;
    line.destStatus = 'matched';
    line.destItem = chosen;
    line.destError = '';
    line.manualMatch = true;
    line.manualDestStoreId = destStoreId;
    initDestDraft(line, chosen);
    onResolved?.(line.origin, chosen, destStoreId, { manual: true });
    closeManualSearch();
  }

  function setDestField(lineId, field, value) {
    const line = lines.find(l => l.id === lineId);
    if (!line) return;
    if (field === 'cost') line.draftCost = String(value ?? '');
    else if (field === 'price') line.draftPrice = String(value ?? '');
    else if (field === 'ean') line.draftEan = String(value ?? '');
    else if (field === 'reference') line.draftRef = String(value ?? '');
    line.syncStatus = '';
    line.syncMessage = '';
  }

  async function saveDestFields(lineId) {
    if (!canEdit()) throw Error('No tienes permiso para modificar productos.');
    const line = lines.find(l => l.id === lineId);
    if (!line?.destItem || !destStoreId || !saveDestProduct) throw Error('No se puede guardar en destino.');
    const costCents = parseCents(line.draftCost);
    const priceCents = parseCents(line.draftPrice);
    const ean = String(line.draftEan ?? '').trim();
    const reference = String(line.draftRef ?? '').trim();
    if (ean && !/^\d{8,14}$/.test(ean)) throw Error('El EAN debe tener entre 8 y 14 dígitos.');
    if (reference.length > 64) throw Error('La referencia no puede superar los 64 caracteres.');
    const edits = {};
    if (costCents !== line.destItem.costCents && costCents !== null) edits.wholesale_price = costCents;
    if (priceCents !== line.destItem.priceCents && priceCents !== null) edits.price = priceCents;
    if (ean !== String(line.destItem.ean13 || '')) edits.ean13 = ean;
    if (reference !== String(line.destItem.reference || '')) edits.reference = reference;
    if (!Object.keys(edits).length) return;
    line.syncBusy = true;
    line.syncStatus = '';
    line.syncMessage = '';
    try {
      const expected = {
        ean13: line.destItem.ean13 || '',
        price: line.destItem.priceCents,
        wholesale_price: line.destItem.costCents,
        reference: line.destItem.reference || ''
      };
      const status = await saveDestProduct(destStoreId, line.destItem, edits, expected);
      line.destItem = {
        ...line.destItem,
        costCents: edits.wholesale_price !== undefined ? edits.wholesale_price : line.destItem.costCents,
        priceCents: edits.price !== undefined ? edits.price : line.destItem.priceCents,
        ean13: edits.ean13 !== undefined ? edits.ean13 : line.destItem.ean13,
        reference: edits.reference !== undefined ? edits.reference : line.destItem.reference
      };
      initDestDraft(line, line.destItem);
      line.syncStatus = status === 'verified' ? 'verified' : 'pending';
      line.syncMessage = status === 'verified' ? 'Sincronizado ✓' : 'En cola PS';
    } catch (err) {
      line.syncStatus = 'error';
      line.syncMessage = err?.message || 'Error al guardar';
      throw err;
    } finally {
      line.syncBusy = false;
    }
  }

  async function execute({ originStore, destStore }) {
    if (!canEdit()) throw Error('No tienes permiso para transferir mercancía.');
    if (!originStore || !destStore || originStore.id === destStore.id) throw Error('Selecciona una tienda de origen y otra de destino distintas.');
    if (!lines.length) throw Error('Añade al menos un artículo para transferir.');
    if (lines.some(l => l.destStatus !== 'matched' || !l.destItem)) {
      throw Error('Todos los artículos deben existir en la tienda destino. Usa "Copiar (Productos/Copia)" en los que falten.');
    }
    if (!adjustStockSingle || !createDestinationReceipt || !advanceDestinationReceipt) {
      throw Error('El servicio de transferencia no está disponible.');
    }
    running = true;
    resultSummary = '';
    try {
      const originUpdates = [];
      for (const line of lines) {
        if (line.done) continue;
        const currentOrigin = Number.isSafeInteger(line.origin.stock) ? line.origin.stock : 0;
        const nextOrigin = Math.max(0, currentOrigin - line.quantity);
        const adj = await adjustStockSingle({
          connectionId: originStore.connectionId,
          shopId: originStore.shopId,
          productId: line.origin.nativeProductId,
          attributeId: line.origin.nativeAttributeId || 0,
          quantity: nextOrigin,
          expected: Number.isSafeInteger(line.origin.stock) ? line.origin.stock : null
        });
        line.origin = { ...line.origin, stock: nextOrigin };
        originUpdates.push({ id: line.origin.id, stock: nextOrigin });
        if (Number.isSafeInteger(adj?.parentTotal)) {
          originUpdates.push({ id: `${line.origin.nativeProductId}:0`, stock: adj.parentTotal });
        }
        line.done = true;
      }

      const receiptPayload = {
        reason: `Transferencia desde ${originStore.name}`,
        lines: lines.map(l => ({
          productId: l.destItem.nativeProductId,
          attributeId: l.destItem.nativeAttributeId || 0,
          quantity: l.quantity,
          label: l.destItem.name
        }))
      };
      let receipt = await createDestinationReceipt(destStore.id, receiptPayload);
      for (let step = 0; step < 200 && ['pending', 'processing'].includes(receipt.status); step++) {
        const beforePending = receipt.lines.filter(x => x.status === 'pending').length;
        const beforeVerified = receipt.lines.filter(x => x.status === 'verified').length;
        receipt = await advanceDestinationReceipt(destStore.id, receipt.id);
        const afterPending = receipt.lines.filter(x => x.status === 'pending').length;
        const afterVerified = receipt.lines.filter(x => x.status === 'verified').length;
        if (afterPending >= beforePending && afterVerified <= beforeVerified) break;
      }
      const totalUnits = lines.reduce((n, l) => n + l.quantity, 0);
      resultSummary = `Transferencia completada: ${lines.length} artículos (${totalUnits} uds.) de ${originStore.name} a ${destStore.name}.`;
      lines = [];
      return { originUpdates, receipt, summary: resultSummary };
    } finally {
      running = false;
    }
  }

  function html({ stores = [], originStoreId = '', products = [], search = '', categories = [], categoryId = 0, pagerHtml = '', destMatchInfo = null, serverPaged = false, controlsHtml = '', catalogueView = 'list' } = {}) {
    const destChoices = stores.filter(s => s.id !== originStoreId);
    if (!destStoreId || destStoreId === originStoreId) destStoreId = destChoices[0]?.id || '';
    const destStoreName = stores.find(s => s.id === destStoreId)?.name || 'destino';
    const baseProducts = !serverPaged && destFilter && typeof destMatchInfo === 'function'
      ? products.filter(p => destMatchInfo(p).state === destFilter)
      : [...products];
    const rankMatch = state => (state === 'missing' ? 0 : state === 'checking' ? 1 : 2);
    const visibleProducts = serverPaged || !originSort ? baseProducts : [...baseProducts].sort((a, b) => {
      if (originSort === 'missing_first' || originSort === 'matched_first') {
        const sa = typeof destMatchInfo === 'function' ? destMatchInfo(a).state : 'checking';
        const sb = typeof destMatchInfo === 'function' ? destMatchInfo(b).state : 'checking';
        const diff = (rankMatch(sa) - rankMatch(sb)) * (originSort === 'missing_first' ? 1 : -1);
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
      return String(a.name || '').localeCompare(String(b.name || ''), 'es');
    });
    const displayLines = linesSort === 'recent' ? lines : [...lines].sort((a, b) => {
      if (linesSort === 'missing_first' || linesSort === 'matched_first') {
        const ra = a.destStatus === 'missing' || a.destStatus === 'error' ? 0 : a.destStatus === 'checking' ? 1 : 2;
        const rb = b.destStatus === 'missing' || b.destStatus === 'error' ? 0 : b.destStatus === 'checking' ? 1 : 2;
        const diff = (ra - rb) * (linesSort === 'missing_first' ? 1 : -1);
        if (diff !== 0) return diff;
      } else if (linesSort === 'stock_desc') {
        const diff = (Number(b.origin?.stock) || 0) - (Number(a.origin?.stock) || 0);
        if (diff !== 0) return diff;
      } else if (linesSort === 'stock_asc') {
        const diff = (Number(a.origin?.stock) || 0) - (Number(b.origin?.stock) || 0);
        if (diff !== 0) return diff;
      }
      return String(a.origin?.name || '').localeCompare(String(b.origin?.name || ''), 'es');
    });
    const allMatched = lines.length > 0 && lines.every(l => l.destStatus === 'matched');
    return `<section class="card card-pad tpv-stock tpv-stock-screen">
      <header class="tpv-screen-heading">
        <div><h3>Transferencia entre tiendas</h3></div>
        <div class="tpv-stock-heading-actions">
          <label class="tpv-stock-destination">Origen
            <select data-stock-store aria-label="Tienda origen">${stores.map(s => `<option value="${esc(s.id)}" ${s.id === originStoreId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
          </label>
          <span aria-hidden="true">→</span>
          <label class="tpv-stock-destination">Destino
            <select data-transfer-dest aria-label="Tienda destino">${destChoices.map(s => `<option value="${esc(s.id)}" ${s.id === destStoreId ? 'selected' : ''}>${esc(s.name)}</option>`).join('') || '<option value="">Sin otra tienda</option>'}</select>
          </label>
        </div>
      </header>
      <div class="tpv-stock-layout" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">
        <section class="tpv-panel tpv-catalogue tpv-stock-catalogue" aria-label="Productos en tienda origen">
          ${controlsHtml || `<div class="tpv-catalogue-controls tpv-controls-compact">
            <label class="tpv-inline-search"><span aria-hidden="true">⌕</span><input type="search" data-stock-search value="${esc(search)}" placeholder="Buscar en tienda origen…" aria-label="Buscar en tienda origen"></label>
            <label aria-label="Categoría"><select data-stock-category data-preserve-option-order>${categories.length ? `<option value="0">Todas las categorías</option>${categories.map(c => `<option value="${c.id}" ${c.id === categoryId ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}` : '<option value="0">Todas las categorías</option>'}</select></label>
            <label aria-label="Ordenar productos"><select data-transfer-origin-sort data-preserve-option-order>
              <option value="" ${originSort === '' ? 'selected' : ''}>Orden: A–Z</option>
              <option value="missing_first" ${originSort === 'missing_first' ? 'selected' : ''}>Sin semejante primero</option>
              <option value="matched_first" ${originSort === 'matched_first' ? 'selected' : ''}>En destino primero</option>
              <option value="stock_desc" ${originSort === 'stock_desc' ? 'selected' : ''}>Con stock primero</option>
              <option value="stock_asc" ${originSort === 'stock_asc' ? 'selected' : ''}>Sin stock primero</option>
              <option value="newest" ${originSort === 'newest' ? 'selected' : ''}>Último ingresado</option>
            </select></label>
          </div>`}
          <div class="tpv-product-list tpv-view-${esc(catalogueView)}">
            ${visibleProducts.map(p => {
              const match = typeof destMatchInfo === 'function' ? destMatchInfo(p) : null;
              const badgeStyle = match?.state === 'matched'
                ? 'background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;'
                : match?.state === 'missing'
                  ? 'background:#fffbeb;color:#b45309;border:1px solid #fde68a;'
                  : 'background:#f8fafc;color:#64748b;border:1px solid #e2e8f0;';
              const badgeHtml = match
                ? `<small class="tpv-transfer-dest-badge" data-state="${esc(match.state)}" title="${esc(match.title || match.text)}" style="${badgeStyle}">${esc(match.text)}</small>`
                : '';
              return `<article class="tpv-catalogue-card">
              <button type="button" class="tpv-product" data-transfer-pick="${esc(p.id)}" ${!canEdit() ? 'disabled' : ''}>
                <small class="tpv-card-units">${p.chooseVariant ? 'Variantes' : `uds: ${esc(p.stock)}`}</small>
                ${badgeHtml}
                ${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="" loading="lazy" decoding="async" width="44" height="44" referrerpolicy="no-referrer">` : placeholderIcon}
                <span><strong>${esc(p.name)}</strong></span>
                <b>${esc(p.reference || '')}</b>
              </button>
            </article>`;
            }).join('') || `<p class="tpv-empty">${destFilter && products.length ? 'Ningún producto de esta página coincide con el filtro de destino. Cambia de página o limpia el filtro.' : 'No hay artículos con esa búsqueda.'}</p>`}
          </div>
          ${pagerHtml}
        </section>
        <section class="tpv-panel tpv-stock-intake" aria-label="Artículos a transferir">
          <header class="tpv-inventory-head">
            <h4>Artículos a transferir</h4>
            <button type="button" class="btn secondary" data-transfer-recheck ${!lines.length || running ? 'disabled' : ''}>Comprobar destino</button>
          </header>
          ${resultSummary ? `<p class="note" role="status">${esc(resultSummary)}</p>` : ''}
          <div class="tpv-stock-rows">
            ${displayLines.length ? `<div class="tpv-stock-row tpv-stock-column-labels" style="grid-template-columns:minmax(58px,1fr) 100px 22px 44px 38px 38px 72px 74px 18px;gap:3px;min-width:0;font-size:11px;padding:3px 0"><span>Artículo</span><span>Destino</span><span>Ori</span><span>Uds</span><span>Coste</span><span>PVP</span><span>EAN</span><span>Ref</span><span></span></div>` : ''}
            ${displayLines.map(l => {
              const matched = l.destStatus === 'matched' && l.destItem;
              const disabledDest = running || l.syncBusy || !canEdit() || !saveDestProduct ? 'disabled' : '';
              const syncDot = l.syncBusy ? ' · Sincronizando…' : l.syncMessage ? ` · ${l.syncMessage}` : '';
              const oriCost = formatCents(l.origin?.costCents);
              const oriPrice = formatCents(l.origin?.priceCents);
              const oriEan = String(l.origin?.ean13 || '').trim();
              const oriRef = String(l.origin?.reference || '').trim();
              return `<div class="tpv-stock-row" style="grid-template-columns:minmax(58px,1fr) 100px 22px 44px 38px 38px 72px 74px 18px;gap:3px;min-width:0;padding:4px 0;align-items:center">
              <div class="tpv-stock-item" style="display:flex;align-items:center;gap:6px;min-width:0">${l.origin.imageUrl ? `<img src="${esc(l.origin.imageUrl)}" width="28" height="28" style="width:28px;height:28px;object-fit:contain;border-radius:5px;border:1px solid var(--line,#e2e8f0);background:#fff;flex-shrink:0" alt="" referrerpolicy="no-referrer">` : ''}<div style="min-width:0"><strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px" title="${esc(l.origin.name)}">${esc(l.origin.name)}</strong>${matched && l.destItem.name ? `<small style="display:block;color:#047857;font-weight:600;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="Entra en ${esc(destStoreName)} como: ${esc(l.destItem.name)}${esc(syncDot)}">→ ${esc(l.destItem.name)}${syncDot ? esc(syncDot) : ''}</small>` : ''}</div></div>
              <span style="display:inline-flex;align-items:center;gap:3px;min-width:0;max-width:100%;overflow:hidden;white-space:nowrap">
                ${l.destStatus === 'checking' ? '<span class="small muted">…</span>'
                  : matched ? `<span class="badge ok" style="padding:2px 6px;font-size:10.5px;font-weight:600;border-radius:999px" title="Stock actual en ${esc(destStoreName)}: ${esc(l.destItem?.stock ?? '—')}">Uds: ${esc(l.destItem?.stock ?? '—')}</span><button type="button" class="tpv-transfer-mini-btn is-icon" data-transfer-manual-open="${esc(l.id)}" ${running ? 'disabled' : ''} title="Cambiar semejante en destino">⇄</button>`
                  : `<button type="button" class="tpv-transfer-mini-btn" data-transfer-manual-open="${esc(l.id)}" ${running ? 'disabled' : ''} title="Buscar semejante en destino">Buscar</button><button type="button" class="tpv-transfer-mini-btn" data-transfer-copy="${esc(l.id)}" ${!onCopyProduct || !l.origin.productId ? 'disabled' : ''} title="Copiar en destino (Productos)">Copiar</button>`}
              </span>
              <span class="small muted" style="text-align:center">${esc(l.origin.stock ?? '—')}</span>
              <input class="tpv-stock-inline" type="number" min="1" max="10000" step="1" data-transfer-qty="${esc(l.id)}" value="${esc(l.quantity)}" style="width:44px;height:26px;font-size:11.5px;padding:0 2px" ${running ? 'disabled' : ''} aria-label="Cantidad a transferir">
              ${matched ? `<input class="tpv-stock-inline" type="text" inputmode="decimal" data-transfer-dest-field="cost" data-transfer-line="${esc(l.id)}" value="${esc(l.draftCost ?? '')}" placeholder="0.00" title="Coste sin IVA (€) en destino" style="width:100%;min-width:0;height:26px;font-size:11.5px" ${disabledDest}>` : `<span class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px" title="Coste en origen">${esc(oriCost || '—')}</span>`}
              ${matched ? `<input class="tpv-stock-inline" type="text" inputmode="decimal" data-transfer-dest-field="price" data-transfer-line="${esc(l.id)}" value="${esc(l.draftPrice ?? '')}" placeholder="0.00" title="PVP con IVA (€) en destino" style="width:100%;min-width:0;height:26px;font-size:11.5px" ${disabledDest}>` : `<span class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px" title="PVP en origen">${esc(oriPrice || '—')}</span>`}
              ${matched ? `<input class="tpv-stock-inline" type="text" inputmode="numeric" data-transfer-dest-field="ean" data-transfer-line="${esc(l.id)}" value="${esc(l.draftEan ?? '')}" placeholder="Sin EAN" title="EAN en destino" style="width:100%;min-width:0;height:26px;font-size:11px" ${disabledDest}>` : `<span class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:10.5px" title="EAN en origen: ${esc(oriEan || 'Sin EAN')}">${esc(oriEan || '—')}</span>`}
              ${matched ? `<input class="tpv-stock-inline" type="text" data-transfer-dest-field="reference" data-transfer-line="${esc(l.id)}" value="${esc(l.draftRef ?? '')}" placeholder="Sin ref." title="Referencia en destino" style="width:100%;min-width:0;height:26px;font-size:11px" ${disabledDest}>` : `<span class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:10.5px" title="Ref. en origen: ${esc(oriRef || 'Sin ref.')}">${esc(oriRef || '—')}</span>`}
              <button type="button" class="tpv-stock-remove" data-transfer-remove="${esc(l.id)}" ${running ? 'disabled' : ''} aria-label="Quitar">×</button>
            </div>${manualLineId === l.id ? `<div class="tpv-transfer-manual-box" style="margin:4px 0 10px;padding:10px;border:1px solid var(--line,#cbd5e1);border-radius:10px;background:var(--bg,#f8fafc);max-width:100%;min-width:0;box-sizing:border-box">
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0">
                <input type="search" data-transfer-manual-input="${esc(l.id)}" value="${esc(manualQuery)}" placeholder="Buscar producto semejante en ${esc(destStoreName)}…" style="flex:1;min-width:140px;max-width:100%;padding:5px 8px;border:1px solid var(--line,#cbd5e1);border-radius:6px" ${manualBusy ? 'disabled' : ''}>
                <button type="button" class="btn primary" style="padding:5px 10px;min-height:30px;font-size:12px;flex-shrink:0" data-transfer-manual-search="${esc(l.id)}" ${manualBusy ? 'disabled' : ''}>${manualBusy ? 'Buscando…' : 'Buscar'}</button>
                <button type="button" class="btn secondary" style="padding:5px 10px;min-height:30px;font-size:12px;flex-shrink:0" data-transfer-manual-close>Cerrar</button>
              </div>
              ${manualError ? `<p class="small muted" style="margin:6px 0 0">${esc(manualError)}</p>` : ''}
              ${manualResults.length ? `<div style="display:flex;flex-direction:column;gap:4px;margin-top:8px;max-height:260px;overflow-y:auto;overflow-x:hidden;padding:2px 2px 6px;min-width:0">${manualResults.map(it => `<button type="button" class="btn secondary" data-transfer-manual-pick="${esc(it.id)}" data-transfer-manual-line="${esc(l.id)}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;max-width:100%;min-width:0;text-align:left;padding:6px 8px;min-height:34px;flex-shrink:0;font-size:12px;overflow:hidden"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(it.name)}${it.reference ? ` · ${esc(it.reference)}` : ''}">${esc(it.name)}${it.reference ? ` · ${esc(it.reference)}` : ''}</span><span class="badge ok" style="flex-shrink:0">uds: ${esc(it.stock ?? '—')}</span></button>`).join('')}</div>` : ''}
            </div>` : ''}`;
            }).join('') || '<p class="tpv-empty">Elige productos de la tienda origen para transferirlos a la tienda destino.</p>'}
          </div>
          <footer class="tpv-stock-total">
            <span><b>${lines.length}</b> artículos · <b>${lines.reduce((n, l) => n + l.quantity, 0)}</b> unidades</span>
            <button type="button" class="btn primary" data-transfer-execute ${!allMatched || running || !canEdit() ? 'disabled' : ''}>${running ? 'Transfiriendo…' : 'Ejecutar transferencia'}</button>
          </footer>
        </section>
      </div>
    </section>`;
  }

  return {
    reset,
    setDestStore,
    setDestFilter,
    setOriginSort,
    setLinesSort,
    getDestFilter: () => destFilter,
    getOriginSort: () => originSort,
    getDestStoreId: () => destStoreId,
    add,
    recheckAll,
    setQuantity,
    remove,
    execute,
    openManualSearch,
    closeManualSearch,
    setManualQuery,
    searchManual,
    selectManualMatch,
    setDestField,
    saveDestFields,
    hasDestChanges,
    snapshot: () => lines.map(l => ({ ...l })),
    html
  };
}
