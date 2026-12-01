const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const statusLabel = s => ({
  pending: 'Preparada',
  processing: 'En curso',
  verified: 'Verificada',
  uncertain: 'Pendiente de recuperar',
  dispatched: 'Consultando resultado',
  cancelled: 'Cancelada'
}[s] || s);

function printStockDocument(markup, title) {
  const win = globalThis.open?.('', '_blank', 'noopener,noreferrer,width=780,height=900');
  if (!win) throw Error('Permite las ventanas emergentes para imprimir el albarán.');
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
  saveProduct = null
}) {
  let rows = [], reason = '', receipts = [], active = null, epoch = 0;
  const hasProductId = p => typeof p.productId === 'string' && /^[a-f0-9-]{36}$/i.test(p.productId);
  const money = cents => Number.isSafeInteger(cents)
    ? new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(cents / 100)
    : '—';
  const hasDraft = () => rows.length > 0 || reason.trim() !== '';
  const pending = () => receipts.some(row => ['pending', 'processing'].includes(row.status));

  function reset() {
    epoch++;
    rows = [];
    reason = '';
    receipts = [];
    active = null;
  }

  function add(product) {
    if (!canEdit()) throw Error('No tienes permiso para registrar mercancía.');
    if (product.chooseVariant) throw Error('Elige la variante del artículo.');
    const row = rows.find(r => r.productId === product.id);
    if (row && row.quantity >= 10000) throw Error('Una línea admite hasta 10.000 unidades.');
    if (row) {
      row.quantity++;
    } else {
      if (rows.length >= 200) throw Error('Una entrada admite hasta 200 artículos distintos.');
      rows.push({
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
      ? `<input class="stock-inline-input" aria-label="${esc(label + ' · ' + row.name)}" data-stock-edit="${field}" data-stock-item="${esc(row.productId)}" value="${esc(value)}" inputmode="${field === 'ean13' ? 'numeric' : 'decimal'}" maxlength="${field === 'ean13' ? 13 : 10}" autocomplete="off" placeholder="—">`
      : `<span>${esc(field === 'ean13' ? value || '—' : money(row.expected[field]))}</span>`;
  }

  function rowHtml(row) {
    const p = row.product;
    return `<div class="tpv-stock-row stock-intake-row"><div class="tpv-stock-item stock-intake-item">${p.imageUrl ? `<img src="${esc(p.imageUrl)}" width="28" height="28" alt="" referrerpolicy="no-referrer">` : ''}<strong title="${esc(row.name)}">${esc(row.name)}</strong></div>
      <span>${esc(p.stock ?? '—')}</span>
      <input class="stock-inline-input" aria-label="Unidades recibidas · ${esc(row.name)}" data-stock-quantity="${esc(row.productId)}" type="number" min="1" max="10000" step="1" required value="${row.quantity}">
      ${editCell(row, 'ean13', 'EAN')}${canReadCost() ? editCell(row, 'wholesale_price', 'Coste sin IVA') : ''}${editCell(row, 'price', 'Venta con IVA')}
      <button class="stock-intake-remove" type="button" data-stock-remove="${esc(row.productId)}" aria-label="Quitar ${esc(row.name)}">×</button></div>`;
  }

  function html() {
    return `<section class="tpv-panel tpv-stock-intake stock-panel stock-intake" aria-labelledby="stock-intake-title"><header><h4 id="stock-intake-title">Mercancía recibida</h4></header>
      <form data-stock-form="batch"><label>Albarán o motivo<input name="reason" data-stock-reason maxlength="500" required value="${esc(reason)}" placeholder="Ej.: Albarán del proveedor 1582"></label>
      <div class="tpv-stock-rows stock-intake-rows ${canReadCost() ? 'has-cost' : ''}">${rows.length ? `<div class="tpv-stock-row stock-intake-row stock-intake-columns" aria-hidden="true"><span>Artículo</span><span>Stock</span><span>Entrada</span><span>EAN</span>${canReadCost() ? '<span>Coste</span>' : ''}<span>Venta</span><span></span></div>` : ''}${rows.map(rowHtml).join('') || '<p class="tpv-empty stock-empty">Elige un producto o escanea su código para añadir unidades.</p>'}</div>
      <footer class="tpv-stock-total stock-intake-total"><span><b>${rows.length}</b> artículos · <b data-stock-units>${rows.reduce((n, row) => n + row.quantity, 0)}</b> unidades</span><button class="btn primary" type="submit" ${!rows.length || !canEdit() ? 'disabled' : ''}>Registrar entrada</button></footer></form>
      ${active ? `<section class="stock-review"><h4>${esc(active.reason)} · ${esc(statusLabel(active.status))}</h4><p>La entrada ya está guardada en Central. Cada línea conserva su resultado aunque cierres el navegador.</p>
      ${active.lines.map(line => `<div class="stock-result-row"><span>${esc(line.label)} · ${line.quantity} ud.</span><strong>${esc(statusLabel(line.status))}</strong>${line.result ? `<small>Existencias: ${line.result.before} → ${line.result.after}</small>` : ''}</div>`).join('')}
      <div class="inline-actions">${['pending', 'processing'].includes(active.status) ? `<button type="button" class="btn primary" data-stock-run="${esc(active.id)}">${active.status === 'pending' ? 'Confirmar y registrar mercancía' : 'Recuperar y continuar entrada'}</button>` : ''}${active.status === 'processing' && active.lines.some(l => l.status === 'uncertain') ? `<button type="button" class="btn secondary" data-stock-retry-uncertain="${esc(active.id)}">Reintentar líneas pendientes</button>` : ''}${active.status === 'pending' ? `<button type="button" class="btn secondary" data-stock-cancel="${esc(active.id)}">Cancelar entrada sin registrar</button>` : ''}<button type="button" class="btn secondary" data-stock-download="${esc(active.id)}">Descargar albarán (CSV)</button><button type="button" class="btn secondary" data-stock-print="${esc(active.id)}">Imprimir albarán</button></div></section>` : ''}
      <details class="stock-history" ${pending() ? 'open' : ''}><summary>Entradas guardadas · esta tienda</summary><button class="btn secondary" type="button" data-stock-refresh>Actualizar entradas</button>${receipts.map(row => `<button class="btn secondary" type="button" data-stock-receipt="${esc(row.id)}">${esc(row.reason)} · ${esc(statusLabel(row.status))}</button>`).join('') || '<p>No hay entradas guardadas en esta tienda.</p>'}</details></section>`;
  }

  async function load() {
    receipts = await adapter().stockReceipts();
    if (active) active = receipts.find(row => row.id === active.id) || active;
  }

  async function save() {
    if (!canEdit() || !rows.length || !reason.trim()) throw Error('Añade artículos e indica el albarán o motivo.');
    if (rows.some(row => !Number.isSafeInteger(row.quantity) || row.quantity < 1 || row.quantity > 10000)) {
      throw Error('Indica unidades enteras entre 1 y 10.000.');
    }
    const edits = rows.map(row => ({ row, changes: staged(row) }));
    if (edits.some(({ row, changes }) => Object.keys(changes).length && !writable(row))) {
      throw Error('No tienes permiso para editar los artículos.');
    }
    for (const { row, changes } of edits) {
      if (!Object.keys(changes).length) continue;
      row.publication = await saveProduct(row.product, changes, row.expected);
      Object.assign(row.expected, changes);
      row.draft = {};
    }
    const publications = rows.map(row => row.publication).filter(Boolean);
    active = await adapter().createStockReceipt({
      reason: reason.trim(),
      lines: rows.map(({ productId, name, quantity }) => ({ productId, name, quantity }))
    });
    rows = [];
    reason = '';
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

  return Object.freeze({
    html, downloadReceipt, printReceipt, retryUncertain, add, reset, hasDraft, pending, load, save, run,
    snapshot: () => structuredClone({ rows, reason, receipts, active }),
    input(target) {
      if (target.hasAttribute('data-stock-reason')) { reason = target.value; return true; }
      if (target.dataset.stockEdit) {
        const row = rows.find(item => item.productId === target.dataset.stockItem);
        if (row && writable(row)) row.draft[target.dataset.stockEdit] = target.value;
        return true;
      }
      if (target.hasAttribute('data-stock-quantity')) {
        const row = rows.find(item => item.productId === target.dataset.stockQuantity);
        if (row) row.quantity = Number(target.value);
        const total = target.form?.querySelector('[data-stock-units]');
        if (total) total.textContent = rows.reduce((n, item) => n + item.quantity, 0);
        return true;
      }
      return false;
    },
    remove(id) { rows = rows.filter(row => row.productId !== id); },
    async select(id) { epoch++; active = await adapter().getStockReceipt(id); },
    async cancel(id) { active = await adapter().cancelStockReceipt(id); await load(); }
  });
}
