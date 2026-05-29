import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import {
  compileWorker,
  createWorkerManifest,
  planWorkerTask,
  recordWorkerResult
} from '../dist/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageDir = path.resolve(__dirname, '..');
const repoRoot = path.basename(path.dirname(packageDir)) === 'packages'
  ? path.resolve(packageDir, '..', '..')
  : packageDir;
const args = parseArgs(process.argv.slice(2));
const taskCount = readPositiveInt(args.tasks, 1000);
const rounds = readPositiveInt(args.rounds, 30);
const outPath = args.out ? path.resolve(repoRoot, args.out) : null;

const frontierInput = makeFrontierInput(taskCount);
const plainJobs = makePlainJobs(taskCount);
const manifest = createWorkerManifest(frontierInput);
const compiled = compileWorker(manifest);
let cursor = 0;

const rows = [
  measure('frontier-plan-task', () => {
    const taskId = 'task' + (cursor++ % taskCount);
    return planWorkerTask(compiled, { taskId }, { capabilities: ['asset.read', 'asset.write'] }, { now: cursor }).blockedReasons.length;
  }),
  measure('frontier-record-result', () => {
    const taskId = 'task' + (cursor++ % taskCount);
    return recordWorkerResult(compiled, { taskId, output: { ok: true } }, { now: cursor }).patches.length;
  }),
  measure('plain-object-lookup', () => {
    const job = plainJobs[cursor++ % taskCount];
    return job.id.length + job.queue.length;
  }),
  measure('plain-record-shape', () => {
    const job = plainJobs[cursor++ % taskCount];
    return makePlainRecord(job).id.length;
  })
];

const report = {
  package: '@shapeshift-labs/frontier-worker',
  generatedAt: new Date().toISOString(),
  node: process.version,
  platform: process.platform + ' ' + process.arch,
  taskCount,
  rounds,
  notes: [
    'This is a shape/control benchmark against minimal plain queue objects.',
    'External queue runtimes are not imported here; provider adapters should stay outside the root package.'
  ],
  rows
};

if (outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n');
}

console.log(report.package + ' competitor/control benchmark');
console.log('Node ' + report.node + ' on ' + report.platform + ', tasks=' + taskCount + ', rounds=' + rounds);
console.log('');
console.log(padRight('Fixture', 26) + padLeft('Median', 12) + padLeft('p95', 12));
for (const row of rows) {
  console.log(padRight(row.fixture, 26) + padLeft(formatUs(row.medianUs), 12) + padLeft(formatUs(row.p95Us), 12));
}
if (outPath) console.log('\nwrote ' + path.relative(repoRoot, outPath));

function makeFrontierInput(count) {
  return {
    id: 'bench.worker',
    tasks: Array.from({ length: count }, (_, i) => ({
      id: 'task' + i,
      queue: i % 2 === 0 ? 'media' : 'edge',
      input: { assetId: 'asset-' + i },
      idempotencyKey: i % 2 === 0 ? 'asset:' + i : undefined,
      reads: ['entities.assets'],
      writes: ['entities.assets'],
      requires: [i % 2 === 0 ? 'asset.read' : 'asset.write'],
      output: { patchPath: '/assets/:id/variant' }
    }))
  };
}

function makePlainJobs(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: 'task' + i,
    queue: i % 2 === 0 ? 'media' : 'edge',
    data: { assetId: 'asset-' + i },
    opts: {
      jobId: i % 2 === 0 ? 'asset:' + i : undefined,
      attempts: 3
    }
  }));
}

function makePlainRecord(job) {
  return {
    id: 'record:' + job.id,
    taskId: job.id,
    queue: job.queue,
    status: 'ok',
    output: { ok: true }
  };
}

function measure(fixture, fn) {
  const values = [];
  let sink = 0;
  for (let round = 0; round < rounds; round++) {
    const started = performance.now();
    for (let i = 0; i < 64; i++) sink += fn();
    values[values.length] = ((performance.now() - started) * 1000) / 64;
  }
  if (sink === -1) console.log('sink=' + sink);
  values.sort((left, right) => left - right);
  return { fixture, medianUs: percentile(values, 0.5), p95Us: percentile(values, 0.95) };
}

function percentile(values, p) {
  return values[Math.min(values.length - 1, Math.floor((values.length - 1) * p))] ?? 0;
}

function formatUs(value) {
  if (value >= 1000) return (value / 1000).toFixed(2) + ' ms';
  return value.toFixed(2) + ' us';
}

function padRight(value, width) {
  return String(value).padEnd(width, ' ');
}

function padLeft(value, width) {
  return String(value).padStart(width, ' ');
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--tasks') out.tasks = argv[++i];
    else if (arg === '--rounds') out.rounds = argv[++i];
    else if (arg === '--out') out.out = argv[++i];
  }
  return out;
}

function readPositiveInt(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}
