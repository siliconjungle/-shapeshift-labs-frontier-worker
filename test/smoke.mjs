import assert from 'node:assert';
import {
  appendWorkerSessionRecord,
  calculateWorkerRetryAt,
  compileWorker,
  createWorkerDedupeIndex,
  createWorkerManifest,
  createWorkerExecutionRecord,
  createWorkerOutcomeRecord,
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
  updateWorkerOutcomeRecord,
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
  execution: completedExecution,
  outcome: createWorkerOutcomeRecord({
    taskId: 'thumbnail.generate',
    modelChoice: 'gpt-5.4-mini',
    status: 'successful',
    usage: {
      inputTokens: 1200,
      cachedInputTokens: 900,
      uncachedInputTokens: 300,
      outputTokens: 80,
      totalTokens: 1280
    },
    costEstimate: {
      currency: 'USD',
      unitTokens: 1000000,
      pricingModel: 'gpt-5.4-mini',
      pricingSource: 'unit-test',
      pricingSourceCheckedAt: '2026-06-19T00:00:00Z',
      inputTokens: 1200,
      cachedInputTokens: 900,
      uncachedInputTokens: 300,
      outputTokens: 80,
      totalTokens: 1280,
      inputCostUsd: 0.0012,
      cachedInputCostUsd: 0.0002,
      uncachedInputCostUsd: 0.001,
      outputCostUsd: 0.0004,
      estimatedCostUsd: 0.0016,
      estimated: true
    },
    usefulOutput: 'useful',
    routingFeedbackHints: [{
      kind: 'keep-model',
      direction: 'prefer-faster',
      reason: 'good cache hit rate',
      modelChoice: 'gpt-5.4-mini',
      nextModelChoice: 'gpt-5.4-mini',
      confidence: 0.9
    }]
  })
}, { now: 1400 });
assert.strictEqual(record.status, 'ok');
assert.strictEqual(record.durationMs, 200);
assert.strictEqual(record.patches[0].value.uri, 's3://assets/hero/thumb256.jpg');
assert.strictEqual(record.producedAssets[0].id, 'asset:hero.thumb.256');
assert.strictEqual(record.execution.agentId, 'agent:alpha');
assert.strictEqual(record.execution.modelId, 'gpt-5.4-mini');
assert.strictEqual(record.execution.durationMs, 200);
assert.strictEqual(record.outcome.kind, 'frontier.worker.outcome-record');
assert.strictEqual(record.outcome.status, 'successful');
assert.strictEqual(record.outcome.modelChoice, 'gpt-5.4-mini');
assert.strictEqual(record.outcome.usage.cachedInputTokens, 900);
assert.strictEqual(record.outcome.usage.uncachedInputTokens, 300);
assert.strictEqual(record.outcome.costEstimate.estimatedCostUsd, 0.0016);
assert.strictEqual(record.outcome.usefulOutput, 'useful');
assert.strictEqual(record.outcome.routingFeedbackHints[0].direction, 'prefer-faster');
assert.ok(record.proofHash.length > 0);

const rerunOutcome = updateWorkerOutcomeRecord(record.outcome, {
  status: 'rerun',
  usefulOutput: 'mixed',
  routingFeedbackHints: [{
    kind: 'rerun-with-more-context',
    direction: 'rerun',
    reason: 'needs another pass with additional context',
    nextModelChoice: 'gpt-5.4-mini',
    confidence: 0.6
  }]
});
assert.strictEqual(rerunOutcome.status, 'rerun');
assert.strictEqual(rerunOutcome.modelChoice, 'gpt-5.4-mini');
assert.strictEqual(rerunOutcome.usage.cachedInputTokens, 900);
assert.strictEqual(rerunOutcome.usefulOutput, 'mixed');
assert.strictEqual(rerunOutcome.routingFeedbackHints[0].direction, 'rerun');

const rejectedOutcome = createWorkerOutcomeRecord({
  taskId: 'thumbnail.generate',
  modelChoice: 'gpt-5.4-mini',
  status: 'rejected',
  usage: {
    inputTokens: 300,
    cachedInputTokens: 0,
    uncachedInputTokens: 300,
    outputTokens: 0,
    totalTokens: 300
  },
  costEstimate: {
    currency: 'USD',
    unitTokens: 1000000,
    pricingModel: 'gpt-5.4-mini',
    pricingSource: 'unit-test',
    pricingSourceCheckedAt: '2026-06-19T00:00:00Z',
    inputTokens: 300,
    cachedInputTokens: 0,
    uncachedInputTokens: 300,
    outputTokens: 0,
    totalTokens: 300,
    estimated: false,
    reason: 'missing-token-usage'
  },
  routingFeedbackHints: ['reject-and-route-human'],
  metadata: { reason: 'policy-blocked' }
});
assert.strictEqual(rejectedOutcome.status, 'rejected');
assert.strictEqual(rejectedOutcome.modelChoice, 'gpt-5.4-mini');
assert.strictEqual(rejectedOutcome.usefulOutput, 'not-useful');
assert.strictEqual(rejectedOutcome.costEstimate.estimated, false);
assert.strictEqual(rejectedOutcome.routingFeedbackHints[0].kind, 'reject-and-route-human');

const timeline = createWorkerTimeline([
  record,
  createWorkerRecord({
    taskId: 'thumbnail.generate',
    status: 'ok',
    createdAt: 1500,
    outcome: rejectedOutcome
  })
]);
assert.ok(timeline.events[0].message.includes('successful'));
assert.ok(timeline.events[1].message.includes('rejected'));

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
const waitingOnHumanExecution = createWorkerExecutionRecord({
  taskId: 'thumbnail.generate',
  agentId: 'agent:human-wait',
  modelId: 'gpt-5.4-mini',
  terminalStatus: 'waiting-on-human',
  startedAt: 1500,
  endedAt: 1650,
  tokenUsage: { input: 200, output: 10, total: 210 },
  touchedFiles: ['packages/frontier-worker/src/index.ts'],
  producedArtifacts: ['evidence/waiting-on-human-worker-run.json']
});
assert.strictEqual(waitingOnHumanExecution.terminalStatus, 'waiting-on-human');
assert.strictEqual(waitingOnHumanExecution.endedAt, undefined);
assert.strictEqual(waitingOnHumanExecution.durationMs, undefined);

const heartbeatActive = createWorkerHeartbeatRecord({
  agentId: 'agent:alpha',
  leaseId: 'lease:alpha',
  taskId: 'thumbnail.generate',
  queue: 'media',
  modelId: 'gpt-5.4-mini',
  status: 'active',
  lastSeenAt: 1700,
  metadata: { source: 'worker-pulse' },
  progress: {
    completed: 3,
    total: 10,
    metadata: { phase: 'thumbnail-upload' }
  },
  currentTicket: {
    id: 'ticket:alpha',
    title: 'Upload thumbnail',
    summary: 'Publishing the hero thumbnail artifact',
    status: 'known',
    metadata: { priority: 'high' }
  },
  tokenUsage: {
    input: 1200,
    output: 80,
    total: 1280,
    metadata: { source: 'worker-pulse' }
  },
  producedArtifactCount: 1
});
assert.strictEqual(heartbeatActive.metadata.source, 'worker-pulse');
assert.strictEqual(heartbeatActive.progress.metadata.phase, 'thumbnail-upload');
assert.strictEqual(heartbeatActive.progress.ratio, 0.3);
assert.strictEqual(heartbeatActive.currentTicket.metadata.priority, 'high');
assert.strictEqual(heartbeatActive.tokenUsage.metadata.source, 'worker-pulse');
const heartbeatWaiting = updateWorkerHeartbeatRecord(heartbeatActive, {
  status: 'waiting',
  lastSeenAt: 1750,
  waitingReason: 'uploading-result',
  progress: {
    completed: 4,
    total: 10,
    summary: '4 of 10 complete',
    metadata: { phase: 'upload' }
  },
  currentTicket: {
    id: 'ticket:beta',
    title: 'Wait for upload',
    summary: 'Waiting for the artifact upload to complete',
    status: 'known',
    metadata: { stage: 'upload' }
  },
  tokenUsage: {
    input: 1250,
    output: 90,
    total: 1340,
    metadata: { source: 'worker-update' }
  },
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
  progress: { completed: 10, total: 10, summary: 'All work complete' },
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
  progress: { ratio: 1 / 3, summary: '1 of 3 complete' },
  currentTicket: {
    id: 'ticket:gamma',
    title: 'Drain queue tail',
    status: 'known'
  },
  tokenUsage: {
    input: 100,
    output: 0,
    total: 100,
    metadata: { source: 'worker-tail' }
  },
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
assert.strictEqual(dashboard.summary.progressCount, 3);
assert.deepStrictEqual(dashboard.summary.currentTicketIds, ['ticket:beta', 'ticket:gamma']);
assert.strictEqual(dashboard.summary.currentTickets.length, 2);
assert.strictEqual(dashboard.summary.currentTickets[0].id, 'ticket:beta');
assert.strictEqual(dashboard.summary.currentTickets[0].metadata.stage, 'upload');
assert.strictEqual(dashboard.summary.currentTickets[1].id, 'ticket:gamma');
assert.strictEqual(dashboard.summary.currentTickets[1].title, 'Drain queue tail');
assert.strictEqual(dashboard.summary.tokenUsages[0].metadata.source, 'worker-update');
assert.strictEqual(dashboard.summary.tokenUsages[3].metadata.source, 'worker-tail');
assert.strictEqual(dashboard.summary.tokenUsage.total, 1920);
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').status, 'waiting');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').tokenUsage.total, 1340);
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').tokenUsage.metadata.source, 'worker-update');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').producedArtifactCount, 2);
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').waitingReason, 'uploading-result');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').progress.completed, 4);
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').progress.total, 10);
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').progress.ratio, 0.4);
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').metadata.source, 'worker-pulse');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').progress.metadata.phase, 'upload');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').currentTicket.id, 'ticket:beta');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').currentTicket.metadata.stage, 'upload');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:delta').status, 'active');
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:delta').currentTicket.id, 'ticket:gamma');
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
assert.strictEqual(session.summary.failedCount, 0);
assert.strictEqual(session.summary.blockedCount, 0);
assert.strictEqual(session.summary.waitingOnHumanCount, 0);
assert.deepStrictEqual(session.summary.taskIds, ['thumbnail.generate']);
assert.strictEqual(createWorkerTimeline(session).events.length, 1);

const blockedRecord = createWorkerRecord({
  taskId: 'thumbnail.generate',
  queue: 'media',
  status: 'blocked',
  startedAt: 1660,
  endedAt: 1675,
  error: 'waiting for upstream approval'
});
const waitingOnHumanRecord = createWorkerRecord({
  taskId: 'thumbnail.generate',
  queue: 'media',
  status: 'waiting-on-human',
  startedAt: 1680,
  endedAt: 1675,
  error: 'needs product answer'
});
assert.strictEqual(waitingOnHumanRecord.status, 'waiting-on-human');
assert.strictEqual(waitingOnHumanRecord.endedAt, undefined);
assert.strictEqual(waitingOnHumanRecord.durationMs, undefined);
assert.strictEqual(waitingOnHumanRecord.execution, undefined);
const waitingOnHumanResult = recordWorkerResult(compiled, {
  taskId: 'thumbnail.generate',
  status: 'waiting-on-human',
  startedAt: 1685,
  endedAt: 1695,
  error: 'needs product answer'
}, { now: 1695 });
assert.strictEqual(waitingOnHumanResult.status, 'waiting-on-human');
assert.strictEqual(waitingOnHumanResult.endedAt, undefined);
assert.strictEqual(waitingOnHumanResult.durationMs, undefined);
const mixedWaitingSession = appendWorkerSessionRecord(
  appendWorkerSessionRecord(createWorkerSession({ id: 'worker-session-2', manifestId: manifest.id }), blockedRecord, 1675),
  waitingOnHumanRecord,
  1680
);
assert.strictEqual(mixedWaitingSession.summary.recordCount, 2);
assert.strictEqual(mixedWaitingSession.summary.failedCount, 0);
assert.strictEqual(mixedWaitingSession.summary.blockedCount, 1);
assert.strictEqual(mixedWaitingSession.summary.waitingOnHumanCount, 1);
assert.deepStrictEqual(mixedWaitingSession.summary.taskIds, ['thumbnail.generate']);

const jsonl = encodeWorkerJsonl([plan, record]);
assert.strictEqual(decodeWorkerJsonl(jsonl).length, 2);
assert.notStrictEqual(createWorkerProof(manifest, { generatedAt: 1 }).hash.length, 0);
assert.strictEqual(JSON.stringify(redactWorkerManifest(manifest)).includes('secret'), false);
assert.strictEqual(calculateWorkerRetryAt({ attempts: 4, initialDelayMs: 100, backoff: 2, maxDelayMs: 1000 }, 3, 1000), 1400);
