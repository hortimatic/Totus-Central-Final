import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const checks = [
  { name: 'Syntax: event-handler.js', args: ['--check', 'supabase/functions/totus-catalogue-events/event-handler.js'] },
  { name: 'Syntax: delta-reader.js', args: ['--check', 'supabase/functions/totus-catalogue-events/delta-reader.js'] },
  { name: 'Syntax: processor.js', args: ['--check', 'supabase/functions/totus-catalogue-events/processor.js'] },
  { name: 'Syntax: central-product-sync-plan.js', args: ['--check', 'src/central-product-sync-plan.js'] },
  { name: 'Syntax: productos-ui.js', args: ['--check', 'src/productos-ui.js'] },
  { name: 'Syntax: productos-stitch-view.js', args: ['--check', 'src/productos-stitch-view.js'] },
  { name: 'Syntax: product-create-modal.js', args: ['--check', 'src/product-create-modal.js'] },
  { name: 'QA: central-product-sync-plan-qa.mjs', args: ['tests/central-product-sync-plan-qa.mjs'] },
  { name: 'QA: central-product-copy-plan-qa.mjs', args: ['tests/central-product-copy-plan-qa.mjs'] },
  { name: 'QA: central-product-copy-qa.mjs', args: ['tests/central-product-copy-qa.mjs'] },
];

let failed = 0;
for (const c of checks) {
  const res = spawnSync(process.execPath, c.args, { cwd: root, encoding: 'utf8' });
  if (res.status !== 0) {
    failed++;
    console.error(`FAIL: ${c.name}\n${res.stdout}\n${res.stderr}`);
  } else {
    console.log(`PASS: ${c.name}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} check(s) failed.`);
  process.exit(1);
}
console.log(`\nALL ${checks.length} TUBE CHECKS PASSED.`);
