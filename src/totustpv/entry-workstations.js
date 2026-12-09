import {workstationIcon} from './workstation-visual.js?v=90de8b8ba97b6cf1e51cf9070863cda14a0ce538';

const esc = value =>
  String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

export function renderEntryWorkstationsHtml({
  entryLoading,
  entryChoices,
  createLiveAdapter,
  createCentralLocalAdapter,
  failure,
  renderButton
}) {
  if (entryLoading && !entryChoices) {
    return '<p class="tpv-entry-loading" role="status">Consultando tiendas y cajas disponibles…</p>';
  }
  const liveCtx = entryChoices?.live || null;
  const centralCtx = entryChoices?.central || null;
  const blocks = [];
  const pushStores = (ctx, mode, badgeLabel) => {
    if (!ctx?.stores?.length || !ctx?.drawers?.length) return;
    const openIds = new Set((ctx.sessions || []).filter(s => s.status === 'open').map(s => s.drawerId));
    for (const store of ctx.stores) {
      const drawers = ctx.drawers.filter(d => d.storeId === store.id);
      if (!drawers.length) continue;
      blocks.push({mode, store, drawers, openIds, badgeLabel});
    }
  };
  pushStores(liveCtx, 'live', 'Web conectada');
  const liveStoreIds = new Set(blocks.map(b => b.store.id));
  if (centralCtx) {
    const filtered = {...centralCtx, stores: centralCtx.stores.filter(s => !liveStoreIds.has(s.id))};
    pushStores(filtered, 'central', 'Solo Central');
  }
  if (!blocks.length) {
    return (
      `<div class="tpv-entry-primary">` +
      `<span class="tpv-entry-symbol" aria-hidden="true">${workstationIcon('drawer')}</span>` +
      `<div><h4>Tu tienda y tu caja</h4><p>Selecciona tu puesto o recupera la caja que dejaste abierta.</p></div>` +
      `<div class="inline-actions">` +
      `${createLiveAdapter ? renderButton('live', failure ? 'Volver a intentar' : 'Seleccionar puesto', 'primary') : ''}` +
      `${createCentralLocalAdapter ? renderButton('central-local', 'Tiendas de Central', 'secondary') : ''}` +
      `</div></div>`
    );
  }
  return (
    `<div class="tpv-entry-stores">` +
    blocks
      .map(
        block =>
          `<article class="tpv-entry-store-card"><header><div><h4>${esc(block.store.name)}</h4>` +
          `<span class="tpv-entry-badge ${block.mode === 'live' ? 'is-web' : 'is-central'}">${esc(block.badgeLabel)}</span></div></header>` +
          `<div class="tpv-entry-drawers">` +
          block.drawers
            .map(drawer => {
              const isOpen = block.openIds.has(drawer.id);
              return (
                `<button type="button" class="btn ${isOpen ? 'primary' : 'secondary'} tpv-entry-drawer-btn" ` +
                `data-tpv-direct-mode="${block.mode}" data-tpv-direct-store="${esc(block.store.id)}" data-tpv-direct-drawer="${esc(drawer.id)}">` +
                `<strong>${esc(drawer.name)}</strong><small>${isOpen ? 'Caja abierta' : 'Abrir caja'}</small></button>`
              );
            })
            .join('') +
          `</div></article>`
      )
      .join('') +
    `</div>`
  );
}

export function productInfoRowFromTicketLine(line, products = []) {
  if (!line) return null;
  const id = String(line.productId);
  const baseProductId = id.includes(':') ? id.split(':')[0] : id;
  const parent = products.find(
    row => String(row.id) === id || String(row.id) === 'product:' + baseProductId || String(row.nativeProductId) === baseProductId
  );
  return {
    id,
    name: line.originalName || line.name,
    reference: line.reference || parent?.reference || '',
    ean13: line.ean13 || line.barcode || '',
    barcode: line.barcode || line.ean13 || '',
    stock: line.stock ?? null,
    chooseVariant: false,
    quantityUnit: line.quantityUnit || parent?.quantityUnit || 'unit',
    saleEnabled: line.saleEnabled !== false,
    allowOutOfStock: line.allowOutOfStock === true,
    priceCents: Number.isSafeInteger(line.unitCents) ? line.unitCents : null,
    netPriceCents: Number.isSafeInteger(line.netUnitCents) ? line.netUnitCents : null,
    costCents: Number.isSafeInteger(line.costCents) ? line.costCents : parent?.costCents,
    imageUrl: line.imageUrl || parent?.imageUrl || '',
    manufacturer: line.manufacturer || parent?.manufacturer || '',
    supplier: line.supplier || parent?.supplier || '',
    variantAttributes: Array.isArray(line.variantAttributes) ? line.variantAttributes : []
  };
}
