// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=b00e3efdc4cae13f1942a0d989485fe3e28e4149';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=b00e3efdc4cae13f1942a0d989485fe3e28e4149');
export {WorkerMessageHandler};
