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
  onResolved = null
}) {
  let destStoreId = '';
  let destFilter = '';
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
      line.done = false;
    }
  }

  const fold = v => String(v || '').normalize('NFKC').trim().toLocaleLowerCase('es');

  async function resolveDestinationMatch(line) {
    if (!destStoreId || !searchStore) {
      line.destStatus = 'missing';
      line.destItem = null;
      return;
    }
    line.destStatus = 'checking';
    line.destError = '';
    const p = line.origin;
    const queries = [p.reference, p.ean13, p.upc, p.name].filter(v => String(v || '').trim().length >= 2);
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

  function pickBestMatch(origin, candidates) {
    const byCode = (field, val) => {
      const target = fold(val);
      if (!target) return null;
      return candidates.find(c => !c.chooseVariant && fold(c[field]) === target) || null;
    };
    return byCode('reference', origin.reference)
      || byCode('ean13', origin.ean13)
      || byCode('upc', origin.upc)
      || candidates.find(c => !c.chooseVariant && fold(c.name) === fold(origin.name))
      || null;
  }

  async function add(product) {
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
    lines.push(line);
    await resolveDestinationMatch(line);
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
    onResolved?.(line.origin, chosen, destStoreId);
    closeManualSearch();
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

  function html({ stores = [], originStoreId = '', products = [], search = '', categories = [], categoryId = 0, pagerHtml = '', destMatchInfo = null } = {}) {
    const destChoices = stores.filter(s => s.id !== originStoreId);
    if (!destStoreId || destStoreId === originStoreId) destStoreId = destChoices[0]?.id || '';
    const destStoreName = stores.find(s => s.id === destStoreId)?.name || 'destino';
    const visibleProducts = destFilter && typeof destMatchInfo === 'function'
      ? products.filter(p => destMatchInfo(p).state === destFilter)
      : products;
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
      <div class="tpv-stock-layout">
        <section class="tpv-panel tpv-catalogue tpv-stock-catalogue" aria-label="Productos en tienda origen">
          <div class="tpv-catalogue-controls tpv-controls-compact">
            <label class="tpv-inline-search"><span aria-hidden="true">⌕</span><input type="search" data-stock-search value="${esc(search)}" placeholder="Buscar en tienda origen…" aria-label="Buscar en tienda origen"></label>
            <label aria-label="Categoría"><select data-stock-category data-preserve-option-order>${categories.length ? `<option value="0">Todas las categorías</option>${categories.map(c => `<option value="${c.id}" ${c.id === categoryId ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}` : '<option value="0">Todas las categorías</option>'}</select></label>
            <label aria-label="Existencia en destino"><select data-transfer-dest-filter data-preserve-option-order>
              <option value="" ${destFilter === '' ? 'selected' : ''}>Todas (${esc(destStoreName)})</option>
              <option value="matched" ${destFilter === 'matched' ? 'selected' : ''}>En ${esc(destStoreName)}</option>
              <option value="missing" ${destFilter === 'missing' ? 'selected' : ''}>Sin semejante</option>
            </select></label>
          </div>
          <div class="tpv-product-list tpv-view-list">
            ${visibleProducts.map(p => {
              const match = typeof destMatchInfo === 'function' ? destMatchInfo(p) : null;
              const badgeStyle = match?.state === 'matched'
                ? 'background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;'
                : match?.state === 'missing'
                  ? 'background:#fffbeb;color:#b45309;border:1px solid #fde68a;'
                  : 'background:#f8fafc;color:#64748b;border:1px solid #e2e8f0;';
              const badgeHtml = match
                ? `<small class="tpv-transfer-dest-badge" data-state="${esc(match.state)}" title="${esc(match.title || match.text)}" style="display:inline-flex;align-items:center;gap:4px;margin-top:3px;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:600;line-height:1.35;width:fit-content;${badgeStyle}">${esc(match.text)}</small>`
                : '';
              return `<article class="tpv-catalogue-card">
              <button type="button" class="tpv-product" data-transfer-pick="${esc(p.id)}" ${!canEdit() ? 'disabled' : ''}>
                <small class="tpv-card-units">${p.chooseVariant ? 'Variantes' : `uds: ${esc(p.stock)}`}</small>
                ${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="" loading="lazy" decoding="async" width="44" height="44" referrerpolicy="no-referrer">` : placeholderIcon}
                <span><strong>${esc(p.name)}</strong>${badgeHtml}</span>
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
            ${lines.map(l => `<div class="tpv-stock-row" style="grid-template-columns:minmax(0,1.6fr) 54px 66px minmax(150px,1.35fr) 28px">
              <div class="tpv-stock-item" style="display:flex;align-items:center;gap:8px">${l.origin.imageUrl ? `<img src="${esc(l.origin.imageUrl)}" width="32" height="32" style="width:32px;height:32px;object-fit:contain;border-radius:6px;border:1px solid var(--line,#e2e8f0);background:#fff;flex-shrink:0" alt="" referrerpolicy="no-referrer">` : ''}<div style="min-width:0"><strong title="${esc(l.origin.name)}">${esc(l.origin.name)}</strong>${l.destStatus === 'matched' && l.destItem?.name ? `<small style="display:block;color:#047857;font-weight:600;margin-top:2px;white-space:normal;line-height:1.25" title="Entra en ${esc(destStoreName)} como: ${esc(l.destItem.name)}">→ ${esc(l.destItem.name)}</small>` : ''}</div></div>
              <span class="small muted">Ori: ${esc(l.origin.stock ?? '—')}</span>
              <input class="tpv-stock-inline" type="number" min="1" max="10000" data-transfer-qty="${esc(l.id)}" value="${esc(l.quantity)}" ${running ? 'disabled' : ''} aria-label="Cantidad a transferir">
              <span style="display:flex;flex-wrap:wrap;align-items:center;gap:4px">
                ${l.destStatus === 'checking' ? '<span class="small muted">Comprobando…</span>'
                  : l.destStatus === 'matched' ? `<span class="badge ok">En destino (${esc(l.destItem?.stock ?? '—')})</span><button type="button" class="btn secondary" style="padding:2px 7px;font-size:11px;min-height:24px" data-transfer-manual-open="${esc(l.id)}" ${running ? 'disabled' : ''}>Cambiar</button>`
                  : `<button type="button" class="btn secondary" style="padding:3px 8px;font-size:11.5px;min-height:26px" data-transfer-manual-open="${esc(l.id)}" ${running ? 'disabled' : ''}>Buscar semejante</button><button type="button" class="btn secondary" style="padding:3px 8px;font-size:11.5px;min-height:26px" data-transfer-copy="${esc(l.id)}" ${!onCopyProduct || !l.origin.productId ? 'disabled' : ''} title="Copiar con Productos/Copia">Copiar (Productos)</button>${l.destStatus === 'error' ? `<span class="badge warn">${esc(l.destError)}</span>` : ''}`}
              </span>
              <button type="button" class="tpv-stock-remove" data-transfer-remove="${esc(l.id)}" ${running ? 'disabled' : ''} aria-label="Quitar">×</button>
            </div>${manualLineId === l.id ? `<div class="tpv-transfer-manual-box" style="margin:4px 0 10px;padding:10px;border:1px solid var(--line,#cbd5e1);border-radius:10px;background:var(--bg,#f8fafc)">
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                <input type="search" data-transfer-manual-input="${esc(l.id)}" value="${esc(manualQuery)}" placeholder="Buscar producto semejante en ${esc(destStoreName)}…" style="flex:1;min-width:180px;padding:5px 8px;border:1px solid var(--line,#cbd5e1);border-radius:6px" ${manualBusy ? 'disabled' : ''}>
                <button type="button" class="btn primary" style="padding:5px 10px;min-height:30px;font-size:12px" data-transfer-manual-search="${esc(l.id)}" ${manualBusy ? 'disabled' : ''}>${manualBusy ? 'Buscando…' : 'Buscar'}</button>
                <button type="button" class="btn secondary" style="padding:5px 10px;min-height:30px;font-size:12px" data-transfer-manual-close>Cerrar</button>
              </div>
              ${manualError ? `<p class="small muted" style="margin:6px 0 0">${esc(manualError)}</p>` : ''}
              ${manualResults.length ? `<div style="display:grid;gap:4px;margin-top:8px;max-height:200px;overflow:auto">${manualResults.map(it => `<button type="button" class="btn secondary" data-transfer-manual-pick="${esc(it.id)}" data-transfer-manual-line="${esc(l.id)}" style="justify-content:space-between;text-align:left;padding:6px 8px;min-height:32px;font-size:12px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.name)}${it.reference ? ` · ${esc(it.reference)}` : ''}</span><span class="badge ok">uds: ${esc(it.stock ?? '—')}</span></button>`).join('')}</div>` : ''}
            </div>` : ''}`).join('') || '<p class="tpv-empty">Elige productos de la tienda origen para transferirlos a la tienda destino.</p>'}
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
    snapshot: () => lines.map(l => ({ ...l })),
    html
  };
}
