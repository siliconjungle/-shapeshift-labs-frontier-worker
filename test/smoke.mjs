import assert from 'node:assert';
import {
  appendWorkerSessionRecord,
  calculateWorkerRetryAt,
  compileWorker,
  createWorkerDedupeIndex,
  createWorkerManifest,
  createWorkerExecutionRecord,
  createWorkerHeartbeatDashboard,
  createWorkerHeartbeatRecord,
  createWorkerProof,
  createWorkerRecord,
  createWorkerRegistryGraph,
  createWorkerSession,
  createWorkerTimeline,
  decodeWorkerJsonl,
  defineWorkerTask,
  defineWorkerTasks,
  encodeWorkerJsonl,
  planWorkerTask,
  planWorkerTaskAsync,
  queryWorkerManifest,
  recordWorkerResult,
  redactWorkerManifest,
  traceWorkerImpact,
  updateWorkerHeartbeatRecord,
  updateWorkerDedupeIndex,
  validateWorkerManifest
} from '../dist/index.js';

const manifest = createWorkerManifest({
  id: 'media.worker',
  package: '@app/media',
  feature: 'assets',
  owner: 'media',
  queues: [{ id: 'media', runtime: 'edge', concurrency: 4 }],
  metadata: { token: 'secret' },
  tasks: [{
    id: 'thumbnail.generate',
    queue: 'media',
    runtime: 'edge',
    input: { assetId: 'asset:hero.jpg', size: 256 },
    idempotencyKey: 'thumb:hero.jpg:256',
    dedupe: { mode: 'drop' },
    reads: ['asset:hero.jpg'],
    writes: ['asset:hero.thumb.256'],
    effects: ['storage:s3/assets'],
    resources: ['queue:media', 'bucket:assets'],
    requires: ['media.write'],
    retry: { attempts: 3, initialDelayMs: 100, maxDelayMs: 1000, backoff: 2 },
    timeoutMs: 10000,
    output: { patchPath: '/assets/hero/variants/thumb256' },
    produces: [{ id: 'asset:hero.thumb.256', kind: 'image', uri: 's3://assets/hero/thumb256.jpg', contentType: 'image/jpeg' }]
  }]
});

assert.strictEqual(defineWorkerTasks({ id: 'empty' }).id, 'empty');
assert.strictEqual(defineWorkerTask({ id: 'x.y' }).title, 'Y');
assert.strictEqual(manifest.summary.taskCount, 1);
assert.strictEqual(manifest.summary.queueCount, 1);
assert.strictEqual(manifest.summary.edgeTaskCount, 1);
assert.strictEqual(manifest.summary.retryableCount, 1);
assert.strictEqual(manifest.summary.idempotentCount, 1);

const validation = validateWorkerManifest(manifest);
assert.strictEqual(validation.valid, true);
const invalid = validateWorkerManifest({
  id: 'bad',
  tasks: [{ id: 'bad.task', timeoutMs: 0 }]
});
assert.strictEqual(invalid.valid, false);

const compiled = compileWorker(manifest);
assert.strictEqual(compiled.get('thumbnail.generate').queue, 'media');
assert.deepStrictEqual(compiled.queue('media').map((task) => task.id), ['thumbnail.generate']);
assert.deepStrictEqual(queryWorkerManifest(compiled, { effects: ['storage:s3/assets'] }).ids, ['thumbnail.generate']);
assert.deepStrictEqual(queryWorkerManifest(manifest, { idempotencyKeys: ['thumb:hero.jpg:256'] }).ids, ['thumbnail.generate']);

const plan = planWorkerTask(compiled, {
  taskId: 'thumbnail.generate',
  input: { assetId: 'asset:hero.jpg', size: 256 },
  dryRun: true
}, { capabilities: ['media.write'] }, { now: 1000 });
assert.strictEqual(plan.runnable, true);
assert.strictEqual(plan.status, 'planned');
assert.strictEqual(plan.deadlineAt, 11000);
assert.strictEqual(plan.expectedPatch[0].path, '/assets/hero/variants/thumb256');
assert.strictEqual(plan.descriptor.raw.idempotencyKey, 'thumb:hero.jpg:256');

const denied = planWorkerTask(compiled, { taskId: 'thumbnail.generate' }, { capabilities: [] }, { now: 1000 });
assert.strictEqual(denied.runnable, false);
assert.ok(denied.blockedReasons.includes('missing-capability:media.write'));

const asyncPlan = await planWorkerTaskAsync(compiled, { taskId: 'thumbnail.generate' }, {
  capabilities: ['media.write'],
  subject: { id: 'user:1' }
}, {
  now: 1100,
  policyEvaluator: async (request) => {
    assert.strictEqual(request.action, 'worker.task');
    assert.strictEqual(request.queue, 'media');
    return { allowed: true, allowedTasks: ['thumbnail.*'] };
  }
});
assert.strictEqual(asyncPlan.runnable, true);

const completedExecution = createWorkerExecutionRecord({
  taskId: 'thumbnail.generate',
  agentId: 'agent:alpha',
  modelId: 'gpt-5.4-mini',
  terminalStatus: 'ok',
  startedAt: 1200,
  endedAt: 1400,
  tokenUsage: { input: 1200, output: 80, total: 1280 },
  touchedFiles: ['packages/frontier-worker/src/index.ts', 'packages/frontier-worker/README.md'],
  producedArtifacts: ['evidence/worker-execution.json', 'artifacts/merge-queue.json']
});
assert.strictEqual(completedExecution.durationMs, 200);
assert.deepStrictEqual(completedExecution.touchedFiles, ['packages/frontier-worker/src/index.ts', 'packages/frontier-worker/README.md']);
assert.deepStrictEqual(completedExecution.producedArtifacts, ['evidence/worker-execution.json', 'artifacts/merge-queue.json']);

const record = recordWorkerResult(compiled, {
  taskId: 'thumbnail.generate',
  attempt: 1,
  startedAt: 1200,
  endedAt: 1400,
  output: { uri: 's3://assets/hero/thumb256.jpg' },
  logs: [{ level: 'info', message: 'generated thumbnail', at: 1300 }],
  traceIds: ['trace-1'],
  execution: completedExecution
}, { now: 1400 });
assert.strictEqual(record.status, 'ok');
assert.strictEqual(record.durationMs, 200);
assert.strictEqual(record.patches[0].value.uri, 's3://assets/hero/thumb256.jpg');
assert.strictEqual(record.producedAssets[0].id, 'asset:hero.thumb.256');
assert.strictEqual(record.execution.agentId, 'agent:alpha');
assert.strictEqual(record.execution.modelId, 'gpt-5.4-mini');
assert.strictEqual(record.execution.durationMs, 200);
assert.ok(record.proofHash.length > 0);

const retry = recordWorkerResult(compiled, {
  taskId: 'thumbnail.generate',
  attempt: 1,
  error: 'temporary',
  startedAt: 1500,
  endedAt: 1600
}, { now: 1600 });
assert.strictEqual(retry.status, 'retrying');
assert.strictEqual(retry.nextRetryAt, 1700);

const failedExecution = createWorkerExecutionRecord({
  taskId: 'thumbnail.generate',
  agentId: 'agent:beta',
  modelId: 'gpt-5.4-mini',
  terminalStatus: 'failed',
  startedAt: 1500,
  endedAt: 1650,
  tokenUsage: { input: 900, output: 30, total: 930 },
  touchedFiles: ['packages/frontier-worker/test/smoke.mjs'],
  producedArtifacts: ['evidence/failed-worker-run.json']
});
const failedRecord = createWorkerRecord({
  taskId: 'thumbnail.generate',
  execution: failedExecution
});
assert.strictEqual(failedRecord.status, 'failed');
assert.strictEqual(failedRecord.execution.terminalStatus, 'failed');
assert.strictEqual(failedRecord.execution.durationMs, 150);

const heartbeatActive = createWorkerHeartbeatRecord({
  agentId: 'agent:alpha',
  leaseId: 'lease:alpha',
  taskId: 'thumbnail.generate',
  queue: 'media',
  modelId: 'gpt-5.4-mini',
  status: 'active',
  lastSeenAt: 1700,
  tokenUsage: { input: 1200, output: 80, total: 1280 },
  producedArtifactCount: 1
});
const heartbeatWaiting = updateWorkerHeartbeatRecord(heartbeatActive, {
  status: 'waiting',
  lastSeenAt: 1750,
  waitingReason: 'uploading-result',
  tokenUsage: { input: 1250, output: 90, total: 1340 },
  producedArtifactCount: 2
});
const heartbeatIdle = createWorkerHeartbeatRecord({
  agentId: 'agent:beta',
  leaseId: 'lease:beta',
  taskId: 'thumbnail.generate',
  queue: 'media',
  modelId: 'gpt-5.4-mini',
  status: 'idle',
  lastSeenAt: 1760,
  tokenUsage: { input: 0, output: 0, total: 0 },
  producedArtifactCount: 0
});
const heartbeatFinished = createWorkerHeartbeatRecord({
  agentId: 'agent:gamma',
  leaseId: 'lease:gamma',
  taskId: 'cleanup.finish',
  queue: 'media',
  modelId: 'gpt-5.4-mini',
  status: 'finished',
  lastSeenAt: 1775,
  tokenUsage: { input: 400, output: 80, total: 480 },
  producedArtifactCount: 4
});
const heartbeatActiveLater = createWorkerHeartbeatRecord({
  agentId: 'agent:delta',
  leaseId: 'lease:delta',
  taskId: 'thumbnail.generate',
  queue: 'media',
  modelId: 'gpt-5.4-mini',
  status: 'active',
  lastSeenAt: 1790,
  tokenUsage: { input: 100, output: 0, total: 100 },
  producedArtifactCount: 1
});
const dashboard = createWorkerHeartbeatDashboard([
  heartbeatActive,
  heartbeatWaiting,
  heartbeatIdle,
  heartbeatFinished,
  heartbeatActiveLater
]);
assert.strictEqual(dashboard.heartbeats.length, 5);
assert.strictEqual(dashboard.live.length, 4);
assert.strictEqual(dashboard.summary.activeCount, 1);
assert.strictEqual(dashboard.summary.waitingCount, 1);
assert.strictEqual(dashboard.summary.idleCount, 1);
assert.strictEqual(dashboard.summary.finishedCount, 1);
assert.strictEqual(dashboard.summary.latestSeenAt, 1790);
assert.strictEqual(dashboard.summary.producedArtifactCount, 7);
assert.strictEqual(dashboard.summary.tokenUsage.total, 1920);
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').status, 'waiting');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').tokenUsage.total, 1340);
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').producedArtifactCount, 2);
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').waitingReason, 'uploading-result');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:delta').status, 'active');
assert.strictEqual(completedExecution.producedArtifacts.length, 2);

let dedupe = createWorkerDedupeIndex([record]);
const duplicate = planWorkerTask(compiled, { taskId: 'thumbnail.generate' }, {
  capabilities: ['media.write'],
  dedupeIndex: dedupe
}, { now: 2000 });
assert.strictEqual(duplicate.status, 'deduped');
assert.ok(duplicate.blockedReasons.includes('duplicate-idempotency-key:thumb:hero.jpg:256'));

dedupe = updateWorkerDedupeIndex(dedupe, createWorkerRecord({
  taskId: 'thumbnail.generate',
  queue: 'media',
  idempotencyKey: 'thumb:hero.jpg:256',
  status: 'queued',
  queuedAt: 2100
}));
assert.strictEqual(dedupe.entries['thumb:hero.jpg:256'].status, 'queued');

const graph = createWorkerRegistryGraph(manifest);
assert.ok(graph.entries.some((entry) => entry.id === 'worker-task:thumbnail.generate'));
assert.ok(graph.edges.some((edge) => edge.kind === 'enqueues-to' && edge.to === 'queue:media'));
const impact = traceWorkerImpact(manifest, { nodes: ['asset:hero.jpg'] });
assert.deepStrictEqual(impact.taskIds, ['thumbnail.generate']);
assert.deepStrictEqual(impact.queueIds, ['media']);

const session = appendWorkerSessionRecord(createWorkerSession({ id: 'worker-session-1', manifestId: manifest.id }), record, 2000);
assert.strictEqual(session.summary.recordCount, 1);
assert.deepStrictEqual(session.summary.taskIds, ['thumbnail.generate']);
assert.strictEqual(createWorkerTimeline(session).events.length, 1);

const jsonl = encodeWorkerJsonl([plan, record]);
assert.strictEqual(decodeWorkerJsonl(jsonl).length, 2);
assert.notStrictEqual(createWorkerProof(manifest, { generatedAt: 1 }).hash.length, 0);
assert.strictEqual(JSON.stringify(redactWorkerManifest(manifest)).includes('secret'), false);
assert.strictEqual(calculateWorkerRetryAt({ attempts: 4, initialDelayMs: 100, backoff: 2, maxDelayMs: 1000 }, 3, 1000), 1400);
