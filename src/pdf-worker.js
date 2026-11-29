// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=a3e0d7a2f3e23f0e737b4504a3664ac08e51ce56';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=a3e0d7a2f3e23f0e737b4504a3664ac08e51ce56');
export {WorkerMessageHandler};
