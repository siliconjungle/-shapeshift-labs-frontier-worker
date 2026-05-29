import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readmePath = path.join(packageDir, 'README.md');
const check = process.argv.includes('--check');
const text = fs.readFileSync(readmePath, 'utf8');
const required = [
  '# @shapeshift-labs/frontier-worker',
  '## Related Packages',
  '## Install',
  '## Example',
  '## Surface',
  '## Runtime Bridges',
  '## Benchmarks',
  'npm run bench',
  'Frontier-only package measurements',
  '@shapeshift-labs/frontier-worker',
  '@shapeshift-labs/frontier-workflow',
  '@shapeshift-labs/frontier-event-log',
  '@shapeshift-labs/frontier-scheduler',
  '@shapeshift-labs/frontier-trace'
];

const missing = required.filter((entry) => !text.includes(entry));
if (missing.length) {
  console.error('README missing required text:');
  for (const entry of missing) console.error('- ' + entry);
  process.exit(1);
}

if (!check) console.log('frontier-worker README sections ok');
