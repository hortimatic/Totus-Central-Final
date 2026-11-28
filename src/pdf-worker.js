// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=105370328d38286b1581c343a61d9bb55a717f76';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=105370328d38286b1581c343a61d9bb55a717f76');
export {WorkerMessageHandler};
