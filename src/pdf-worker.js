// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=d94f2b61a8034c72e591b84d30629f18c7a56e43';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=d94f2b61a8034c72e591b84d30629f18c7a56e43');
export {WorkerMessageHandler};
