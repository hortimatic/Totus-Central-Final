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
  const headers = { ...connectionHeaders(connection), ...(body ? { 'Content-Type': 'application/json' } : {}) };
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
    need(connMeta && Number.isFinite(Number(connMeta.revision)), 'STOCK_CONNECTION_INVALID');
    const connection = check(await admin.rpc('totus_api_server', { p_id: store.connectionId, p_revision: Number(connMeta.revision) }));
    need(connection?.protocol === 'prestashop', 'STOCK_CONNECTION_INVALID');
    const profile = await callPrestashop(connection, 'totus_tpv_profile', 'GET', { id_shop: store.shopId });
    need(profile?.verified === true && uuidRe.test(String(profile.installation_id || '')), 'STOCK_PROFILE_INVALID');

    if (action === 'categories') {
      const catData = await callPrestashop(connection, 'totus_tpv_catalogue', 'GET', {
        id_shop: store.shopId,
        categories_only: '1'
      });
      return jsonResponse({ categories: catData?.categories || catData?.items || [] });
    }

    if (action === 'catalogue') {
      const page = Math.max(0, Number(body.page) || 0);
      const pageSize = Math.min(50, Math.max(1, Number(body.pageSize) || 20));
      const res = await callPrestashop(connection, 'totus_tpv_catalogue', 'GET', {
        id_shop: store.shopId,
        page,
        page_size: pageSize,
        ...(body.search ? { search: String(body.search).slice(0, 120) } : {}),
        ...(body.categoryId ? { category_id: Number(body.categoryId) } : {}),
        ...(body.productId ? { product_id: Number(body.productId) } : {}),
        inventory_only: body.inventoryOnly === true ? '1' : '0'
      });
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
      currency: profile.currency || 'EUR'
    };

    const nativeRequests = {
      async execute({ operationId, command, payload }) {
        const claim = await admin.rpc('totus_stock_native_command', {
          p_action: 'claim', p_id: operationId, p_scope: scope, p_data: { command, payload }
        });
        if (claim.error) throw Error(claim.error.message);
        if (claim.data?.won === true) {
          try {
            await callPrestashop(connection, 'totus_tpv_stock', 'POST', {}, JSON.stringify({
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
        ? await receipts.create(opId, body.payload)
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
