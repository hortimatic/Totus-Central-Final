// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=c8e41a97f3024b169d85a73c41028e59b6d47f21';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=c8e41a97f3024b169d85a73c41028e59b6d47f21');
export {WorkerMessageHandler};
