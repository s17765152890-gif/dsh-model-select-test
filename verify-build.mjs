import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Structural check for the built derivative. The shipped bundle is minified, so
// whitespace differs between releases; the needles below are the stable strings
// this project injects or relies on.
const [root = process.cwd(), relative = 'lib/client.js'] = process.argv.slice(2);
const text = readFileSync(join(root, relative), 'utf8');

const needles = [
  'id:`dsh-model-select-test`',
  '...dshModelTestCells(group,model)',
  'function dshModelTestCells(group, model)',
  'dshModelTestGroup(group,()=>load(),',
  '},group.id))',
  'dshModelTestInit();',
  'dshModelTestCodeLabels',
  'exports.ModelDirectory=ModelDirectory;',
];

let failed = 0;
for (const needle of needles) {
  const count = text.split(needle).length - 1;
  console.log(count, needle);
  if (count === 0) failed += 1;
}
// The shipped module id must be gone (renamed to ours) or two bundles claim the same id.
const shipped = text.split('@deepseek-ai/dsh-client-ui-model-selection').length - 1;
console.log(shipped, '@deepseek-ai/dsh-client-ui-model-selection (expected 0)');
if (shipped !== 0) failed += 1;
if (failed) {
  console.error(`verify-build: ${failed} check(s) failed`);
  process.exit(1);
}
