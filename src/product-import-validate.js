// Validaciones bloqueantes y avisos antes de guardar un producto creado desde
// la URL de un proveedor. Mismo código en navegador y en la Edge Function.

export const LIMITS = Object.freeze({
  name: 128, reference: 64, mpn: 40, metaTitleSeo: 70, metaTitleMax: 255,
  metaDescriptionSeo: 160, metaDescriptionMax: 512, shortIndexTitle: 128,
  slug: 128, legend: 128, descriptionShortMax: 3000, tags: 12
});

// PrestaShop (Validate::isCatalogName / isGenericName) rechaza estos caracteres.
const FORBIDDEN_NAME = /[<>;=#{}]/;

export function gtinValid(code) {
  const s = String(code ?? '').trim();
  if (!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(s)) return false;
  const digits = s.split('').map(Number);
  const check = digits.pop();
  let sum = 0;
  digits.reverse().forEach((d, i) => { sum += d * (i % 2 === 0 ? 3 : 1); });
  return (10 - (sum % 10)) % 10 === check;
}

export function cleanName(name) {
  return String(name ?? '').replace(/[<>;=#{}]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, LIMITS.name);
}

export function slugify(text) {
  return String(text ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, LIMITS.slug);
}

// HTML permitido en descripciones: etiquetas de texto sin atributos.
const ALLOWED_TAGS = new Set(['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'h2', 'h3', 'h4', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span']);
export function sanitizeHtml(html) {
  return String(html ?? '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|form|svg|math)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?([a-z][a-z0-9]*)\b[^>]*>/gi, (tag, name) => {
      const n = name.toLowerCase();
      if (!ALLOWED_TAGS.has(n)) return '';
      return tag.startsWith('</') ? `</${n}>` : (n === 'br' ? '<br>' : `<${n}>`);
    })
    .trim();
}
const textLength = html => String(html ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().length;

/**
 * @param {object} p  campos del producto (name, reference, ean, metaTitle, ...)
 * @param {{variants?:{reference?:string, ean?:string, attributesText?:string}[], existingReferences?:string[]}} ctx
 * @returns {{errors:{field:string,message:string}[], warnings:{field:string,message:string}[]}}
 */
export function validateProductDraft(p = {}, ctx = {}) {
  const errors = [];
  const warnings = [];
  const err = (field, message) => errors.push({ field, message });
  const warn = (field, message) => warnings.push({ field, message });
  const name = String(p.name ?? '').trim();
  if (!name) err('name', 'Falta el nombre.');
  if (FORBIDDEN_NAME.test(name)) err('name', 'El nombre lleva caracteres que PrestaShop rechaza: < > ; = # { }.');
  if (name.length > LIMITS.name) err('name', `El nombre supera ${LIMITS.name} caracteres.`);
  const ref = String(p.reference ?? '').trim();
  if (!ref) err('reference', 'Falta la referencia (SKU).');
  if (ref.length > LIMITS.reference) err('reference', `La referencia supera ${LIMITS.reference} caracteres.`);
  if (/[<>;={}]/.test(ref)) err('reference', 'La referencia lleva caracteres no válidos.');
  const ean = String(p.ean ?? '').trim();
  if (ean && !gtinValid(ean)) err('ean', `El EAN ${ean} no es válido (dígito de control incorrecto).`);
  const metaTitle = String(p.metaTitle ?? '');
  if (metaTitle.length > LIMITS.metaTitleMax) err('metaTitle', `El meta título supera ${LIMITS.metaTitleMax} caracteres.`);
  else if (metaTitle.length > LIMITS.metaTitleSeo) warn('metaTitle', `El meta título tiene ${metaTitle.length} caracteres; Google muestra unos ${LIMITS.metaTitleSeo}.`);
  const metaDescription = String(p.metaDescription ?? '');
  if (metaDescription.length > LIMITS.metaDescriptionMax) err('metaDescription', `La meta descripción supera ${LIMITS.metaDescriptionMax} caracteres.`);
  else if (metaDescription.length > LIMITS.metaDescriptionSeo) warn('metaDescription', `La meta descripción tiene ${metaDescription.length} caracteres; Google muestra unos ${LIMITS.metaDescriptionSeo}.`);
  if (p.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(p.slug))) err('slug', 'La URL amigable solo puede llevar minúsculas, números y guiones.');
  if (textLength(p.descriptionShort) > 800) warn('descriptionShort', 'El resumen es largo; PrestaShop recomienda menos de 800 caracteres.');
  if (/<(script|iframe|object|embed|form)\b/i.test(String(p.description ?? '') + String(p.descriptionShort ?? ''))) err('description', 'La descripción contiene etiquetas no permitidas.');

  const existing = new Set((ctx.existingReferences || []).map(r => String(r).trim().toLowerCase()).filter(Boolean));
  if (ref && existing.has(ref.toLowerCase())) err('reference', `La referencia ${ref} ya existe en tu catálogo.`);
  const variants = Array.isArray(ctx.variants) ? ctx.variants : [];
  const seen = new Map();
  variants.forEach((v, i) => {
    const label = v.attributesText || `Variación ${i + 1}`;
    const vr = String(v.reference ?? '').trim();
    if (vr) {
      const k = vr.toLowerCase();
      if (seen.has(k)) err(`variants.${i}.reference`, `${label}: la referencia ${vr} se repite con ${seen.get(k)}.`);
      else seen.set(k, label);
      if (k === ref.toLowerCase()) err(`variants.${i}.reference`, `${label}: la referencia coincide con la del producto.`);
      if (existing.has(k)) err(`variants.${i}.reference`, `${label}: la referencia ${vr} ya existe en tu catálogo.`);
      if (vr.length > LIMITS.reference) err(`variants.${i}.reference`, `${label}: la referencia supera ${LIMITS.reference} caracteres.`);
    }
    const ve = String(v.ean ?? '').trim();
    if (ve && !gtinValid(ve)) err(`variants.${i}.ean`, `${label}: el EAN ${ve} no es válido.`);
  });
  return { errors, warnings };
}

// Referencias de variación únicas y legibles: BASE-10MG, BASE-20MG...
export function variantReference(base, attributes, taken = new Set()) {
  const clean = String(base || 'PROD').toUpperCase().replace(/[^A-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  const suffix = Object.values(attributes || {}).map(v => String(v).normalize('NFKD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9.]+/g, '')).filter(Boolean).join('-') || 'V';
  const room = Math.max(8, LIMITS.reference - suffix.length - 1);
  let candidate = `${clean.slice(0, room)}-${suffix}`.slice(0, LIMITS.reference);
  let n = 2;
  while (taken.has(candidate.toLowerCase())) {
    const tail = `-${n++}`;
    candidate = `${clean.slice(0, room)}-${suffix}`.slice(0, LIMITS.reference - tail.length) + tail;
  }
  taken.add(candidate.toLowerCase());
  return candidate;
}
