import { createMovementReader, summarizeProductMovements, filterProductMovements } from './productos-movements.js?v=b6cce2e2acd7d21a34eaed16e13ea22f5b012eba';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * PrestaShop-style Stock Management & Movements panel.
 * Variant edits automatically trigger parent stock recalculation in adjustStockSingle.
 */
export function createStockManagePanel({
  canEdit = () => false,
  invokePrestashop = null,
  adjustStockSingle = null,
  loadVariants = null,
  onStockChanged = () => {}
}) {
  let activeStore = null;
  let drafts = new Map(); // id -> string value
  let savingId = '';
  let expandedProductId = 0;
  let expandedVariants = [];
  let loadingVariants = false;
  let selectedProduct = null;
  let movements = [];
  let movementsBusy = false;
  let movementsError = '';
  let movementFilter = 'all';
  let movementQuery = '';
  let reader = null;
  let epoch = 0;

  function ensureReader() {
    if (!invokePrestashop) return null;
    if (!reader) {
      reader = createMovementReader((storeScope, action, args) => invokePrestashop(storeScope, action, args));
    }
    return reader;
  }

  function reset(store = null) {
    epoch++;
    activeStore = store;
    drafts.clear();
    savingId = '';
    expandedProductId = 0;
    expandedVariants = [];
    loadingVariants = false;
    selectedProduct = null;
    movements = [];
    movementsBusy = false;
    movementsError = '';
    if (reader) reader.cancel();
  }

  function setDraft(id, value) {
    drafts.set(String(id), String(value));
  }

  function getDraft(item) {
    return drafts.has(item.id) ? drafts.get(item.id) : String(item.stock ?? 0);
  }

  async function toggleVariants(product) {
    if (!product?.nativeProductId) return;
    if (expandedProductId === product.nativeProductId) {
      expandedProductId = 0;
      expandedVariants = [];
      return;
    }
    expandedProductId = product.nativeProductId;
    expandedVariants = [];
    loadingVariants = true;
    const stamp = epoch;
    try {
      const list = loadVariants ? await loadVariants(product.nativeProductId) : [];
      if (stamp !== epoch || expandedProductId !== product.nativeProductId) return;
      expandedVariants = Array.isArray(list) ? list : [];
    } finally {
      if (stamp === epoch) loadingVariants = false;
    }
  }

  async function saveStock(item) {
    if (!canEdit()) throw Error('No tienes permiso para modificar el stock.');
    if (!adjustStockSingle || !activeStore) throw Error('La edición directa de stock no está disponible.');
    const raw = getDraft(item).trim();
    if (!/^\d+$/.test(raw)) throw Error('Introduce una cantidad entera mayor o igual a 0.');
    const nextQty = Number(raw);
    savingId = item.id;
    const stamp = epoch;
    try {
      const res = await adjustStockSingle({
        connectionId: activeStore.connectionId,
        shopId: activeStore.shopId,
        productId: item.nativeProductId,
        attributeId: item.nativeAttributeId || 0,
        quantity: nextQty,
        expected: Number.isSafeInteger(item.stock) ? item.stock : null
      });
      if (stamp !== epoch) return null;
      drafts.delete(item.id);
      const updates = [{ id: item.id, stock: nextQty }];
      if (Number.isSafeInteger(res?.parentTotal)) {
        updates.push({ id: `${item.nativeProductId}:0`, stock: res.parentTotal });
      }
      if (expandedVariants.length) {
        expandedVariants = expandedVariants.map(v => v.id === item.id ? { ...v, stock: nextQty } : v);
      }
      onStockChanged(updates);
      return { item, quantity: nextQty, parentTotal: res?.parentTotal ?? null };
    } finally {
      if (stamp === epoch) savingId = '';
    }
  }

  async function loadMovements(product, variants = []) {
    const r = ensureReader();
    if (!r || !activeStore) throw Error('La lectura de movimientos no está disponible.');
    selectedProduct = product;
    movements = [];
    movementsError = '';
    movementsBusy = true;
    const stamp = epoch;
    try {
      let varList = variants;
      if (product.chooseVariant && !varList.length && loadVariants) {
        varList = await loadVariants(product.nativeProductId);
      }
      const mappedVariants = (varList || []).map(v => ({
        id: String(v.nativeAttributeId || 0),
        reference: v.reference || ''
      }));
      await r.open({
        store: { connectionId: activeStore.connectionId, shopId: activeStore.shopId },
        product: { id: String(product.nativeProductId), reference: product.reference || '' },
        variants: mappedVariants
      });
      if (stamp !== epoch) return;
      const page = await r.next(50);
      if (stamp !== epoch) return;
      movements = Array.isArray(page?.rows) ? page.rows : [];
    } catch (err) {
      if (stamp === epoch) movementsError = err?.message || 'No se pudieron leer los movimientos.';
    } finally {
      if (stamp === epoch) movementsBusy = false;
    }
  }

  function rowHtml(item, isVariant = false) {
    const val = getDraft(item);
    const current = Number.isSafeInteger(item.stock) ? item.stock : 0;
    const changed = val.trim() !== '' && Number(val) !== current;
    const isSaving = savingId === item.id;
    const canModify = canEdit() && !!adjustStockSingle && !item.chooseVariant;
    return `<tr class="${isVariant ? 'is-variant-row' : ''}" data-mgr-row="${esc(item.id)}">
      <td>
        <div class="tpv-inv-item">
          ${isVariant ? '<span class="muted">↳</span>' : item.imageUrl ? `<img src="${esc(item.imageUrl)}" width="32" height="32" alt="" referrerpolicy="no-referrer">` : '<span class="tpv-inv-thumb-empty"></span>'}
          <div>
            <strong>${esc(item.name)}</strong>
            <small>${esc(item.reference || `#${item.nativeProductId}`)}${item.chooseVariant ? ` · ${item.variantCount || ''} variantes` : ''}</small>
          </div>
        </div>
      </td>
      <td class="num" style="text-align:center">${esc(item.stock ?? '—')}</td>
      <td>
        ${item.chooseVariant
          ? `<button type="button" class="btn secondary" data-mgr-variants="${esc(item.nativeProductId)}">${expandedProductId === item.nativeProductId ? 'Ocultar variantes' : 'Ver variantes'}</button>`
          : `<div class="tpv-inv-stepper">
              <button type="button" class="btn secondary tpv-inv-step" data-mgr-step="-1" data-mgr-id="${esc(item.id)}" ${!canModify || isSaving ? 'disabled' : ''} aria-label="Restar 1">−</button>
              <input type="number" min="0" step="1" data-mgr-qty="${esc(item.id)}" value="${esc(val)}" ${!canModify || isSaving ? 'disabled' : ''} aria-label="Stock de ${esc(item.name)}">
              <button type="button" class="btn secondary tpv-inv-step" data-mgr-step="1" data-mgr-id="${esc(item.id)}" ${!canModify || isSaving ? 'disabled' : ''} aria-label="Sumar 1">+</button>
            </div>`
        }
      </td>
      <td>
        <div class="inline-actions">
          ${!item.chooseVariant ? `<button type="button" class="btn ${changed ? 'primary' : 'secondary'}" data-mgr-save="${esc(item.id)}" ${!canModify || !changed || isSaving ? 'disabled' : ''}>${isSaving ? 'Guardando…' : 'Guardar'}</button>` : ''}
          ${!isVariant ? `<button type="button" class="btn secondary" data-mgr-movements="${esc(item.id)}" ${!invokePrestashop ? 'disabled' : ''}>Movimientos</button>` : ''}
        </div>
      </td>
    </tr>`;
  }

  function movementsHtml() {
    if (!selectedProduct) {
      return '<div class="tpv-panel stock-manage-movements"><p class="tpv-empty">Pulsa <strong>Movimientos</strong> en cualquier artículo para ver su historial de entradas, ventas y ajustes en PrestaShop.</p></div>';
    }
    const filtered = filterProductMovements(movements, { kind: movementFilter, query: movementQuery });
    const summary = summarizeProductMovements(filtered);
    return `<section class="tpv-panel stock-manage-movements" aria-label="Movimientos de stock">
      <header class="tpv-inventory-head">
        <div>
          <small class="muted">MOVIMIENTOS EN PRESTASHOP</small>
          <h4>${esc(selectedProduct.name)}</h4>
        </div>
        <button type="button" class="btn secondary" data-mgr-close-movements>Cerrar</button>
      </header>
      <div class="tpv-inventory-kpis-inline" style="margin:8px 0">
        <span>Entradas: <b>+${summary.entries}</b></span>
        <span>Vendidas: <b>${summary.sold}</b></span>
        <span>Pedidos: <b>${summary.orders}</b></span>
        <span>Ajustes: <b>${summary.adjustments}</b></span>
        <span>Neto: <b>${summary.net > 0 ? '+' : ''}${summary.net}</b></span>
      </div>
      <div class="tpv-inventory-toolbar" style="margin-bottom:8px">
        <select data-mgr-mvt-kind aria-label="Filtrar tipo">
          <option value="all" ${movementFilter === 'all' ? 'selected' : ''}>Todos</option>
          <option value="entries" ${movementFilter === 'entries' ? 'selected' : ''}>Solo entradas</option>
          <option value="sold" ${movementFilter === 'sold' ? 'selected' : ''}>Solo ventas</option>
          <option value="adjustments" ${movementFilter === 'adjustments' ? 'selected' : ''}>Solo ajustes</option>
        </select>
        <label class="tpv-inline-search"><span aria-hidden="true">⌕</span><input type="search" data-mgr-mvt-query value="${esc(movementQuery)}" placeholder="Filtrar empleado, pedido, motivo…"></label>
      </div>
      ${movementsBusy ? '<p role="status">Consultando movimientos reales en PrestaShop…</p>' : movementsError ? `<p class="note bad" role="alert">${esc(movementsError)}</p>` : `
      <div class="tpv-inventory-table-wrap">
        <table class="tpv-inventory-table">
          <thead><tr><th>Fecha</th><th>Movimiento</th><th>Uds.</th><th>Variación</th><th>Empleado</th><th>Pedido</th><th>Motivo</th></tr></thead>
          <tbody>
            ${filtered.map(r => `<tr>
              <td>${esc(String(r.date || '').replace(/^(\d{4})-(\d{2})-(\d{2})/, '$3/$2/$1'))}</td>
              <td>${esc(r.kind)}</td>
              <td class="num">${r.quantity > 0 ? `+${r.quantity}` : esc(r.quantity)}</td>
              <td>${esc(r.variant)}</td>
              <td>${esc(r.employee)}</td>
              <td>${esc(r.order)}</td>
              <td>${esc(r.reason)}</td>
            </tr>`).join('') || '<tr><td colspan="7" class="muted">Sin movimientos para este filtro.</td></tr>'}
          </tbody>
        </table>
      </div>`}
    </section>`;
  }

  function html(products, search, { storeSelectHtml = '', categories = [], categoryId = 0, pagerHtml = '', optionsHtml = '' } = {}) {
    return `<section class="card card-pad tpv-stock tpv-inventory">
      <header class="tpv-inventory-head">
        <div class="tpv-inventory-title"><h3>Gestión de stock</h3></div>
        <div class="tpv-inventory-top-actions">${storeSelectHtml}</div>
      </header>
      <p class="small muted">Modifica existencias rápidamente (recalcula automáticamente el total del producto padre cuando editas variaciones) y consulta los movimientos reales de PrestaShop.</p>
      <div class="tpv-inventory-toolbar">
        <label class="tpv-inline-search" style="flex:0 1 280px;min-width:190px;max-width:300px"><span aria-hidden="true">⌕</span><input type="search" data-stock-search value="${esc(search)}" placeholder="Buscar artículo, referencia o EAN…" aria-label="Buscar artículo"></label>
        ${optionsHtml}
        <label aria-label="Categoría"><select data-stock-category data-preserve-option-order>${categories.length ? `<option value="0">Todas las categorías</option>${categories.map(c => `<option value="${c.id}" ${c.id === categoryId ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}` : '<option value="0">Todas las categorías</option>'}</select></label>
      </div>
      <div class="tpv-inventory-table-wrap">
        <table class="tpv-inventory-table">
          <thead><tr><th>Artículo</th><th style="text-align:center">Existencias</th><th>Nuevo stock</th><th>Acciones</th></tr></thead>
          <tbody>
            ${products.map(p => {
              let out = rowHtml(p, false);
              if (p.chooseVariant && expandedProductId === p.nativeProductId) {
                if (loadingVariants) out += '<tr><td colspan="4" class="muted">Cargando variantes…</td></tr>';
                else out += expandedVariants.map(v => rowHtml(v, true)).join('');
              }
              return out;
            }).join('') || '<tr><td colspan="4" class="muted">No hay artículos con esa búsqueda.</td></tr>'}
          </tbody>
        </table>
      </div>
      ${pagerHtml}
      ${movementsHtml()}
    </section>`;
  }

  return {
    reset,
    setDraft,
    getDraft,
    toggleVariants,
    saveStock,
    loadMovements,
    closeMovements() { selectedProduct = null; movements = []; movementsError = ''; },
    setMovementFilter(v) { movementFilter = v || 'all'; },
    setMovementQuery(v) { movementQuery = v || ''; },
    getExpandedVariants: () => expandedVariants,
    html
  };
}
