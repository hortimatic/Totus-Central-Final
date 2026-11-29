// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=b4f19c83e72a4d0195c8e30f41b7a920d6e5831c';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=b4f19c83e72a4d0195c8e30f41b7a920d6e5831c');
export {WorkerMessageHandler};
