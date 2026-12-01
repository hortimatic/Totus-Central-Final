// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=390301d591b63604566998f56bc4ab874fb89534';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=e53a8d19b4704f628c15d92a73041b8e6c542a90');
export {WorkerMessageHandler};
