import {grossFromNet,marginPercent,netFromGross} from './calculations.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';

// Reglas deterministas para el alta de productos desde la URL de un proveedor.
// La IA extrae datos y redacta textos; el dinero (precio base, impactos por
// variación, coste y márgenes) se calcula aquí, siempre igual para los mismos
// datos. Se usa en la Edge Function totus-product-vision y en el navegador.

export const RULES_VERSION = 'import-rules-1';
export const MAX_COMBINATIONS = 50;
export const DEFAULT_TAX_PCT = 21;

const round = (value, digits = 6) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  const f = 10 ** digits;
  return Math.round((n + Number.EPSILON) * f) / f;
};
export const round2 = value => round(value, 2);

export function importMarginPct(net, cost) {
  return net > 0 && cost > 0 ? round2(marginPercent(net,cost)) : null;
}
export const num = value => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(typeof value === 'string' ? value.replace(',', '.').replace(/[^\d.+-]/g, '') : value);
  return Number.isFinite(n) ? n : null;
};
const positive = value => {
  const n = num(value);
  return n !== null && n > 0 ? n : null;
};

// "10mg", "10 MG", "10 mg/ml" -> "10mg"; "Azul " -> "azul".
export function canonValue(value) {
  return String(value ?? '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/(\d)[.,](\d)/g, '$1.$2')
    .replace(/\s*mg\s*\/\s*ml\b/g, 'mg')
    .replace(/\s+/g, '')
    .trim();
}
const groupSynonyms = [
  ['nicotina', 'nicotine', 'nic', 'concentracion', 'concentraciondenicotina', 'mg', 'nicotinamg', 'graduacion'],
  ['color', 'colour', 'colores', 'acabado'],
  ['capacidad', 'volumen', 'tamano', 'size', 'formato', 'ml'],
  ['sabor', 'sabores', 'flavor', 'flavour', 'aroma'],
  ['resistencia', 'ohm', 'ohmios', 'resistance', 'coil']
];
export function canonGroup(name) {
  const c = canonValue(name).replace(/[^a-z0-9]/g, '');
  const hit = groupSynonyms.find(list => list.includes(c));
  return hit ? hit[0] : c;
}
export const isNicotineGroup = name => canonGroup(name) === 'nicotina';
const isZeroNicotine = value => /^0+(?:[.,]0+)?(?:mg)?$/.test(canonValue(value));

// ---------------------------------------------------------------------------
// 1. Variaciones: limpiar, filtrar y casar con los atributos reales de la tienda
// ---------------------------------------------------------------------------

/**
 * @param {Record<string,string[]>} detected  grupos detectados {"Nicotina": ["10 mg","20 mg"]}
 * @param {{group:string, values:string[]}[]} storeAttributes  atributos de PrestaShop de la tienda
 * @param {{zeroNicotineSeparate?:boolean, familyValues?:Set<string>|null, keepObservedColor?:boolean}} options
 */
export function normalizeVariantGroups(detected, storeAttributes = [], options = {}) {
  const zeroNicotineSeparate = options.zeroNicotineSeparate !== false;
  const familyValues = options.familyValues instanceof Set && options.familyValues.size ? options.familyValues : null;
  const warnings = [];
  const groups = [];
  const seenGroups = new Set();
  for (const [rawGroup, rawValues] of Object.entries(detected && typeof detected === 'object' ? detected : {})) {
    if (!Array.isArray(rawValues)) continue;
    const store = (storeAttributes || []).find(g => canonGroup(g?.group) === canonGroup(rawGroup)) || null;
    const groupName = store ? String(store.group) : String(rawGroup).trim();
    const key = canonGroup(groupName);
    if (!groupName || seenGroups.has(key)) continue;
    let values = [];
    const seenValues = new Set();
    for (const raw of rawValues) {
      const text = String(raw ?? '').trim();
      const c = canonValue(text);
      if (!c || seenValues.has(c)) continue;
      seenValues.add(c);
      const storeValue = store ? (store.values || []).find(v => canonValue(v) === c) : null;
      values.push({ value: storeValue ?? text, matched: Boolean(storeValue), canon: c });
    }
    if (isNicotineGroup(groupName)) {
      if (zeroNicotineSeparate && values.some(v => isZeroNicotine(v.value)) && values.some(v => !isZeroNicotine(v.value))) {
        values = values.filter(v => !isZeroNicotine(v.value));
        warnings.push({ code: 'zero_nicotine_removed', group: groupName, message: `Se ha quitado "0 mg" de ${groupName}: va como producto aparte.` });
      }
      if (familyValues) {
        const inFamily = values.filter(v => familyValues.has(v.canon));
        const outside = values.filter(v => !familyValues.has(v.canon));
        if (inFamily.length && outside.length) {
          warnings.push({ code: 'values_outside_family', group: groupName, message: `Valores adicionales respecto a la referencia del catálogo: ${outside.map(v => v.value).join(', ')}.` });
        }
      }
    }
    if (values.length < 2 && !(values.length === 1 && key === canonGroup('Color') && options.keepObservedColor)) continue;
    if (!store && (storeAttributes || []).length) {
      warnings.push({ code: 'group_not_in_store', group: groupName, message: `El grupo "${groupName}" no existe en los atributos de la tienda: créalo o elige uno existente antes de publicar.` });
    }
    for (const v of values) {
      if (store && !v.matched) warnings.push({ code: 'value_not_in_store', group: groupName, value: v.value, message: `El valor "${v.value}" no existe en ${groupName} de la tienda.` });
    }
    seenGroups.add(key);
    groups.push({ group: groupName, inStore: Boolean(store), values: values.map(({ value, matched }) => ({ value, matched })) });
  }
  return { groups, warnings };
}

export function combinations(groups, limit = MAX_COMBINATIONS) {
  let combos = [{}];
  for (const g of groups) {
    const next = [];
    for (const base of combos) for (const v of g.values) next.push({ ...base, [g.group]: v.value });
    combos = next;
  }
  const total = groups.length ? combos.length : 0;
  return { combos: groups.length ? combos.slice(0, limit) : [], total, truncated: total > limit };
}

// ---------------------------------------------------------------------------
// 2. Precios de la familia (productos de referencia de nuestro catálogo)
// ---------------------------------------------------------------------------

const impactKey = (group, value) => `${canonGroup(group)}|${canonValue(value)}`;

/**
 * Deduce el precio base neto y el impacto neto por (grupo, valor) de un producto
 * de referencia, a partir del PVP real de cada variación.
 * @param {{base_price_net?:number, current_pvp?:number, variants?:{attributes:object, pvp?:number, cost_net?:number, priceImpact?:number}[]}} ref
 */
export function familyPriceTable(ref, taxPct = DEFAULT_TAX_PCT) {
  const vat = num(taxPct) ?? DEFAULT_TAX_PCT;
  const variants = (ref?.variants || []).filter(v => v?.attributes && typeof v.attributes === 'object' && Object.keys(v.attributes).length);
  const nets = variants.map(v => {
    const pvp = positive(v.pvp);
    return pvp ? netFromGross(pvp,vat) : null;
  });
  let base = positive(ref?.base_price_net);
  if (!base && nets.some(n => n)) base = Math.min(...nets.filter(Boolean));
  if (!base && positive(ref?.current_pvp)) base = netFromGross(positive(ref.current_pvp),vat);
  const impacts = {};
  const costs = {};
  const single = variants.every(v => Object.keys(v.attributes).length === 1);
  variants.forEach((v, i) => {
    let impact = null;
    if (nets[i] && base) impact = nets[i] - base;
    else if (num(v.priceImpact) !== null) impact = num(v.priceImpact);
    const entries = Object.entries(v.attributes);
    if (single && impact !== null) {
      const [g, val] = entries[0];
      impacts[impactKey(g, val)] = round(Math.abs(impact) < 0.000001 ? 0 : impact);
    }
    if (positive(v.cost_net)) costs[entries.map(([g, val]) => impactKey(g, val)).sort().join('&')] = positive(v.cost_net);
  });
  if (!single && base) {
    // Varios grupos: el impacto de cada valor es el mínimo observado con ese valor
    // (aproximación; se marca para revisión).
    variants.forEach((v, i) => {
      if (!nets[i]) return;
      for (const [g, val] of Object.entries(v.attributes)) {
        const k = impactKey(g, val);
        const imp = round(nets[i] - base);
        impacts[k] = k in impacts ? Math.min(impacts[k], imp) : imp;
      }
    });
  }
  const values = new Set(variants.flatMap(v => Object.values(v.attributes).map(canonValue)));
  return { baseNet: base || null, impacts, costs, values, approximate: !single, referenceName: ref?.name || '' };
}

// "Nicotina: 10 mg: 1.5", "10 mg: 1.5" o {"10 mg": 1.5} -> impactos manuales
export function parseManualImpacts(input) {
  const out = { byKey: {}, byValue: {} };
  const add = (rawKey, rawVal) => {
    const amount = num(rawVal);
    if (amount === null) return;
    const parts = String(rawKey).split(':').map(s => s.trim()).filter(Boolean);
    if (parts.length >= 2) out.byKey[impactKey(parts[0], parts.slice(1).join(':'))] = round(amount);
    else if (parts.length === 1) out.byValue[canonValue(parts[0])] = round(amount);
  };
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    for (const [k, v] of Object.entries(input)) add(k, v);
    return out;
  }
  // "1,5" es un decimal: solo separa una coma que no vaya seguida de cifra.
  for (const part of String(input || '').split(/;|\n|,(?!\d)/)) {
    const idx = part.lastIndexOf(':');
    if (idx > 0) add(part.slice(0, idx), part.slice(idx + 1));
  }
  return out;
}

// ---------------------------------------------------------------------------
// 3. Plan de precios completo
// ---------------------------------------------------------------------------

/**
 * @param {object} input
 * @param {number} input.taxPct  IVA del grupo de impuestos elegido
 * @param {{group:string, values:{value:string}[]}[]} input.groups  salida de normalizeVariantGroups
 * @param {object|null} input.reference  mejor producto de referencia (ver familyPriceTable)
 * @param {{costNet?:number, priceGross?:number, priceGrossMode?:'max'|'base', variantImpacts?:string|object, minMarginPct?:number}} input.hints
 * @param {{publicPriceGross?:number|null, wholesaleNet?:number|null}} input.supplier
 * @param {Record<string,number>|null} input.familyImpacts  impactos agregados de la familia en el catálogo
 * @param {Record<string,number>|null} input.aiImpacts  solo informativo: nunca fija dinero
 */
export function isTenMlEliquid(productContext = {}) {
  const title = String(productContext?.name || productContext?.title || '').trim();
  const cat = String(productContext?.category || '').trim();
  const desc = String(productContext?.description || '').trim();
  const primary = `${title} ${cat}`.trim();
  const full = `${primary} ${desc}`.trim();
  if (!full) return false;
  if (/\b(?:longfill|pod\s*kit|kit\s*pod|resistencia|coil|cartucho|bater[ií]a|cargador|atomizador|claromizador|drip|pyrex)\b/i.test(primary)) return false;
  if (/\b(?:base\s+(?:neutra|pg|vg|propilenglicol|glicerina)|solo\s+(?:pg|vg)|propilenglicol\s+puro|glicerina\s+(?:vegetal\s+)?pura)\b/i.test(full)) return false;
  if (/\b\d+\s*ml\s*\/\s*\d+\s*ml\b/i.test(primary)) return false;
  const hasOtherMlInTitle = /\b(?!10\s*ml\b)\d+\s*ml\b/i.test(title);
  if (hasOtherMlInTitle) return false;
  return /\b10\s*ml\b/i.test(primary) || (!/\b\d+\s*ml\b/i.test(primary) && /\b10\s*ml\b/i.test(desc));
}

export function vapingTaxGrossForNicotine(value, productContext = {}) {
  if (!isTenMlEliquid(productContext)) return 0;
  const raw = String(value || '').trim().toLowerCase().replace(',', '.');
  const m = raw.match(/^(\d+(?:\.\d+)?)\s*(?:mg(?:\/ml)?)?$/);
  if (!m) return 0;
  const mg = Number(m[1]);
  if (!Number.isFinite(mg) || mg < 0 || mg > 20) return 0;
  return mg <= 15 ? 1.5 : 2;
}

export function buildPricePlan({ taxPct, groups = [], observedCombinations = null, requireObservedCombinations = false, reference = null, hints = {}, supplier = {}, familyImpacts = null, aiImpacts = null, productContext = null } = {}) {
  const tax = num(taxPct) ?? DEFAULT_TAX_PCT;
  const errors = [];
  const warnings = [];
  if (num(taxPct) === null) warnings.push({ code: 'tax_default', message: `No se ha indicado el IVA; se usa el ${DEFAULT_TAX_PCT} %.` });
  const family = reference ? familyPriceTable(reference, tax) : null;
  if (family?.approximate) warnings.push({ code: 'family_multi_group', message: `La referencia "${family.referenceName}" combina varios grupos: los impactos son aproximados, revísalos.` });
  const manual = parseManualImpacts(hints?.variantImpacts);
  const observedCosts = new Map();
  const observedImpacts = new Map();
  const combinationKey = attrs => Object.entries(attrs).map(([g,v]) => impactKey(g,v)).sort().join('&');
  let combos = [];
  let total = 0;
  let truncated = false;
  if (Array.isArray(observedCombinations) && observedCombinations.length > 0) {
    const seen = new Set();
    const deduped = [];
    for (const oc of observedCombinations) {
      const attrs = oc?.attributes && typeof oc.attributes === 'object' ? oc.attributes : oc;
      if (!attrs || typeof attrs !== 'object' || !Object.keys(attrs).length) continue;
      const key = Object.entries(attrs).map(([g, v]) => impactKey(g, v)).sort().join('&');
      if (supplier.b2b?.loggedIn && positive(oc?.costNet)) observedCosts.set(key,positive(oc.costNet));
      if (num(oc?.impactNet)!==null) observedImpacts.set(key,num(oc.impactNet));
      if (!key || seen.has(key)) continue;
      seen.add(key);
      deduped.push(attrs);
    }
    total = deduped.length;
    truncated = total > 100;
    combos = deduped.slice(0, 100);
  } else if (requireObservedCombinations && groups.filter(g => (g?.values?.length || 0) > 1).length > 1) {
    // Solo hay ambigüedad cuando dos o más grupos tienen varios valores: un grupo de un único valor
    // (p. ej. el color observado en Eciglogistica) no inventa combinaciones al cruzarlo con otro.
    errors.push({ code: 'unverified_cartesian_combinations', message: 'La ficha tiene varios grupos de variación pero el proveedor no expone las combinaciones reales: no se generan combinaciones inventadas.' });
  } else {
    ({ combos, total, truncated } = combinations(groups));
  }
  if (truncated) errors.push({ code: 'too_many_combinations', message: `Salen ${total} combinaciones y se han incorporado ${combos.length}.` });

  const cleanImpact=v=>{const n=num(v);return n!==null&&Math.abs(n)>=0.01?round(n):0;};
  const famImpacts = {};
  if (familyImpacts && typeof familyImpacts === 'object') {
    for (const [rawKey, rawVal] of Object.entries(familyImpacts)) {
      if (num(rawVal) === null) continue;
      const amt = cleanImpact(rawVal);
      const rawNorm = String(rawKey).trim().toLowerCase();
      if (rawNorm) famImpacts[rawNorm] = amt;
      const c = canonValue(rawKey);
      if (c) famImpacts[c] = amt;
    }
  }
  const taxCtx = productContext || (reference?.name ? { name: reference.name } : {});
  const impactFor = (group, value) => {
    const k = impactKey(group, value);
    if (k in manual.byKey) return { amount: manual.byKey[k], source: 'usuario' };
    const c = canonValue(value);
    if (c in manual.byValue) return { amount: manual.byValue[c], source: 'usuario' };
    if (family && k in family.impacts) { const amt=cleanImpact(family.impacts[k]); if (amt!==0) return { amount: amt, source: 'catálogo' }; }
    if (k in famImpacts) return { amount: famImpacts[k], source: 'familia' };
    if (c in famImpacts) return { amount: famImpacts[c], source: 'familia' };
    if (isNicotineGroup(group)) {
      if (family && isTenMlEliquid(taxCtx)) {
        const m = String(value || '').trim().replace(',', '.').match(/^(\d+(?:\.\d+)?)\s*(?:mg(?:\/ml)?)?$/i);
        const mg = m ? Number(m[1]) : NaN;
        if (Number.isFinite(mg) && mg > 0 && mg <= 15) {
          const siblingKey = Object.keys(family.impacts).find(fk => {
            const [fg, fv] = fk.split('|');
            if (fg !== canonGroup(group)) return false;
            const fm = String(fv || '').match(/^(\d+(?:\.\d+)?)(?:mg)?$/i);
            const fmg = fm ? Number(fm[1]) : NaN;
            return Number.isFinite(fmg) && fmg > 0 && fmg <= 15 && cleanImpact(family.impacts[fk]) !== 0;
          });
          if (siblingKey) return { amount: cleanImpact(family.impacts[siblingKey]), source: 'catálogo' };
        }
      }
      const grossTax = vapingTaxGrossForNicotine(value, taxCtx);
      if (grossTax > 0) return { amount: round(netFromGross(grossTax, tax)), source: 'impuesto vapeo 10 ml' };
    }
    return { amount: 0, source: 'sin impacto' };
  };
  const rows = combos.map(attrs => {
    const observed=observedImpacts.get(combinationKey(attrs));
    const manualOverride=Object.entries(attrs).some(([g,v])=>impactKey(g,v) in manual.byKey||canonValue(v) in manual.byValue);
    if(observed!==undefined&&!manualOverride){const cleanObs=cleanImpact(observed);if(cleanObs!==0)return {attributes:attrs,impactNet:cleanObs,impactParts:[{value:Object.values(attrs).join(' · '),amount:cleanObs,source:'proveedor'}]};}
    const parts = Object.entries(attrs).map(([g, v]) => ({ group: g, value: v, ...impactFor(g, v) }));
    return { attributes: attrs, impactNet: round(parts.reduce((s, p) => s + p.amount, 0)), impactParts: parts };
  });
  const maxImpact = rows.length ? Math.max(0, ...rows.map(r => r.impactNet)) : 0;

  // Precio base neto
  let baseNet = null;
  let baseSource = '';
  const userGross = positive(hints?.priceGross);
  const mode = hints?.priceGrossMode === 'base' ? 'base' : 'max';
  if (userGross) {
    baseNet = netFromGross(userGross,tax) - (mode === 'max' ? maxImpact : 0);
    baseSource = mode === 'max' ? 'usuario (PVP de la variación más cara)' : 'usuario (PVP base)';
  } else if (family?.baseNet) {
    const catalogGross = positive(reference?.current_pvp);
    baseNet = !rows.length && !(reference?.variants || []).length && catalogGross ? netFromGross(catalogGross,tax) : family.baseNet;
    baseSource = `catálogo (${family.referenceName})`;
  }
  // Regla de Diego (08/12): el PVP sale SIEMPRE del catálogo de la tienda de destino (o lo pone el usuario).
  // El precio público de la proveedora nunca se usa como PVP; como mucho se muestra como dato.
  if (baseNet === null) {
    const pub = positive(supplier?.publicPriceGross);
    errors.push({ code: 'no_price', message: `No hay producto equivalente en el catálogo de esta tienda: indica el PVP o elige un producto de referencia.${pub ? ` (La proveedora lo anuncia a ${pub.toFixed(2)} € con IVA; solo como dato.)` : ''}` });
  }
  else if (baseNet <= 0) errors.push({ code: 'price_not_positive', message: 'El precio base sale negativo o cero con esos impactos. Revisa el PVP o los impactos.' });

  // Coste neto (sin IVA). Regla acordada con Diego (08/12): sin sesión B2B confirmada
  // en la proveedora no se pone coste; el del catálogo solo se sugiere en un aviso.
  const b2bKnown = supplier && typeof supplier.b2b === 'object' && supplier.b2b !== null;
  const catalogCostAllowed = !b2bKnown || Boolean(supplier.b2b.loggedIn);
  const suffix = catalogCostAllowed ? '' : ' · sin sesión B2B';
  const catalogCostFor = attrs => {
    if (!family) return { amount: null, source: 'sin coste' };
    const key = Object.entries(attrs).map(([g, v]) => impactKey(g, v)).sort().join('&');
    if (key && family.costs[key]) return { amount: family.costs[key], source: `Deducido de la familia de Totus (misma variación${suffix})` };
    const any = Object.values(family.costs);
    if (positive(reference?.wholesale_price)) return { amount: positive(reference.wholesale_price), source: `Deducido de la familia de Totus (referencia${suffix})` };
    if (any.length) return { amount: Math.max(...any), source: `Deducido de la familia de Totus (referencia${suffix})` };
    return { amount: null, source: 'sin coste' };
  };
  const costFor = attrs => {
    if (positive(hints?.costNet)) return { amount: positive(hints.costNet), source: 'usuario' };
    if (observedCosts.has(combinationKey(attrs))) return { amount: observedCosts.get(combinationKey(attrs)), source: 'proveedor B2B (variación)' };
    if (positive(supplier?.browserNet)) return { amount: positive(supplier.browserNet), source: 'sesión del navegador' };
    if (positive(supplier?.wholesaleNet)) return { amount: positive(supplier.wholesaleNet), source: 'proveedor B2B' };
    return catalogCostFor(attrs);
  };
  const minMargin = num(hints?.minMarginPct) ?? 0;
  const priced = rows.map(r => {
    const priceNet = baseNet === null ? null : baseNet + r.impactNet;
    const cost = costFor(r.attributes);
    const marginPct = importMarginPct(priceNet, cost.amount);
    return {
      ...r,
      priceNet: priceNet === null ? null : round(priceNet),
      priceGross: priceNet === null ? null : round2(grossFromNet(priceNet,tax)),
      costNet: cost.amount === null ? null : round2(cost.amount),
      costSource: cost.source,
      marginPct
    };
  });
  for (const r of priced) {
    const label = Object.entries(r.attributes).map(([g, v]) => `${g} ${v}`).join(', ');
    if (r.priceNet !== null && r.priceNet <= 0) errors.push({ code: 'combination_price_not_positive', message: `${label}: el precio sale negativo o cero.` });
    if (r.marginPct !== null && r.marginPct < 0) errors.push({ code: 'negative_margin', message: `${label}: el PVP queda por debajo del coste.` });
    else if (r.marginPct !== null && r.marginPct < minMargin) warnings.push({ code: 'low_margin', message: `${label}: margen ${r.marginPct} %, por debajo del mínimo ${minMargin} %.` });
  }
  const simpleCost = costFor({});
  if (b2bKnown && supplier.b2b.loggedIn && supplier.b2b.priceUncertain && positive(supplier?.wholesaleNet) && !positive(hints?.costNet)) {
    warnings.push({ code: 'b2b_price_uncertain', message: `Revisa el coste: la web no indica si el precio de mayorista (${round2(supplier.wholesaleNet)} €) lleva IVA; se ha tomado como neto.` });
  }
  if (!catalogCostAllowed && !positive(hints?.costNet) && !positive(supplier?.browserNet) && !positive(supplier?.wholesaleNet)) {
    const suggestion = catalogCostFor(priced[0]?.attributes || {});
    const why = { captcha: 'la web pide captcha', auth_failed: 'el usuario o la contraseña no entran', no_account: 'no hay acceso B2B guardado en Zona IA', not_confirmed: 'no se pudo confirmar la sesión', catalog_mode: 'la web está en modo catálogo', no_login_form: 'no se encontró el formulario de acceso' }[supplier.b2b.reason] || 'sin sesión B2B';
    warnings.push({ code: 'no_b2b_cost', message: suggestion.amount ? `Coste tomado del catálogo (${round2(suggestion.amount)} €): ${why}${supplier.host ? ` en ${supplier.host}` : ''}.` : `Coste vacío: ${why}${supplier.host ? ` en ${supplier.host}` : ''}. Indícalo a mano.` });
  }
  const simple = !priced.length;
  const simpleMargin = simple ? importMarginPct(baseNet, simpleCost.amount) : null;
  if (simple && simpleMargin !== null && simpleMargin < 0) errors.push({ code: 'negative_margin', message: 'El PVP queda por debajo del coste.' });
  if (!simpleCost.amount && simple && catalogCostAllowed) warnings.push({ code: 'no_cost', message: 'No hay coste neto: indícalo para controlar el margen.' });

  // Impactos que proponía la IA y que no coinciden con los aplicados (solo aviso)
  if (aiImpacts && typeof aiImpacts === 'object') {
    for (const [value, amount] of Object.entries(aiImpacts)) {
      const used = priced.flatMap(r => r.impactParts).find(p => canonValue(p.value) === canonValue(value));
      if (used && num(amount) !== null && Math.abs(num(amount) - used.amount) > 0.01) {
        warnings.push({ code: 'ai_impact_ignored', message: `La IA proponía ${num(amount)} € para "${value}"; se usa ${used.amount} € (${used.source}).` });
      }
    }
  }
  return {
    rulesVersion: RULES_VERSION,
    taxPct: tax,
    priceGrossMode: mode,
    baseNet: baseNet === null ? null : round(baseNet),
    baseGross: baseNet === null ? null : round2(grossFromNet(baseNet,tax)),
    baseSource,
    costNet: simpleCost.amount === null ? null : round2(simpleCost.amount),
    costSource: simpleCost.source,
    marginPct: simple ? simpleMargin : null,
    combinations: priced,
    totalCombinations: total,
    reference: family ? { name: family.referenceName, approximate: family.approximate } : null,
    b2b: b2bKnown ? supplier.b2b : null,
    errors,
    warnings
  };
}
