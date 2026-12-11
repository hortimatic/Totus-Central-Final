// Revisión de una importación desde URL de proveedor antes de volcarla al
// formulario: qué se propone, de dónde sale cada dato y qué se aplica.
// Funciones puras sobre el estado del modal (se prueban sin navegador).

const TEXT_FIELDS = ['name', 'descriptionShort', 'description', 'metaTitle', 'metaDescription', 'shortIndexTitle', 'tags'];
const LABELS = {
  name: 'Nombre', reference: 'Referencia (SKU)', ean: 'EAN', brandId: 'Marca', supplierId: 'Proveedor',
  defaultCategory: 'Categoría principal', weight: 'Peso (kg)', width: 'Ancho (cm)', height: 'Alto (cm)', depth: 'Fondo (cm)',
  descriptionShort: 'Resumen', description: 'Descripción', metaTitle: 'Meta título', metaDescription: 'Meta descripción',
  shortIndexTitle: 'Título corto', tags: 'Etiquetas', prices: 'Precio, coste y variaciones', photos: 'Fotos'
};

const isEmpty = v => v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length) || v === 0 || v === '0';
const plain = html => String(html ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/** Filas de la tabla de revisión: valor propuesto, origen y valor actual. */
export function reviewRows(review, state) {
  const f = review?.fields || {};
  const ai = review?.ai || {};
  const draft = review?.draft || {};
  const rows = [];
  const push = (key, value, source) => {
    if (isEmpty(value)) return;
    let current = state?.[key];
    // "Inicio" (id 2) es la categoría por defecto de PrestaShop, no una elección del usuario.
    if (key === 'defaultCategory' && String(current) === '2') current = '';
    rows.push({ key, label: LABELS[key] || key, value, source, current, differs: !isEmpty(current) && String(current) !== String(value) });
  };
  push('name', f.name?.value ?? draft.name, f.name?.source || 'IA');
  push('reference', f.reference?.value ?? draft.reference, f.reference?.source || '');
  push('ean', f.ean?.value, f.ean?.source || '');
  for (const key of ['brandId', 'supplierId', 'defaultCategory', 'weight', 'width', 'height', 'depth']) push(key, f[key]?.value, f[key]?.source || '');
  push('descriptionShort', ai.descriptionShort || draft.descriptionShort, ai.descriptionShort ? 'IA' : 'proveedor');
  push('description', ai.description || draft.description, ai.description ? 'IA' : 'proveedor');
  push('metaTitle', ai.metaTitle || draft.metaTitle, 'IA');
  push('metaDescription', ai.metaDescription || draft.metaDescription, 'IA');
  push('shortIndexTitle', ai.shortIndexTitle, 'IA');
  push('tags', Array.isArray(ai.tags) ? ai.tags : [], 'IA');
  return rows;
}

/** Qué se aplica por defecto: nunca se pisa en silencio lo que el usuario ya escribió. */
export function reviewDefaults(review, state) {
  const picks = {};
  for (const row of reviewRows(review, state)) {
    picks[row.key] = !row.differs || (row.source === 'usuario');
    if (TEXT_FIELDS.includes(row.key) && !isEmpty(row.current)) picks[row.key] = false;
  }
  picks.prices = true;
  picks.photos = true;
  return picks;
}

function nameFor(list, id) {
  return (list || []).find(x => String(x?.id) === String(id))?.name || String(id ?? '');
}

/** HTML del panel de revisión. `h` escapa texto. */
export function renderImportReview(review, state, { h, meta = {}, picks = {} }) {
  if (!review) return '';
  const plan = review.plan || {};
  const fmt = n => (n === null || n === undefined || !Number.isFinite(Number(n)) ? '—' : Number(n).toFixed(2));
  const problems = [
    ...(plan.errors || []).map(e => ({ kind: 'error', text: e.message })),
    ...(review.validation?.errors || []).map(e => ({ kind: 'error', text: e.message })),
    ...(review.ai_status === 'error' ? [{ kind: 'error', text: `La IA falló (${review.ai_error || 'sin detalle'}); se han usado solo los datos de la ficha.` }] : []),
    ...(review.ai_status === 'no_key' ? [{ kind: 'warn', text: 'Falta la clave de Gemini en APIs: sin textos de IA.' }] : []),
    ...(plan.warnings || []).map(w => ({ kind: 'warn', text: w.message })),
    ...(review.validation?.warnings || []).map(w => ({ kind: 'warn', text: w.message })),
    ...(review.ai_problems || []).map(t => ({ kind: 'warn', text: t })),
    ...((review.ai?.notes) || []).map(t => ({ kind: 'info', text: `IA: ${t}` }))
  ];
  const color = { error: '#b91c1c', warn: '#b45309', info: '#0369a1' };
  const combos = plan.combinations || [];
  const b2b = review.b2b || null;
  const estimatedCost = /^(?:catálogo|Deducido de la familia de Totus)/i.test(plan.costSource || '') || combos.some(c => /^(?:catálogo|Deducido de la familia de Totus)/i.test(c.costSource || ''));
  const costOrigin = estimatedCost ? 'Coste estimado con una referencia de Totus.' : 'Coste de proveedor sin verificar.';
  const b2bLine = !b2b ? '' : b2b.browserReading
    ? '<p style="margin:8px 0;font-size:13px;color:#047857">Coste leído en la sesión del navegador.</p>'
    : b2b.loggedIn && !b2b.priceSource
    ? `<p style="margin:8px 0;font-size:13px;color:#b45309">Sesión B2B iniciada, pero no se encontró el precio de mayorista en la ficha: el coste queda vacío.</p>${b2b.priceSnippet ? `<details style="font-size:12px;color:#475569;margin:-4px 0 8px"><summary>Zona de precio leída (para ajustar el lector)</summary><pre style="white-space:pre-wrap;margin:4px 0">${h(b2b.priceSnippet)}</pre></details>` : ''}`
    : b2b.loggedIn
    ? `<p style="margin:8px 0;font-size:13px;color:#047857">Sesión B2B iniciada${b2b.manual ? ' (con la sesión que has pegado)' : b2b.saved ? ' (con la sesión guardada)' : ''}: el coste es el precio de mayorista que ve tu cuenta${b2b.priceUncertain ? ' (revisa si lleva IVA)' : ''}.${b2b.session === 'stored' ? ' La sesión queda guardada cifrada para las próximas importaciones de esta web.' : ''}</p>`
    : `<p style="margin:8px 0;font-size:13px;color:#475569">${costOrigin}</p>`;
  const show = row => {
    if (row.key === 'brandId') return nameFor(meta.brands, row.value);
    if (row.key === 'supplierId') return nameFor(meta.suppliers, row.value);
    if (row.key === 'defaultCategory') return nameFor(meta.categories, row.value);
    if (row.key === 'tags') return row.value.join(', ');
    const text = plain(row.value);
    return text.length > 140 ? text.slice(0, 140) + '…' : text;
  };
  const rows = reviewRows(review, state);
  const refOptions = (review.references || []).map(r =>
    `<option value="${h(r.id)}" ${review.ref_used?.id === r.id ? 'selected' : ''}>${h(r.name)}${r.pvp ? ` · PVP ${h(fmt(r.pvp))} €` : ''}</option>`).join('');
  return `<section class="odoo-import-review" style="grid-column:1/-1;margin-top:14px;border:1px solid #cbd5e1;border-radius:10px;padding:12px 14px;background:#fff">
    <header style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between">
      <strong style="font-size:15px">${state.importApplied ? 'Datos importados y su origen' : 'Datos de la ficha leída'}</strong>
      <span style="font-size:12px;color:#475569">Reglas ${h(review.versions?.rules || '')} · prompt ${h(review.versions?.prompt || '')}${review.ai_model ? ` · ${h(review.ai_model)}` : ''}</span>
    </header>
    ${b2bLine}
    ${problems.length ? `<ul style="margin:10px 0;padding-left:18px;font-size:13px">${problems.map(p => `<li style="color:${color[p.kind]}">${h(p.text)}</li>`).join('')}</ul>` : '<p style="color:#047857;font-size:13px;margin:8px 0">Sin errores ni avisos.</p>'}
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 10px;font-size:13px">
      <span>Producto de referencia:</span>
      <select data-odoo-field="importReferenceId" style="max-width:420px"><option value="">${refOptions ? 'Elegir otro…' : 'Sin referencias parecidas en tu catálogo'}</option>${refOptions}</select>
      <span>El PVP que indico es de</span>
      <select data-odoo-field="importPriceMode">
        <option value="max" ${state.importPriceMode !== 'base' ? 'selected' : ''}>la variación más cara</option>
        <option value="base" ${state.importPriceMode === 'base' ? 'selected' : ''}>la variación base</option>
      </select>
      <button type="button" class="odoo-btn" data-odoo-action="import-url" ${state.busy ? 'disabled' : ''}>Recalcular</button>
    </div>
    <table class="odoo-table" style="width:100%;font-size:13px;border-collapse:collapse">
      <thead><tr><th style="width:28px"></th><th style="text-align:left">Campo</th><th style="text-align:left">Propuesto</th><th style="text-align:left">Origen</th><th style="text-align:left">Ahora</th></tr></thead>
      <tbody>
        ${rows.map(row => `<tr>
          <td><input type="checkbox" data-odoo-import-pick="${h(row.key)}" ${picks[row.key] ? 'checked' : ''}></td>
          <td>${h(row.label)}</td>
          <td>${h(show(row))}</td>
          <td><span style="font-size:11px;padding:2px 6px;border-radius:999px;background:${row.source === 'IA' ? '#fef3c7' : '#e0f2fe'}">${h(row.source)}</span></td>
          <td style="color:#64748b">${row.differs ? h(String(plain(Array.isArray(row.current) ? row.current.join(', ') : row.current)).slice(0, 60)) : ''}</td>
        </tr>`).join('')}
        <tr>
          <td><input type="checkbox" data-odoo-import-pick="prices" ${picks.prices ? 'checked' : ''}></td>
          <td>${h(LABELS.prices)}</td>
          <td colspan="3">${combos.length ? 'Precio base sin impactos' : 'PVP'} ${h(fmt(plan.baseGross))} € (neto ${h(fmt(plan.baseNet))} €) · ${h(plan.baseSource || 'sin precio')} · IVA ${h(String(plan.taxPct ?? ''))} %${!combos.length && plan.costNet !== null && plan.costNet !== undefined ? ` · coste ${h(fmt(plan.costNet))} € (${h(plan.costSource)})` : ''}${plan.marginPct !== null && plan.marginPct !== undefined ? ` · margen ${h(String(plan.marginPct))} %` : ''}</td>
        </tr>
        <tr>
          <td><input type="checkbox" data-odoo-import-pick="photos" ${picks.photos ? 'checked' : ''}></td>
          <td>${h(LABELS.photos)}</td>
          <td colspan="3">${h(String((review.photos || []).filter(p => p?.pngUrl).length))} foto(s)${(review.photos || []).some(p => p?.error) ? ` · ${h(String((review.photos || []).filter(p => p?.error).length))} omitida(s)` : ''}</td>
        </tr>
      </tbody>
    </table>
    ${combos.length ? `<table class="odoo-table" style="width:100%;font-size:13px;margin-top:10px;border-collapse:collapse">
      <thead><tr><th style="text-align:left">Combinación</th><th style="text-align:left">Referencia</th><th>Impacto neto</th><th>PVP</th><th>Coste</th><th>Margen</th><th style="text-align:left">Origen del impacto</th></tr></thead>
      <tbody>${combos.map(c => `<tr>
        <td>${h(Object.entries(c.attributes).map(([g, v]) => `${g}: ${v}`).join('; '))}</td>
        <td>${h(c.reference || '')}</td>
        <td style="text-align:right">${h(fmt(c.impactNet))}</td>
        <td style="text-align:right"><strong>${h(fmt(c.priceGross))}</strong></td>
        <td style="text-align:right">${h(fmt(c.costNet))}</td>
        <td style="text-align:right;color:${c.marginPct !== null && c.marginPct < 0 ? '#b91c1c' : 'inherit'}">${c.marginPct === null ? '—' : h(String(c.marginPct)) + ' %'}</td>
        <td>${h([...new Set((c.impactParts || []).map(p => p.source))].join(', '))}</td>
      </tr>`).join('')}</tbody>
    </table>` : ''}
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
      <button type="button" class="odoo-btn primary" data-odoo-action="import-apply" ${state.busy ? 'disabled' : ''}>Aplicar lo marcado al formulario</button>
      <button type="button" class="odoo-btn" data-odoo-action="import-discard" ${state.busy ? 'disabled' : ''}>Descartar</button>
    </div>
  </section>`;
}

/** Vuelca a `state` lo marcado en la revisión. Devuelve un resumen para el estado. */
export function applyImportReview(review, state, { picks = {}, round2, toNum, slugify }) {
  const rows = reviewRows(review, state);
  const ai = review.ai || {};
  const plan = review.plan || {};
  const applied = [];
  for (const row of rows) {
    if (!picks[row.key]) continue;
    if (row.key === 'name') {
      state.name = String(row.value).slice(0, 128);
      state.slug = String(ai.slug || slugify(state.name)).slice(0, 128);
      if (!state.metaTitle || picks.metaTitle) state.metaTitle = String(ai.metaTitle || state.name).slice(0, 255);
    } else if (row.key === 'tags') {
      state.tags = row.value.map(t => String(t).trim()).filter(Boolean).slice(0, 12);
    } else if (['weight', 'width', 'height', 'depth'].includes(row.key)) {
      state[row.key] = toNum(row.value);
    } else {
      state[row.key] = String(row.value);
    }
    applied.push(row.key);
  }
  if (picks.defaultCategory && Array.isArray(ai.categoryIds) && ai.categoryIds.length) {
    state.categories = [...new Set([state.defaultCategory, ...ai.categoryIds.map(String)].filter(Boolean))];
  }
  if (state.supplierId && picks.supplierId !== false) {
    const sup = state.suppliers.find(s => String(s.supplierId) === String(state.supplierId));
    if (!sup) state.suppliers.push({ supplierId: state.supplierId, reference: review.product?.reference || state.reference || '', costNet: toNum(plan.costNet), currency: 'EUR' });
    else if (!toNum(sup.costNet) && toNum(plan.costNet) > 0) sup.costNet = toNum(plan.costNet);
  }

  // Fotos
  const photoIndex = {};
  if (picks.photos) {
    const imported = (review.photos || []).filter(p => p?.pngUrl);
    const hasCover = state.images.some(img => img.isCover);
    imported.forEach((ph, i) => {
      const existing = state.images.findIndex(img => (ph.url && (img.sourceUrl === ph.url || img.url === ph.url)) || (ph.sha256 && img.sha256 === ph.sha256) || img.url === ph.pngUrl);
      if (existing >= 0) { photoIndex[i] = existing; return; }
      state.images.push({ url: ph.pngUrl, sourceUrl: ph.url || '', sha256: ph.sha256 || '', name: ph.name || `producto-${i + 1}.png`, legend: (state.name || 'Producto').slice(0, 128), isCover: !hasCover && state.images.length === 0 });
      photoIndex[i] = state.images.length - 1;
    });
    if (imported.length) applied.push('photos');
  }

  // Precio, coste y variaciones (siempre del plan de reglas)
  if (picks.prices) {
    const tax = toNum(plan.taxPct ?? state.taxPct);
    if (plan.taxPct !== undefined && plan.taxPct !== null) state.taxPct = String(plan.taxPct);
    if (plan.baseNet !== null && plan.baseNet !== undefined) {
      state.priceNet = Number(Number(plan.baseNet).toFixed(6));
      state.priceGross = round2(plan.baseNet * (1 + tax / 100));
    }
    const combos = plan.combinations || [];
    const firstCost = combos.find(c => toNum(c.costNet) > 0)?.costNet;
    if (toNum(plan.costNet) > 0) state.costNet = round2(plan.costNet);
    else if (toNum(firstCost) > 0) state.costNet = round2(firstCost);
    if (combos.length) {
      const traceableMap = review.variant_images && typeof review.variant_images === 'object' ? review.variant_images : null;
      const legacyAiMap = !traceableMap && ai.variantImages && typeof ai.variantImages === 'object' ? ai.variantImages : {};
      const norm = s => String(s ?? '').toLowerCase().replace(/\s+/g, '');
      const imageFor = combo => {
        if (traceableMap) {
          const byRef = combo.reference && typeof traceableMap[combo.reference] === 'string' ? traceableMap[combo.reference] : '';
          let matchedUrl = byRef;
          if (!matchedUrl) {
            for (const v of Object.values(combo.attributes || {})) {
              const key = Object.keys(traceableMap).find(k => norm(k) === norm(v));
              if (key && typeof traceableMap[key] === 'string') { matchedUrl = traceableMap[key]; break; }
            }
          }
          if (matchedUrl) {
            const idx = state.images.findIndex(img => img.sourceUrl === matchedUrl || img.url === matchedUrl);
            if (idx >= 0) return String(idx);
          }
          return '';
        }
        for (const v of Object.values(combo.attributes || {})) {
          const key = Object.keys(legacyAiMap).find(k => norm(k) === norm(v));
          if (key !== undefined && photoIndex[legacyAiMap[key]] !== undefined) return String(photoIndex[legacyAiMap[key]]);
        }
        return '';
      };
      const kept = state.variants.filter(v => v.id); // las ya guardadas no se tocan
      const maxImpact = Math.max(...combos.map(c => toNum(c.impactNet)));
      const defIdx = combos.findIndex(c => toNum(c.impactNet) === maxImpact);
      state.variants = [...kept, ...combos.map((c, i) => ({
        id: null, sourceId: '', isDefault: !kept.some(v => v.isDefault) && i === defIdx,
        attributesText: Object.entries(c.attributes).map(([g, v]) => `${g}: ${v}`).join('; '),
        reference: c.reference || '', ean: '', costNet: toNum(c.costNet) || toNum(state.costNet) || 0,
        impactNet: toNum(c.impactNet), weight: 0, minimalQuantity: 1, upc: '', isbn: '', mpn: '', ecotax: 0,
        stock: 0, imageId: '', imageIndex: imageFor(c)
      }))];
      state.productType = 'variants';
    }
    const reference = review.ref_used?.name;
    const priceFields = [
      /^(?:catálogo|Deducido de la familia de Totus)/i.test(plan.baseSource || '') ? 'PVP' : '',
      /^(?:catálogo|Deducido de la familia de Totus)/i.test(plan.costSource || '') || combos.some(v => /^(?:catálogo|Deducido de la familia de Totus)/i.test(v.costSource || '')) ? 'coste' : ''
    ].filter(Boolean);
    if (reference && priceFields.length) {
      const note = 'Alta por URL · ' + priceFields.join(' y ') + ' estimados a partir de ' + reference + '.';
      if (!String(state.notes || '').includes(note)) state.notes = [state.notes, note].filter(Boolean).join('\n');
    }
    applied.push('prices');
  }
  state.importApplied = true;
  state.importAppliedId = review.import_id || null;
  state.importExistingRefs = Array.isArray(review.existing_references) ? review.existing_references : [];
  state.importRefUsed = review.ref_used || null;
  return { applied, variants: (plan.combinations || []).length, photos: Object.keys(photoIndex).length };
}
