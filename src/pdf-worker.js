// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=c94a71e8b3024f65d819e4a270c53b8f19d64e20';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=e53a8d19b4704f628c15d92a73041b8e6c542a90');
export {WorkerMessageHandler};
