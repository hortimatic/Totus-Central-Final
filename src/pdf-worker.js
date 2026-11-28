// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=25f864677d480339259e1ef35a1463395bd623e2';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=25f864677d480339259e1ef35a1463395bd623e2');
export {WorkerMessageHandler};
