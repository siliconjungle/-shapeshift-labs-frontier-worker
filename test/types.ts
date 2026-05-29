import {
  compileWorker,
  createWorkerDedupeIndex,
  createWorkerManifest,
  planWorkerTask,
  recordWorkerResult,
  type FrontierWorkerManifest,
  type FrontierWorkerPlan,
  type FrontierWorkerRecord
} from '../dist/index.js';

const manifest: FrontierWorkerManifest = createWorkerManifest({
  id: 'typed.worker',
  tasks: [{
    id: 'thumbnail.generate',
    queue: 'media',
    idempotencyKey: 'thumb:1',
    reads: ['assets.1'],
    writes: ['assets.1.thumb'],
    output: { patchPath: '/assets/1/thumb' }
  }]
});

const compiled = compileWorker(manifest);
const plan: FrontierWorkerPlan = planWorkerTask(compiled, { taskId: 'thumbnail.generate' });
const record: FrontierWorkerRecord = recordWorkerResult(compiled, {
  taskId: 'thumbnail.generate',
  output: { uri: 's3://assets/1/thumb.jpg' }
});
const dedupe = createWorkerDedupeIndex([record]);

plan.expectedPatch satisfies readonly { path: string }[];
record.proofHash satisfies string;
dedupe.entries satisfies Record<string, { key: string }>;
