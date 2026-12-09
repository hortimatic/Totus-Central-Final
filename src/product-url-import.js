/**
 * Función compartida de importación/creación de producto desde URL.
 * Entrada: URL + tienda (storeId). Salida: borrador completo (plan con PVP,
 * coste neto, margen e impactos por combinación, fields, draft, b2b, photos).
 * Usada por Tarjeta (Crear producto > Importar IA / URL), Burbuja y Chat.
 */
export async function importProductFromUrl(
  invoke,
  {
    sourceUrl,
    storeId = null,
    removeBackground = 'auto',
    catalogContext = null,
    userHints = null,
    requestId = null,
    delegatedActorId = null,
    delegatedJobId = null,
    delegation = ''
  } = {}
) {
  const url = String(sourceUrl || '').trim();
  if (!/^https:\/\/\S+/i.test(url) || url.length > 1000) {
    throw Error('Indica una URL HTTPS válida del producto.');
  }
  const body = {
    action: 'import_supplier_url',
    source_url: url,
    store_id: storeId || null,
    request_id: requestId || crypto.randomUUID(),
    remove_background: removeBackground,
    ...(catalogContext ? { catalog_context: catalogContext } : {}),
    user_hints: userHints || null,
    ...(delegation && delegatedActorId && delegatedJobId
      ? { delegated_actor_id: delegatedActorId, delegated_job_id: delegatedJobId }
      : {})
  };
  const headers = delegation ? { 'x-totus-ai-delegation': delegation } : undefined;
  return await invoke(body, headers);
}

/**
 * Compacta la respuesta de importProductFromUrl para respuestas de chat/burbuja
 * sin alterar ningún dato de negocio (PVP, coste, margen, impactos, borrador).
 */
export function compactProductImportResult(data) {
  const compact = v => {
    if (typeof v === 'string') return v.startsWith('data:') && v.length > 200 ? undefined : v;
    if (Array.isArray(v)) return v.map(compact).filter(x => x !== undefined);
    if (v && typeof v === 'object') {
      const out = {};
      for (const [k, val] of Object.entries(v)) {
        if (k === 'pngUrl') continue;
        const cleaned = compact(val);
        if (cleaned !== undefined) out[k] = cleaned;
      }
      return out;
    }
    return v;
  };
  return {
    product: compact(data?.product || null),
    ai: compact(data?.ai || null),
    ai_status: data?.ai_status || null,
    ai_model: data?.ai_model || null,
    fields: compact(data?.fields || null),
    draft: compact(data?.draft || null),
    plan: compact(data?.plan || null),
    ref_used: compact(data?.ref_used || null),
    validation: compact(data?.validation || null),
    b2b: data?.b2b || null,
    photos: (data?.photos || []).slice(0, 5).map(p => ({
      name: p?.name || null,
      url: p?.url || null,
      backgroundRemoved: Boolean(p?.backgroundRemoved),
      width: p?.width || null,
      height: p?.height || null
    }))
  };
}
