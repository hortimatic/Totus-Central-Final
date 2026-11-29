// The PDF worker has its own Map prototype; adapt it before loading PDF.js.
import {ensurePdfMapCompatibility} from './pdf-compat.js?v=32b737c9f3e23f0e737b4504a3664ac08e51ce55';
ensurePdfMapCompatibility();
const {WorkerMessageHandler}=await import('./vendor/pdfjs/pdf.worker.mjs?v=32b737c9f3e23f0e737b4504a3664ac08e51ce55');
export {WorkerMessageHandler};
