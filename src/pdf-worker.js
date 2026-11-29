// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=a3e0d7a2f00d8b9a4bf6054dc877e4770a09be0d';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=a3e0d7a2f00d8b9a4bf6054dc877e4770a09be0d');
export {WorkerMessageHandler};
