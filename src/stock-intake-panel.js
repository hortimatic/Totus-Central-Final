import { moneyCents } from './utils.js?v=a27bb244bc66f98d2210a025b745e387eeec117f';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const statusLabel = s => ({
  pending: 'Preparada',
  processing: 'En curso',
  verified: 'Verificada',
  uncertain: 'Pendiente de recuperar',
  dispatched: 'Consultando resultado',
  cancelled: 'Cancelada'
}[s] || s);

const statusTone = s => ({
  pending: 'warn',
  processing: 'info',
  verified: 'ok',
  uncertain: 'warn',
  dispatched: 'info',
  cancelled: 'muted'
}[s] || 'muted');

const formatReceiptDate = iso => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
};

const receiptProductIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="20" height="20" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12"/></svg>';

function printStockDocument(markup, title) {
  const win = globalThis.open?.('', '_blank', 'width=780,height=900');
  if (!win) throw Error('Permite las ventanas emergentes para imprimir el albarán.');
  win.opener = null;
  win.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:system-ui,sans-serif;padding:24px;color:#111}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border-bottom:1px solid #ddd;padding:8px;text-align:left}small{display:block;color:#666}</style></head><body>${markup}</body></html>`);
  win.document.close();
  win.focus();
  win.print();
}

export function createStockIntakePanel({
  adapter,
  canEdit = () => false,
  canEditProduct = () => false,
  canReadCost = () => false,
  saveProduct = null,
  resolveImage = null,
  findProduct = null,
  getStores = () => []
}) {
  let rows = [], reason = '', receipts = [], active = null, epoch = 0, historyOpen = false, confirmStoreId = '', recoveredFromId = '', recoveringId = '';
  const selectedReceiptIds = new Set();
  const hasProductId = p => typeof p.productId === 'string' && /^[a-f0-9-]{36}$/i.test(p.productId);
  const money = cents => Number.isSafeInteger(cents) ? moneyCents(cents) : '—';
  const hasDraft = () => rows.length > 0 || reason.trim() !== '' || recoveredFromId !== '';
  const pending = () => receipts.some(row => ['pending', 'processing'].includes(row.status));
  const hasPriorVerification = row => Boolean(row?.verifiedAt) || (Array.isArray(row?.lines) && row.lines.some(l => l.status === 'verified'));
  const isAlreadyRecovered = row => Boolean(row?.recoveredById) || receipts.some(r => r.recoveredFromId === row?.id);
  const canRecoverCancelled = row => row?.status === 'cancelled' && !hasPriorVerification(row) && !isAlreadyRecovered(row) && canEdit();

  function reset() {
    epoch++;
    rows = [];
    reason = '';
    recoveredFromId = '';
    recoveringId = '';
    receipts = [];
    active = null;
    confirmStoreId = '';
    selectedReceiptIds.clear();
  }

  function add(product) {
    if (!canEdit()) throw Error('No tienes permiso para registrar mercancía.');
    if (product.chooseVariant) throw Error('Elige la variante del artículo.');
    const row = rows.find(r => r.productId === product.id);
    if (row && row.quantity >= 10000) throw Error('Una línea admite hasta 10.000 unidades.');
    if (row) {
      row.quantity++;
      const idx = rows.indexOf(row);
      if (idx > 0) { rows.splice(idx, 1); rows.unshift(row); }
    } else {
      if (rows.length >= 200) throw Error('Una entrada admite hasta 200 artículos distintos.');
      rows.unshift({
        productId: product.id,
        name: product.name,
        quantity: 1,
        product,
        expected: {
          ean13: String(product.ean13 ?? product.barcode ?? ''),
          wholesale_price: product.costCents ?? null,
          price: product.priceCents ?? null
        },
        draft: {}
      });
    }
  }

  const writable = row => canEdit() && canEditProduct() && !!saveProduct && hasProductId(row.product);
  const priceText = cents => Number.isSafeInteger(cents) ? (cents / 100).toFixed(2).replace('.', ',') : '';

  function priceValue(value) {
    const normalized = String(value).trim().replace(',', '.');
    if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(normalized)) throw Error('Introduce un precio válido con hasta dos decimales.');
    return Math.round(Number(normalized) * 100);
  }

  function staged(row) {
    const edits = {};
    for (const [field, draft] of Object.entries(row.draft)) {
      const text = draft.trim();
      if (field === 'ean13' && !/^\d{0,13}$/.test(text)) throw Error('El EAN admite hasta 13 dígitos.');
      const value = field === 'ean13' ? text : priceValue(text);
      if (value !== row.expected[field]) edits[field] = value;
    }
    return edits;
  }

  function editCell(row, field, label) {
    const value = row.draft[field] ?? (field === 'ean13' ? row.expected[field] : priceText(row.expected[field]));
    return writable(row)
      ? `<input class="tpv-stock-inline" aria-label="${esc(label + ' · ' + row.name)}" data-stock-edit="${field}" data-stock-item="${esc(row.productId)}" value="${esc(value)}" inputmode="${field === 'ean13' ? 'numeric' : 'decimal'}" maxlength="${field === 'ean13' ? 13 : 10}" autocomplete="off" placeholder="—">`
      : `<span>${esc(field === 'ean13' ? value || '—' : money(row.expected[field]))}</span>`;
  }

  function rowHtml(row) {
    const p = row.product;
    return `<div class="tpv-stock-row"><div class="tpv-stock-item">${p.imageUrl ? `<img src="${esc(p.imageUrl)}" width="28" height="28" alt="" referrerpolicy="no-referrer">` : ''}<strong title="${esc(row.name)}">${esc(row.name)}</strong></div>
      <span>${esc(p.stock ?? '—')}</span>
      <input class="tpv-stock-inline" aria-label="Unidades recibidas · ${esc(row.name)}" data-stock-quantity="${esc(row.productId)}" type="number" min="1" max="10000" step="1" required value="${row.quantity}" style="width:54px;height:28px;border:1px solid var(--line,#cbd5e1);border-radius:6px;text-align:center;font-weight:600;padding:0 3px;background:#fff">
      ${editCell(row, 'ean13', 'EAN')}${canReadCost() ? editCell(row, 'wholesale_price', 'Coste sin IVA') : ''}${editCell(row, 'price', 'Venta con IVA')}
      <button class="tpv-stock-remove" type="button" data-stock-remove="${esc(row.productId)}" aria-label="Quitar ${esc(row.name)}">×</button></div>`;
  }

  function receiptDialogHtml(busy = false, error = '') {
    if (!active) return '';
    const when = formatReceiptDate(active.verifiedAt || active.createdAt);
    const lines = Array.isArray(active.lines) ? active.lines : [];
    const totalUnits = lines.reduce((n, l) => n + (Number(l.quantity) || 0), 0);
    return `<dialog class="tpv-product-dialog tpv-stock-receipt-dialog" aria-labelledby="stock-receipt-dialog-title" aria-busy="${busy}">
      <header class="tpv-product-heading">
        <div>
          <small>ENTRADA DE MERCANCÍA · ${esc(when)}</small>
          <h3 id="stock-receipt-dialog-title">${esc(active.reason)}</h3>
        </div>
        <span class="tpv-stock-status is-${statusTone(active.status)}">${esc(statusLabel(active.status))}</span>
        <button type="button" class="btn secondary" data-stock-close-receipt aria-label="Cerrar detalle de entrada">×</button>
      </header>
      <div class="tpv-stock-receipt-body">
        <p class="small muted">La entrada ya está guardada en Central (${lines.length} artículos · ${totalUnits} unidades). Cada línea conserva su resultado aunque cierres el navegador.</p>
        <div class="tpv-stock-receipt-table-wrap">
          <table class="tpv-stock-history-table tpv-stock-receipt-table">
            <thead>
              <tr>
                <th>Artículo</th>
                <th>Uds.</th>
                <th>Estado</th>
                <th>Existencias</th>
              </tr>
            </thead>
            <tbody>
              ${lines.map(line => {
                const img = resolveImage ? resolveImage(line) : '';
                return `<tr>
                  <td>
                    <div class="tpv-stock-line-item">
                      ${img ? `<img src="${esc(img)}" width="36" height="36" alt="" referrerpolicy="no-referrer">` : `<span class="tpv-stock-line-placeholder">${receiptProductIcon}</span>`}
                      <span>${esc(line.label)}</span>
                    </div>
                  </td>
                  <td><strong>${esc(line.quantity)}</strong></td>
                  <td><span class="tpv-stock-status is-${statusTone(line.status)}">${esc(statusLabel(line.status))}</span></td>
                  <td>${line.result ? `${esc(line.result.before)} → <strong>${esc(line.result.after)}</strong>` : '—'}</td>
                </tr>`;
              }).join('') || '<tr><td colspan="4" class="muted">Sin líneas registradas.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
      ${error ? `<p class="note bad" role="alert" style="margin:10px 16px 0">${esc(error)}</p>` : ''}
      <footer class="tpv-product-footer tpv-stock-receipt-actions">
        <div class="inline-actions">
          ${['pending', 'processing'].includes(active.status) ? `<button type="button" class="btn primary" data-stock-run="${esc(active.id)}" ${busy ? 'disabled aria-busy="true"' : ''}>${busy ? 'Registrando en tienda…' : active.status === 'pending' ? 'Confirmar y registrar mercancía' : 'Recuperar y continuar entrada'}</button>` : ''}
          ${active.status === 'processing' && lines.some(l => l.status === 'uncertain') ? `<button type="button" class="btn secondary" data-stock-retry-uncertain="${esc(active.id)}" ${busy ? 'disabled aria-busy="true"' : ''}>${busy ? 'Reintentando líneas…' : 'Reintentar líneas pendientes'}</button>` : ''}
          ${active.status === 'pending' ? `<button type="button" class="btn secondary" data-stock-cancel="${esc(active.id)}" ${busy ? 'disabled' : ''}>Cancelar entrada sin registrar</button>` : ''}
          ${canRecoverCancelled(active) ? `<button type="button" class="btn primary" data-stock-recover-cancelled="${esc(active.id)}" ${busy ? 'disabled' : ''}>Recuperar en borrador</button>` : ''}
          ${active.status === 'cancelled' && isAlreadyRecovered(active) ? '<span class="tpv-stock-status is-muted">Ya recuperada en otro albarán</span>' : ''}
          <button type="button" class="btn secondary" data-stock-download="${esc(active.id)}">Descargar albarán (CSV)</button>
          <button type="button" class="btn secondary" data-stock-print="${esc(active.id)}">Imprimir albarán</button>
          <button type="button" class="btn secondary" data-stock-close-receipt>Cerrar</button>
        </div>
      </footer>
    </dialog>`;
  }

  function historyHtml() {
    const deletable = Array.isArray(receipts) ? receipts : [];
    const selectedCount = deletable.filter(r => selectedReceiptIds.has(r.id)).length;
    const allChecked = deletable.length > 0 && selectedCount === deletable.length;
    return `<details class="tpv-stock-history tpv-stock-history-details" aria-labelledby="stock-history-title" ${historyOpen ? 'open' : ''}>
      <summary class="tpv-stock-history-head">
        <div>
          <h4 id="stock-history-title">Entradas guardadas · esta tienda</h4>
          <small class="muted">${receipts.length} ${receipts.length === 1 ? 'entrada registrada' : 'entradas registradas'}</small>
        </div>
        <span class="tpv-stock-history-chevron" aria-hidden="true">▾</span>
      </summary>
      <div class="tpv-stock-history-body">
        <div class="tpv-stock-history-actions">
          ${selectedCount > 0 && canEdit() ? `<button class="btn secondary tpv-stock-bulk-delete" type="button" data-stock-receipt-bulk-delete>Eliminar seleccionadas (${selectedCount})</button>` : ''}
          <button class="btn secondary" type="button" data-stock-refresh>Actualizar entradas</button>
        </div>
        ${receipts.length ? `<div class="tpv-stock-history-wrap"><table class="tpv-stock-history-table"><thead><tr>${canEdit() ? `<th class="tpv-stock-history-check"><input type="checkbox" data-stock-receipt-select-all aria-label="Seleccionar todas las entradas" ${allChecked ? 'checked' : ''} ${deletable.length ? '' : 'disabled'}></th>` : ''}<th>Albarán / motivo</th><th>Fecha</th><th>Estado</th><th></th></tr></thead><tbody>${receipts.map(row => {
          const canDel = canEdit();
          return `<tr>${canEdit() ? `<td class="tpv-stock-history-check"><input type="checkbox" data-stock-receipt-check="${esc(row.id)}" aria-label="Seleccionar ${esc(row.reason)}" ${selectedReceiptIds.has(row.id) ? 'checked' : ''} ${canDel ? '' : 'disabled'}></td>` : ''}<td><strong>${esc(row.reason)}</strong></td><td>${esc(formatReceiptDate(row.verifiedAt || row.createdAt))}</td><td><span class="tpv-stock-status is-${statusTone(row.status)}">${esc(statusLabel(row.status))}</span></td><td class="tpv-stock-history-action"><div class="tpv-stock-history-row-btns"><button class="btn secondary" type="button" data-stock-receipt="${esc(row.id)}">Ver detalle</button>${canRecoverCancelled(row) ? `<button class="btn secondary" type="button" data-stock-recover-cancelled="${esc(row.id)}">Recuperar</button>` : row.status === 'cancelled' && isAlreadyRecovered(row) ? '<span class="tpv-stock-status is-muted">Ya recuperada</span>' : ''}${canDel ? `<button class="btn secondary tpv-stock-row-delete" type="button" data-stock-receipt-delete="${esc(row.id)}" aria-label="Eliminar ${esc(row.reason)}" title="Eliminar entrada">×</button>` : ''}</div></td></tr>`;
        }).join('')}</tbody></table></div>` : '<p class="tpv-empty">No hay entradas guardadas en esta tienda.</p>'}
      </div>
    </details>`;
  }

  function rowsContentHtml() {
    return rows.length
      ? `<div class="tpv-stock-row tpv-stock-column-labels" aria-hidden="true"><span>Artículo</span><span>Stock</span><span>Entrada</span><span>EAN</span>${canReadCost() ? '<span>Coste</span>' : ''}<span>Venta</span><span></span></div>${rows.map(rowHtml).join('')}`
      : '<p class="tpv-empty">Elige un producto o escanea su código para añadir unidades.</p>';
  }

  function footerContentHtml() {
    return `<span><b>${rows.length}</b> artículos · <b data-stock-units>${rows.reduce((n, row) => n + row.quantity, 0)}</b> unidades</span><button class="btn primary" type="submit" ${!rows.length || !canEdit() ? 'disabled' : ''}>Registrar entrada</button>`;
  }

  function html({ busy = false, error = '' } = {}) {
    return `<section class="tpv-panel tpv-stock-intake" aria-labelledby="stock-intake-title"><header><h4 id="stock-intake-title">Mercancía recibida</h4></header>
      <form data-stock-form="batch"><label>Albarán o motivo<input name="reason" data-stock-reason maxlength="500" required value="${esc(reason)}" placeholder="Ej.: Albarán del proveedor 1582"></label>
      ${recoveredFromId ? '<p class="small muted">Entrada cancelada recuperada en el borrador: puedes modificar cualquier campo, cantidad o línea antes de registrar.</p>' : ''}
      <div class="tpv-stock-rows ${canReadCost() ? 'has-cost' : ''}">${rowsContentHtml()}</div>
      <footer class="tpv-stock-total">${footerContentHtml()}</footer></form>
      ${historyHtml()}${receiptDialogHtml(busy, error)}</section>`;
  }

  async function load() {
    const list = await adapter().stockReceipts();
    receipts = Array.isArray(list) ? list : [];
    if (active) active = receipts.find(row => row.id === active.id) || active;
  }

  async function save() {
    if (!canEdit() || !rows.length || !reason.trim()) throw Error('Añade artículos e indica el albarán o motivo.');
    if (rows.some(row => !Number.isSafeInteger(row.quantity) || row.quantity < 1 || row.quantity > 10000)) {
      throw Error('Indica unidades enteras entre 1 y 10.000.');
    }
    const isRecovery = Boolean(recoveredFromId);
    const edits = rows.map(row => ({ row, changes: staged(row) }));
    if (edits.some(({ row, changes }) => Object.keys(changes).length && !writable(row))) {
      throw Error('No tienes permiso para editar los artículos.');
    }
    const createReceipt = async () => {
      try {
        return await adapter().createStockReceipt({
          reason: reason.trim(),
          ...(recoveredFromId ? { recoveredFromId: recoveredFromId.toLowerCase() } : {}),
          lines: rows.map(({ productId, name, quantity }) => ({ productId, name, quantity }))
        });
      } catch (error) {
        const msg = String(error?.message || error || '');
        if (msg.includes('STOCK_RECEIPT_ALREADY_RECOVERED')) {
          await load().catch(() => {});
          throw Error('Esta entrada cancelada ya fue recuperada en otro albarán.');
        }
        if (msg.includes('STOCK_RECEIPT_RECOVERY_INVALID')) {
          await load().catch(() => {});
          throw Error('La entrada origen ya no es cancelada sin verificación previa.');
        }
        throw error;
      }
    };
    let reserved = null;
    if (isRecovery) reserved = await createReceipt();
    try {
      for (const { row, changes } of edits) {
        if (!Object.keys(changes).length) continue;
        row.publication = await saveProduct(row.product, changes, row.expected);
        Object.assign(row.expected, changes);
        row.draft = {};
      }
    } catch (error) {
      if (reserved?.id) {
        await adapter().cancelStockReceipt(reserved.id).catch(() => {});
        active = null;
        await load().catch(() => {});
      }
      throw error;
    }
    const publications = rows.map(row => row.publication).filter(Boolean);
    active = isRecovery ? reserved : await createReceipt();
    rows = [];
    reason = '';
    recoveredFromId = '';
    await load();
    return { receipt: active, publications };
  }

  async function run(id) {
    if (!canEdit()) throw Error('No tienes permiso para registrar mercancía.');
    active = await adapter().getStockReceipt(id);
    for (let step = 0; step < 200 && ['pending', 'processing'].includes(active.status); step++) {
      const beforePending = active.lines.filter(line => line.status === 'pending').length;
      const beforeVerified = active.lines.filter(line => line.status === 'verified').length;
      active = await adapter().advanceStockReceipt(id);
      const afterPending = active.lines.filter(line => line.status === 'pending').length;
      const afterVerified = active.lines.filter(line => line.status === 'verified').length;
      if (afterPending >= beforePending && afterVerified <= beforeVerified) break;
    }
    await load();
    if (['pending', 'processing'].includes(active.status)) {
      throw Error('Hay una línea pendiente de recuperar. Pulsa Recuperar y continuar entrada; las líneas verificadas se conservan.');
    }
    return active;
  }

  function downloadReceipt(id) {
    const item = active?.id === id ? active : receipts.find(r => r.id === id);
    if (!item) throw Error('Selecciona una entrada de mercancía.');
    const csvCell = v => '"' + String(v ?? '').replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"';
    const when = item.verifiedAt || item.createdAt || new Date().toISOString();
    const header = ['Albaran', 'Fecha', 'Estado', 'Articulo', 'Cantidad', 'Estado_linea', 'Stock_anterior', 'Stock_nuevo'].map(csvCell).join(';');
    const body = (item.lines || []).map(l => [
      item.reason, new Date(when).toLocaleString('es-ES'), statusLabel(item.status),
      l.label, l.quantity, statusLabel(l.status), l.result?.before ?? '', l.result?.after ?? ''
    ].map(csvCell).join(';')).join('\r\n');
    const blob = new Blob(['\ufeff' + header + '\r\n' + body], { type: 'text/csv;charset=utf-8' });
    const slug = String(item.reason || 'albaran').toLowerCase().replace(/[^a-z0-9_-]+/gi, '-').replace(/^-|-$/g, '').slice(0, 40) || 'albaran';
    const url = URL.createObjectURL(blob);
    const a = globalThis.document.createElement('a');
    a.href = url;
    a.download = `entrada-${slug}-${new Date(when).toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function printReceipt(id) {
    const item = active?.id === id ? active : receipts.find(r => r.id === id);
    if (!item) throw Error('Selecciona una entrada de mercancía.');
    const when = new Date(item.verifiedAt || item.createdAt || Date.now()).toLocaleString('es-ES');
    const totalUnits = (item.lines || []).reduce((n, l) => n + (Number(l.quantity) || 0), 0);
    const markup = `<article><h3>Entrada de mercancía</h3><p><strong>${esc(item.reason)}</strong><small>${esc(when)} · ${esc(statusLabel(item.status))}</small></p><table><thead><tr><th>Artículo</th><th>Uds.</th><th>Stock</th></tr></thead><tbody>${(item.lines || []).map(l => `<tr><td>${esc(l.label)}<small>${esc(statusLabel(l.status))}</small></td><td>${esc(l.quantity)}</td><td>${l.result ? `${esc(l.result.before)} → ${esc(l.result.after)}` : '—'}</td></tr>`).join('')}</tbody></table><p><strong>Total: ${esc(item.lines?.length || 0)} artículos · ${esc(totalUnits)} unidades</strong></p></article>`;
    printStockDocument(markup, 'Stock · Entrada ' + item.reason);
  }

  async function retryUncertain(id) {
    if (!canEdit()) throw Error('No tienes permiso para registrar mercancía.');
    const current = await adapter().getStockReceipt(id);
    const pendingLines = (current.lines || []).filter(l => l.status !== 'verified');
    if (!pendingLines.length) {
      active = current;
      await load();
      return active;
    }
    active = await adapter().createStockReceipt({
      reason: (current.reason || 'Entrada') + ' (reintento)',
      lines: pendingLines.map(l => ({ productId: `${l.productId}:${l.attributeId || 0}`, name: l.label, quantity: l.quantity }))
    });
    await load();
    return run(active.id);
  }

  async function recoverCancelled(id) {
    if (!canEdit()) throw Error('No tienes permiso para recuperar mercancía.');
    if (recoveringId) throw Error('Ya se está recuperando una entrada.');
    recoveringId = String(id || '');
    try {
      const item = await adapter().getStockReceipt(id);
      if (!item || item.status !== 'cancelled') throw Error('Solo se pueden recuperar entradas canceladas.');
      if (hasPriorVerification(item)) throw Error('No se puede recuperar una entrada con verificación previa.');
      if (isAlreadyRecovered(item)) throw Error('Esta entrada cancelada ya fue recuperada en otro albarán.');
      const itemLines = Array.isArray(item.lines) ? item.lines : [];
      if (!itemLines.length) throw Error('La entrada cancelada no tiene líneas para recuperar.');
      if (itemLines.length > 200) throw Error(`La entrada cancelada tiene ${itemLines.length} artículos y supera el límite de 200 por albarán.`);
      reason = String(item.reason || '').trim();
      recoveredFromId = item.id;
      rows = itemLines.map(l => {
        const idKey = `${l.productId}:${l.attributeId || 0}`;
        const matched = findProduct ? findProduct(idKey) : null;
        const img = matched?.imageUrl || (resolveImage ? resolveImage(l) : '');
        const label = matched?.name || l.label || `Producto #${l.productId}`;
        const product = matched || { id: idKey, name: label, imageUrl: img, chooseVariant: false };
        return {
          productId: idKey,
          name: label,
          quantity: Math.max(1, Math.min(10000, Number(l.quantity) || 1)),
          product,
          expected: {
            ean13: String(product.ean13 ?? product.barcode ?? ''),
            wholesale_price: product.costCents ?? null,
            price: product.priceCents ?? null
          },
          draft: {}
        };
      });
      active = null;
      return item;
    } finally {
      recoveringId = '';
    }
  }

  return Object.freeze({
    html, downloadReceipt, printReceipt, retryUncertain, recoverCancelled, add, reset, hasDraft, pending, load, save, run,
    snapshot: () => structuredClone({ rows, reason, receipts, active, recoveredFromId }),
    input(target) {
      if (target.hasAttribute('data-stock-reason')) { reason = target.value; return true; }
      if (target.dataset.stockEdit) {
        const row = rows.find(item => item.productId === target.dataset.stockItem);
        if (row && writable(row)) row.draft[target.dataset.stockEdit] = target.value;
        return true;
      }
      if (target.hasAttribute('data-stock-quantity')) {
        const row = rows.find(item => item.productId === target.dataset.stockQuantity);
        if (row) row.quantity = Math.max(1, Math.min(10000, Number(target.value) || 1));
        const total = target.form?.querySelector('[data-stock-units]');
        if (total) total.textContent = rows.reduce((n, item) => n + item.quantity, 0);
        const decBtn = target.previousElementSibling;
        if (decBtn && row) decBtn.disabled = Number(row.quantity) <= 1;
        return true;
      }
      return false;
    },
    stepQuantity(productId, delta, btnEl = null) {
      const row = rows.find(item => item.productId === productId);
      if (!row) return false;
      row.quantity = Math.max(1, Math.min(10000, Number(row.quantity || 1) + Number(delta)));
      const box = btnEl?.parentElement;
      const inputEl = box?.querySelector(`[data-stock-quantity="${CSS?.escape ? CSS.escape(productId) : productId}"]`);
      if (inputEl) inputEl.value = String(row.quantity);
      const decBtn = box?.querySelector('[data-stock-qty-step="-1"]');
      if (decBtn) decBtn.disabled = row.quantity <= 1;
      const form = btnEl?.closest('form');
      const total = form?.querySelector('[data-stock-units]');
      if (total) total.textContent = rows.reduce((n, item) => n + item.quantity, 0);
      return true;
    },
    remove(id) { rows = rows.filter(row => row.productId !== id); },
    close() { epoch++; active = null; confirmStoreId = ''; },
    activeReceipt: () => active,
    setConfirmStore(id) { confirmStoreId = String(id || ''); },
    getConfirmStore() { return confirmStoreId; },
    setHistoryOpen(open) { historyOpen = Boolean(open); },
    toggleReceiptSelection(id, checked) { if (checked) selectedReceiptIds.add(id); else selectedReceiptIds.delete(id); },
    toggleAllReceipts(checked) {
      selectedReceiptIds.clear();
      if (checked) for (const r of receipts) if (r.status !== 'processing') selectedReceiptIds.add(r.id);
    },
    selectedReceipts() { return receipts.filter(r => r.status !== 'processing' && selectedReceiptIds.has(r.id)).map(r => r.id); },
    clearReceiptSelection(ids = null) {
      if (!ids) { selectedReceiptIds.clear(); return; }
      for (const id of ids) selectedReceiptIds.delete(id);
    },
    rowsHtml: rowsContentHtml,
    footerHtml: footerContentHtml,
    async select(id) {
      const run = ++epoch;
      confirmStoreId = '';
      const receipt = await adapter().getStockReceipt(id);
      if (run === epoch) active = receipt;
      return active;
    },
    async cancel(id) { active = await adapter().cancelStockReceipt(id); await load(); }
  });
}
