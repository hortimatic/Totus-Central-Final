/**
 * Servicio independiente de entradas de mercancía para /stock.
 * Procesa primero las líneas pendientes para que una línea incierta no bloquee el resto del albarán.
 */
export function createStockReceiptService({ rpc, nativeRequests, scope }) {
  const journal = async (action, id, data = {}) => {
    const response = await rpc('totus_stock_receipts', {
      p_action: action,
      p_id: id,
      p_scope: scope,
      p_data: data
    });
    if (response?.error) {
      throw Error(/^(?:STOCK|TPV)_[A-Z0-9_]{1,90}$/.test(response.error.message || '')
        ? response.error.message
        : 'STOCK_STORAGE_UNAVAILABLE');
    }
    if (!response || !Object.hasOwn(response, 'data')) throw Error('STOCK_STORAGE_UNAVAILABLE');
    return response.data;
  };

  return Object.freeze({
    create: (id, payload) => journal('create', id, payload),
    list: () => journal('list', null),
    get: id => journal('get', id),
    cancel: id => journal('cancel', id),
    async advance(id, { maxBatch = 10, budgetMs = 18000, now = () => Date.now() } = {}) {
      const startedAt = now();
      let receipt = await journal('start', id);
      if (receipt.status !== 'processing') return receipt;
      let processed = 0;
      while (receipt.status === 'processing' && processed < maxBatch && (processed === 0 || (now() - startedAt) < budgetMs)) {
        const pendingLine = receipt.lines.find(row => row.status === 'pending');
        const line = pendingLine || receipt.lines.find(row => row.status !== 'verified');
        if (!line) break;
        if (line.status === 'pending') {
          await nativeRequests.execute({
            operationId: line.operationId,
            command: 'stock.receive',
            payload: {
              product_id: line.productId,
              attribute_id: line.attributeId,
              quantity: line.quantity,
              reason: receipt.reason
            }
          });
          processed++;
          receipt = await journal('get', id);
        } else {
          await nativeRequests.recover(line.operationId);
          receipt = await journal('get', id);
          break;
        }
      }
      return receipt;
    }
  });
}
