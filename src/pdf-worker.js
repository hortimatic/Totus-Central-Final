// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=33c26402eecd46dabc256ee912b9bf38cb8761f3';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=e53a8d19b4704f628c15d92a73041b8e6c542a90');
export {WorkerMessageHandler};
