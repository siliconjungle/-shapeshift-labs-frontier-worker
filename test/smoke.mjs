import assert from 'node:assert';
import {
  appendWorkerSessionRecord,
  calculateWorkerRetryAt,
  compileWorker,
  createWorkerDedupeIndex,
  createWorkerManifest,
  createWorkerExecutionRecord,
  createWorkerCoordinatorRecord,
  createWorkerOutcomeRecord,
  createWorkerResultEnvelope,
  createWorkerResultRecord,
  createWorkerTerminalResultEnvelope,
  createWorkerHeartbeatDashboard,
  createWorkerHeartbeatRecord,
  createWorkerMergeLeaseDashboard,
  createWorkerMergeLeaseRecord,
  createWorkerProof,
  createWorkerRecord,
  createWorkerRegistryGraph,
  createWorkerSession,
  createWorkerTimeline,
  decodeWorkerJsonl,
  defineWorkerTask,
  defineWorkerTasks,
  FRONTIER_WORKER_WAITING_ON_HUMAN_STATUS,
  encodeWorkerJsonl,
  isWorkerSessionBlockedStatus,
  isWorkerSessionFailedStatus,
  isWorkerSessionWaitingOnHumanStatus,
  isWorkerWaitingOnHumanStatus,
  planWorkerTask,
  planWorkerTaskAsync,
  queryWorkerManifest,
  recordWorkerResult,
  redactWorkerManifest,
  traceWorkerImpact,
  updateWorkerOutcomeRecord,
  updateWorkerCoordinatorRecord,
  updateWorkerHeartbeatRecord,
  updateWorkerDedupeIndex,
  validateWorkerResultRecord,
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

const completeResult = createWorkerResultRecord({
  worker: {
    agentId: 'agent:alpha',
    leaseId: 'lease:alpha',
    taskId: 'merge.autonomous',
    queue: 'merge',
    runtime: 'edge'
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 1200, output: 80, total: 1280 },
  changedFiles: ['packages/frontier-worker/src/index.ts', 'packages/frontier-worker/README.md'],
  changedFileCount: 2,
  artifacts: ['evidence/worker-result.json', 'artifacts/merge-bundle.json'],
  evidencePath: 'evidence/worker-result.json',
  evidencePaths: ['evidence/worker-result.json', 'artifacts/merge-bundle.json'],
  expectedBundleState: {
    bundleId: 'bundle:merge-autonomous',
    status: 'applied',
    path: 'artifacts/merge-bundle.json',
    currentHead: 'abc123',
    sourceHead: 'def456'
  },
  observedBundleState: {
    bundleId: 'bundle:merge-autonomous',
    status: 'applied',
    path: 'artifacts/merge-bundle.json',
    currentHead: 'abc123',
    sourceHead: 'def456'
  },
  mergeBundleState: {
    bundleId: 'bundle:merge-autonomous',
    status: 'applied',
    path: 'artifacts/merge-bundle.json',
    currentHead: 'abc123',
    sourceHead: 'def456'
  },
  generatedPatch: true,
  noChange: false,
  plannedGateCount: 1,
  selectedGateCount: 1,
  requiredGateCount: 1,
  passedGateCount: 1,
  failedGateCount: 0,
  gateStatus: 'passed',
  verificationResult: {
    status: 'passed',
    command: 'npm test',
    summary: 'focused gate passed',
    checkedAt: 1700
  },
  createdAt: 1600,
  updatedAt: 1700
});
assert.strictEqual(completeResult.terminalClassification, 'complete');
assert.strictEqual(completeResult.completeness.complete, true);
assert.deepStrictEqual(completeResult.changedFiles, ['packages/frontier-worker/src/index.ts', 'packages/frontier-worker/README.md']);
assert.deepStrictEqual(completeResult.artifacts, ['evidence/worker-result.json', 'artifacts/merge-bundle.json']);
assert.strictEqual(completeResult.evidencePath, 'evidence/worker-result.json');
assert.deepStrictEqual(completeResult.evidencePaths, ['evidence/worker-result.json', 'artifacts/merge-bundle.json']);
assert.deepStrictEqual(completeResult.expectedBundleState, completeResult.observedBundleState);
assert.strictEqual(completeResult.mergeBundleState.status, 'applied');
assert.strictEqual(completeResult.changedFileCount, 2);
assert.strictEqual(completeResult.generatedPatch, true);
assert.strictEqual(completeResult.noChange, false);
assert.strictEqual(completeResult.missingPatchReason, undefined);
assert.strictEqual(completeResult.plannedGateCount, 1);
assert.strictEqual(completeResult.selectedGateCount, 1);
assert.strictEqual(completeResult.requiredGateCount, 1);
assert.strictEqual(completeResult.passedGateCount, 1);
assert.strictEqual(completeResult.failedGateCount, 0);
assert.strictEqual(completeResult.gateStatus, 'passed');
assert.strictEqual(completeResult.gateBackedTerminalClassification, 'gate-backed-complete');
assert.strictEqual(completeResult.verificationState.status, 'passed');
assert.strictEqual(completeResult.worker.agentId, 'agent:alpha');
assert.deepStrictEqual(completeResult.actionableDiagnostics, []);
assert.strictEqual(validateWorkerResultRecord(completeResult).complete, true);

const compactEnvelope = createWorkerResultEnvelope({
  changedFiles: completeResult.changedFiles,
  evidencePath: completeResult.evidencePath,
  evidencePaths: completeResult.evidencePaths,
  plannedGateCount: 1,
  selectedGateCount: 1,
  requiredGateCount: 1,
  passedGateCount: 1,
  failedGateCount: 0,
  gateStatus: 'passed',
  terminalClassification: 'complete'
});
assert.deepStrictEqual(compactEnvelope.changedFiles, completeResult.changedFiles);
assert.strictEqual(compactEnvelope.evidencePath, completeResult.evidencePath);
assert.deepStrictEqual(compactEnvelope.evidencePaths, completeResult.evidencePaths);
assert.strictEqual(compactEnvelope.plannedGateCount, 1);
assert.strictEqual(compactEnvelope.selectedGateCount, 1);
assert.strictEqual(compactEnvelope.requiredGateCount, 1);
assert.strictEqual(compactEnvelope.passedGateCount, 1);
assert.strictEqual(compactEnvelope.failedGateCount, 0);
assert.strictEqual(compactEnvelope.gateStatus, 'passed');
assert.strictEqual(compactEnvelope.gateBackedTerminalClassification, 'gate-backed-complete');
assert.strictEqual(compactEnvelope.terminalClassification, 'complete');
assert.strictEqual(createWorkerTerminalResultEnvelope, createWorkerResultEnvelope);

const evidenceOnlyResult = createWorkerResultRecord({
  evidencePath: 'evidence/worker-only.json'
});
assert.strictEqual(evidenceOnlyResult.terminalClassification, 'evidence-only');
assert.strictEqual(evidenceOnlyResult.completeness.complete, false);
assert.ok(evidenceOnlyResult.completeness.missingFields.includes('worker'));
assert.ok(evidenceOnlyResult.completeness.missingFields.includes('mergeBundleState'));
assert.ok(evidenceOnlyResult.completeness.missingFields.includes('verificationState'));
assert.strictEqual(evidenceOnlyResult.generatedPatch, false);
assert.strictEqual(evidenceOnlyResult.noChange, true);
assert.strictEqual(evidenceOnlyResult.changedFileCount, 0);
assert.strictEqual(evidenceOnlyResult.missingPatchReason, 'worker reported no file changes');
assert.deepStrictEqual(evidenceOnlyResult.evidencePaths, ['evidence/worker-only.json']);
assert.ok(evidenceOnlyResult.completeness.issues.some((issue) => issue.field === 'mergeBundleState' && issue.message.includes('merge bundle state')));
assert.ok(evidenceOnlyResult.actionableDiagnostics.some((issue) => issue.field === 'missingPatchReason' && issue.code === 'missing-patch'));
assert.strictEqual(validateWorkerResultRecord(evidenceOnlyResult).missingFields.includes('mergeBundleState'), true);

const missingBundleResult = createWorkerResultRecord({
  worker: {
    agentId: 'agent:beta',
    taskId: 'merge.retry',
    queue: 'merge'
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 300, output: 20, total: 320 },
  changedFiles: ['packages/frontier-worker/test/smoke.mjs'],
  changedFileCount: 1,
  artifacts: ['evidence/missing-bundle.json'],
  evidencePath: 'evidence/missing-bundle.json',
  generatedPatch: false,
  plannedGateCount: 1,
  selectedGateCount: 1,
  requiredGateCount: 1,
  passedGateCount: 1,
  failedGateCount: 0,
  gateStatus: 'passed',
  verificationState: {
    status: 'passed',
    command: 'npm test',
    summary: 'bundle missing, verification still recorded',
    checkedAt: 1800
  }
});
assert.strictEqual(missingBundleResult.terminalClassification, 'missing-bundle');
assert.strictEqual(missingBundleResult.completeness.complete, false);
assert.ok(missingBundleResult.completeness.missingFields.includes('mergeBundleState'));
assert.ok(missingBundleResult.completeness.issues.some((issue) => issue.field === 'mergeBundleState'));
assert.strictEqual(missingBundleResult.generatedPatch, false);
assert.strictEqual(missingBundleResult.noChange, false);
assert.strictEqual(missingBundleResult.missingPatchReason, 'merge bundle state was not recorded');
assert.ok(missingBundleResult.actionableDiagnostics.some((issue) => issue.code === 'missing-patch'));
assert.strictEqual(missingBundleResult.verificationState.status, 'passed');
assert.strictEqual(missingBundleResult.gateBackedTerminalClassification, 'gate-backed-complete');

const missingGateResult = createWorkerResultRecord({
  worker: {
    agentId: 'agent:delta',
    taskId: 'merge.gate-missing',
    queue: 'merge'
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 240, output: 18, total: 258 },
  changedFiles: ['packages/frontier-worker/src/index.ts'],
  changedFileCount: 1,
  artifacts: ['evidence/missing-gate.json'],
  evidencePath: 'evidence/missing-gate.json',
  expectedBundleState: {
    bundleId: 'bundle:missing-gate',
    status: 'applied',
    path: 'artifacts/missing-gate.json'
  },
  observedBundleState: {
    bundleId: 'bundle:missing-gate',
    status: 'applied',
    path: 'artifacts/missing-gate.json'
  },
  mergeBundleState: {
    bundleId: 'bundle:missing-gate',
    status: 'applied',
    path: 'artifacts/missing-gate.json'
  },
  generatedPatch: true,
  verificationState: {
    status: 'passed',
    command: 'npm test',
    summary: 'verification recorded without explicit gate summary',
    checkedAt: 1850
  }
});
assert.strictEqual(missingGateResult.gateBackedTerminalClassification, 'gate-backed-missing-gate');
assert.strictEqual(missingGateResult.completeness.complete, false);
assert.ok(missingGateResult.completeness.missingFields.includes('plannedGateCount'));
assert.ok(missingGateResult.completeness.missingFields.includes('selectedGateCount'));
assert.ok(missingGateResult.completeness.missingFields.includes('gateStatus'));
assert.ok(missingGateResult.actionableDiagnostics.some((issue) => issue.code === 'missing-gate'));
assert.strictEqual(validateWorkerResultRecord(missingGateResult).missingFields.includes('gateStatus'), true);

const noChangeResult = createWorkerResultRecord({
  worker: {
    agentId: 'agent:gamma',
    taskId: 'merge.noop',
    queue: 'merge'
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 180, output: 12, total: 192 },
  changedFiles: [],
  artifacts: ['evidence/no-change.json'],
  evidencePath: 'evidence/no-change.json',
  expectedBundleState: {
    bundleId: 'bundle:noop',
    status: 'unchanged',
    path: 'artifacts/no-change.json'
  },
  observedBundleState: {
    bundleId: 'bundle:noop',
    status: 'unchanged',
    path: 'artifacts/no-change.json'
  },
  mergeBundleState: {
    bundleId: 'bundle:noop',
    status: 'unchanged',
    path: 'artifacts/no-change.json'
  },
  changedFileCount: 0,
  generatedPatch: false,
  noChange: true,
  plannedGateCount: 1,
  selectedGateCount: 1,
  requiredGateCount: 1,
  passedGateCount: 1,
  failedGateCount: 0,
  gateStatus: 'passed',
  verificationResult: {
    status: 'skipped',
    command: 'npm test',
    summary: 'no changes were required',
    checkedAt: 1900
  }
});
assert.strictEqual(noChangeResult.terminalClassification, 'complete');
assert.strictEqual(noChangeResult.completeness.complete, true);
assert.strictEqual(noChangeResult.generatedPatch, false);
assert.strictEqual(noChangeResult.noChange, true);
assert.strictEqual(noChangeResult.changedFileCount, 0);
assert.strictEqual(noChangeResult.missingPatchReason, 'worker reported no file changes');
assert.strictEqual(noChangeResult.verificationState.status, 'skipped');
assert.strictEqual(validateWorkerResultRecord(noChangeResult).complete, true);

const failedGateResult = createWorkerResultRecord({
  worker: {
    agentId: 'agent:epsilon',
    taskId: 'merge.gate-failed',
    queue: 'merge'
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 260, output: 20, total: 280 },
  changedFiles: ['packages/frontier-worker/test/smoke.mjs'],
  changedFileCount: 1,
  artifacts: ['evidence/failed-gate.json'],
  evidencePath: 'evidence/failed-gate.json',
  expectedBundleState: {
    bundleId: 'bundle:failed-gate',
    status: 'applied',
    path: 'artifacts/failed-gate.json'
  },
  observedBundleState: {
    bundleId: 'bundle:failed-gate',
    status: 'applied',
    path: 'artifacts/failed-gate.json'
  },
  mergeBundleState: {
    bundleId: 'bundle:failed-gate',
    status: 'applied',
    path: 'artifacts/failed-gate.json'
  },
  generatedPatch: true,
  noChange: false,
  plannedGateCount: 1,
  selectedGateCount: 1,
  requiredGateCount: 1,
  passedGateCount: 0,
  failedGateCount: 1,
  gateStatus: 'failed',
  verificationResult: {
    status: 'failed',
    command: 'npm test',
    summary: 'verification gate failed',
    checkedAt: 1950
  }
});
assert.strictEqual(failedGateResult.completeness.complete, true);
assert.strictEqual(failedGateResult.gateBackedTerminalClassification, 'gate-backed-failed-gate');
assert.ok(failedGateResult.actionableDiagnostics.some((issue) => issue.code === 'failed-gate'));
assert.strictEqual(validateWorkerResultRecord(failedGateResult).complete, true);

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
assert.strictEqual(failedExecution.durationMs, 150);

const waitingOnHumanExecution = createWorkerExecutionRecord({
  taskId: 'thumbnail.generate',
  agentId: 'agent:beta',
  modelId: 'gpt-5.4-mini',
  terminalStatus: 'waiting-on-human',
  startedAt: 1500,
  endedAt: 1650,
  tokenUsage: { input: 900, output: 30, total: 930 },
  touchedFiles: ['packages/frontier-worker/test/smoke.mjs'],
  producedArtifacts: ['evidence/waiting-on-human-worker-run.json']
});
assert.strictEqual(waitingOnHumanExecution.endedAt, undefined);
assert.strictEqual(waitingOnHumanExecution.durationMs, undefined);

const failedRecord = createWorkerRecord({
  taskId: 'thumbnail.generate',
  execution: failedExecution
});
assert.strictEqual(failedRecord.status, 'failed');
assert.strictEqual(failedRecord.execution.terminalStatus, 'failed');
assert.strictEqual(failedRecord.execution.durationMs, 150);

const blockedRecord = createWorkerRecord({
  taskId: 'thumbnail.generate',
  status: 'blocked',
  startedAt: 1660,
  endedAt: 1675,
  error: 'waiting for upstream approval'
});
assert.strictEqual(blockedRecord.status, 'blocked');
assert.strictEqual(blockedRecord.endedAt, 1675);

const waitingOnHumanRecord = createWorkerRecord({
  taskId: 'thumbnail.generate',
  status: 'waiting-on-human',
  startedAt: 1660,
  endedAt: 1675,
  execution: failedExecution,
  error: 'waiting for human review'
});
assert.strictEqual(waitingOnHumanRecord.status, 'waiting-on-human');
assert.strictEqual(waitingOnHumanRecord.endedAt, undefined);
assert.strictEqual(waitingOnHumanRecord.durationMs, undefined);
assert.strictEqual(waitingOnHumanRecord.execution, undefined);
assert.strictEqual(FRONTIER_WORKER_WAITING_ON_HUMAN_STATUS, 'waiting-on-human');
assert.strictEqual(isWorkerWaitingOnHumanStatus(waitingOnHumanRecord.status), true);
assert.strictEqual(isWorkerSessionWaitingOnHumanStatus(waitingOnHumanRecord.status), true);
assert.strictEqual(isWorkerSessionFailedStatus(waitingOnHumanRecord.status), false);
assert.strictEqual(isWorkerSessionBlockedStatus(waitingOnHumanRecord.status), false);

const waitingOnHumanResult = recordWorkerResult(compiled, {
  taskId: 'thumbnail.generate',
  status: 'waiting-on-human',
  startedAt: 1660,
  input: { reason: 'approval required before continuing' }
}, { now: 1680 });
assert.strictEqual(waitingOnHumanResult.status, 'waiting-on-human');
assert.strictEqual(waitingOnHumanResult.endedAt, undefined);
assert.strictEqual(waitingOnHumanResult.durationMs, undefined);
assert.strictEqual(waitingOnHumanResult.execution, undefined);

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
const heartbeatWaitingRefreshed = updateWorkerHeartbeatRecord(heartbeatWaiting, {
  lastSeenAt: 1765,
  progress: {
    completed: 5,
    total: 10,
    summary: '5 of 10 complete',
    metadata: { phase: 'upload-refresh' }
  },
  currentTicket: {
    id: 'ticket:beta',
    title: 'Wait for upload',
    summary: 'Waiting for the artifact upload to complete',
    status: 'known',
    metadata: { stage: 'upload-confirmed' }
  },
  tokenUsage: {
    input: 1300,
    output: 100,
    total: 1400,
    metadata: { source: 'worker-refresh' }
  },
  producedArtifactCount: 3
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
    status: 'known',
    metadata: { stage: 'drain' }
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
assert.strictEqual(dashboard.summary.heartbeatMetadatas.length, 1);
assert.strictEqual(dashboard.summary.heartbeatMetadatas[0].source, 'worker-pulse');
assert.strictEqual(dashboard.summary.progressMetadatas.length, 1);
assert.strictEqual(dashboard.summary.progressMetadatas[0].phase, 'upload');
assert.deepStrictEqual(dashboard.summary.currentTicketIds, ['ticket:beta', 'ticket:gamma']);
assert.strictEqual(dashboard.summary.currentTickets.length, 2);
assert.strictEqual(dashboard.summary.currentTickets[0].id, 'ticket:beta');
assert.strictEqual(dashboard.summary.currentTickets[0].metadata.stage, 'upload');
assert.strictEqual(dashboard.summary.currentTickets[1].id, 'ticket:gamma');
assert.strictEqual(dashboard.summary.currentTickets[1].title, 'Drain queue tail');
assert.strictEqual(dashboard.summary.tokenUsages[0].metadata.source, 'worker-update');
assert.strictEqual(dashboard.summary.tokenUsages[3].metadata.source, 'worker-tail');
assert.strictEqual(dashboard.summary.currentTicketMetadatas.length, 2);
assert.strictEqual(dashboard.summary.currentTicketMetadatas[0].stage, 'upload');
assert.strictEqual(dashboard.summary.currentTicketMetadatas[1].stage, 'drain');
assert.strictEqual(dashboard.summary.tokenUsageMetadatas.length, 2);
assert.strictEqual(dashboard.summary.tokenUsageMetadatas[0].source, 'worker-update');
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
assert.strictEqual(dashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:delta').currentTicket.metadata.stage, 'drain');
const heartbeatWaitingMerged = updateWorkerHeartbeatRecord(heartbeatWaiting, {
  lastSeenAt: 1762,
  progress: {
    completed: 5,
    total: 10,
    summary: '5 of 10 complete'
  },
  currentTicket: {
    summary: 'Waiting for upload confirmation'
  },
  tokenUsage: {
    output: 95,
    total: 1355
  },
  producedArtifactCount: 3
});
assert.strictEqual(heartbeatWaitingMerged.progress.metadata.phase, 'upload');
assert.strictEqual(heartbeatWaitingMerged.currentTicket.metadata.stage, 'upload');
assert.strictEqual(heartbeatWaitingMerged.tokenUsage.metadata.source, 'worker-update');
const mergedDashboard = createWorkerHeartbeatDashboard([
  heartbeatActive,
  heartbeatWaitingMerged,
  heartbeatIdle,
  heartbeatFinished,
  heartbeatActiveLater
]);
assert.strictEqual(mergedDashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').progress.metadata.phase, 'upload');
assert.strictEqual(mergedDashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').tokenUsage.metadata.source, 'worker-update');
assert.strictEqual(mergedDashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').currentTicket.metadata.stage, 'upload');
assert.strictEqual(mergedDashboard.summary.heartbeatMetadatas.length, 1);
assert.strictEqual(mergedDashboard.summary.heartbeatMetadatas[0].source, 'worker-pulse');
assert.strictEqual(mergedDashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').progress.summary, '5 of 10 complete');
assert.strictEqual(mergedDashboard.summary.progressMetadatas[0].phase, 'upload');
assert.strictEqual(mergedDashboard.summary.tokenUsageMetadatas[0].source, 'worker-update');
assert.strictEqual(mergedDashboard.summary.currentTicketMetadatas[0].stage, 'upload');
const refreshedDashboard = createWorkerHeartbeatDashboard([
  heartbeatActive,
  heartbeatWaitingRefreshed,
  heartbeatIdle,
  heartbeatFinished,
  heartbeatActiveLater
]);
assert.strictEqual(refreshedDashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').progress.metadata.phase, 'upload-refresh');
assert.strictEqual(refreshedDashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').tokenUsage.metadata.source, 'worker-refresh');
assert.strictEqual(refreshedDashboard.live.find((heartbeat) => heartbeat.leaseId === 'lease:alpha').currentTicket.metadata.stage, 'upload-confirmed');
assert.strictEqual(refreshedDashboard.summary.heartbeatMetadatas.length, 1);
assert.strictEqual(refreshedDashboard.summary.heartbeatMetadatas[0].source, 'worker-pulse');
assert.strictEqual(refreshedDashboard.summary.progressMetadatas[0].phase, 'upload-refresh');
assert.strictEqual(refreshedDashboard.summary.tokenUsageMetadatas[0].source, 'worker-refresh');
assert.strictEqual(refreshedDashboard.summary.currentTicketMetadatas[0].stage, 'upload-confirmed');
assert.strictEqual(completedExecution.producedArtifacts.length, 2);

const mergeLeaseActive = createWorkerMergeLeaseRecord({
  id: 'merge-lease:alpha-active',
  agentId: 'agent:alpha',
  leaseId: 'lease:alpha',
  taskId: 'merge.autonomous',
  queue: 'merge',
  runtime: 'edge',
  assignedScope: {
    kind: 'semantic-region',
    scopeId: 'packages/frontier-worker/src/index.ts#autonomousMergeLeaseRecord',
    queueId: 'merge',
    queueIds: ['merge']
  },
  selectedAssignment: {
    id: 'assignment:merge-review',
    queueId: 'merge',
    queueItemId: 'queue:item:merge:review',
    taskId: 'merge.autonomous',
    scopeId: 'lane:merge',
    leaseKey: 'lease:merge:review',
    title: 'merge.autonomous',
    status: 'selected'
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 100, output: 20, total: 120 },
  touchedFiles: ['packages/frontier-worker/src/index.ts', 'packages/frontier-worker/src/index.ts', 'packages/frontier-worker/README.md'],
  producedArtifacts: ['agent-runs/alpha/merge.json', 'agent-runs/alpha/merge.json'],
  status: 'active',
  promotionTarget: 'lane:merge'
});
const mergeLeaseApplied = createWorkerMergeLeaseRecord({
  agentId: 'agent:alpha',
  leaseId: 'lease:alpha',
  taskId: 'merge.autonomous',
  queue: 'merge',
  runtime: 'edge',
  assignedScope: {
    kind: 'queue',
    queueId: 'merge',
    queueIds: ['merge']
  },
  selectedAssignment: {
    id: 'assignment:merge-apply',
    queueId: 'merge',
    queueItemId: 'queue:item:merge:apply',
    taskId: 'merge.autonomous',
    scopeId: 'lane:merge',
    leaseKey: 'lease:merge:apply',
    title: 'merge.autonomous',
    status: 'selected'
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 30, output: 5, total: 35 },
  touchedFiles: ['packages/frontier-worker/test/smoke.mjs'],
  producedArtifacts: ['agent-runs/alpha/result.json'],
  verificationResult: {
    status: 'passed',
    command: 'npm test',
    summary: 'focused gate passed',
    checkedAt: 1700
  },
  status: 'applied',
  decision: 'applied',
  promotionTarget: 'root'
});
const mergeLeaseCompleted = createWorkerMergeLeaseRecord({
  agentId: 'agent:beta',
  leaseId: 'lease:beta',
  taskId: 'merge.cleanup',
  queue: 'merge',
  runtime: 'edge',
  assignedScope: {
    kind: 'queue',
    queueId: 'merge',
    queueIds: ['merge']
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 50, output: 10, total: 60 },
  touchedFiles: ['packages/frontier-worker/README.md'],
  producedArtifacts: ['agent-runs/beta/merge.json'],
  verificationResult: {
    status: 'passed',
    summary: 'applied and committed'
  },
  status: 'completed',
  decision: 'completed',
  promotionTarget: 'lane:merge'
});
const mergeLeaseRerun = createWorkerMergeLeaseRecord({
  agentId: 'agent:gamma',
  leaseId: 'lease:gamma',
  taskId: 'merge.retry',
  queue: 'merge',
  runtime: 'edge',
  assignedScope: {
    kind: 'queue',
    queueId: 'merge',
    queueIds: ['merge']
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 70, output: 15, total: 85 },
  touchedFiles: ['packages/frontier-worker/src/index.ts'],
  producedArtifacts: ['agent-runs/gamma/rerun.json'],
  verificationResult: {
    status: 'failed',
    summary: 'stale against head'
  },
  status: 'rerun',
  decision: 'rerun',
  promotionTarget: 'lane:merge'
});
const mergeLeaseConflict = createWorkerMergeLeaseRecord({
  agentId: 'agent:delta',
  leaseId: 'lease:delta',
  taskId: 'merge.conflict',
  queue: 'merge',
  runtime: 'edge',
  assignedScope: {
    kind: 'queue',
    queueId: 'merge',
    queueIds: ['merge']
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 40, output: 0, total: 40 },
  touchedFiles: ['packages/frontier-worker/src/index.ts'],
  producedArtifacts: ['agent-runs/delta/conflict.json'],
  verificationResult: {
    status: 'blocked',
    summary: 'git apply --check failed'
  },
  status: 'conflict',
  decision: 'conflict',
  promotionTarget: 'root'
});
const mergeLeaseHumanQuestion = createWorkerMergeLeaseRecord({
  agentId: 'agent:epsilon',
  leaseId: 'lease:epsilon',
  taskId: 'merge.question',
  queue: 'merge',
  runtime: 'edge',
  assignedScope: {
    kind: 'queue',
    queueId: 'merge',
    queueIds: ['merge']
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 10, output: 5, total: 15 },
  touchedFiles: ['packages/frontier-worker/README.md'],
  producedArtifacts: ['agent-runs/epsilon/question.json'],
  verificationResult: {
    status: 'pending',
    summary: 'human answer needed'
  },
  status: 'true-human-question',
  decision: 'true-human-question',
  promotionTarget: 'human'
});
const mergeLeaseActiveSecond = createWorkerMergeLeaseRecord({
  agentId: 'agent:zeta',
  leaseId: 'lease:zeta',
  taskId: 'merge.active',
  queue: 'merge',
  runtime: 'edge',
  assignedScope: {
    kind: 'queue',
    queueId: 'merge',
    queueIds: ['merge']
  },
  modelId: 'gpt-5.4-mini',
  tokenUsage: { input: 5, output: 0, total: 5 },
  touchedFiles: ['packages/frontier-worker/src/index.ts'],
  producedArtifacts: ['agent-runs/zeta/active.json'],
  status: 'active',
  promotionTarget: 'lane:merge'
});
const mergeLeaseDashboard = createWorkerMergeLeaseDashboard([
  mergeLeaseActive,
  mergeLeaseApplied,
  mergeLeaseCompleted,
  mergeLeaseRerun,
  mergeLeaseConflict,
  mergeLeaseHumanQuestion,
  mergeLeaseActiveSecond
]);
assert.strictEqual(mergeLeaseDashboard.records.length, 7);
assert.strictEqual(mergeLeaseDashboard.activeAgents.length, 6);
assert.strictEqual(mergeLeaseDashboard.summary.recordCount, 7);
assert.strictEqual(mergeLeaseDashboard.summary.agentCount, 6);
assert.strictEqual(mergeLeaseDashboard.summary.activeCount, 1);
assert.strictEqual(mergeLeaseDashboard.summary.completedCount, 1);
assert.strictEqual(mergeLeaseDashboard.summary.appliedCount, 1);
assert.strictEqual(mergeLeaseDashboard.summary.rerunCount, 1);
assert.strictEqual(mergeLeaseDashboard.summary.conflictCount, 1);
assert.strictEqual(mergeLeaseDashboard.summary.waitingOnHumanCount, 1);
assert.strictEqual(mergeLeaseDashboard.summary.trueHumanQuestionCount, 1);
assert.deepStrictEqual([...mergeLeaseDashboard.summary.agentIds].sort(), ['agent:alpha', 'agent:beta', 'agent:delta', 'agent:epsilon', 'agent:gamma', 'agent:zeta']);
assert.deepStrictEqual([...mergeLeaseDashboard.summary.promotionTargets].sort(), ['human', 'lane:merge', 'root']);
assert.strictEqual(mergeLeaseDashboard.summary.tokenUsage.total, 360);
assert.strictEqual(mergeLeaseDashboard.summary.touchedFileCount, 3);
assert.strictEqual(mergeLeaseDashboard.summary.producedArtifactCount, 7);
assert.strictEqual(mergeLeaseHumanQuestion.status, 'waiting-on-human');
assert.strictEqual(mergeLeaseHumanQuestion.decision, 'true-human-question');
assert.strictEqual(mergeLeaseHumanQuestion.endedAt, undefined);
assert.strictEqual(mergeLeaseHumanQuestion.durationMs, undefined);
const alphaRow = mergeLeaseDashboard.activeAgents.find((row) => row.agentId === 'agent:alpha');
assert.strictEqual(alphaRow.status, 'applied');
assert.strictEqual(alphaRow.decision, 'applied');
assert.strictEqual(alphaRow.recordCount, 2);
assert.strictEqual(alphaRow.summary.includes('records=2'), true);
assert.strictEqual(alphaRow.summary.includes('assignment=merge.autonomous'), true);
assert.strictEqual(alphaRow.selectedAssignment.queueItemId, 'queue:item:merge:apply');
assert.strictEqual(alphaRow.selectedAssignment.leaseKey, 'lease:merge:apply');
assert.strictEqual(alphaRow.selectedAssignment.status, 'selected');
assert.deepStrictEqual(alphaRow.touchedFiles, ['packages/frontier-worker/src/index.ts', 'packages/frontier-worker/README.md', 'packages/frontier-worker/test/smoke.mjs']);
assert.deepStrictEqual(alphaRow.producedArtifacts, ['agent-runs/alpha/merge.json', 'agent-runs/alpha/result.json']);
assert.strictEqual(alphaRow.tokenUsage.total, 155);
assert.strictEqual(alphaRow.verificationResult.command, 'npm test');
const zetaRow = mergeLeaseDashboard.activeAgents.find((row) => row.agentId === 'agent:zeta');
assert.strictEqual(zetaRow.status, 'active');
assert.strictEqual(zetaRow.summary.includes('status=active'), true);
assert.strictEqual(zetaRow.summary.includes('records='), false);

const activeCoordinator = createWorkerCoordinatorRecord({
  id: 'coordinator-worker-active',
  manifestId: manifest.id,
  taskId: 'thumbnail.generate',
  queue: 'media',
  runtime: 'edge',
  agentId: 'agent:omega',
  role: 'worker',
  queueScope: {
    kind: 'queue',
    queueId: 'media',
    queueIds: ['media']
  },
  leaseKeys: ['lease:media:worker', 'lease:media:worker:gate'],
  verificationGates: [{
    id: 'gate:worker-preflight',
    name: 'worker preflight',
    status: 'running',
    command: 'npm test',
    required: true
  }],
  status: 'active',
  startedAt: 1800,
  tokenUsage: { input: 120, output: 30, total: 150 },
  followUpQueueItems: [{
    queueId: 'media',
    queueItemId: 'queue:item:media:worker',
    reason: 'hand off worker output'
  }]
});
const waitingCoordinator = updateWorkerCoordinatorRecord(activeCoordinator, {
  id: 'coordinator-local-waiting',
  agentId: 'agent:local',
  role: 'local-coordinator',
  queueScope: {
    kind: 'queue',
    scopeId: 'lane:media',
    queueId: 'media',
    queueIds: ['media', 'media-review']
  },
  selectedAssignment: {
    id: 'assignment:media-review:thumbnail.generate',
    queueId: 'media',
    queueItemId: 'queue:item:media:review',
    taskId: 'thumbnail.generate',
    scopeId: 'lane:media',
    leaseKey: 'lease:media:local',
    title: 'thumbnail.generate',
    status: 'selected'
  },
  leaseKeys: ['lease:media:local'],
  verificationGates: [{
    id: 'gate:apply',
    name: 'apply patch',
    status: 'pending',
    command: 'git apply --check',
    required: true
  }],
  status: 'waiting',
  startedAt: 1820,
  endedAt: 1830,
  tokenUsage: { input: 220, output: 40, total: 260 },
  followUpQueueItems: [{
    queueId: 'media-review',
    queueItemId: 'queue:item:media:review',
    status: 'queued',
    reason: 'awaiting apply gate'
  }]
});
const applyingCoordinator = createWorkerCoordinatorRecord({
  id: 'coordinator-package-applying',
  manifestId: manifest.id,
  queue: 'media',
  runtime: 'edge',
  agentId: 'agent:package',
  role: 'package-coordinator',
  queueScope: {
    kind: 'package',
    scopeId: 'scope:media-package',
    queueIds: ['media', 'media-review']
  },
  leaseKeys: ['lease:media:package'],
  verificationGates: [{
    id: 'gate:package-test',
    name: 'package test',
    status: 'running',
    command: 'npm test',
    required: true
  }],
  status: 'applying',
  startedAt: 1840,
  tokenUsage: { input: 300, output: 50, total: 350 }
});
const committedCoordinator = createWorkerCoordinatorRecord({
  id: 'coordinator-area-committed',
  manifestId: manifest.id,
  queue: 'media',
  runtime: 'edge',
  agentId: 'agent:area',
  role: 'area-coordinator',
  queueScope: {
    kind: 'area',
    scopeId: 'scope:media-area',
    queueIds: ['media', 'media-review', 'media-root']
  },
  leaseKeys: ['lease:media:area'],
  verificationGates: [{
    id: 'gate:area-test',
    name: 'area test',
    status: 'passed',
    command: 'npm test',
    required: true,
    durationMs: 45
  }],
  terminalDecision: {
    status: 'committed',
    reason: 'verification gates passed',
    decidedAt: 1950,
    decisionId: 'decision:committed'
  },
  followUpQueueItems: [{
    queueId: 'media-review',
    queueItemId: 'queue:item:media:post-commit',
    status: 'ready',
    reason: 'queue next review wave'
  }],
  status: 'committed',
  startedAt: 1900,
  endedAt: 1950,
  durationMs: 50,
  tokenUsage: { input: 500, output: 60, total: 560 }
});
const supersededCoordinator = createWorkerCoordinatorRecord({
  id: 'coordinator-root-superseded',
  manifestId: manifest.id,
  queue: 'media',
  runtime: 'edge',
  agentId: 'agent:root',
  role: 'root-coordinator',
  queueScope: {
    kind: 'root',
    scopeId: 'scope:repo-root',
    queueIds: ['media', 'media-review', 'media-root']
  },
  leaseKeys: ['lease:repo-root:old'],
  verificationGates: [{
    id: 'gate:root-rerun',
    name: 'root rerun',
    status: 'passed',
    command: 'npm test',
    required: false
  }],
  terminalDecision: {
    status: 'superseded',
    reason: 'newer root coordinator lease replaced this run',
    decidedAt: 1975,
    decisionId: 'decision:superseded'
  },
  followUpQueueItems: ['queue:item:media:rerun'],
  status: 'superseded',
  startedAt: 1960,
  endedAt: 1975,
  tokenUsage: { input: 80, output: 10, total: 90 }
});
const conflictBlockedCoordinator = createWorkerCoordinatorRecord({
  id: 'coordinator-root-conflict',
  manifestId: manifest.id,
  queue: 'media',
  runtime: 'edge',
  agentId: 'agent:root-2',
  role: 'root-coordinator',
  queueScope: {
    kind: 'root',
    scopeId: 'scope:repo-root',
    queueIds: ['media', 'media-review', 'media-root']
  },
  leaseKeys: ['lease:repo-root:new'],
  verificationGates: [{
    id: 'gate:root-apply',
    name: 'root apply',
    status: 'failed',
    command: 'git apply --check',
    required: true,
    durationMs: 12
  }],
  terminalDecision: {
    status: 'conflict-blocked',
    reason: 'git apply --check failed against current head',
    decidedAt: 1995,
    decisionId: 'decision:conflict'
  },
  followUpQueueItems: [{
    queueId: 'media-review',
    queueItemId: 'queue:item:media:conflict-rerun',
    status: 'queued',
    reason: 'launch conflict resolution follow-up'
  }],
  status: 'conflict-blocked',
  startedAt: 1980,
  endedAt: 1995,
  tokenUsage: { input: 70, output: 5, total: 75 }
});
assert.deepStrictEqual(
  [activeCoordinator, waitingCoordinator, applyingCoordinator, committedCoordinator, supersededCoordinator, conflictBlockedCoordinator].map((record) => record.status),
  ['active', 'waiting', 'applying', 'committed', 'superseded', 'conflict-blocked']
);
assert.deepStrictEqual(
  [activeCoordinator, waitingCoordinator, applyingCoordinator, committedCoordinator, supersededCoordinator, conflictBlockedCoordinator].map((record) => record.role),
  ['worker', 'local-coordinator', 'package-coordinator', 'area-coordinator', 'root-coordinator', 'root-coordinator']
);
assert.strictEqual(activeCoordinator.terminalDecision, undefined);
assert.strictEqual(waitingCoordinator.terminalDecision, undefined);
assert.strictEqual(applyingCoordinator.terminalDecision, undefined);
assert.strictEqual(committedCoordinator.terminalDecision.status, 'committed');
assert.strictEqual(committedCoordinator.queueScope.kind, 'area');
assert.strictEqual(committedCoordinator.queueScope.queueIds.length, 3);
assert.strictEqual(waitingCoordinator.selectedAssignment.queueItemId, 'queue:item:media:review');
assert.strictEqual(waitingCoordinator.selectedAssignment.leaseKey, 'lease:media:local');
assert.strictEqual(waitingCoordinator.selectedAssignment.status, 'selected');
const updatedWaitingCoordinator = updateWorkerCoordinatorRecord(waitingCoordinator, {
  durationMs: 15
});
assert.strictEqual(updatedWaitingCoordinator.selectedAssignment.taskId, 'thumbnail.generate');
assert.strictEqual(committedCoordinator.leaseKeys.length, 1);
assert.strictEqual(committedCoordinator.followUpQueueItems[0].queueItemId, 'queue:item:media:post-commit');
assert.strictEqual(supersededCoordinator.terminalDecision.status, 'superseded');
assert.strictEqual(conflictBlockedCoordinator.terminalDecision.status, 'conflict-blocked');
assert.strictEqual(conflictBlockedCoordinator.followUpQueueItems[0].queueItemId, 'queue:item:media:conflict-rerun');
assert.strictEqual(activeCoordinator.tokenUsage.total, 150);
assert.strictEqual(waitingCoordinator.tokenUsage.total, 260);
assert.strictEqual(committedCoordinator.durationMs, 50);
assert.strictEqual(conflictBlockedCoordinator.durationMs, 15);
assert.ok(committedCoordinator.proofHash.length > 0);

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

const waitingSession = appendWorkerSessionRecord(createWorkerSession({ id: 'worker-session-2', manifestId: manifest.id }), waitingOnHumanResult, 1680);
assert.strictEqual(waitingSession.summary.recordCount, 1);
assert.strictEqual(waitingSession.summary.waitingOnHumanCount, 1);
assert.strictEqual(waitingSession.summary.failedCount, 0);
assert.deepStrictEqual(waitingSession.summary.taskIds, ['thumbnail.generate']);
const waitingProof = createWorkerProof(waitingSession, { generatedAt: 1690 });
assert.strictEqual(waitingProof.summary.waitingOnHumanCount, 1);
assert.strictEqual(waitingProof.summary.failedCount, 0);

const mixedWaitingSession = appendWorkerSessionRecord(
  appendWorkerSessionRecord(createWorkerSession({ id: 'worker-session-3', manifestId: manifest.id }), blockedRecord, 1675),
  waitingOnHumanResult,
  1680
);
assert.strictEqual(mixedWaitingSession.summary.recordCount, 2);
assert.strictEqual(mixedWaitingSession.summary.failedCount, 0);
assert.strictEqual(mixedWaitingSession.summary.waitingOnHumanCount, 1);
assert.deepStrictEqual(mixedWaitingSession.summary.taskIds, ['thumbnail.generate']);

const liveHeartbeat = createWorkerHeartbeatRecord({
  id: 'heartbeat:worker-dashboard',
  agentId: 'agent:alpha',
  leaseId: 'lease:alpha',
  taskId: 'task:worker-heartbeat',
  queue: 'dashboard',
  runtime: 'worker',
  modelId: 'gpt-5.4-mini',
  status: 'active',
  lastSeenAt: 2400,
  progress: {
    completed: 2,
    total: 5,
    ratio: 0.4,
    summary: '2 of 5 steps completed',
    reason: 'worker is advancing the dashboard record',
    status: 'known',
    metadata: { stream: 'progress' }
  },
  currentTicket: {
    id: 'ticket:worker-heartbeat',
    title: 'Worker heartbeat dashboard',
    summary: 'Emit worker heartbeat, progress, token, and current-ticket metadata.',
    status: 'running',
    taskId: 'task:worker-heartbeat',
    queue: 'dashboard',
    leaseId: 'lease:alpha',
    metadata: { stream: 'ticket' }
  },
  tokenUsage: {
    input: 180,
    output: 36,
    total: 216,
    metadata: { stream: 'tokens' }
  },
  producedArtifactCount: 4,
  metadata: { stream: 'heartbeat' }
});
const refreshedHeartbeat = updateWorkerHeartbeatRecord(liveHeartbeat, {
  lastSeenAt: 2450,
  progress: {
    completed: 3,
    summary: '3 of 5 steps completed',
    metadata: { stream: 'progress-refresh' }
  },
  currentTicket: {
    status: 'waiting',
    metadata: { stream: 'ticket-refresh' }
  },
  tokenUsage: {
    output: 42,
    metadata: { stream: 'tokens-refresh' }
  },
  metadata: { stream: 'heartbeat-refresh' }
});
const heartbeatDashboard = createWorkerHeartbeatDashboard([liveHeartbeat, refreshedHeartbeat]);
assert.strictEqual(heartbeatDashboard.live.length, 1);
assert.strictEqual(heartbeatDashboard.summary.heartbeatCount, 1);
assert.strictEqual(heartbeatDashboard.summary.latestSeenAt, 2450);
assert.deepStrictEqual(heartbeatDashboard.summary.heartbeatMetadatas, [{ stream: 'heartbeat-refresh' }]);
assert.deepStrictEqual(heartbeatDashboard.summary.progressMetadatas, [{ stream: 'progress-refresh' }]);
assert.deepStrictEqual(heartbeatDashboard.summary.tokenUsageMetadatas, [{ stream: 'tokens-refresh' }]);
assert.deepStrictEqual(heartbeatDashboard.summary.currentTicketMetadatas, [{ stream: 'ticket-refresh' }]);
assert.deepStrictEqual(heartbeatDashboard.summary.currentTicketIds, ['ticket:worker-heartbeat']);
assert.strictEqual(heartbeatDashboard.summary.progresses[0].completed, 3);
assert.strictEqual(heartbeatDashboard.summary.progresses[0].metadata.stream, 'progress-refresh');
assert.strictEqual(heartbeatDashboard.summary.currentTickets[0].status, 'waiting');
assert.strictEqual(heartbeatDashboard.summary.currentTickets[0].metadata.stream, 'ticket-refresh');
assert.strictEqual(heartbeatDashboard.summary.tokenUsage.input, 180);
assert.strictEqual(heartbeatDashboard.summary.tokenUsage.output, 42);
assert.strictEqual(heartbeatDashboard.summary.tokenUsage.total, 216);
assert.strictEqual(heartbeatDashboard.live[0].metadata.stream, 'heartbeat-refresh');
assert.strictEqual(heartbeatDashboard.live[0].progress.metadata.stream, 'progress-refresh');
assert.strictEqual(heartbeatDashboard.live[0].currentTicket.metadata.stream, 'ticket-refresh');
assert.strictEqual(heartbeatDashboard.live[0].tokenUsage.metadata.stream, 'tokens-refresh');

const jsonl = encodeWorkerJsonl([plan, record]);
assert.strictEqual(decodeWorkerJsonl(jsonl).length, 2);
assert.notStrictEqual(createWorkerProof(manifest, { generatedAt: 1 }).hash.length, 0);
assert.strictEqual(JSON.stringify(redactWorkerManifest(manifest)).includes('secret'), false);
assert.strictEqual(calculateWorkerRetryAt({ attempts: 4, initialDelayMs: 100, backoff: 2, maxDelayMs: 1000 }, 3, 1000), 1400);
