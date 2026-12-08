// node tests/product-import-rules-qa.mjs
import assert from 'node:assert/strict';
import { buildPricePlan, normalizeVariantGroups, familyPriceTable, parseManualImpacts, canonValue, combinations, MAX_COMBINATIONS } from '../src/product-import-rules.js';
import { gtinValid, validateProductDraft, sanitizeHtml, cleanName, variantReference } from '../src/product-import-validate.js';
import { validateAiResponse, parseGeminiText, responseSchema } from '../supabase/functions/totus-product-vision/ai-contract.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };

// Producto real del catálogo (Lemon Lime Drifter Bar Salts 10ml), 06/12/2026.
const lemonLime = {
  name: 'Lemon Lime Drifter Bar Salts 10ml', current_pvp: 6.3, base_price_net: 3.206612, wholesale_price: 3.7,
  variants: [
    { attributes: { Nicotina: '10 mg' }, pvp: 5.7, cost_net: 3.2 },
    { attributes: { Nicotina: '20 mg' }, pvp: 6.3, cost_net: 3.7 }
  ]
};
const storeAttributes = [
  { group: 'Nicotina', values: ['0 mg', '10 mg', '20 mg'] },
  { group: 'Color', values: ['Negro', 'Azul', 'Rojo'] },
  { group: 'Capacidad', values: ['10 ml', '50 ml'] }
];

test('canonValue unifica formatos de valores', () => {
  assert.equal(canonValue('10 MG'), canonValue('10mg'));
  assert.equal(canonValue('10 mg/ml'), '10mg');
  assert.equal(canonValue(' Azúl '), 'azul');
});

test('impactos de la familia salen del PVP real de cada variación', () => {
  const t = familyPriceTable(lemonLime, 21);
  assert.equal(t.baseNet, 3.206612);
  assert.equal(t.impacts['nicotina|10mg'], 1.504132);
  assert.equal(t.impacts['nicotina|20mg'], 2);
});

test('variaciones: se casan con la tienda, se quita 0 mg y los grupos de un valor', () => {
  const r = normalizeVariantGroups({ 'nicotine': ['0mg', '10MG', '20 mg'], 'Tamaño': ['10 ml'] }, storeAttributes);
  assert.deepEqual(r.groups, [{ group: 'Nicotina', inStore: true, values: [{ value: '10 mg', matched: true }, { value: '20 mg', matched: true }] }]);
  assert.ok(r.warnings.some(w => w.code === 'zero_nicotine_removed'));
});

test('variaciones: avisa de grupos y valores que no existen en la tienda', () => {
  const r = normalizeVariantGroups({ Color: ['Negro', 'Verde'], Sabor: ['Fresa', 'Menta'] }, storeAttributes);
  assert.ok(r.warnings.some(w => w.code === 'value_not_in_store' && w.value === 'Verde'));
  assert.ok(r.warnings.some(w => w.code === 'group_not_in_store' && w.group === 'Sabor'));
});

test('plan sin pistas: PVP e impactos idénticos a la familia del catálogo', () => {
  const groups = normalizeVariantGroups({ Nicotina: ['10 mg', '20 mg'] }, storeAttributes).groups;
  const plan = buildPricePlan({ taxPct: 21, groups, reference: lemonLime });
  assert.deepEqual(plan.errors, []);
  assert.equal(plan.baseNet, 3.206612);
  assert.deepEqual(plan.combinations.map(c => c.priceGross), [5.7, 6.3]);
  assert.deepEqual(plan.combinations.map(c => c.costNet), [3.2, 3.7]);
  assert.deepEqual(plan.combinations.map(c => c.impactParts[0].source), ['catálogo', 'catálogo']);
});

test('plan con PVP del usuario (variación más cara) reparte bien el precio base', () => {
  const groups = normalizeVariantGroups({ Nicotina: ['10 mg', '20 mg'] }, storeAttributes).groups;
  const plan = buildPricePlan({ taxPct: 21, groups, reference: lemonLime, hints: { priceGross: 6.9 } });
  assert.deepEqual(plan.combinations.map(c => c.priceGross), [6.3, 6.9]);
});

test('impactos manuales ganan a la familia, y se suman entre grupos', () => {
  const groups = normalizeVariantGroups({ Nicotina: ['10 mg', '20 mg'], Capacidad: ['10 ml', '50 ml'] }, storeAttributes).groups;
  const plan = buildPricePlan({ taxPct: 21, groups, reference: lemonLime, hints: { variantImpacts: 'Capacidad: 50 ml: 5, 20 mg: 3' } });
  const row = plan.combinations.find(c => c.attributes.Nicotina === '20 mg' && c.attributes.Capacidad === '50 ml');
  assert.equal(row.impactNet, 8);
  const row2 = plan.combinations.find(c => c.attributes.Nicotina === '10 mg' && c.attributes.Capacidad === '10 ml');
  assert.equal(row2.impactNet, 1.504132);
});

test('la IA nunca fija dinero: sus impactos solo generan un aviso', () => {
  const groups = normalizeVariantGroups({ Nicotina: ['10 mg', '20 mg'] }, storeAttributes).groups;
  const plan = buildPricePlan({ taxPct: 21, groups, reference: lemonLime, aiImpacts: { '20 mg': 9 } });
  assert.equal(plan.combinations[1].impactNet, 2);
  assert.ok(plan.warnings.some(w => w.code === 'ai_impact_ignored'));
});

test('IVA real: con 10 % el PVP cambia en consecuencia', () => {
  const plan = buildPricePlan({ taxPct: 10, groups: [], hints: { priceGross: 11, costNet: 5 } });
  assert.equal(plan.baseNet, 10);
  assert.equal(plan.marginPct, 50);
});

test('errores bloqueantes: sin precio, margen negativo, precio negativo', () => {
  assert.ok(buildPricePlan({ taxPct: 21 }).errors.some(e => e.code === 'no_price'));
  assert.ok(buildPricePlan({ taxPct: 21, hints: { priceGross: 3, costNet: 5 } }).errors.some(e => e.code === 'negative_margin'));
  const groups = normalizeVariantGroups({ Nicotina: ['10 mg', '20 mg'] }, storeAttributes).groups;
  assert.ok(buildPricePlan({ taxPct: 21, groups, hints: { priceGross: 1, variantImpacts: '20 mg: 5' } }).errors.some(e => e.code === 'price_not_positive'));
});

test('más de 50 combinaciones: error visible, no se corta en silencio', () => {
  const many = { A: Array.from({ length: 8 }, (_, i) => 'a' + i), B: Array.from({ length: 8 }, (_, i) => 'b' + i) };
  const groups = normalizeVariantGroups(many, []).groups;
  const { total, truncated } = combinations(groups);
  assert.equal(total, 64); assert.ok(truncated);
  assert.ok(buildPricePlan({ taxPct: 21, groups, hints: { priceGross: 10 } }).errors.some(e => e.code === 'too_many_combinations'));
  assert.equal(MAX_COMBINATIONS, 50);
});

test('parseManualImpacts acepta texto y objeto', () => {
  assert.deepEqual(parseManualImpacts('Nicotina: 10 mg: 1,5; 20mg:2').byKey, { 'nicotina|10mg': 1.5 });
  assert.deepEqual(parseManualImpacts({ '20 mg': '2' }).byValue, { '20mg': 2 });
});

test('EAN: dígito de control', () => {
  assert.ok(gtinValid('8412345678905'));
  assert.ok(!gtinValid('8412345678901'));
  assert.ok(gtinValid('96385074'));
});

test('validación: caracteres de PrestaShop, SKU duplicado, referencias repetidas', () => {
  const v = validateProductDraft({ name: 'Líquido <b>', reference: 'ABC', ean: '123' },
    { existingReferences: ['abc'], variants: [{ reference: 'X1' }, { reference: 'x1' }] });
  const fields = v.errors.map(e => e.field);
  assert.ok(fields.includes('name')); assert.ok(fields.includes('reference')); assert.ok(fields.includes('ean'));
  assert.ok(fields.includes('variants.1.reference'));
});

test('referencias de variación únicas aunque los valores choquen', () => {
  const taken = new Set();
  const a = variantReference('LEMON-LIME', { Nicotina: '10 mg' }, taken);
  const b = variantReference('LEMON-LIME', { Nicotina: '10mg' }, taken);
  assert.equal(a, 'LEMON-LIME-10MG'); assert.notEqual(a, b);
});

test('HTML: solo etiquetas de texto, sin scripts ni atributos', () => {
  assert.equal(sanitizeHtml('<p onclick="x()">Hola<script>alert(1)</script> <a href="y">z</a></p>'), '<p>Hola z</p>');
  assert.equal(cleanName('Kit {Pro} #1; <nuevo>'), 'Kit Pro 1 nuevo');
});

test('respuesta de Gemini: IDs inexistentes se descartan y se avisa', () => {
  const { ai, problems } = validateAiResponse({
    name: 'Kit X', brandId: 'b-fake', defaultCategory: '12', categoryIds: ['99', '12'],
    descriptionShort: '<p>Corto</p>', description: '<p>Largo</p>', metaTitle: 'T', metaDescription: 'D',
    variantGroups: [{ group: 'Color', values: ['Negro', 'Azul'] }], variantImages: [{ value: 'Azul', photo: 7 }], weightKg: 0.05
  }, { brands: [{ id: 'b1' }], categories: [{ id: '12' }], photoCount: 2 });
  assert.equal(ai.brandId, null); assert.equal(ai.defaultCategory, '12');
  assert.deepEqual(ai.categoryIds, ['12']); assert.deepEqual(ai.variantImages, {});
  assert.ok(problems.length === 1);
});

test('texto de Gemini con bloque ```json se interpreta y el esquema es pequeño', () => {
  assert.deepEqual(parseGeminiText({ candidates: [{ content: { parts: [{ text: '```json\n{"a":1}\n```' }] } }] }), { a: 1 });
  assert.throws(() => parseGeminiText({ candidates: [{ finishReason: 'SAFETY' }] }), /SAFETY/);
  assert.ok(JSON.stringify(responseSchema()).length < 5000);
});

test('sin sesión B2B no hay coste: solo aviso con el del catálogo como sugerencia', () => {
  const groups = normalizeVariantGroups({ Nicotina: ['10 mg', '20 mg'] }, storeAttributes).groups;
  const plan = buildPricePlan({ taxPct: 21, groups, reference: lemonLime, supplier: { b2b: { account: true, loggedIn: false, reason: 'captcha' }, host: 'vaperalia.es' } });
  assert.deepEqual(plan.combinations.map(c => c.costNet), [null, null]);
  const w = plan.warnings.find(x => x.code === 'no_b2b_cost');
  assert.match(w.message, /captcha en vaperalia\.es/);
  assert.match(w.message, /3\.2 €/);
  assert.deepEqual(plan.combinations.map(c => c.priceGross), [5.7, 6.3]);
});

test('con sesión B2B el coste es el de la proveedora', () => {
  const plan = buildPricePlan({ taxPct: 21, hints: { priceGross: 6.3 }, supplier: { wholesaleNet: 3.05, b2b: { account: true, loggedIn: true } } });
  assert.equal(plan.costNet, 3.05); assert.equal(plan.costSource, 'proveedor B2B');
});

test('el PVP nunca sale del precio público de la proveedora', () => {
  const plan = buildPricePlan({ taxPct: 21, supplier: { publicPriceGross: 7.5, b2b: { account: true, loggedIn: true }, wholesaleNet: 3 } });
  assert.equal(plan.baseNet, null);
  assert.ok(plan.errors.some(e => e.code === 'no_price' && /7\.50 €/.test(e.message)));
  const withRef = buildPricePlan({ taxPct: 21, groups: normalizeVariantGroups({ Nicotina: ['10 mg', '20 mg'] }, storeAttributes).groups, reference: lemonLime, supplier: { publicPriceGross: 99 } });
  assert.deepEqual(withRef.combinations.map(c => c.priceGross), [5.7, 6.3]);
});

console.log(`\n${passed} pruebas superadas`);
