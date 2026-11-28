// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=f14f8355c6bfdcc7592664c8511c51c78f8be331';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=f14f8355c6bfdcc7592664c8511c51c78f8be331');
export {WorkerMessageHandler};
