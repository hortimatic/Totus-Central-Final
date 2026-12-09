/** Metadata of the owner's current deployment, not credentials or an
 * activation. Domain transition 2026-11-29: hortimatic.com now serves the
 * PrestaShop 8.2.8 store; the retired installations stay protected.
 */
export const TOTUS_QA_POLICY=Object.freeze({stage:'preproduction',nativeVersion:'8.2.8',
 connectionId:'b6b1d9c8-1c64-4a78-8b9a-bcdd73835fb7',origin:'https://hortimatic.com',
 protectedOrigins:Object.freeze(['https://antiguo.hortimatic.com','https://antiguo.newoldsmok.com']),
 protectedConnectionIds:Object.freeze(['ca3d32ef-bd07-4468-baa9-a1557225ece3','bfc271c6-1f45-4dda-9ae1-1860a9076d8e'])});
