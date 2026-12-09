import {stockWarning} from './stock-policy.js?v=74088bb9e20f9a9fc839dad1a4d6fea30a52a44c';

const esc = value =>
  String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

const marginPercent = new Intl.NumberFormat('es-ES', {style: 'percent', maximumFractionDigits: 1});

export const OPTIONAL_MENU_ACTIONS = Object.freeze([
  ['reports', 'Informes de caja'],
  ['drafts', 'Tickets aparcados'],
  ['budgets', 'Presupuestos'],
  ['save-budget', 'Guardar ticket como presupuesto'],
  ['product-history', 'Altas de productos'],
  ['barcodes', 'Códigos de barras'],
  ['offline-pending', 'Ventas pendientes de sincronizar'],
  ['order-notices', 'Pedidos nuevos e impresión'],
  ['customer-display', 'Pantalla para cliente'],
  ['online-orders', 'Pedidos online']
]);

export const DEFAULT_TICKET_COLUMNS = Object.freeze([
  'image',
  'name',
  'qty',
  'discount',
  'unit',
  'total',
  'actions'
]);

export const TICKET_COLUMN_LABELS = Object.freeze({
  image: 'Imagen',
  name: 'Artículo',
  qty: 'Ctd.',
  discount: 'Desc.',
  unit: 'Precio ud.',
  total: 'Total',
  net: 'Base s/IVA',
  profit: 'Beneficio',
  margin: 'Margen %',
  actions: 'Acciones'
});

export function ticketColumnOptions(canReadCost) {
  return [
    ...DEFAULT_TICKET_COLUMNS.slice(0, -1),
    'net',
    ...(canReadCost ? ['profit', 'margin'] : []),
    'actions'
  ];
}

export function readPinnedActions(storage, identity) {
  try {
    const raw = (storage || globalThis.localStorage).getItem('totus:tpv:pinned-actions:v1:' + identity);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) {
      return OPTIONAL_MENU_ACTIONS.map(([id]) => id).filter(id => parsed.includes(id));
    }
  } catch {}
  return [];
}

export function writePinnedActions(storage, identity, ids) {
  try {
    (storage || globalThis.localStorage).setItem(
      'totus:tpv:pinned-actions:v1:' + identity,
      JSON.stringify(ids)
    );
  } catch {}
}

export function readTicketColumns(storage, identity, canReadCost) {
  try {
    const raw = (storage || globalThis.localStorage).getItem('totus:tpv:ticket-columns:v1:' + identity);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.includes('name')) {
      return ticketColumnOptions(canReadCost).filter(col => parsed.includes(col));
    }
  } catch {}
  return [...DEFAULT_TICKET_COLUMNS];
}

export function writeTicketColumns(storage, identity, cols) {
  try {
    (storage || globalThis.localStorage).setItem(
      'totus:tpv:ticket-columns:v1:' + identity,
      JSON.stringify(cols)
    );
  } catch {}
}

export function computeTicketFinancials({
  line,
  lines,
  products,
  payment,
  isLive,
  ticketDraft,
  previewLine,
  previewTotal,
  canReadCost
}) {
  const gross = previewLine(line);
  if (!Number.isSafeInteger(gross)) return {};
  const source = lines.find(row => row.productId === line.productId) || line;
  const cost = source.costCents ?? products.find(row => row.id === line.productId)?.costCents;
  let net = line.verifiedNetCents;
  if (!Number.isSafeInteger(net)) {
    if (Number.isSafeInteger(line.taxBasisPoints) && line.taxBasisPoints >= 0) {
      net = Math.round((gross * 10000) / (10000 + line.taxBasisPoints));
    } else if (Number.isSafeInteger(line.netUnitCents) && line.unitCents > 0) {
      net = Math.round((gross * line.netUnitCents) / line.unitCents);
    } else {
      return {};
    }
  }
  if (!payment && isLive && (ticketDraft?.discountKind || ticketDraft?.coupon?.trim())) {
    const total = previewTotal();
    if (total === null) return {};
    const before = lines.reduce((sum, row) => sum + previewLine(row), 0);
    if (before > 0) net = Math.round((net * total) / before);
  }
  if (payment?.discountCents && Number.isSafeInteger(payment.totalTaxExclCents) && !payment.shippingCents) {
    const before = payment.lines?.reduce((sum, row) => sum + row.lineTaxExclCents, 0);
    if (before > payment.totalTaxExclCents) {
      net = Math.round((net * payment.totalTaxExclCents) / before);
    }
  }
  if (!canReadCost || !Number.isSafeInteger(cost) || cost < 0) return {net};
  const profit = net - cost * line.qty;
  return {net, profit, margin: net > 0 ? marginPercent.format(profit / net) : null};
}

export function ticketFinancialText(values, key, formatMoney) {
  return values[key] == null ? '—' : key === 'margin' ? values.margin : formatMoney(values[key]);
}

export function ticketColumnsDialogHtml(cols, canReadCost) {
  const optionsHtml = ticketColumnOptions(canReadCost)
    .map(
      col =>
        `<label class="check-field"><input type="checkbox" data-tpv-ticket-col="${col}" ${cols.includes(col) ? 'checked' : ''} ${col === 'name' ? 'disabled' : ''}> ${esc(TICKET_COLUMN_LABELS[col])}</label>`
    )
    .join('');
  return (
    `<dialog class="tpv-ticket-columns-dialog" aria-labelledby="tpv-ticket-cols-title">` +
    `<header><div><h3 id="tpv-ticket-cols-title">Columnas de Venta actual</h3>` +
    `<p class="small muted">Elige las columnas visibles en tu tabla del mostrador. El margen se estima sobre la venta sin IVA tras descuentos y requiere un coste disponible.</p></div>` +
    `<button type="button" class="btn secondary" data-tpv-action="close-ticket-columns" aria-label="Cerrar">×</button></header>` +
    `<div class="tpv-ticket-cols-list">${optionsHtml}</div>` +
    `<footer class="inline-actions"><button type="button" class="btn secondary" data-tpv-action="reset-ticket-columns">Restablecer</button>` +
    `<button type="button" class="btn primary" data-tpv-action="close-ticket-columns">Listo</button></footer></dialog>`
  );
}

const FIXED_MENU_ACTIONS = [
  ['sale', 'Mostrador (fijo)'],
  ['reference-actions', 'Gestión diaria (fijo)'],
  ['history', 'Pedidos y devoluciones (fijo)'],
  ['session', 'Caja (fijo)'],
  ['settings', 'Configuración (fijo)'],
  ['fullscreen', 'Pantalla completa (fijo)'],
  ['change-operator', 'Cambiar operador (fijo)'],
  ['exit', 'Salir del puesto (fijo)'],
];

export function actionsConfigDialogHtml(pinned) {
  const fixedHtml = FIXED_MENU_ACTIONS.map(
    ([, label]) =>
      `<label class="check-field"><input type="checkbox" checked disabled> <span>${esc(label)}</span></label>`
  ).join('');
  const optionsHtml = OPTIONAL_MENU_ACTIONS.map(
    ([id, label]) =>
      `<label class="check-field"><input type="checkbox" data-tpv-pinned-action="${id}" ${pinned.includes(id) ? 'checked' : ''}> ${esc(label)}</label>`
  ).join('');
  return (
    `<dialog class="tpv-actions-config-dialog" aria-labelledby="tpv-actions-cfg-title">` +
    `<header><div><h3 id="tpv-actions-cfg-title">Atajos del menú Acciones</h3>` +
    `<p class="small muted">Todos los elementos del desplegable Acciones. Los principales permanecen fijos y puedes activar o desactivar los atajos adicionales.</p></div>` +
    `<button type="button" class="btn secondary" data-tpv-action="close-actions-config" aria-label="Cerrar">×</button></header>` +
    `<div class="tpv-ticket-cols-list">${fixedHtml}${optionsHtml}</div>` +
    `<footer class="inline-actions"><button type="button" class="btn secondary" data-tpv-action="reset-actions-config">Solo fijos</button>` +
    `<button type="button" class="btn primary" data-tpv-action="close-actions-config">Listo</button></footer></dialog>`
  );
}

export function stockAlertDialogHtml(lines, stockAlertTarget) {
  const line = lines.find(row => row.productId === stockAlertTarget);
  if (!line) return '';
  const warnText = stockWarning(line);
  if (!warnText) return '';
  return (
    `<dialog class="tpv-stock-alert-dialog" aria-labelledby="tpv-stock-alert-title">` +
    `<header><div><h3 id="tpv-stock-alert-title">Aviso de existencias</h3><p class="small muted">${esc(line.name)}</p></div>` +
    `<button type="button" class="btn secondary" data-tpv-action="close-stock-alert" aria-label="Cerrar">×</button></header>` +
    `<p class="note warn">${esc(warnText)}</p>` +
    `<footer class="inline-actions"><button type="button" class="btn primary" data-tpv-action="close-stock-alert">Entendido</button></footer></dialog>`
  );
}
