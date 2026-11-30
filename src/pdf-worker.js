// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=18007969ede34df45093ffa4a3b9541a6dcfe9b1';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=e53a8d19b4704f628c15d92a73041b8e6c542a90');
export {WorkerMessageHandler};
