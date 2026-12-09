const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const valid = n => Number.isSafeInteger(n) && n >= 0 && n <= 100000000;
const productIcon = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l9-3 9 3v12l-9 3-9-3ZM3 6l9 4 9-4M12 10v11"/></svg>';

export function createStockInventoryPanel({ storage, actor = () => '', can = () => false, canApply = () => false }) {
  let key = '', rows = [], storeName = '', saved = false, inventoryId = '', applied = false, owner = '', stateFilter = 'all', summaryOpen = false, mode = 'list', lastScannedId = '';

  function open(scope) {
    const next = 'totus:stock:inventory:v1:' + encodeURIComponent(actor()) + ':' + encodeURIComponent(scope.storeId) + ':' + encodeURIComponent(scope.connectionId || 'local') + ':' + (scope.shopId || 0);
    if (!actor() || !scope.storeId) throw Error('Selecciona una tienda antes de contar existencias.');
    if (next !== key) {
      if (rows.length && !saved) throw Error('Guarda el recuento antes de cambiar de tienda.');
      const raw = storage.getItem(next);
      const data = raw ? JSON.parse(raw) : null;
      if (data && (!Array.isArray(data.rows) || data.rows.length > 10000 || data.rows.some(r => typeof r.id !== 'string' || !valid(r.count) || !Number.isSafeInteger(r.expected)))) {
        throw Error('El recuento guardado no es válido. No se ha sobrescrito.');
      }
      rows = data?.rows || [];
      inventoryId = data?.inventoryId || crypto.randomUUID();
      applied = data?.applied === true;
      key = next;
      saved = !!data;
    }
    owner = actor();
    storeName = scope.storeName;
  }

  function save() {
    if (!can() || !key || owner !== actor()) throw Error('No tienes permiso para guardar este recuento.');
    storage.setItem(key, JSON.stringify({ version: 1, rows, inventoryId, applied, updatedAt: new Date().toISOString() }));
    saved = true;
  }

  function count(product, value) {
    if (!can() || owner !== actor()) throw Error('No tienes permiso para contar existencias.');
    if (applied) throw Error('Este inventario ya está aplicado. Inicia un recuento nuevo.');
    if (product.chooseVariant) throw Error('Selecciona una variante para contar sus unidades.');
    const quantity = String(value).trim();
    if (!/^\d+$/.test(quantity) || !valid(Number(quantity))) throw Error('Indica una cantidad entera, desde cero.');
    if (!Number.isSafeInteger(product.stock)) throw Error('Consulta primero las existencias de este artículo.');
    const row = rows.find(r => r.id === product.id);
    if (row) {
      row.count = Number(quantity);
      if (!row.imageUrl && product.imageUrl) row.imageUrl = product.imageUrl;
    } else {
      if (rows.length >= 10000) throw Error('El recuento admite hasta 10.000 artículos.');
      rows.push({ id: product.id, name: product.name, reference: product.reference || '', imageUrl: product.imageUrl || '', expected: product.stock, count: Number(quantity) });
    }
    saved = false;
  }

  function setFilter(next) {
    stateFilter = ['all', 'pending', 'counted', 'diff'].includes(next) ? next : 'all';
  }

  function setMode(next) {
    mode = ['list', 'scanner'].includes(next) ? next : 'list';
  }

  function setLastScanned(id) {
    lastScannedId = String(id || '');
  }

  function html(products, search = '', { storeSelectHtml = '', categories = [], categoryId = 0, pagerHtml = '', canDelete = false, canCreate = false, gunMatches = [] } = {}) {
    const diffCount = rows.filter(r => r.count !== r.expected).length;
    const totalUnits = rows.reduce((n, r) => n + r.count, 0);
    const categoryName = id => {
      const c = categories.find(x => Number(x.id) === Number(id));
      return c?.label || c?.name || '—';
    };
    const visible = products.filter(p => {
      const r = rows.find(x => x.id === p.id);
      if (stateFilter === 'pending') return !r;
      if (stateFilter === 'counted') return !!r;
      if (stateFilter === 'diff') return !!r && r.count !== r.expected;
      return true;
    });
    const diffBadge = r => {
      if (!r) return '<span class="badge">Sin contar</span>';
      const d = r.count - r.expected;
      return `<span class="badge ${d === 0 ? 'ok' : 'warn'}">${d > 0 ? '+' : ''}${d}</span>`;
    };
    const filterNote = stateFilter !== 'all' ? `<p class="small muted">Mostrando ${visible.length} de ${products.length} artículos en esta página.</p>` : '';

    const summaryDialogHtml = () => {
      if (!summaryOpen) return '';
      return `<dialog class="tpv-product-dialog tpv-inv-summary-dialog" aria-labelledby="inv-summary-title">
        <header class="tpv-product-heading">
          <div>
            <small>RESUMEN DEL RECUENTO · ${esc(storeName || 'TIENDA')}</small>
            <h3 id="inv-summary-title">${rows.length} artículos · ${totalUnits} unidades</h3>
          </div>
          <button type="button" class="btn secondary" data-stock-inventory-summary-close aria-label="Cerrar resumen">×</button>
        </header>
        <div class="tpv-stock-receipt-body">
          <p class="small muted" role="status">${saved ? 'Borrador guardado en este equipo.' : 'Recuerda guardar o aplicar antes de salir.'}</p>
          <div class="tpv-stock-receipt-table-wrap">
            <table class="tpv-stock-history-table">
              <thead>
                <tr>
                  <th>Artículo</th>
                  <th>Esperado</th>
                  <th>Contado</th>
                  <th>Diferencia</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(r => {
                  const d = r.count - r.expected;
                  return `<tr>
                    <td>
                      <div class="tpv-stock-line-item">
                        ${r.imageUrl ? `<img src="${esc(r.imageUrl)}" width="36" height="36" alt="" referrerpolicy="no-referrer">` : `<span class="tpv-stock-line-placeholder">${productIcon}</span>`}
                        <div><strong>${esc(r.name)}</strong>${r.reference ? `<small class="muted">${esc(r.reference)}</small>` : ''}</div>
                      </div>
                    </td>
                    <td>${esc(r.expected)}</td>
                    <td><strong>${esc(r.count)}</strong></td>
                    <td><span class="badge ${d === 0 ? 'ok' : 'warn'}">${d > 0 ? '+' : ''}${d}</span></td>
                    <td class="tpv-stock-history-action"><button type="button" class="btn secondary" data-stock-inventory-remove="${esc(r.id)}" aria-label="Quitar ${esc(r.name)}" ${can() && !applied ? '' : 'disabled'}>×</button></td>
                  </tr>`;
                }).join('') || '<tr><td colspan="5" class="muted">Sin artículos contados.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
        <footer class="tpv-product-footer tpv-stock-receipt-actions">
          <div class="inline-actions">
            ${canApply() ? `<button class="btn primary" type="button" data-stock-action="inventory-apply" ${!rows.length || applied ? 'disabled' : ''}>Aplicar</button>` : ''}
            <button class="btn secondary" type="button" data-stock-action="inventory-save" ${!rows.length || !can() ? 'disabled' : ''}>Guardar</button>
            <button class="btn secondary" type="button" data-stock-action="inventory-export" ${!rows.length ? 'disabled' : ''}>CSV</button>
            <button class="btn secondary" type="button" data-stock-action="inventory-discard" ${!rows.length || applied || !can() ? 'disabled' : ''}>Descartar</button>
            ${applied && can() ? '<button class="btn secondary" type="button" data-stock-action="inventory-new">Nuevo recuento</button>' : ''}
            <button class="btn secondary" type="button" data-stock-inventory-summary-close>Cerrar</button>
          </div>
        </footer>
      </dialog>`;
    };

    const modeSelectHtml = `<label class="tpv-inventory-mode-pick" aria-label="Sistema de inventario"><select data-stock-inventory-mode aria-label="Sistema de inventario">${[['list', 'Modo: Lista completa'], ['scanner', 'Modo: Pistola (escaneo)']].map(([k, l]) => `<option value="${k}" ${mode === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;

    const lastRow = lastScannedId ? rows.find(r => r.id === lastScannedId) : null;
    const scannerBarHtml = mode === 'scanner' ? `<div class="tpv-inv-scanner-bar">
      <label class="tpv-inline-search tpv-inv-gun-input"><span aria-hidden="true">⌖</span><input type="search" data-stock-scan-gun value="${esc(search)}" placeholder="Escanea EAN (automático) o busca por nombre / referencia…" aria-label="Escanear con pistola o buscar" autocomplete="off" ${can() && !applied ? '' : 'disabled'}></label>
      ${lastRow ? `<div class="tpv-inv-last-scan">${lastRow.imageUrl ? `<img src="${esc(lastRow.imageUrl)}" alt="" referrerpolicy="no-referrer">` : `<span class="tpv-inv-thumb-empty" aria-hidden="true">${productIcon}</span>`}<div><strong>${esc(lastRow.name)}</strong><small>Contado: <b>${lastRow.count}</b> · Esperado: ${lastRow.expected}</small></div>${diffBadge(lastRow)}</div>` : '<span class="small muted">Escanea EAN (+1 automático) o escribe nombre/ref. para elegir.</span>'}
    </div>${gunMatches.length ? `<div class="tpv-inv-gun-matches">${gunMatches.slice(0, 8).map(m => `<button type="button" class="btn secondary tpv-inv-gun-match" data-stock-gun-pick="${esc(m.id)}">${m.imageUrl ? `<img src="${esc(m.imageUrl)}" width="28" height="28" alt="" referrerpolicy="no-referrer">` : ''}<span><strong>${esc(m.name)}</strong><small>${esc([m.reference, m.ean13 || m.barcode].filter(Boolean).join(' · '))} · Stock: ${esc(m.stock)}</small></span><b>${m.chooseVariant ? 'Variantes' : '+1'}</b></button>`).join('')}</div>` : ''}` : '';

    const scannerRowsHtml = () => {
      const ordered = [...rows].reverse();
      return `<div class="table-wrap tpv-inventory-table-wrap"><table class="data-table tpv-inventory-table"><thead><tr><th>Artículo escaneado</th><th>Esperado</th><th>Contado</th><th>Diferencia</th><th>Acciones</th></tr></thead><tbody>${ordered.map(r => {
        const d = r.count - r.expected;
        const rowCls = d !== 0 ? 'is-counted is-diff' : 'is-counted';
        return `<tr class="${rowCls}" data-inv-row="${esc(r.id)}"><td><div class="tpv-inv-item">${r.imageUrl ? `<img src="${esc(r.imageUrl)}" alt="" referrerpolicy="no-referrer">` : `<span class="tpv-inv-thumb-empty" aria-hidden="true">${productIcon}</span>`}<div><strong>${esc(r.name)}</strong>${r.reference ? `<small>${esc(r.reference)}</small>` : ''}</div></div></td><td class="num">${esc(r.expected)}</td><td><div class="tpv-inv-stepper"><button type="button" class="btn secondary tpv-inv-step" data-stock-inv-step="-1" data-stock-inv-id="${esc(r.id)}" aria-label="Restar 1" ${can() && !applied ? '' : 'disabled'}>−</button><input type="number" min="0" max="100000000" step="1" data-stock-inventory-count="${esc(r.id)}" aria-label="Unidades contadas de ${esc(r.name)}" value="${esc(r.count)}" placeholder="—" ${can() && !applied ? '' : 'disabled'}><button type="button" class="btn secondary tpv-inv-step" data-stock-inv-step="1" data-stock-inv-id="${esc(r.id)}" aria-label="Sumar 1" ${can() && !applied ? '' : 'disabled'}>+</button></div></td><td data-stock-inventory-difference="${esc(r.id)}">${diffBadge(r)}</td><td class="tpv-stock-history-action"><button type="button" class="btn secondary" data-stock-inventory-remove="${esc(r.id)}" aria-label="Quitar ${esc(r.name)}" ${can() && !applied ? '' : 'disabled'}>×</button></td></tr>`;
      }).join('') || '<tr><td colspan="5">Todavía no has escaneado ningún artículo.</td></tr>'}</tbody></table></div>`;
    };

    const deleteColHead = canDelete ? '<th>Acciones</th>' : '';
    const tableRowsHtml = () => `<div class="table-wrap tpv-inventory-table-wrap"><table class="data-table tpv-inventory-table"><thead><tr><th>Artículo</th><th>Categoría</th><th>Existencias</th><th>Contado</th><th>Diferencia</th>${deleteColHead}</tr></thead><tbody>${visible.map(p => {
      const r = rows.find(x => x.id === p.id);
      const ean = p.ean13 || p.barcode || '';
      const meta = [p.reference, ean && ean !== p.reference ? ean : ''].filter(Boolean).join(' · ');
      const rowCls = r ? (r.count !== r.expected ? 'is-counted is-diff' : 'is-counted') : '';
      return `<tr class="${rowCls}" data-inv-row="${esc(p.id)}"><td><div class="tpv-inv-item">${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="" referrerpolicy="no-referrer">` : `<span class="tpv-inv-thumb-empty" aria-hidden="true">${productIcon}</span>`}<div><strong>${esc(p.name)}</strong>${meta ? `<small>${esc(meta)}</small>` : ''}</div></div></td><td><span class="tpv-inv-cat">${esc(categoryName(p.categoryId))}</span></td><td class="num">${Number.isSafeInteger(p.stock) ? p.stock : '—'}</td><td>${p.chooseVariant ? `<button type="button" class="btn secondary tpv-inv-variant-btn" data-stock-inventory-variants="${esc(p.id)}">Elegir variante</button>` : `<div class="tpv-inv-stepper"><button type="button" class="btn secondary tpv-inv-step" data-stock-inv-step="-1" data-stock-inv-id="${esc(p.id)}" aria-label="Restar 1" ${can() && !applied ? '' : 'disabled'}>−</button><input type="number" min="0" max="100000000" step="1" data-stock-inventory-count="${esc(p.id)}" aria-label="Unidades contadas de ${esc(p.name)}" value="${r ? r.count : ''}" placeholder="—" ${can() && !applied ? '' : 'disabled'}><button type="button" class="btn secondary tpv-inv-step" data-stock-inv-step="1" data-stock-inv-id="${esc(p.id)}" aria-label="Sumar 1" ${can() && !applied ? '' : 'disabled'}>+</button></div>`}</td><td data-stock-inventory-difference="${esc(p.id)}">${diffBadge(r)}</td>${canDelete ? `<td class="tpv-stock-history-action"><button type="button" class="btn secondary tpv-inv-delete-btn" data-stock-delete-product="${esc(p.id)}" title="Eliminar en Totus Central y en la web">Eliminar</button></td>` : ''}</tr>`;
    }).join('') || `<tr><td colspan="${canDelete ? 6 : 5}">No hay artículos con estos filtros.</td></tr>`}</tbody></table></div>`;

    return `<section class="card card-pad tpv-inventory tpv-inventory-standalone"><header class="tpv-screen-heading tpv-inventory-head"><div class="tpv-inventory-title"><span aria-hidden="true">▦</span><h3>Inventario</h3></div><div class="tpv-inventory-kpis-inline"><span><b data-inv-kpi="counted">${rows.length}</b> cont.</span><span><b data-inv-kpi="diff">${diffCount}</b> dif.</span><span><b data-inv-kpi="units">${totalUnits}</b> uds.</span></div><div class="tpv-inventory-top-actions">${canCreate ? '<button type="button" class="btn primary" data-stock-new-product title="Crear producto en Totus Central" aria-label="Crear producto">+ Crear producto</button>' : ''}<button type="button" class="btn secondary" data-stock-inventory-summary>Resumen (${rows.length})</button>${canApply() ? `<button class="btn primary" type="button" data-stock-action="inventory-apply" title="Comprobar y aplicar ajustes" ${!rows.length || applied ? 'disabled' : ''}>Aplicar</button>` : ''}<button class="btn secondary" type="button" data-stock-action="inventory-save" ${!rows.length || !can() ? 'disabled' : ''}>Guardar</button><button class="btn secondary" type="button" data-stock-action="inventory-export" ${!rows.length ? 'disabled' : ''}>CSV</button><button class="btn secondary" type="button" data-stock-action="inventory-discard" ${!rows.length || applied || !can() ? 'disabled' : ''}>Descartar</button>${applied ? '<button class="btn secondary" type="button" data-stock-action="inventory-new">Nuevo</button>' : ''}</div></header>
      <div class="tpv-inventory-main"><div class="tpv-inventory-toolbar">${modeSelectHtml}${mode !== 'scanner' ? `<label class="tpv-inline-search"><span aria-hidden="true">⌕</span><input type="search" data-stock-search value="${esc(search)}" placeholder="Buscar por nombre, referencia o EAN" aria-label="Buscar producto"></label>` : ''}${storeSelectHtml}${mode !== 'scanner' ? `<label class="tpv-inventory-cat-pick" aria-label="Categoría"><select data-stock-category aria-label="Categoría"><option value="0">Todas las categorías</option>${categories.map(c => `<option value="${c.id}" ${Number(c.id) === Number(categoryId) ? 'selected' : ''}>${esc(c.label || c.name)}</option>`).join('')}</select></label><label class="tpv-inventory-state-pick" aria-label="Estado del recuento"><select data-stock-inventory-filter aria-label="Estado del recuento">${[['all', 'Todos'], ['pending', 'Sin contar'], ['counted', 'Contados'], ['diff', 'Con diferencias']].map(([k, l]) => `<option value="${k}" ${stateFilter === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>${pagerHtml}` : ''}</div>${scannerBarHtml}${mode !== 'scanner' ? filterNote : ''}${mode === 'scanner' ? scannerRowsHtml() : tableRowsHtml()}</div>${summaryDialogHtml()}</section>`;
  }

  function csv() {
    const cell = v => '"' + String(v ?? '').replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"';
    return '\ufeff' + [['Tienda', 'Referencia', 'Artículo', 'Existencias consultadas', 'Recuento', 'Diferencia'], ...rows.map(r => [storeName, r.reference, r.name, r.expected, r.count, r.count - r.expected])].map(r => r.map(cell).join(';')).join('\r\n');
  }

  return {
    open, html, count, save, csv, setFilter, setMode, setLastScanned,
    getMode: () => mode,
    setSummaryOpen(next) { summaryOpen = !!next; },
    inventoryId: () => inventoryId,
    remove(id) {
      if (!can() || applied || owner !== actor()) return;
      rows = rows.filter(r => r.id !== id);
      saved = false;
      if (!rows.length && key) {
        if (typeof storage.removeItem === 'function') storage.removeItem(key);
        else storage.setItem(key, '');
      }
    },
    discard() {
      if (!can() || !key || owner !== actor()) throw Error('No tienes permiso para descartar este recuento.');
      rows = [];
      inventoryId = crypto.randomUUID();
      applied = false;
      saved = false;
      summaryOpen = false;
      if (typeof storage.removeItem === 'function') storage.removeItem(key);
      else storage.setItem(key, '');
    },
    complete() { applied = true; save(); },
    newCount() {
      if (!can() || !applied) throw Error('Termina el inventario actual antes de iniciar otro.');
      rows = [];
      inventoryId = crypto.randomUUID();
      applied = false;
      summaryOpen = false;
      save();
    },
    hasDraft: () => rows.length > 0 && !saved,
    reset() { key = ''; rows = []; saved = false; stateFilter = 'all'; summaryOpen = false; },
    snapshot: () => structuredClone(rows)
  };
}
