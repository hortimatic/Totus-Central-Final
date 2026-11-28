// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=f1d5b8806296e7fb68b8d25458060fd074eedd8e';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=f1d5b8806296e7fb68b8d25458060fd074eedd8e');
export {WorkerMessageHandler};
