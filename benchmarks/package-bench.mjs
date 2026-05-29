import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import {
  compileWorker,
  createWorkerDedupeIndex,
  createWorkerManifest,
  createWorkerProof,
  createWorkerRegistryGraph,
  decodeWorkerJsonl,
  encodeWorkerJsonl,
  planWorkerTask,
  queryWorkerManifest,
  recordWorkerResult,
  traceWorkerImpact,
  validateWorkerManifest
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

const input = makeWorkerInput(taskCount);
let manifest = createWorkerManifest(input);
let compiled = compileWorker(manifest);
let plan = planWorkerTask(compiled, { taskId: 'task0', input: { assetId: 'asset-0' } }, { capabilities: ['asset.read', 'asset.write', 'asset.publish'] }, { now: 1 });
let record = recordWorkerResult(compiled, { taskId: 'task0', output: { ok: true } }, { now: 2 });
let dedupe = createWorkerDedupeIndex([record]);
let jsonl = encodeWorkerJsonl([plan, record]);
let cursor = 0;

const rows = [
  measure('create-manifest-' + taskCount, 1, () => {
    manifest = createWorkerManifest(input);
    return manifest.tasks.length;
  }),
  measure('compile-worker-' + taskCount, 1, () => {
    compiled = compileWorker(manifest);
    return compiled.tasksById.size;
  }),
  measure('validate-worker-' + taskCount, 1, () => validateWorkerManifest(manifest).issues.length),
  measure('query-queue-' + taskCount, 16, () => queryWorkerManifest(compiled, { queues: ['media'] }).tasks.length),
  measure('query-effect-' + taskCount, 16, () => queryWorkerManifest(compiled, { effects: ['storage:assets'] }).tasks.length),
  measure('plan-task-' + taskCount, 64, () => {
    const taskId = 'task' + (cursor++ % taskCount);
    plan = planWorkerTask(compiled, {
      taskId,
      input: { assetId: 'asset-' + cursor },
      dryRun: true
    }, { capabilities: ['asset.read', 'asset.write', 'asset.publish'] }, { now: cursor });
    return plan.expectedPatch.length;
  }),
  measure('record-ok-' + taskCount, 64, () => {
    const taskId = 'task' + (cursor++ % taskCount);
    record = recordWorkerResult(compiled, { taskId, output: { ok: true, cursor } }, { now: cursor });
    return record.patches.length;
  }),
  measure('record-failed-retry-' + taskCount, 64, () => {
    const taskId = 'task' + (cursor++ % taskCount);
    record = recordWorkerResult(compiled, { taskId, attempt: 1, error: 'temporary' }, { now: cursor });
    return record.nextRetryAt === undefined ? 0 : 1;
  }),
  measure('dedupe-index-' + taskCount, 8, () => {
    dedupe = createWorkerDedupeIndex([record]);
    return Object.keys(dedupe.entries).length;
  }),
  measure('trace-impact-' + taskCount, 8, () => traceWorkerImpact(compiled, { nodes: ['entities.assets'] }).taskIds.length),
  measure('registry-graph-' + taskCount, 1, () => {
    const graph = createWorkerRegistryGraph(compiled, { package: '@shapeshift-labs/frontier-worker' });
    return graph.entries.length + graph.edges.length;
  }),
  measure('jsonl-encode-' + taskCount, 8, () => {
    jsonl = encodeWorkerJsonl([plan, record]);
    return jsonl.length;
  }),
  measure('jsonl-decode-' + taskCount, 8, () => decodeWorkerJsonl(jsonl).length),
  measure('proof-' + taskCount, 4, () => createWorkerProof(manifest).hash.length)
];

const report = {
  package: '@shapeshift-labs/frontier-worker',
  version: readPackageVersion(),
  generatedAt: new Date().toISOString(),
  node: process.version,
  platform: process.platform + ' ' + process.arch,
  taskCount,
  rounds,
  rows
};

if (outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n');
}

console.log(report.package + ' package benchmark');
console.log('Node ' + report.node + ' on ' + report.platform + ', tasks=' + taskCount + ', rounds=' + rounds);
console.log('These are Frontier-only package measurements, not competitor comparisons.');
console.log('');
console.log(padRight('Fixture', 34) + padLeft('Median', 12) + padLeft('p95', 12));
for (const row of rows) {
  console.log(padRight(row.fixture, 34) + padLeft(formatUs(row.medianUs), 12) + padLeft(formatUs(row.p95Us), 12));
}
if (outPath) console.log('\nwrote ' + path.relative(repoRoot, outPath));

function makeWorkerInput(count) {
  const queues = [
    { id: 'media', runtime: 'worker', concurrency: 8 },
    { id: 'edge', runtime: 'edge', concurrency: 32 },
    { id: 'publish', runtime: 'serverless', concurrency: 4 }
  ];
  const tasks = [];
  for (let i = 0; i < count; i++) {
    const queue = i % 3 === 0 ? 'media' : i % 3 === 1 ? 'edge' : 'publish';
    tasks.push({
      id: 'task' + i,
      queue,
      runtime: queue === 'edge' ? 'edge' : queue === 'publish' ? 'serverless' : 'worker',
      input: { assetId: 'asset-' + i, size: 256 },
      idempotencyKey: i % 2 === 0 ? 'asset:' + i + ':thumb' : undefined,
      dedupe: i % 2 === 0 ? { mode: i % 5 === 0 ? 'replace' : 'drop' } : undefined,
      reads: ['entities.assets', 'entities.assets.' + i],
      writes: ['entities.assets'],
      effects: i % 4 === 0 ? ['storage:assets'] : [],
      resources: ['queue:' + queue, 'bucket:assets'],
      requires: [i % 2 === 0 ? 'asset.read' : 'asset.write'],
      retry: i % 7 === 0 ? { attempts: 3, initialDelayMs: 10, maxDelayMs: 100, backoff: 2 } : undefined,
      timeoutMs: 1000 + (i % 10) * 100,
      output: { patchPath: '/assets/:id/variant' },
      produces: i % 6 === 0 ? [{ id: 'asset:' + i + ':variant', kind: 'image' }] : undefined,
      tags: ['bench', i % 2 === 0 ? 'even' : 'odd']
    });
  }
  return {
    id: 'bench.worker',
    queues,
    tasks,
    metadata: { token: 'bench-secret' }
  };
}

function measure(fixture, batchSize, fn) {
  const values = [];
  let sink = 0;
  for (let round = 0; round < rounds; round++) {
    const started = performance.now();
    for (let i = 0; i < batchSize; i++) sink += fn();
    values[values.length] = ((performance.now() - started) * 1000) / batchSize;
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

function readPackageVersion() {
  return JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8')).version;
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--tasks') out.tasks = argv[++i];
    else if (arg === '--rounds') out.rounds = argv[++i];
    else if (arg === '--out') out.out = argv[++i];
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: npm run bench -- [--tasks 1000] [--rounds 30] [--out benchmarks/results/frontier-worker-package-bench-latest.json]');
      process.exit(0);
    }
  }
  return out;
}

function readPositiveInt(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}
