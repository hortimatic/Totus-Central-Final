import { createClient } from 'npm:@supabase/supabase-js@2.118.0';
import { withApplicationCors } from '../../../src/application-cors.js';
import { createStockReceiptService } from '../../../src/stock-receipt-service.js';
import { safeEndpoint, connectionHeaders, boundedJson } from '../totus-connections/transport.js';

const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': 'https://hortimatic.github.io',
  'Access-Control-Allow-Headers': 'authorization,apikey,x-client-info,content-type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store'
};
const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: CORS_HEADERS });
const need = (ok, code) => { if (!ok) throw Error(code); };
const check = res => {
  if (res?.error) throw Error(/^[A-Z0-9_]{3,80}$/.test(res.error.message || '') ? res.error.message : 'STOCK_STORAGE_ERROR');
  return res.data;
};

async function callPrestashop(connection, resource, method = 'GET', params = {}, body = null) {
  const base = connection.endpoint.replace(/\/$/, '') + '/' + resource;
  const url = new URL(base);
  url.searchParams.set('output_format', 'JSON');
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const target = await safeEndpoint(url.href);
  const cleanConnection = typeof connection.secret === 'string'
    ? { ...connection, secret: connection.secret.trim() }
    : connection;
  const headers = { ...connectionHeaders(cleanConnection), ...(body ? { 'Content-Type': 'application/json' } : {}) };
  const res = await fetch(target.href, {
    method,
    headers,
    ...(body ? { body } : {}),
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(25000)
  });
  if (!res.ok) {
    console.error('callPrestashop failed:', resource, res.status);
    await res.body?.cancel();
    throw Error('STOCK_STORE_UNAVAILABLE');
  }
  return boundedJson(res, 4194304);
}

function normalizeReceiptPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return payload;
  const lines = Array.isArray(payload.lines)
    ? payload.lines.map(row => {
        if (!row || typeof row !== 'object') return row;
        if (Number.isSafeInteger(row.productId) && typeof row.label === 'string') return row;
        const [rawProduct, rawAttr = 0] = String(row.productId ?? '').split(':');
        const productId = Number(rawProduct);
        const attributeId = Number.isSafeInteger(row.attributeId) ? row.attributeId : Number(rawAttr || 0);
        return {
          productId,
          attributeId,
          quantity: Number(row.quantity),
          label: String(row.label ?? row.name ?? '')
        };
      })
    : payload.lines;
  return { reason: payload.reason, lines };
}

export async function handleStockRequest(req, { factory = createClient, env = Deno.env } = {}) {
  if (req.method === 'OPTIONS') return jsonResponse({});
  if (req.method !== 'POST') return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405);
  try {
    const body = await req.json();
    const action = body?.action;
    need(typeof action === 'string' && [
      'context', 'catalogue', 'categories',
      'stock-receipts', 'stock-receipt-create', 'stock-receipt-get', 'stock-receipt-step', 'stock-receipt-cancel'
    ].includes(action), 'STOCK_ACTION_INVALID');

    const url = env.get('SUPABASE_URL') || '';
    const key = JSON.parse(env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}').default || env.get('SUPABASE_ANON_KEY') || '';
    const secret = JSON.parse(env.get('SUPABASE_SECRET_KEYS') || '{}').default || env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const bearer = req.headers.get('authorization');
    need(bearer?.startsWith('Bearer '), 'STOCK_AUTH_REQUIRED');

    const scoped = factory(url, key, {
      global: { headers: { Authorization: bearer } },
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: authData, error: authErr } = await scoped.auth.getUser(bearer.slice(7));
    const user = authData?.user;
    need(!authErr && user?.id, 'STOCK_AUTH_REQUIRED');

    const access = check(await scoped.rpc('totus_my_access'));
    const perms = Array.isArray(access?.permissions) ? access.permissions : [];
    const canView = access?.role === 'admin' || perms.some(p => p.module === 'productos' && p.can_view);
    const canEdit = access?.role === 'admin' || perms.some(p => p.module === 'productos' && p.can_edit);
    need(canView, 'STOCK_FORBIDDEN');

    const admin = factory(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    const websiteContext = check(await scoped.rpc('totus_websites', { p_action: 'list', p_data: {} }));
    const websiteList = Array.isArray(websiteContext?.websites)
      ? websiteContext.websites
      : (Array.isArray(websiteContext) ? websiteContext : []);
    const activeStores = websiteList
      .filter(w => w.status === 'active' && w.business_id && w.connection_id)
      .map(w => ({
        id: w.business_id,
        name: w.business_name || w.name || w.origin,
        websiteKey: w.key,
        connectionId: w.connection_id,
        shopId: Number(w.shop_id || 1),
        origin: w.origin
      }));

    if (action === 'context') {
      return jsonResponse({ stores: activeStores, canView, canEdit });
    }

    const storeId = body?.storeId;
    need(uuidRe.test(String(storeId || '')), 'STOCK_STORE_REQUIRED');
    const store = activeStores.find(s => s.id === storeId);
    need(store, 'STOCK_STORE_FORBIDDEN');

    const psContext = check(await scoped.rpc('totus_prestashop_context', {}));
    const connMeta = (Array.isArray(psContext?.connections) ? psContext.connections : []).find(c => c.id === store.connectionId);
    need(
      connMeta
        && connMeta.enabled === true
        && connMeta.real_data_authorized === true
        && Number.isFinite(Number(connMeta.revision))
        && Number(connMeta.verified_revision) === Number(connMeta.revision),
      'STOCK_CONNECTION_INVALID'
    );
    const connection = check(await admin.rpc('totus_api_server', { p_id: store.connectionId, p_revision: Number(connMeta.revision) }));
    need(connection?.protocol === 'prestashop', 'STOCK_CONNECTION_INVALID');

    let profile = null;
    if (['categories', 'catalogue', 'stock-receipt-step'].includes(action)) {
      profile = await callPrestashop(connection, 'totus_tpv_profile', 'GET', { id_shop: store.shopId });
      need(profile?.verified === true && uuidRe.test(String(profile.installation_id || '')), 'STOCK_PROFILE_INVALID');
    }

    if (action === 'categories') {
      const catData = await callPrestashop(connection, 'totus_tpv_catalogue', 'GET', {
        id_shop: store.shopId,
        categories_only: '1'
      });
      const categories = catData?.categories || catData?.items || [];
      console.info('stock categories:', { storeId: store.id, count: categories.length });
      return jsonResponse({ categories });
    }

    if (action === 'catalogue') {
      const page = Math.max(0, Number(body.page) || 0);
      const pageSize = Math.min(50, Math.max(1, Number(body.pageSize) || 20));
      const catId = Number(body.categoryId) || 0;
      const prodId = Number(body.productId) || 0;
      const invOnly = body.inventoryOnly === true;
      const rawSearch = body.search ? String(body.search).trim().slice(0, 120) : '';

      // En PrestaShop, la categoría raíz de tienda ("Inicio", id_parent <= 1 / is_root_category = 1)
      // abarca todo el árbol nested-set (nleft..nright). Cuando se elige en el selector,
      // debe mostrar solo los productos asociados directamente a esa categoría.
      if (catId > 0 && prodId === 0) {
        const catRes = await callPrestashop(connection, `categories/${catId}`, 'GET', { id_shop: store.shopId });
        const cat = catRes?.category;
        const isRootStoreCategory = Boolean(
          cat && (
            cat.is_root_category === '1'
            || cat.is_root_category === 1
            || cat.is_root_category === true
            || Number(cat.id_parent) <= 1
          )
        );
        if (isRootStoreCategory) {
          const rawAssoc = cat?.associations?.products;
          const assocProducts = Array.isArray(rawAssoc)
            ? rawAssoc
            : Array.isArray(rawAssoc?.product)
              ? rawAssoc.product
              : rawAssoc?.product && typeof rawAssoc.product === 'object'
                ? [rawAssoc.product]
                : [];
          const directIds = [...new Set(assocProducts.map(p => Number(p?.id)).filter(n => Number.isSafeInteger(n) && n > 0))];
          const langId = String(profile?.language_id || '');
          const pickText = val => {
            if (typeof val === 'string') return val;
            if (Array.isArray(val)) {
              const found = val.find(entry => String(entry?.id ?? '') === langId) || val[0];
              return String(found?.value ?? '');
            }
            return '';
          };
          const extractProductsList = res => {
            const raw = res?.products;
            if (Array.isArray(raw)) return raw;
            if (Array.isArray(raw?.product)) return raw.product;
            if (raw?.product && typeof raw.product === 'object') return [raw.product];
            return [];
          };
          const psProducts = [];
          if (directIds.length) {
            for (let i = 0; i < directIds.length; i += 50) {
              const chunk = directIds.slice(i, i + 50);
              const pRes = await callPrestashop(connection, 'products', 'GET', {
                id_shop: store.shopId,
                'filter[id]': `[${chunk.join('|')}]`,
                display: '[id,name,reference,ean13,upc,isbn,active,available_for_order,cache_default_attribute,wholesale_price,id_category_default,id_default_image]',
                limit: `0,${chunk.length + 5}`
              });
              psProducts.push(...extractProductsList(pRes));
            }
          } else {
            const pRes = await callPrestashop(connection, 'products', 'GET', {
              id_shop: store.shopId,
              'filter[id_category_default]': `[${catId}]`,
              display: '[id,name,reference,ean13,upc,isbn,active,available_for_order,cache_default_attribute,wholesale_price,id_category_default,id_default_image]',
              limit: '0,500'
            });
            psProducts.push(...extractProductsList(pRes));
          }
          if (!psProducts.length) {
            console.info('stock root category empty:', { storeId: store.id, catId, directCount: directIds.length });
            return jsonResponse({ items: [], page, page_size: pageSize, has_more: false, total_count: 0, product_count: 0, image_origin: store.origin });
          }
          const needle = rawSearch.toLocaleLowerCase('es');
          const normalized = psProducts
            .map(p => {
              const id = Number(p.id);
              const name = pickText(p.name).trim() || `Producto #${id}`;
              const reference = String(p.reference ?? '');
              const ean = String(p.ean13 ?? '');
              const upc = String(p.upc ?? '');
              const isbn = String(p.isbn ?? '');
              const enabled = ['1', 1, true].includes(p.active) && ['1', 1, true].includes(p.available_for_order);
              const defaultImg = Number(p.id_default_image) || 0;
              const image_path = defaultImg > 0
                ? `/img/p/${String(defaultImg).split('').join('/')}/${defaultImg}.jpg`
                : null;
              const costFloat = Number(p.wholesale_price);
              return {
                id,
                name,
                reference,
                ean,
                upc,
                isbn,
                enabled,
                defaultAttr: Number(p.cache_default_attribute) || 0,
                category_id: Number(p.id_category_default) || catId,
                cost_base_cents: Number.isFinite(costFloat) && costFloat >= 0 ? Math.round(costFloat * 100) : 0,
                image_path
              };
            })
            .filter(p => Number.isSafeInteger(p.id) && p.id > 0 && (invOnly || p.enabled))
            .filter(p => !needle || [p.name, p.reference, p.ean, p.upc, p.isbn].some(v => v && v.toLocaleLowerCase('es').includes(needle)))
            .sort((a, b) => a.name.localeCompare(b.name, 'es') || (a.id - b.id));

          const total = normalized.length;
          const slice = normalized.slice(page * pageSize, (page + 1) * pageSize);
          if (!slice.length) {
            return jsonResponse({ items: [], page, page_size: pageSize, has_more: false, total_count: total, product_count: total, image_origin: store.origin });
          }

          const sliceIds = slice.map(p => p.id);
          const [stockRes, { data: centralProducts }] = await Promise.all([
            callPrestashop(connection, 'stock_availables', 'GET', {
              id_shop: store.shopId,
              'filter[id_product]': `[${sliceIds.join('|')}]`,
              'filter[id_shop]': `[${store.shopId}]`,
              display: '[id_product,id_product_attribute,quantity]',
              limit: '0,1000'
            }).catch(() => ({ stock_availables: [] })),
            admin.from('products').select('id, source_id').eq('store_id', store.id).in('source_id', sliceIds)
          ]);

          const rawStock = stockRes?.stock_availables;
          const stockRows = Array.isArray(rawStock)
            ? rawStock
            : Array.isArray(rawStock?.stock_available)
              ? rawStock.stock_available
              : rawStock?.stock_available && typeof rawStock.stock_available === 'object'
                ? [rawStock.stock_available]
                : [];
          const baseStockByProd = new Map();
          const varStockSumByProd = new Map();
          const varCountByProd = new Map();
          for (const s of stockRows) {
            const pid = Number(s.id_product);
            const aid = Number(s.id_product_attribute) || 0;
            const qty = Number(s.quantity) || 0;
            if (aid === 0) {
              baseStockByProd.set(pid, qty);
            } else {
              varCountByProd.set(pid, (varCountByProd.get(pid) || 0) + 1);
              varStockSumByProd.set(pid, (varStockSumByProd.get(pid) || 0) + qty);
            }
          }

          const prodMap = new Map((centralProducts || []).map(p => [Number(p.source_id), p.id]));
          const centralIds = [...prodMap.values()];
          const priceByProd = new Map();
          if (centralIds.length) {
            const { data: catPrices } = await admin.rpc('totus_stock_catalogue', {
              p_store_id: store.id,
              p_search: '',
              p_category_id: catId,
              p_product_id: 0,
              p_page: 0,
              p_page_size: 50,
              p_include_disabled: true
            });
            for (const row of catPrices?.items || []) {
              if (Number.isSafeInteger(row?.preview_cents)) {
                priceByProd.set(Number(row.product_id), row.preview_cents);
              }
            }
          }

          const items = await Promise.all(slice.map(async p => {
            const vCount = varCountByProd.get(p.id) || 0;
            const choose_variant = vCount > 0 || p.defaultAttr > 0;
            const stock = baseStockByProd.has(p.id)
              ? baseStockByProd.get(p.id)
              : (varStockSumByProd.get(p.id) ?? 0);
            let preview_cents = priceByProd.get(p.id) ?? null;
            if (!Number.isSafeInteger(preview_cents)) {
              try {
                const single = await callPrestashop(connection, 'totus_tpv_catalogue', 'GET', {
                  id_shop: store.shopId,
                  product_id: p.id,
                  page: 0,
                  page_size: 1,
                  inventory_only: invOnly ? '1' : '0'
                });
                const first = single?.items?.[0];
                if (Number.isSafeInteger(first?.preview_cents)) preview_cents = first.preview_cents;
              } catch {}
            }
            return {
              id: `${p.id}:0`,
              product_id: p.id,
              attribute_id: 0,
              central_product_id: prodMap.get(p.id) || null,
              central_variant_id: null,
              name: p.name,
              enabled_for_sale: p.enabled,
              active: p.enabled,
              reference: p.reference,
              ean: p.ean,
              upc: p.upc,
              isbn: p.isbn,
              choose_variant,
              variant_count: vCount,
              stock,
              cost_base_cents: p.cost_base_cents,
              preview_cents,
              category_id: p.category_id,
              image_path: p.image_path
            };
          }));

          console.info('stock root category:', { storeId: store.id, catId, invOnly, directCount: directIds.length, fetched: psProducts.length, total, returned: items.length });
          return jsonResponse({
            items,
            page,
            page_size: pageSize,
            has_more: (page + 1) * pageSize < total,
            total_count: total,
            product_count: total,
            image_origin: store.origin
          });
        }
      }

      const res = await callPrestashop(connection, 'totus_tpv_catalogue', 'GET', {
        id_shop: store.shopId,
        page,
        page_size: pageSize,
        ...(rawSearch ? { search: rawSearch } : {}),
        ...(catId ? { category_id: catId } : {}),
        ...(prodId ? { product_id: prodId } : {}),
        inventory_only: invOnly ? '1' : '0'
      });
      console.info('stock catalogue:', { storeId: store.id, categoryId: Number(body.categoryId) || 0, inventoryOnly: body.inventoryOnly === true, count: res?.items?.length ?? 0, total: res?.total_count ?? res?.product_count ?? null });
      if (Array.isArray(res?.items) && res.items.length) {
        const productIds = [...new Set(res.items.map(i => Number(i.product_id)).filter(n => Number.isSafeInteger(n) && n > 0))];
        if (productIds.length) {
          const { data: centralProducts } = await admin
            .from('products')
            .select('id, source_id')
            .eq('store_id', store.id)
            .in('source_id', productIds);
          const prodMap = new Map((centralProducts || []).map(p => [Number(p.source_id), p.id]));
          const attrIds = [...new Set(res.items.map(i => Number(i.attribute_id)).filter(n => Number.isSafeInteger(n) && n > 0))];
          const varMap = new Map();
          if (attrIds.length && prodMap.size) {
            const { data: centralVariants } = await admin
              .from('product_variants')
              .select('id, product_id, source_id')
              .in('product_id', [...prodMap.values()])
              .in('source_id', attrIds);
            for (const v of centralVariants || []) {
              varMap.set(`${v.product_id}:${Number(v.source_id)}`, v.id);
            }
          }
          res.items = res.items.map(item => {
            const central_product_id = prodMap.get(Number(item.product_id)) || null;
            const central_variant_id = central_product_id && Number(item.attribute_id) > 0
              ? (varMap.get(`${central_product_id}:${Number(item.attribute_id)}`) || null)
              : null;
            return { ...item, central_product_id, central_variant_id };
          });
        }
      }
      return jsonResponse(res);
    }

    need(canEdit, 'STOCK_FORBIDDEN');
    const scope = {
      actorId: user.id,
      connectionId: store.connectionId,
      connectionRevision: Number(connection.revision || 1),
      storeId: store.id,
      shopId: store.shopId,
      environment: 'qa',
      currency: profile?.currency || 'EUR'
    };

    const nativeRequests = {
      async execute({ operationId, command, payload }) {
        const claim = await admin.rpc('totus_stock_native_command', {
          p_action: 'claim', p_id: operationId, p_scope: scope, p_data: { command, payload }
        });
        if (claim.error) throw Error(claim.error.message);
        if (claim.data?.won === true) {
          try {
            await callPrestashop(connection, 'totus_tpv_stock', 'POST', { id_shop: store.shopId }, JSON.stringify({
              protocol: 1,
              operation_id: operationId,
              installation_id: profile.installation_id,
              shop_id: store.shopId,
              actor_id: user.id,
              command,
              payload
            }));
          } catch {}
        }
        return this.recover(operationId, payload);
      },
      async recover(operationId, hintPayload = null) {
        try {
          const read = await callPrestashop(connection, 'totus_tpv_operations', 'GET', {
            id_shop: store.shopId,
            operation_id: operationId,
            actor_id: user.id
          });
          need(read?.status === 'verified' && read.operation_id === operationId && read.result?.verified === true, 'STOCK_NATIVE_UNCERTAIN');
          const saved = await admin.rpc('totus_stock_native_command', {
            p_action: 'complete', p_id: operationId, p_scope: scope, p_data: { result: read.result }
          });
          if (saved.error) throw Error(saved.error.message);
          const afterStock = Number(read.result?.after);
          const pId = Number(hintPayload?.product_id ?? read.result?.product_id);
          const aId = Number(hintPayload?.attribute_id ?? read.result?.attribute_id ?? 0);
          if (Number.isFinite(afterStock) && Number.isSafeInteger(pId) && pId > 0) {
            await admin.rpc('totus_stock_sync_local_catalogue', {
              p_store_id: store.id,
              p_product_id: pId,
              p_attribute_id: Number.isSafeInteger(aId) && aId >= 0 ? aId : 0,
              p_stock: afterStock
            });
          }
          return saved.data;
        } catch (err) {
          console.error('totus-stock recover error:', err?.message || err);
          const { error: uErr } = await admin.rpc('totus_stock_native_command', {
            p_action: 'uncertain', p_id: operationId, p_scope: scope, p_data: {}
          });
          if (uErr) console.error('totus-stock uncertain rpc error:', uErr.message);
          return { operationId, status: 'uncertain' };
        }
      }
    };

    const receipts = createStockReceiptService({
      rpc: (fn, args) => admin.rpc(fn, args),
      nativeRequests,
      scope
    });

    const opId = body?.operationId || crypto.randomUUID();
    const out = action === 'stock-receipts'
      ? await receipts.list()
      : action === 'stock-receipt-create'
        ? await receipts.create(opId, normalizeReceiptPayload(body.payload))
        : action === 'stock-receipt-step'
          ? await receipts.advance(opId)
          : action === 'stock-receipt-cancel'
            ? await receipts.cancel(opId)
            : await receipts.get(opId);

    return jsonResponse(out, 200);
  } catch (error) {
    return jsonResponse({ error: String(error?.message || 'STOCK_ERROR') }, 400);
  }
}

if (import.meta.main) {
  Deno.serve(withApplicationCors(req => handleStockRequest(req)));
}
