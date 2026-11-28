// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=6cc7be58abd415530bcf0468e9cf1846e016a2e9';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=6cc7be58abd415530bcf0468e9cf1846e016a2e9');
export {WorkerMessageHandler};
