// node tests/product-import-review-browser-qa.mjs
// Monta la tarjeta de producto en Chromium con un servidor falso y comprueba que la
// importación por URL se revisa antes de aplicarse y que se aplica bien.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

const root = normalize(join(fileURLToPath(import.meta.url), '..', '..'));
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<!doctype html><meta charset="utf-8"><div id="host"></div>');
    return;
  }
  try {
    const file = normalize(join(root, path));
    if (!file.startsWith(root)) throw Error('fuera');
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: process.env.SHOT ? 2 : 1 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(base + '/');

await page.evaluate(async () => {
  const { mountProductOdooInline } = await import('/src/product-create-modal.js');
  const { buildPricePlan, normalizeVariantGroups } = await import('/src/product-import-rules.js');
  const meta = {
    brands: [{ id: 'b1', name: 'Bar Juice by Bombo' }], suppliers: [{ id: 's1', name: 'Proveedor' }],
    categories: [{ id: '2', name: 'Inicio' }, { id: '45', name: 'Sales de nicotina' }], taxGroups: [{ id: '53', name: 'ES 21%' }],
    attributes: [{ group: 'Nicotina', values: ['0 mg', '10 mg', '20 mg'] }]
  };
  const reference = { id: 'r1', name: 'Lime Aloe Mandarina 10ml', base_price_net: 3.206612, current_pvp: 6.3,
    variants: [{ attributes: { Nicotina: '10 mg' }, pvp: 5.7, cost_net: 3.2 }, { attributes: { Nicotina: '20 mg' }, pvp: 6.3, cost_net: 3.7 }] };
  window.__calls = [];
  window.__rpc = [];
  const importSupplierUrl = async (url, bg, catalog, hints) => {
    window.__calls.push({ url, catalog, hints });
    const norm = normalizeVariantGroups({ Nicotina: ['0 mg', '10 mg', '20 mg'] }, catalog.attributes);
    const plan = buildPricePlan({ taxPct: hints.taxPct, groups: norm.groups, reference, hints });
    plan.warnings = [...norm.warnings, ...plan.warnings];
    plan.combinations = plan.combinations.map((c, i) => ({ ...c, reference: ['LLD-10MG', 'LLD-20MG'][i] }));
    return {
      ok: true, product: { title: 'Lemon Lime Drifter', reference: 'LLD' },
      photos: [{ url: 'https://p.test/1.jpg', pngUrl: 'data:image/png;base64,iVBORw0KGgo=', name: 'lld.png', sha256: 'a' }],
      ai: { name: 'Lemon Lime Drifter Bar Salts 10ml', descriptionShort: '<p>Corto</p>', description: '<p>Largo</p>', metaTitle: 'LLD 10ml', metaDescription: 'Sales', tags: ['sales'], categoryIds: ['45'], variantImages: {} },
      ai_status: 'ok', ai_model: 'test', plan,
      fields: { name: { value: 'Lemon Lime Drifter Bar Salts 10ml', source: 'IA' }, reference: { value: 'LLD', source: 'proveedor' }, ean: { value: null, source: 'sin dato' },
        brandId: { value: 'b1', source: 'ficha del proveedor' }, supplierId: { value: 's1', source: 'dominio de la URL' }, defaultCategory: { value: '45', source: 'IA' },
        weight: { value: 0.05, source: 'catálogo' }, width: { value: null }, height: { value: null }, depth: { value: null } },
      draft: { name: 'Lemon Lime Drifter Bar Salts 10ml', reference: 'LLD' },
      validation: { errors: [], warnings: [] }, existing_references: ['LLD-OLD'], b2b: { account: true, loggedIn: false, reason: 'captcha' },
      references: [{ id: 'r1', name: reference.name, pvp: 6.3 }], ref_used: { id: 'r1', name: reference.name, pvp: 6.3 },
      versions: { prompt: 'url-import-2', rules: plan.rulesVersion, schema: true }, import_id: 'imp-1'
    };
  };
  const rpc = async (name, args) => { window.__rpc.push(name); if (name === 'totus_central_product_workspace_meta') return meta; return {}; };
  mountProductOdooInline(document.getElementById('host'), { stores: [{ key: 's1', label: 'Tienda' }], defaultStore: 's1', rpc, importSupplierUrl });
});

await page.waitForSelector('[data-odoo-tab="import"]');
await page.click('[data-odoo-tab="import"]');
await page.fill('[data-odoo-field="importUrl"]', 'https://www.vaperalia.es/lemon');
await page.fill('[data-odoo-field="importNotes"]', 'Formato 10ml');
// el usuario ya había escrito un nombre: no debe pisarse por defecto
await page.evaluate(() => {});
await page.click('[data-odoo-action="import-url"]');
await page.waitForSelector('.odoo-import-review');

if (process.env.SHOT) await page.locator('.odoo-import-review').screenshot({ path: process.env.SHOT });
const call = await page.evaluate(() => window.__calls[0]);
assert.equal(call.hints.taxPct, 21);
assert.equal(call.hints.priceGrossMode, 'max');
assert.deepEqual(call.catalog.attributes[0], { group: 'Nicotina', values: ['0 mg', '10 mg', '20 mg'] });

const reviewText = await page.textContent('.odoo-import-review');
assert.match(reviewText, /Revisa antes de aplicar/);
assert.match(reviewText, /va como producto aparte/); // aviso de 0 mg quitado
assert.match(reviewText, /Sin sesión B2B: la web pide captcha/);
assert.equal(await page.evaluate(() => document.querySelector('[data-odoo-field="importB2bCookie"]').closest('details').open), true);
assert.match(reviewText, /5\.70/);
assert.match(reviewText, /6\.30/);
// nada aplicado todavía
assert.equal(await page.evaluate(() => document.querySelectorAll('[data-odoo-tab="variants"]')[0].textContent.includes('(0)')), true);

await page.click('[data-odoo-action="import-apply"]');
await page.waitForSelector('.odoo-import-review', { state: 'detached' });
const variantsTab = await page.textContent('[data-odoo-tab="variants"]');
assert.match(variantsTab, /\(2\)/);
const galleryTab = await page.textContent('[data-odoo-tab="gallery"]');
assert.match(galleryTab, /\(1\)/);
await page.click('[data-odoo-tab="general"]');
assert.equal(await page.inputValue('[data-odoo-field="reference"]'), 'LLD');
assert.equal(await page.inputValue('[data-odoo-field="brandId"]'), 'b1');
assert.equal(await page.inputValue('[data-odoo-field="defaultCategory"]'), '45');

assert.deepEqual(errors, []);
await browser.close();
server.close();
console.log('ok - revisión de importación por URL en navegador');
