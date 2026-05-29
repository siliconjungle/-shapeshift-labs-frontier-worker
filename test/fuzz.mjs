import assert from 'node:assert';
import {
  compileWorker,
  createWorkerDedupeIndex,
  createWorkerManifest,
  createWorkerProof,
  decodeWorkerJsonl,
  encodeWorkerJsonl,
  planWorkerTask,
  queryWorkerManifest,
  recordWorkerResult,
  traceWorkerImpact,
  validateWorkerManifest
} from '../dist/index.js';

const args = parseArgs(process.argv.slice(2));
const cases = readPositiveInt(args.cases, 500);
let seed = readPositiveInt(args.seed, 0x57a7e123);
let checked = 0;

for (let i = 0; i < cases; i++) {
  const scenario = makeScenario(i);
  const manifest = createWorkerManifest(scenario);
  const compiled = compileWorker(manifest);
  const validation = validateWorkerManifest(manifest);
  assert.strictEqual(compiled.validation.valid, validation.valid);
  assert.strictEqual(compiled.manifest.tasks.length, manifest.tasks.length);

  const queueId = manifest.queues[nextInt(manifest.queues.length)].id;
  const queueTasks = queryWorkerManifest(compiled, { queues: [queueId] }).tasks;
  assert.ok(queueTasks.every((task) => task.queue === queueId));
  const writeTasks = queryWorkerManifest(manifest, { writes: ['entities.assets'] }).tasks;
  assert.ok(writeTasks.every((task) => task.writes.includes('entities.assets')));

  const task = manifest.tasks[nextInt(manifest.tasks.length)];
  const plan = planWorkerTask(compiled, {
    taskId: task.id,
    input: { assetId: 'asset-' + i },
    attempt: 1 + nextInt(3),
    dryRun: true
  }, {
    capabilities: ['asset.read', 'asset.write', 'asset.publish']
  }, { now: i + 1, jitterSeed: i });
  assert.ok(Array.isArray(plan.blockedReasons));

  const result = recordWorkerResult(compiled, {
    taskId: task.id,
    attempt: 1,
    output: { ok: true, id: 'asset-' + i },
    error: maybe() ? 'temporary' : undefined,
    logs: [{ message: 'case ' + i }],
    traceIds: ['trace-' + (i % 7)]
  }, { now: i + 2, jitterSeed: i });
  assert.ok(result.id);
  assert.ok(result.proofHash);

  const dedupe = createWorkerDedupeIndex([result]);
  if (task.idempotencyKey) {
    const duplicate = planWorkerTask(compiled, { taskId: task.id }, {
      capabilities: ['asset.read', 'asset.write', 'asset.publish'],
      dedupeIndex: dedupe
    }, { now: i + 3 });
    assert.ok(['blocked', 'deduped', 'planned', 'queued'].includes(duplicate.status));
  }

  const impact = traceWorkerImpact(compiled, { nodes: ['entities.assets'] });
  assert.ok(Array.isArray(impact.taskIds));
  const jsonl = encodeWorkerJsonl([plan, result]);
  assert.strictEqual(decodeWorkerJsonl(jsonl).length, 2);
  assert.notStrictEqual(createWorkerProof(manifest).hash.length, 0);
  checked++;
}

console.log('frontier-worker fuzz ok: ' + checked + ' cases');

function makeScenario(index) {
  const count = 3 + nextInt(8);
  const queues = ['media', 'edge', 'default'].map((id) => ({ id, runtime: id === 'edge' ? 'edge' : 'worker' }));
  const tasks = [];
  for (let i = 0; i < count; i++) {
    const id = 'task' + i;
    const queue = pick(queues).id;
    tasks.push({
      id,
      queue,
      runtime: queue === 'edge' ? 'edge' : pick(['worker', 'serverless']),
      input: { assetId: 'asset-' + index + '-' + i },
      idempotencyKey: maybe() ? 'asset:' + index + ':' + i : undefined,
      dedupe: maybe() ? pick(['drop', 'replace', 'preserve-run-at']) : undefined,
      reads: ['entities.assets'],
      writes: maybe() ? ['entities.assets'] : [],
      effects: maybe() ? ['storage:assets'] : [],
      resources: ['queue:' + queue],
      requires: [pick(['asset.read', 'asset.write', 'asset.publish'])],
      retry: maybe() ? { attempts: 3, initialDelayMs: 10, maxDelayMs: 100, backoff: 2 } : undefined,
      timeoutMs: 1000 + nextInt(5000),
      output: maybe() ? { patchPath: '/assets/:id/variant' } : undefined,
      produces: maybe() ? [{ id: 'asset:' + index + ':' + i + ':variant' }] : undefined,
      tags: [i % 2 === 0 ? 'even' : 'odd']
    });
  }
  return {
    id: 'worker-fuzz-' + index,
    queues,
    tasks,
    metadata: { seed }
  };
}

function pick(values) {
  return values[nextInt(values.length)];
}

function maybe() {
  return (next() & 1) === 1;
}

function nextInt(max) {
  return next() % max;
}

function next() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed;
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--cases') out.cases = argv[++i];
    else if (argv[i] === '--seed') out.seed = argv[++i];
  }
  return out;
}

function readPositiveInt(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}
