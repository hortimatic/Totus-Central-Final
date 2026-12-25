import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=path.resolve('../output/central-final-preview-20261119');
if(!fs.existsSync(path.join(root,'src/parallel-backend.js')))throw Error('Final preview is missing');
const backend=fs.readFileSync(path.join(root,'src/parallel-backend.js'),'utf8');
if(!backend.includes('ltwfmhilbvpzqdgjhvjb'))throw Error('Unexpected preview backend');
const files=['src/app.js','src/totustpv/workspace.js','src/totustpv/configuration-reader.js','src/totustpv/operator-picker.js','src/totustpv/http-client.js','src/totustpv/central-adapter.js','src/totustpv/reference-interface.js','src/totustpv/reference-interface.css'];
const hash=createHash('sha1');
for(const file of files){const source=fs.readFileSync(file);hash.update(source);fs.copyFileSync(file,path.join(root,file));}
const revision=hash.digest('hex');
const relativeImports=/\b(from\s+|import\s*\(\s*)(['"])(\.\.?\/[^'"\n?]+\.m?js)(?:\?[^'"\n]*)?\2/g;
function visit(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())visit(file);else if(entry.name.endsWith('.js'))fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(relativeImports,(_all,prefix,quote,source)=>prefix+quote+source+'?visual='+revision+quote));}}
visit(path.join(root,'src'));
fs.writeFileSync(path.join(root,'visual-revision.txt'),revision);
for(const tool of ['version-entry-assets.mjs','build-module-routes.mjs'])execFileSync(process.execPath,[path.join('tools',tool),root,...(tool.startsWith('version')?[revision]:[])],{stdio:'inherit'});
console.log('Local Final preview updated: '+revision);
