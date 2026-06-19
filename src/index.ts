import type { JsonObject, JsonValue } from '@shapeshift-labs/frontier';
import { cloneJson } from '@shapeshift-labs/frontier/clone';
import {
  createFrontierRegistryGraph,
  normalizeFrontierRegistryPath,
  type FrontierRegistryEdge,
  type FrontierRegistryEntry,
  type FrontierRegistryGraph,
  type FrontierRegistryImpact,
  type FrontierRegistryImpactInput,
  type FrontierRegistryPath,
  type FrontierRegistrySource
} from '@shapeshift-labs/frontier/registry';

export const FRONTIER_WORKER_MANIFEST_KIND = 'frontier.worker.manifest';
export const FRONTIER_WORKER_MANIFEST_VERSION = 1;
export const FRONTIER_WORKER_TASK_KIND = 'frontier.worker.task';
export const FRONTIER_WORKER_TASK_VERSION = 1;
export const FRONTIER_WORKER_PLAN_KIND = 'frontier.worker.plan';
export const FRONTIER_WORKER_PLAN_VERSION = 1;
export const FRONTIER_WORKER_RECORD_KIND = 'frontier.worker.record';
export const FRONTIER_WORKER_RECORD_VERSION = 1;
export const FRONTIER_WORKER_EXECUTION_RECORD_KIND = 'frontier.worker.execution-record';
export const FRONTIER_WORKER_EXECUTION_RECORD_VERSION = 1;
export const FRONTIER_WORKER_COORDINATOR_RECORD_KIND = 'frontier.worker.coordinator-record';
export const FRONTIER_WORKER_COORDINATOR_RECORD_VERSION = 1;
export const FRONTIER_WORKER_OUTCOME_RECORD_KIND = 'frontier.worker.outcome-record';
export const FRONTIER_WORKER_OUTCOME_RECORD_VERSION = 1;
export const FRONTIER_WORKER_RESULT_RECORD_KIND = 'frontier.worker.result-record';
export const FRONTIER_WORKER_RESULT_RECORD_VERSION = 1;
export const FRONTIER_WORKER_RESULT_ENVELOPE_KIND = 'frontier.worker.result-envelope';
export const FRONTIER_WORKER_RESULT_ENVELOPE_VERSION = 1;
export const FRONTIER_WORKER_MERGE_BUNDLE_STATE_KIND = 'frontier.worker.merge-bundle-state';
export const FRONTIER_WORKER_MERGE_BUNDLE_STATE_VERSION = 1;
export const FRONTIER_WORKER_MERGE_LEASE_RECORD_KIND = 'frontier.worker.merge-lease-record';
export const FRONTIER_WORKER_MERGE_LEASE_RECORD_VERSION = 1;
export const FRONTIER_WORKER_MERGE_LEASE_DASHBOARD_KIND = 'frontier.worker.merge-lease-dashboard';
export const FRONTIER_WORKER_HEARTBEAT_KIND = 'frontier.worker.heartbeat';
export const FRONTIER_WORKER_HEARTBEAT_VERSION = 1;
export const FRONTIER_WORKER_SESSION_KIND = 'frontier.worker.session';
export const FRONTIER_WORKER_SESSION_VERSION = 1;
export const FRONTIER_WORKER_DEDUPE_INDEX_KIND = 'frontier.worker.dedupe-index';
export const FRONTIER_WORKER_DEDUPE_INDEX_VERSION = 1;
export const FRONTIER_WORKER_PROOF_KIND = 'frontier.worker.proof';
export const FRONTIER_WORKER_PROOF_VERSION = 1;
export const FRONTIER_WORKER_WAITING_ON_HUMAN_STATUS = 'waiting-on-human';

export type FrontierWorkerMaybePromise<T> = T | Promise<T>;
export type FrontierWorkerRuntime = 'worker' | 'edge' | 'serverless' | 'queue' | 'cron' | string;
export type FrontierWorkerTaskStatus =
  | 'planned'
  | 'queued'
  | 'running'
  | typeof FRONTIER_WORKER_WAITING_ON_HUMAN_STATUS
  | 'ok'
  | 'failed'
  | 'retrying'
  | 'cancelled'
  | 'deduped'
  | 'timed-out'
  | 'partial'
  | 'blocked'
  | string;
export type FrontierWorkerOutcomeStatus = 'successful' | 'rerun' | 'rejected' | 'partial' | 'unknown' | string;
export type FrontierWorkerUsefulOutputClassification = 'useful' | 'mixed' | 'not-useful' | 'unknown' | string;
export type FrontierWorkerRoutingFeedbackHintDirection = 'prefer-cheaper' | 'prefer-faster' | 'rerun' | 'reject' | 'hold' | string;
export type FrontierWorkerDedupeMode =
  | 'none'
  | 'drop'
  | 'replace'
  | 'preserve-run-at'
  | 'unsafe-dedupe'
  | string;
export type FrontierWorkerLogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | string;
export type FrontierWorkerHeartbeatStatus = 'active' | 'waiting' | 'idle' | 'finished' | string;
export type FrontierWorkerCoordinatorRole =
  | 'worker'
  | 'local-coordinator'
  | 'package-coordinator'
  | 'area-coordinator'
  | 'root-coordinator'
  | string;
export type FrontierWorkerCoordinatorStatus =
  | 'active'
  | 'waiting'
  | 'applying'
  | 'committed'
  | 'superseded'
  | 'conflict-blocked'
  | string;
export type FrontierWorkerCoordinatorTerminalDecisionStatus =
  | 'committed'
  | 'superseded'
  | 'conflict-blocked'
  | 'rerun'
  | 'rejected'
  | 'failed'
  | 'skipped'
  | string;
export type FrontierWorkerCoordinatorGateStatus = 'pending' | 'running' | 'passed' | 'failed' | 'skipped' | 'blocked' | string;

export interface FrontierWorkerCoordinatorQueueScopeInput {
  kind?: string;
  scopeId?: string;
  queueId?: string;
  queueIds?: readonly string[];
  metadata?: unknown;
}

export interface FrontierWorkerCoordinatorQueueScope {
  kind: string;
  scopeId?: string;
  queueId?: string;
  queueIds: string[];
  metadata?: JsonObject;
}

export interface FrontierWorkerCoordinatorAssignmentInput {
  id?: string;
  queueId?: string;
  queueItemId?: string;
  taskId?: string;
  scopeId?: string;
  leaseKey?: string;
  title?: string;
  status?: string;
  metadata?: unknown;
}

export interface FrontierWorkerCoordinatorAssignment {
  id: string;
  queueId?: string;
  queueItemId?: string;
  taskId?: string;
  scopeId?: string;
  leaseKey?: string;
  title: string;
  status: string;
  metadata?: JsonObject;
}

export interface FrontierWorkerCoordinatorVerificationGateInput {
  id?: string;
  name?: string;
  status?: FrontierWorkerCoordinatorGateStatus;
  command?: string;
  required?: boolean;
  startedAt?: number;
  endedAt?: number;
  durationMs?: number;
  metadata?: unknown;
}

export interface FrontierWorkerCoordinatorVerificationGate {
  id: string;
  name: string;
  status: FrontierWorkerCoordinatorGateStatus;
  command?: string;
  required: boolean;
  startedAt?: number;
  endedAt?: number;
  durationMs?: number;
  metadata?: JsonObject;
}

export interface FrontierWorkerCoordinatorTerminalDecisionInput {
  status?: FrontierWorkerCoordinatorTerminalDecisionStatus;
  reason?: string;
  decidedAt?: number;
  decisionId?: string;
  metadata?: unknown;
}

export interface FrontierWorkerCoordinatorTerminalDecision {
  status: FrontierWorkerCoordinatorTerminalDecisionStatus;
  reason?: string;
  decidedAt?: number;
  decisionId?: string;
  metadata?: JsonObject;
}

export interface FrontierWorkerCoordinatorFollowUpQueueItemInput {
  queueId?: string;
  queueItemId?: string;
  taskId?: string;
  leaseKey?: string;
  reason?: string;
  status?: string;
  metadata?: unknown;
}

export interface FrontierWorkerCoordinatorFollowUpQueueItem {
  queueId?: string;
  queueItemId?: string;
  taskId?: string;
  leaseKey?: string;
  reason?: string;
  status?: string;
  metadata?: JsonObject;
}

export interface FrontierWorkerSourceInput {
  file: string;
  line?: number;
  column?: number;
  symbol?: string;
  exportName?: string;
  package?: string;
}

export interface FrontierWorkerPatchTemplateInput {
  op?: string;
  path: FrontierRegistryPath | string;
  from?: FrontierRegistryPath | string;
  value?: unknown;
  oldValue?: unknown;
  metadata?: unknown;
}

export interface FrontierWorkerPatchTemplate {
  op: string;
  path: string;
  from?: string;
  value?: JsonValue;
  oldValue?: JsonValue;
  metadata?: JsonObject;
}

export interface FrontierWorkerRetryPolicyInput {
  attempts?: number;
  maxAttempts?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoff?: number;
  jitter?: 'none' | 'full' | 'equal' | string;
  retryOn?: readonly string[];
  nonRetryable?: readonly string[];
  metadata?: unknown;
}

export interface FrontierWorkerRetryPolicy {
  attempts: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoff: number;
  jitter: string;
  retryOn: string[];
  nonRetryable: string[];
  metadata?: JsonObject;
}

export interface FrontierWorkerDedupePolicyInput {
  mode?: FrontierWorkerDedupeMode;
  ttlMs?: number;
  scope?: string;
  metadata?: unknown;
}

export interface FrontierWorkerDedupePolicy {
  mode: FrontierWorkerDedupeMode;
  ttlMs?: number;
  scope?: string;
  metadata?: JsonObject;
}

export interface FrontierWorkerAssetInput {
  id: string;
  kind?: string;
  uri?: string;
  path?: string;
  contentType?: string;
  bytes?: number;
  hash?: string;
  metadata?: unknown;
}

export interface FrontierWorkerAsset {
  id: string;
  kind: string;
  uri?: string;
  path?: string;
  contentType?: string;
  bytes?: number;
  hash?: string;
  metadata?: JsonObject;
}

export interface FrontierWorkerTokenUsageInput {
  input?: number;
  output?: number;
  total?: number;
  metadata?: unknown;
}

export interface FrontierWorkerTokenUsage {
  input?: number;
  output?: number;
  total?: number;
  metadata?: JsonObject;
}

export interface FrontierWorkerOutcomeUsageInput {
  inputTokens?: number;
  cachedInputTokens?: number;
  uncachedInputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  metadata?: unknown;
}

export interface FrontierWorkerOutcomeUsage {
  inputTokens?: number;
  cachedInputTokens?: number;
  uncachedInputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  metadata?: JsonObject;
}

export interface FrontierWorkerOutcomeCostEstimateInput {
  currency?: 'USD' | string;
  unitTokens?: number;
  pricingModel?: string;
  pricingSource?: string;
  pricingSourceCheckedAt?: string;
  inputTokens?: number;
  cachedInputTokens?: number;
  uncachedInputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  inputCostUsd?: number;
  cachedInputCostUsd?: number;
  uncachedInputCostUsd?: number;
  outputCostUsd?: number;
  estimatedCostUsd?: number;
  estimated?: boolean;
  reason?: string;
  pricing?: JsonValue;
  metadata?: unknown;
}

export interface FrontierWorkerOutcomeCostEstimate {
  currency: 'USD' | string;
  unitTokens: number;
  pricingModel?: string;
  pricingSource?: string;
  pricingSourceCheckedAt?: string;
  inputTokens?: number;
  cachedInputTokens?: number;
  uncachedInputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  inputCostUsd?: number;
  cachedInputCostUsd?: number;
  uncachedInputCostUsd?: number;
  outputCostUsd?: number;
  estimatedCostUsd?: number;
  estimated: boolean;
  reason?: string;
  pricing?: JsonValue;
  metadata?: JsonObject;
}

export interface FrontierWorkerRoutingFeedbackHintInput {
  kind?: string;
  direction?: FrontierWorkerRoutingFeedbackHintDirection;
  reason?: string;
  modelChoice?: string;
  nextModelChoice?: string;
  confidence?: number;
  metadata?: unknown;
}

export interface FrontierWorkerRoutingFeedbackHint {
  kind: string;
  direction?: FrontierWorkerRoutingFeedbackHintDirection;
  reason?: string;
  modelChoice?: string;
  nextModelChoice?: string;
  confidence?: number;
  metadata?: JsonObject;
}

export interface FrontierWorkerOutcomeRecordInput {
  id?: string;
  manifestId?: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  status?: FrontierWorkerOutcomeStatus;
  modelChoice?: string;
  usage?: FrontierWorkerOutcomeUsageInput;
  costEstimate?: FrontierWorkerOutcomeCostEstimateInput;
  usefulOutput?: FrontierWorkerUsefulOutputClassification;
  routingFeedbackHints?: readonly (FrontierWorkerRoutingFeedbackHintInput | string)[];
  createdAt?: number;
  endedAt?: number;
  durationMs?: number;
  metadata?: unknown;
}

export interface FrontierWorkerOutcomeRecord {
  kind: typeof FRONTIER_WORKER_OUTCOME_RECORD_KIND;
  version: typeof FRONTIER_WORKER_OUTCOME_RECORD_VERSION;
  id: string;
  manifestId: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  status: FrontierWorkerOutcomeStatus;
  modelChoice?: string;
  usage?: FrontierWorkerOutcomeUsage;
  costEstimate?: FrontierWorkerOutcomeCostEstimate;
  usefulOutput: FrontierWorkerUsefulOutputClassification;
  routingFeedbackHints: FrontierWorkerRoutingFeedbackHint[];
  createdAt: number;
  endedAt?: number;
  durationMs?: number;
  metadata?: JsonObject;
  proofHash: string;
}

export interface FrontierWorkerExecutionRecordInput {
  taskId?: string;
  agentId?: string;
  modelId?: string;
  terminalStatus?: FrontierWorkerTaskStatus;
  startedAt?: number;
  endedAt?: number;
  durationMs?: number;
  tokenUsage?: FrontierWorkerTokenUsageInput;
  touchedFiles?: readonly string[];
  producedArtifacts?: readonly string[];
  metadata?: unknown;
}

export interface FrontierWorkerExecutionRecord {
  kind: typeof FRONTIER_WORKER_EXECUTION_RECORD_KIND;
  version: typeof FRONTIER_WORKER_EXECUTION_RECORD_VERSION;
  taskId: string;
  agentId?: string;
  modelId?: string;
  terminalStatus: FrontierWorkerTaskStatus;
  startedAt: number;
  endedAt?: number;
  durationMs?: number;
  tokenUsage?: FrontierWorkerTokenUsage;
  touchedFiles: string[];
  producedArtifacts: string[];
  metadata?: JsonObject;
}

export type FrontierWorkerMergeLeaseRecordStatus =
  | 'active'
  | 'completed'
  | 'applied'
  | 'rerun'
  | 'conflict'
  | typeof FRONTIER_WORKER_WAITING_ON_HUMAN_STATUS
  | 'true-human-question'
  | string;

export type FrontierWorkerMergeLeaseDecision =
  | 'completed'
  | 'applied'
  | 'rerun'
  | 'conflict'
  | 'true-human-question'
  | string;

export type FrontierWorkerMergeLeaseVerificationStatus =
  | 'pending'
  | 'passed'
  | 'failed'
  | 'blocked'
  | 'skipped'
  | 'unknown'
  | string;

export interface FrontierWorkerMergeLeaseVerificationResultInput {
  status?: FrontierWorkerMergeLeaseVerificationStatus;
  command?: string;
  summary?: string;
  checkedAt?: number;
  metadata?: unknown;
}

export interface FrontierWorkerMergeLeaseVerificationResult {
  status: FrontierWorkerMergeLeaseVerificationStatus;
  command?: string;
  summary?: string;
  checkedAt?: number;
  metadata?: JsonObject;
}

export interface FrontierWorkerMergeLeaseRecordInput {
  id?: string;
  manifestId?: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  agentId?: string;
  leaseId?: string;
  leaseKey?: string;
  assignedScope?: FrontierWorkerCoordinatorQueueScopeInput | FrontierWorkerCoordinatorQueueScope;
  selectedAssignment?: FrontierWorkerCoordinatorAssignmentInput | FrontierWorkerCoordinatorAssignment | string;
  modelId?: string;
  tokenUsage?: FrontierWorkerTokenUsageInput;
  touchedFiles?: readonly string[];
  producedArtifacts?: readonly string[];
  verificationResult?: FrontierWorkerMergeLeaseVerificationResultInput | FrontierWorkerMergeLeaseVerificationResult;
  status?: FrontierWorkerMergeLeaseRecordStatus;
  decision?: FrontierWorkerMergeLeaseDecision;
  promotionTarget?: string;
  createdAt?: number;
  startedAt?: number;
  endedAt?: number;
  durationMs?: number;
  proofHash?: string;
  metadata?: unknown;
}

export interface FrontierWorkerMergeLeaseRecord {
  kind: typeof FRONTIER_WORKER_MERGE_LEASE_RECORD_KIND;
  version: typeof FRONTIER_WORKER_MERGE_LEASE_RECORD_VERSION;
  id: string;
  manifestId: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  agentId?: string;
  leaseId?: string;
  leaseKey?: string;
  assignedScope: FrontierWorkerCoordinatorQueueScope;
  selectedAssignment?: FrontierWorkerCoordinatorAssignment;
  modelId?: string;
  tokenUsage?: FrontierWorkerTokenUsage;
  touchedFiles: string[];
  producedArtifacts: string[];
  verificationResult?: FrontierWorkerMergeLeaseVerificationResult;
  status: FrontierWorkerMergeLeaseRecordStatus;
  decision?: FrontierWorkerMergeLeaseDecision;
  promotionTarget?: string;
  createdAt: number;
  startedAt?: number;
  endedAt?: number;
  durationMs?: number;
  metadata?: JsonObject;
  proofHash: string;
}

export interface FrontierWorkerCoordinatorRecordInput {
  id?: string;
  manifestId?: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  agentId?: string;
  role?: FrontierWorkerCoordinatorRole;
  queueScope?: FrontierWorkerCoordinatorQueueScopeInput;
  selectedAssignment?: FrontierWorkerCoordinatorAssignmentInput | FrontierWorkerCoordinatorAssignment | string;
  leaseKeys?: readonly string[];
  verificationGates?: readonly (FrontierWorkerCoordinatorVerificationGateInput | string)[];
  terminalDecision?: FrontierWorkerCoordinatorTerminalDecisionInput | FrontierWorkerCoordinatorTerminalDecision;
  followUpQueueItems?: readonly (FrontierWorkerCoordinatorFollowUpQueueItemInput | string)[];
  status?: FrontierWorkerCoordinatorStatus;
  startedAt?: number;
  endedAt?: number;
  durationMs?: number;
  tokenUsage?: FrontierWorkerTokenUsageInput;
  metadata?: unknown;
}

export interface FrontierWorkerCoordinatorRecord {
  kind: typeof FRONTIER_WORKER_COORDINATOR_RECORD_KIND;
  version: typeof FRONTIER_WORKER_COORDINATOR_RECORD_VERSION;
  id: string;
  manifestId: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  agentId?: string;
  role: FrontierWorkerCoordinatorRole;
  queueScope: FrontierWorkerCoordinatorQueueScope;
  selectedAssignment?: FrontierWorkerCoordinatorAssignment;
  leaseKeys: string[];
  verificationGates: FrontierWorkerCoordinatorVerificationGate[];
  terminalDecision?: FrontierWorkerCoordinatorTerminalDecision;
  followUpQueueItems: FrontierWorkerCoordinatorFollowUpQueueItem[];
  status: FrontierWorkerCoordinatorStatus;
  startedAt: number;
  endedAt?: number;
  durationMs?: number;
  tokenUsage?: FrontierWorkerTokenUsage;
  metadata?: JsonObject;
  proofHash: string;
}

export interface FrontierWorkerHeartbeatInput {
  id?: string;
  agentId?: string;
  leaseId?: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  modelId?: string;
  status?: FrontierWorkerHeartbeatStatus;
  lastSeenAt?: number;
  waitingReason?: string;
  progress?: FrontierWorkerHeartbeatProgressInput;
  currentTicket?: FrontierWorkerHeartbeatTicketInput;
  tokenUsage?: FrontierWorkerTokenUsageInput;
  producedArtifactCount?: number;
  metadata?: unknown;
}

export interface FrontierWorkerHeartbeatProgressInput {
  completed?: number;
  total?: number;
  ratio?: number;
  summary?: string;
  reason?: string;
  status?: 'known' | 'unknown' | string;
  metadata?: unknown;
}

export interface FrontierWorkerHeartbeatProgress {
  status: 'known' | 'unknown' | string;
  completed: number | null;
  total: number | null;
  ratio: number | null;
  summary?: string;
  reason?: string;
  metadata?: JsonObject;
}

export interface FrontierWorkerHeartbeatTicketInput {
  id?: string;
  title?: string;
  summary?: string;
  status?: string;
  taskId?: string;
  queue?: string;
  leaseId?: string;
  metadata?: unknown;
}

export interface FrontierWorkerHeartbeatTicket {
  id: string;
  title: string;
  summary?: string;
  status: string;
  taskId?: string;
  queue?: string;
  leaseId?: string;
  metadata?: JsonObject;
}

export interface FrontierWorkerHeartbeat {
  kind: typeof FRONTIER_WORKER_HEARTBEAT_KIND;
  version: typeof FRONTIER_WORKER_HEARTBEAT_VERSION;
  id: string;
  agentId?: string;
  leaseId?: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  modelId?: string;
  status: FrontierWorkerHeartbeatStatus;
  lastSeenAt: number;
  waitingReason?: string;
  progress?: FrontierWorkerHeartbeatProgress;
  currentTicket?: FrontierWorkerHeartbeatTicket;
  tokenUsage?: FrontierWorkerTokenUsage;
  producedArtifactCount: number;
  metadata?: JsonObject;
  proofHash: string;
}

export interface FrontierWorkerHeartbeatSummary {
  heartbeatCount: number;
  activeCount: number;
  waitingCount: number;
  idleCount: number;
  finishedCount: number;
  latestSeenAt?: number;
  agentIds: string[];
  leaseIds: string[];
  taskIds: string[];
  queues: string[];
  modelIds: string[];
  producedArtifactCount: number;
  progressCount: number;
  progresses: FrontierWorkerHeartbeatProgress[];
  heartbeatMetadatas: JsonObject[];
  progressMetadatas: JsonObject[];
  currentTicketIds: string[];
  currentTickets: FrontierWorkerHeartbeatTicket[];
  tokenUsages: FrontierWorkerTokenUsage[];
  currentTicketMetadatas: JsonObject[];
  tokenUsageMetadatas: JsonObject[];
  tokenUsage?: FrontierWorkerTokenUsage;
}

export interface FrontierWorkerHeartbeatDashboard {
  kind: 'frontier.worker.heartbeat-dashboard';
  version: 1;
  heartbeats: FrontierWorkerHeartbeat[];
  live: FrontierWorkerHeartbeat[];
  summary: FrontierWorkerHeartbeatSummary;
}

export interface FrontierWorkerMergeLeaseAgentRow {
  id: string;
  title: string;
  agentId?: string;
  leaseId?: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  status: FrontierWorkerMergeLeaseRecordStatus;
  decision?: FrontierWorkerMergeLeaseDecision;
  summary?: string;
  assignedScope: FrontierWorkerCoordinatorQueueScope;
  selectedAssignment?: FrontierWorkerCoordinatorAssignment;
  promotionTarget?: string;
  modelId?: string;
  modelIds: string[];
  tokenUsage?: FrontierWorkerTokenUsage;
  touchedFiles: string[];
  producedArtifacts: string[];
  verificationResult?: FrontierWorkerMergeLeaseVerificationResult;
  recordCount: number;
  createdAt: number;
  latestAt: number;
  recordIds: string[];
  leaseIds: string[];
  taskIds: string[];
  queues: string[];
  statuses: FrontierWorkerMergeLeaseRecordStatus[];
  promotionTargets: string[];
  metadata?: JsonObject;
}

export interface FrontierWorkerMergeLeaseSummary {
  recordCount: number;
  agentCount: number;
  activeCount: number;
  completedCount: number;
  appliedCount: number;
  rerunCount: number;
  conflictCount: number;
  waitingOnHumanCount: number;
  trueHumanQuestionCount: number;
  latestAt?: number;
  agentIds: string[];
  leaseIds: string[];
  taskIds: string[];
  queues: string[];
  promotionTargets: string[];
  modelIds: string[];
  touchedFileCount: number;
  producedArtifactCount: number;
  tokenUsage?: FrontierWorkerTokenUsage;
}

export interface FrontierWorkerMergeLeaseDashboard {
  kind: typeof FRONTIER_WORKER_MERGE_LEASE_DASHBOARD_KIND;
  version: 1;
  records: FrontierWorkerMergeLeaseRecord[];
  activeAgents: FrontierWorkerMergeLeaseAgentRow[];
  summary: FrontierWorkerMergeLeaseSummary;
}

export interface FrontierWorkerOutputSpecInput {
  patchPath?: FrontierRegistryPath | string;
  patches?: readonly FrontierWorkerPatchTemplateInput[];
  producedAssets?: readonly FrontierWorkerAssetInput[];
  assets?: readonly FrontierWorkerAssetInput[];
  metadata?: unknown;
}

export interface FrontierWorkerOutputSpec {
  patchPath?: string;
  patches: FrontierWorkerPatchTemplate[];
  producedAssets: FrontierWorkerAsset[];
  metadata?: JsonObject;
}

export interface FrontierWorkerQueueInput {
  id: string;
  title?: string;
  description?: string;
  runtime?: FrontierWorkerRuntime;
  concurrency?: number;
  rateLimit?: { limit: number; intervalMs: number };
  resources?: readonly string[];
  tags?: readonly string[];
  metadata?: unknown;
}

export interface FrontierWorkerQueue {
  id: string;
  title?: string;
  description?: string;
  runtime?: FrontierWorkerRuntime;
  concurrency?: number;
  rateLimit?: { limit: number; intervalMs: number };
  resources: string[];
  tags: string[];
  metadata?: JsonObject;
}

export interface FrontierWorkerTaskInput {
  id: string;
  title?: string;
  description?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  region?: string;
  input?: unknown;
  inputSchema?: unknown;
  idempotencyKey?: string;
  dedupe?: FrontierWorkerDedupeMode | FrontierWorkerDedupePolicyInput;
  concurrencyKey?: string;
  reads?: readonly string[];
  writes?: readonly string[];
  effects?: readonly string[];
  resources?: readonly string[];
  requires?: readonly string[];
  retry?: FrontierWorkerRetryPolicyInput;
  timeoutMs?: number;
  priority?: number;
  runAt?: number | string;
  delayMs?: number;
  expectedPatch?: readonly FrontierWorkerPatchTemplateInput[];
  output?: FrontierWorkerOutputSpecInput;
  produces?: readonly FrontierWorkerAssetInput[];
  owner?: string;
  package?: string;
  feature?: string;
  tags?: readonly string[];
  source?: FrontierRegistrySource | FrontierWorkerSourceInput;
  metadata?: unknown;
}

export interface FrontierWorkerTask {
  kind: typeof FRONTIER_WORKER_TASK_KIND;
  version: typeof FRONTIER_WORKER_TASK_VERSION;
  id: string;
  title: string;
  description?: string;
  queue: string;
  runtime: FrontierWorkerRuntime;
  region?: string;
  input: JsonObject;
  inputSchema?: JsonObject;
  idempotencyKey?: string;
  dedupe: FrontierWorkerDedupePolicy;
  concurrencyKey?: string;
  reads: string[];
  writes: string[];
  effects: string[];
  resources: string[];
  requires: string[];
  retry: FrontierWorkerRetryPolicy;
  timeoutMs?: number;
  priority: number;
  runAt?: number | string;
  delayMs?: number;
  expectedPatch: FrontierWorkerPatchTemplate[];
  output: FrontierWorkerOutputSpec;
  produces: FrontierWorkerAsset[];
  owner?: string;
  package?: string;
  feature?: string;
  tags: string[];
  source?: FrontierRegistrySource;
  metadata?: JsonObject;
}

export interface FrontierWorkerManifestInput {
  id?: string;
  title?: string;
  description?: string;
  package?: string;
  feature?: string;
  owner?: string;
  tasks?: readonly FrontierWorkerTaskInput[];
  queues?: readonly FrontierWorkerQueueInput[];
  resources?: readonly string[];
  effects?: readonly string[];
  capabilities?: readonly string[];
  tags?: readonly string[];
  source?: FrontierRegistrySource;
  metadata?: unknown;
}

export interface FrontierWorkerManifest {
  kind: typeof FRONTIER_WORKER_MANIFEST_KIND;
  version: typeof FRONTIER_WORKER_MANIFEST_VERSION;
  id: string;
  title?: string;
  description?: string;
  package?: string;
  feature?: string;
  owner?: string;
  tasks: FrontierWorkerTask[];
  queues: FrontierWorkerQueue[];
  resources: string[];
  effects: string[];
  capabilities: string[];
  tags: string[];
  source?: FrontierRegistrySource;
  metadata?: JsonObject;
  summary: FrontierWorkerSummary;
}

export interface FrontierWorkerSummary {
  taskCount: number;
  queueCount: number;
  edgeTaskCount: number;
  serverlessTaskCount: number;
  retryableCount: number;
  idempotentCount: number;
  effectCount: number;
  resourceCount: number;
  outputPathCount: number;
  producedAssetCount: number;
}

export interface FrontierWorkerValidationIssue {
  code: string;
  message: string;
  taskId?: string;
  queueId?: string;
  targetId?: string;
  severity: 'error' | 'warning';
}

export interface FrontierWorkerValidation {
  valid: boolean;
  issues: FrontierWorkerValidationIssue[];
}

export interface FrontierWorkerCompiled {
  kind: 'frontier.worker.compiled';
  version: 1;
  manifest: FrontierWorkerManifest;
  tasksById: ReadonlyMap<string, FrontierWorkerTask>;
  queuesById: ReadonlyMap<string, FrontierWorkerQueue>;
  tasksByQueue: ReadonlyMap<string, readonly string[]>;
  tasksByIdempotencyKey: ReadonlyMap<string, readonly string[]>;
  tasksByResource: ReadonlyMap<string, readonly string[]>;
  tasksByEffect: ReadonlyMap<string, readonly string[]>;
  validation: FrontierWorkerValidation;
  get(taskId: string): FrontierWorkerTask;
  queue(queueId: string): FrontierWorkerTask[];
}

export interface FrontierWorkerPolicyDecision {
  allowed?: boolean;
  access?: 'allow' | 'deny' | 'approval-required' | string;
  requiresApproval?: boolean;
  reasons?: readonly string[];
  allowedTasks?: readonly string[];
  deniedTasks?: readonly string[];
  allowedQueues?: readonly string[];
  deniedQueues?: readonly string[];
  allowedEffects?: readonly string[];
  deniedEffects?: readonly string[];
  redactions?: readonly string[];
  metadata?: JsonObject;
}

export interface FrontierWorkerPolicyEvaluationInput {
  actor?: unknown;
  subject?: unknown;
  action: 'worker.task';
  manifestId: string;
  taskId: string;
  queue: string;
  runtime: string;
  resources: string[];
  capabilities: string[];
  effects: string[];
  state?: unknown;
  input: JsonObject;
  metadata?: JsonObject;
}

export type FrontierWorkerPolicyEvaluator = (
  input: FrontierWorkerPolicyEvaluationInput
) => FrontierWorkerMaybePromise<FrontierWorkerPolicyDecision | null | undefined>;

export interface FrontierWorkerContext {
  actor?: unknown;
  subject?: unknown;
  capabilities?: readonly string[];
  state?: unknown;
  policyDecision?: FrontierWorkerPolicyDecision | null;
  dedupeIndex?: FrontierWorkerDedupeIndex;
  metadata?: unknown;
}

export interface FrontierWorkerPlanInput {
  taskId?: string;
  queue?: string;
  input?: unknown;
  attempt?: number;
  dryRun?: boolean;
  causeId?: string;
  metadata?: unknown;
}

export interface FrontierWorkerPlanOptions {
  now?: number | (() => number);
  policyEvaluator?: FrontierWorkerPolicyEvaluator;
  jitterSeed?: number;
  metadata?: unknown;
}

export interface FrontierWorkerPlan {
  kind: typeof FRONTIER_WORKER_PLAN_KIND;
  version: typeof FRONTIER_WORKER_PLAN_VERSION;
  id: string;
  manifestId: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  status: FrontierWorkerTaskStatus;
  runnable: boolean;
  blockedReasons: string[];
  attempt: number;
  dueAt?: number;
  deadlineAt?: number;
  nextRetryAt?: number;
  idempotencyKey?: string;
  dedupe: FrontierWorkerDedupePolicy;
  reads: string[];
  writes: string[];
  effects: string[];
  resources: string[];
  expectedPatch: FrontierWorkerPatchTemplate[];
  output: FrontierWorkerOutputSpec;
  policyDecision?: FrontierWorkerPolicyDecision;
  causeId?: string;
  createdAt: number;
  descriptor: FrontierWorkerPlanDescriptor;
  metadata?: JsonObject;
}

export interface FrontierWorkerPlanDescriptor {
  raw: JsonObject;
}

export interface FrontierWorkerLogInput {
  level?: FrontierWorkerLogLevel;
  message: string;
  at?: number;
  fields?: unknown;
  metadata?: unknown;
}

export interface FrontierWorkerLog {
  level: FrontierWorkerLogLevel;
  message: string;
  at: number;
  fields?: JsonObject;
  metadata?: JsonObject;
}

export interface FrontierWorkerRecordInput {
  id?: string;
  manifestId?: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  idempotencyKey?: string;
  status?: FrontierWorkerTaskStatus;
  attempt?: number;
  createdAt?: number;
  queuedAt?: number;
  startedAt?: number;
  endedAt?: number;
  durationMs?: number;
  input?: unknown;
  output?: unknown;
  outcome?: FrontierWorkerOutcomeRecord | FrontierWorkerOutcomeRecordInput;
  patches?: readonly FrontierWorkerPatchTemplateInput[];
  producedAssets?: readonly FrontierWorkerAssetInput[];
  execution?: FrontierWorkerExecutionRecord | FrontierWorkerExecutionRecordInput;
  logs?: readonly FrontierWorkerLogInput[];
  traceIds?: readonly string[];
  proofHash?: string;
  nextRetryAt?: number;
  causeId?: string;
  parentId?: string;
  policyDecision?: FrontierWorkerPolicyDecision;
  error?: unknown;
  metadata?: unknown;
}

export interface FrontierWorkerRecord {
  kind: typeof FRONTIER_WORKER_RECORD_KIND;
  version: typeof FRONTIER_WORKER_RECORD_VERSION;
  id: string;
  manifestId: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
  idempotencyKey?: string;
  status: FrontierWorkerTaskStatus;
  attempt: number;
  createdAt: number;
  queuedAt?: number;
  startedAt?: number;
  endedAt?: number;
  durationMs?: number;
  input?: JsonValue;
  output?: JsonValue;
  outcome?: FrontierWorkerOutcomeRecord;
  patches: FrontierWorkerPatchTemplate[];
  producedAssets: FrontierWorkerAsset[];
  execution?: FrontierWorkerExecutionRecord;
  logs: FrontierWorkerLog[];
  traceIds: string[];
  proofHash: string;
  nextRetryAt?: number;
  causeId?: string;
  parentId?: string;
  policyDecision?: FrontierWorkerPolicyDecision;
  error?: string;
  metadata?: JsonObject;
}

export type FrontierWorkerResultTerminalClassification =
  | 'complete'
  | 'evidence-only'
  | 'missing-bundle'
  | 'missing-verification'
  | 'incomplete'
  | 'unknown'
  | string;

export type FrontierWorkerResultGateBackedTerminalClassification =
  | 'gate-backed-complete'
  | 'gate-backed-failed-gate'
  | 'gate-backed-missing-gate'
  | 'gate-backed-incomplete'
  | 'gate-backed-unknown'
  | string;

export interface FrontierWorkerResultWorkerIdentityInput {
  id?: string;
  agentId?: string;
  leaseId?: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
}

export interface FrontierWorkerResultWorkerIdentity {
  id?: string;
  agentId?: string;
  leaseId?: string;
  taskId?: string;
  queue?: string;
  runtime?: FrontierWorkerRuntime;
}

export interface FrontierWorkerMergeBundleStateInput {
  bundleId?: string;
  status?: string;
  path?: string;
  currentHead?: string;
  sourceHead?: string;
  checkedAt?: number;
  metadata?: unknown;
}

export interface FrontierWorkerMergeBundleState {
  kind: typeof FRONTIER_WORKER_MERGE_BUNDLE_STATE_KIND;
  version: typeof FRONTIER_WORKER_MERGE_BUNDLE_STATE_VERSION;
  bundleId?: string;
  status: string;
  path?: string;
  currentHead?: string;
  sourceHead?: string;
  checkedAt?: number;
  metadata?: JsonObject;
}

export interface FrontierWorkerResultCompletenessIssue extends FrontierWorkerValidationIssue {
  field?: string;
  hint?: string;
}

export interface FrontierWorkerResultCompleteness {
  complete: boolean;
  requiredFields: string[];
  missingFields: string[];
  issues: FrontierWorkerResultCompletenessIssue[];
}

export interface FrontierWorkerResultDiagnosticInput {
  code?: string;
  message: string;
  field?: string;
  hint?: string;
  severity?: 'error' | 'warning' | 'info' | string;
  targetId?: string;
  metadata?: unknown;
}

export interface FrontierWorkerResultDiagnostic {
  code: string;
  message: string;
  field?: string;
  hint?: string;
  severity: 'error' | 'warning' | 'info' | string;
  targetId?: string;
  metadata?: JsonObject;
}

export interface FrontierWorkerResultInput extends FrontierWorkerRecordInput {
  worker?: FrontierWorkerResultWorkerIdentityInput;
  workerId?: string;
  agentId?: string;
  leaseId?: string;
  modelId?: string;
  tokenUsage?: FrontierWorkerTokenUsageInput;
  changedFiles?: readonly string[];
  touchedFiles?: readonly string[];
  artifacts?: readonly (string | FrontierWorkerAssetInput)[];
  producedArtifacts?: readonly string[];
  evidencePath?: string;
  evidence?: string;
  evidencePaths?: readonly (string | FrontierWorkerAssetInput)[];
  expectedBundleState?: FrontierWorkerMergeBundleStateInput | FrontierWorkerMergeBundleState | null;
  observedBundleState?: FrontierWorkerMergeBundleStateInput | FrontierWorkerMergeBundleState | null;
  changedFileCount?: number;
  generatedPatch?: boolean;
  missingPatchReason?: string;
  noChange?: boolean;
  plannedGateCount?: number;
  selectedGateCount?: number;
  requiredGateCount?: number;
  passedGateCount?: number;
  failedGateCount?: number;
  gateStatus?: FrontierWorkerCoordinatorGateStatus;
  gateBackedTerminalClassification?: FrontierWorkerResultGateBackedTerminalClassification;
  actionableDiagnostics?: readonly (string | FrontierWorkerResultDiagnosticInput | FrontierWorkerResultCompletenessIssue)[];
  mergeBundleState?: FrontierWorkerMergeBundleStateInput | FrontierWorkerMergeBundleState | null;
  bundleState?: FrontierWorkerMergeBundleStateInput | FrontierWorkerMergeBundleState | null;
  verificationState?: FrontierWorkerMergeLeaseVerificationResultInput | FrontierWorkerMergeLeaseVerificationResult | null;
  verificationResult?: FrontierWorkerMergeLeaseVerificationResultInput | FrontierWorkerMergeLeaseVerificationResult | null;
  terminalClassification?: FrontierWorkerResultTerminalClassification;
  classification?: FrontierWorkerResultTerminalClassification;
  updatedAt?: number;
}

export interface FrontierWorkerResultRecord {
  kind: typeof FRONTIER_WORKER_RESULT_RECORD_KIND;
  version: typeof FRONTIER_WORKER_RESULT_RECORD_VERSION;
  id: string;
  worker: FrontierWorkerResultWorkerIdentity;
  modelId?: string;
  tokenUsage?: FrontierWorkerTokenUsage;
  changedFiles: string[];
  artifacts: string[];
  evidencePath?: string;
  evidencePaths: string[];
  expectedBundleState?: FrontierWorkerMergeBundleState;
  observedBundleState?: FrontierWorkerMergeBundleState;
  mergeBundleState?: FrontierWorkerMergeBundleState;
  changedFileCount: number;
  generatedPatch: boolean;
  missingPatchReason?: string;
  noChange: boolean;
  plannedGateCount?: number;
  selectedGateCount?: number;
  requiredGateCount?: number;
  passedGateCount?: number;
  failedGateCount?: number;
  gateStatus?: FrontierWorkerCoordinatorGateStatus;
  gateBackedTerminalClassification: FrontierWorkerResultGateBackedTerminalClassification;
  actionableDiagnostics: FrontierWorkerResultDiagnostic[];
  verificationState?: FrontierWorkerMergeLeaseVerificationResult;
  terminalClassification: FrontierWorkerResultTerminalClassification;
  createdAt: number;
  updatedAt: number;
  endedAt?: number;
  completeness: FrontierWorkerResultCompleteness;
  metadata?: JsonObject;
  proofHash: string;
}

export interface FrontierWorkerResultEnvelopeInput {
  changedFiles?: readonly string[];
  evidencePath?: string;
  evidencePaths?: readonly (string | FrontierWorkerAssetInput)[];
  plannedGateCount?: number;
  selectedGateCount?: number;
  requiredGateCount?: number;
  passedGateCount?: number;
  failedGateCount?: number;
  gateStatus?: FrontierWorkerCoordinatorGateStatus;
  gateBackedTerminalClassification?: FrontierWorkerResultGateBackedTerminalClassification;
  terminalClassification?: FrontierWorkerResultTerminalClassification;
}

export interface FrontierWorkerResultEnvelope {
  kind: typeof FRONTIER_WORKER_RESULT_ENVELOPE_KIND;
  version: typeof FRONTIER_WORKER_RESULT_ENVELOPE_VERSION;
  changedFiles: string[];
  evidencePath?: string;
  evidencePaths: string[];
  plannedGateCount?: number;
  selectedGateCount?: number;
  requiredGateCount?: number;
  passedGateCount?: number;
  failedGateCount?: number;
  gateStatus?: FrontierWorkerCoordinatorGateStatus;
  gateBackedTerminalClassification: FrontierWorkerResultGateBackedTerminalClassification;
  terminalClassification: FrontierWorkerResultTerminalClassification;
}

export type FrontierWorkerTerminalResultEnvelopeInput = FrontierWorkerResultEnvelopeInput;
export type FrontierWorkerTerminalResultEnvelope = FrontierWorkerResultEnvelope;

export interface FrontierWorkerDedupeEntry {
  key: string;
  taskIds: string[];
  recordIds: string[];
  status?: FrontierWorkerTaskStatus;
  firstSeenAt: number;
  updatedAt: number;
  runAt?: number;
  attempt?: number;
  metadata?: JsonObject;
}

export interface FrontierWorkerDedupeIndex {
  kind: typeof FRONTIER_WORKER_DEDUPE_INDEX_KIND;
  version: typeof FRONTIER_WORKER_DEDUPE_INDEX_VERSION;
  entries: Record<string, FrontierWorkerDedupeEntry>;
}

export interface FrontierWorkerSessionInput {
  id?: string;
  manifestId?: string;
  records?: readonly FrontierWorkerRecordInput[];
  startedAt?: number;
  endedAt?: number;
  metadata?: unknown;
}

export interface FrontierWorkerSession {
  kind: typeof FRONTIER_WORKER_SESSION_KIND;
  version: typeof FRONTIER_WORKER_SESSION_VERSION;
  id: string;
  manifestId?: string;
  records: FrontierWorkerRecord[];
  startedAt: number;
  endedAt?: number;
  metadata?: JsonObject;
  summary: FrontierWorkerSessionSummary;
}

export interface FrontierWorkerSessionSummary {
  recordCount: number;
  okCount: number;
  failedCount: number;
  waitingOnHumanCount: number;
  retryCount: number;
  dedupedCount: number;
  timedOutCount: number;
  taskIds: string[];
  queues: string[];
  producedAssetIds: string[];
  traceIds: string[];
}

export interface FrontierWorkerTimelineEvent {
  id: string;
  at: number;
  taskId?: string;
  queue?: string;
  status: string;
  durationMs?: number;
  message?: string;
}

export interface FrontierWorkerTimeline {
  kind: 'frontier.worker.timeline';
  version: 1;
  manifestId?: string;
  events: FrontierWorkerTimelineEvent[];
}

export interface FrontierWorkerProof {
  kind: typeof FRONTIER_WORKER_PROOF_KIND;
  version: typeof FRONTIER_WORKER_PROOF_VERSION;
  manifestId: string;
  generatedAt: number;
  hash: string;
  summary: FrontierWorkerSummary | FrontierWorkerSessionSummary;
  validation?: FrontierWorkerValidation;
  metadata?: JsonObject;
}

export function defineWorkerTask(input: FrontierWorkerTaskInput): FrontierWorkerTask {
  return normalizeTask(input);
}

export function defineWorkerTasks(input: FrontierWorkerManifestInput): FrontierWorkerManifest {
  return createWorkerManifest(input);
}

export function createWorkerManifest(input: FrontierWorkerManifestInput = {}): FrontierWorkerManifest {
  const tasks = (input.tasks ?? []).map(normalizeTask);
  const queues = normalizeQueues(input.queues, tasks);
  const resources = uniqueStrings(input.resources);
  const effects = uniqueStrings(input.effects);
  const capabilities = uniqueStrings(input.capabilities);
  for (const task of tasks) {
    pushUnique(resources, task.reads);
    pushUnique(resources, task.writes);
    pushUnique(resources, task.resources);
    pushUnique(effects, task.effects);
    pushUnique(capabilities, task.requires);
    for (const asset of task.produces.concat(task.output.producedAssets)) pushUnique(resources, [asset.id, asset.uri, asset.path].filter((value): value is string => !!value));
  }
  return {
    kind: FRONTIER_WORKER_MANIFEST_KIND,
    version: FRONTIER_WORKER_MANIFEST_VERSION,
    id: normalizeId(input.id ?? 'worker', 'worker manifest id'),
    ...(input.title ? { title: input.title } : {}),
    ...(input.description ? { description: input.description } : {}),
    ...(input.package ? { package: input.package } : {}),
    ...(input.feature ? { feature: input.feature } : {}),
    ...(input.owner ? { owner: input.owner } : {}),
    tasks,
    queues,
    resources,
    effects,
    capabilities,
    tags: uniqueStrings(input.tags),
    ...(input.source ? { source: input.source } : {}),
    ...optionalObject('metadata', input.metadata),
    summary: summarizeWorker(tasks, queues, resources, effects)
  };
}

export function compileWorker(manifestOrInput: FrontierWorkerManifest | FrontierWorkerManifestInput): FrontierWorkerCompiled {
  const manifest = isWorkerManifest(manifestOrInput) ? cloneWorkerManifest(manifestOrInput) : createWorkerManifest(manifestOrInput);
  const tasksById = new Map<string, FrontierWorkerTask>();
  const queuesById = new Map<string, FrontierWorkerQueue>();
  const tasksByQueue = new Map<string, string[]>();
  const tasksByIdempotencyKey = new Map<string, string[]>();
  const tasksByResource = new Map<string, string[]>();
  const tasksByEffect = new Map<string, string[]>();
  for (const queue of manifest.queues) queuesById.set(queue.id, queue);
  for (const task of manifest.tasks) {
    tasksById.set(task.id, task);
    pushMap(tasksByQueue, task.queue, task.id);
    if (task.idempotencyKey) pushMap(tasksByIdempotencyKey, task.idempotencyKey, task.id);
    for (const resource of task.reads.concat(task.writes, task.resources)) pushMap(tasksByResource, resource, task.id);
    for (const effect of task.effects) pushMap(tasksByEffect, effect, task.id);
  }
  return {
    kind: 'frontier.worker.compiled',
    version: 1,
    manifest,
    tasksById,
    queuesById,
    tasksByQueue: freezeMapLists(tasksByQueue),
    tasksByIdempotencyKey: freezeMapLists(tasksByIdempotencyKey),
    tasksByResource: freezeMapLists(tasksByResource),
    tasksByEffect: freezeMapLists(tasksByEffect),
    validation: validateWorkerManifest(manifest),
    get(taskId) {
      const task = tasksById.get(normalizeId(taskId, 'worker task id'));
      if (!task) throw new TypeError('unknown worker task: ' + taskId);
      return task;
    },
    queue(queueId) {
      return (tasksByQueue.get(normalizeId(queueId, 'worker queue id')) ?? []).map((id) => {
        const task = tasksById.get(id);
        if (!task) throw new TypeError('unknown worker task: ' + id);
        return task;
      });
    }
  };
}

export const compileWorkers = compileWorker;

export function validateWorkerManifest(manifestOrInput: FrontierWorkerManifest | FrontierWorkerManifestInput): FrontierWorkerValidation {
  const manifest = isWorkerManifest(manifestOrInput) ? manifestOrInput : createWorkerManifest(manifestOrInput);
  const issues: FrontierWorkerValidationIssue[] = [];
  const taskIds = new Set<string>();
  const queueIds = new Set(manifest.queues.map((queue) => queue.id));
  for (const task of manifest.tasks) {
    if (taskIds.has(task.id)) {
      issues.push({ code: 'duplicate-task', message: 'duplicate worker task id: ' + task.id, taskId: task.id, severity: 'error' });
    }
    taskIds.add(task.id);
    if (!queueIds.has(task.queue)) {
      issues.push({ code: 'unknown-queue', message: 'task references an unknown queue: ' + task.queue, taskId: task.id, queueId: task.queue, severity: 'warning' });
    }
    if (task.dedupe.mode !== 'none' && !task.idempotencyKey) {
      issues.push({ code: 'dedupe-without-idempotency-key', message: 'task has dedupe policy but no idempotency key', taskId: task.id, severity: 'warning' });
    }
    if (task.timeoutMs !== undefined && task.timeoutMs <= 0) {
      issues.push({ code: 'invalid-timeout', message: 'task timeoutMs must be greater than zero', taskId: task.id, severity: 'error' });
    }
    if (task.retry.attempts < 1) {
      issues.push({ code: 'invalid-retry-attempts', message: 'task retry attempts must be at least one', taskId: task.id, severity: 'error' });
    }
  }
  return { valid: !issues.some((issue) => issue.severity === 'error'), issues };
}

export function queryWorkerManifest(manifestOrCompiled: FrontierWorkerManifest | FrontierWorkerCompiled, query: {
  tasks?: readonly string[];
  queues?: readonly string[];
  runtimes?: readonly string[];
  reads?: readonly string[];
  writes?: readonly string[];
  effects?: readonly string[];
  resources?: readonly string[];
  capabilities?: readonly string[];
  tags?: readonly string[];
  idempotencyKeys?: readonly string[];
} = {}): { kind: 'frontier.worker.query'; version: 1; ids: string[]; tasks: FrontierWorkerTask[] } {
  const manifest = isCompiledWorker(manifestOrCompiled) ? manifestOrCompiled.manifest : manifestOrCompiled;
  const tasks = manifest.tasks.filter((task) => {
    if (query.tasks && !query.tasks.includes(task.id)) return false;
    if (query.queues && !query.queues.includes(task.queue)) return false;
    if (query.runtimes && !query.runtimes.includes(task.runtime)) return false;
    if (query.reads && !overlaps(query.reads, task.reads)) return false;
    if (query.writes && !overlaps(query.writes, task.writes)) return false;
    if (query.effects && !overlaps(query.effects, task.effects)) return false;
    if (query.resources && !overlaps(query.resources, task.resources.concat(task.reads, task.writes))) return false;
    if (query.capabilities && !overlaps(query.capabilities, task.requires)) return false;
    if (query.tags && !overlaps(query.tags, task.tags)) return false;
    if (query.idempotencyKeys && (!task.idempotencyKey || !query.idempotencyKeys.includes(task.idempotencyKey))) return false;
    return true;
  });
  return { kind: 'frontier.worker.query', version: 1, ids: tasks.map((task) => task.id), tasks };
}

export function planWorkerTask(
  manifestOrCompiled: FrontierWorkerManifest | FrontierWorkerCompiled,
  input: FrontierWorkerPlanInput = {},
  context: FrontierWorkerContext = {},
  options: FrontierWorkerPlanOptions = {}
): FrontierWorkerPlan {
  const compiled = isCompiledWorker(manifestOrCompiled) ? manifestOrCompiled : compileWorker(manifestOrCompiled);
  const now = readNow(options.now);
  const taskId = input.taskId ?? firstTaskIdForQueue(compiled, input.queue);
  const task = taskId ? compiled.tasksById.get(taskId) : undefined;
  const blockedReasons: string[] = [];
  if (!compiled.validation.valid) blockedReasons.push('invalid-worker-manifest');
  if (!task) blockedReasons.push('unknown-task');
  if (task) {
    for (const capability of task.requires) if (!context.capabilities?.includes(capability)) blockedReasons.push('missing-capability:' + capability);
    collectPolicyBlocks(context.policyDecision ?? undefined, task, blockedReasons);
    collectDedupeBlocks(context.dedupeIndex, task, blockedReasons, now);
  }
  const attempt = Math.max(1, Math.floor(input.attempt ?? 1));
  const dueAt = task ? dueAtForTask(task, now, context.dedupeIndex) : undefined;
  const deadlineAt = task?.timeoutMs !== undefined ? now + task.timeoutMs : undefined;
  const nextRetryAt = task && attempt > 1 ? calculateWorkerRetryAt(task.retry, attempt - 1, now, options.jitterSeed) : undefined;
  if (nextRetryAt !== undefined && nextRetryAt > now) blockedReasons.push('retry-not-due');
  const deduped = blockedReasons.some((reason) => reason.startsWith('duplicate-idempotency-key:'));
  const runnable = !!task && blockedReasons.length === 0;
  const status: FrontierWorkerTaskStatus = blockedReasons.length !== 0
    ? deduped ? 'deduped' : 'blocked'
    : input.dryRun ? 'planned' : 'queued';
  const planInput = toJsonObject(input.input ?? task?.input);
  const expectedPatch = task ? expandPatchTemplates(workerTaskPatchTemplates(task), planInput, {}) : [];
  const output = task ? task.output : emptyOutputSpec();
  return {
    kind: FRONTIER_WORKER_PLAN_KIND,
    version: FRONTIER_WORKER_PLAN_VERSION,
    id: 'worker-plan:' + stableHash([compiled.manifest.id, task?.id, task?.idempotencyKey, attempt, now, input.causeId]),
    manifestId: compiled.manifest.id,
    ...(task?.id ? { taskId: task.id } : {}),
    ...(task?.queue ? { queue: task.queue } : {}),
    ...(task?.runtime ? { runtime: task.runtime } : {}),
    status,
    runnable,
    blockedReasons,
    attempt,
    ...(dueAt !== undefined ? { dueAt } : {}),
    ...(deadlineAt !== undefined ? { deadlineAt } : {}),
    ...(nextRetryAt !== undefined ? { nextRetryAt } : {}),
    ...(task?.idempotencyKey ? { idempotencyKey: task.idempotencyKey } : {}),
    dedupe: task?.dedupe ?? { mode: 'none' },
    reads: task?.reads ?? [],
    writes: task?.writes ?? [],
    effects: task?.effects ?? [],
    resources: task?.resources ?? [],
    expectedPatch,
    output,
    ...optionalPolicy('policyDecision', context.policyDecision),
    ...(input.causeId ? { causeId: input.causeId } : {}),
    createdAt: now,
    descriptor: {
      raw: {
        manifestId: compiled.manifest.id,
        taskId: task?.id ?? null,
        queue: task?.queue ?? input.queue ?? null,
        runtime: task?.runtime ?? null,
        idempotencyKey: task?.idempotencyKey ?? null,
        dedupeMode: task?.dedupe.mode ?? 'none',
        attempt,
        blockedReasons: toJsonValue(blockedReasons),
        reads: toJsonValue(task?.reads ?? []),
        writes: toJsonValue(task?.writes ?? []),
        effects: toJsonValue(task?.effects ?? []),
        output: toJsonValue(output)
      }
    },
    ...optionalObject('metadata', input.metadata ?? options.metadata)
  };
}

export async function planWorkerTaskAsync(
  manifestOrCompiled: FrontierWorkerManifest | FrontierWorkerCompiled,
  input: FrontierWorkerPlanInput = {},
  context: FrontierWorkerContext = {},
  options: FrontierWorkerPlanOptions = {}
): Promise<FrontierWorkerPlan> {
  const compiled = isCompiledWorker(manifestOrCompiled) ? manifestOrCompiled : compileWorker(manifestOrCompiled);
  const taskId = input.taskId ?? firstTaskIdForQueue(compiled, input.queue);
  const task = taskId ? compiled.tasksById.get(taskId) : undefined;
  let policyDecision = context.policyDecision ?? null;
  if (task && options.policyEvaluator) {
    policyDecision = await options.policyEvaluator({
      actor: context.actor,
      subject: context.subject,
      action: 'worker.task',
      manifestId: compiled.manifest.id,
      taskId: task.id,
      queue: task.queue,
      runtime: task.runtime,
      resources: ['worker-manifest:' + compiled.manifest.id, 'worker-task:' + task.id, 'queue:' + task.queue].concat(task.reads, task.writes, task.resources),
      capabilities: task.requires,
      effects: task.effects,
      state: context.state,
      input: toJsonObject(input.input ?? task.input),
      ...optionalObject('metadata', context.metadata)
    }) ?? null;
  }
  return planWorkerTask(compiled, input, { ...context, policyDecision }, options);
}

export function recordWorkerResult(
  manifestOrCompiledOrTask: FrontierWorkerManifest | FrontierWorkerCompiled | FrontierWorkerTask,
  input: FrontierWorkerResultInput = {},
  options: { now?: number | (() => number); jitterSeed?: number } = {}
): FrontierWorkerRecord {
  const now = readNow(options.now);
  const task = isWorkerTask(manifestOrCompiledOrTask)
    ? manifestOrCompiledOrTask
    : findTask(manifestOrCompiledOrTask, input.taskId);
  const attempt = Math.max(1, Math.floor(input.attempt ?? 1));
  let status = input.status ?? (input.error !== undefined ? 'failed' : 'ok');
  let nextRetryAt = input.nextRetryAt;
  if ((status === 'failed' || status === 'timed-out') && shouldRetryWorkerTask(task.retry, attempt, stringifyError(input.error))) {
    status = 'retrying';
    nextRetryAt = calculateWorkerRetryAt(task.retry, attempt, now, options.jitterSeed);
  }
  const endedAt = input.endedAt ?? (isWorkerWaitingOnHumanStatus(status) ? undefined : now);
  const outputValue = input.output;
  const patches = input.patches
    ? input.patches
    : outputValue !== undefined
      ? expandPatchTemplates(workerTaskPatchTemplates(task), task.input, toJsonObject(outputValue))
      : [];
  return createWorkerRecord({
    manifestId: isWorkerTask(manifestOrCompiledOrTask) ? undefined : manifestFrom(manifestOrCompiledOrTask).id,
    taskId: task.id,
    queue: task.queue,
    runtime: task.runtime,
    idempotencyKey: task.idempotencyKey,
    status,
    attempt,
    createdAt: input.createdAt ?? now,
    queuedAt: input.queuedAt,
    startedAt: input.startedAt,
    endedAt,
    durationMs: input.durationMs,
    input: input.input ?? task.input,
    output: outputValue,
    outcome: input.outcome,
    patches,
    producedAssets: input.producedAssets ?? task.produces.concat(task.output.producedAssets),
    execution: input.execution,
    logs: input.logs,
    traceIds: input.traceIds,
    nextRetryAt,
    causeId: input.causeId,
    parentId: input.parentId,
    policyDecision: input.policyDecision,
    error: input.error,
    metadata: input.metadata
  });
}

export function createWorkerRecord(input: FrontierWorkerRecordInput = {}): FrontierWorkerRecord {
  const now = Date.now();
  const createdAt = input.createdAt ?? input.queuedAt ?? input.startedAt ?? input.endedAt ?? now;
  const outcome = input.outcome !== undefined
    ? isWorkerOutcomeRecord(input.outcome)
      ? cloneWorkerOutcomeRecord(input.outcome)
      : createWorkerOutcomeRecord({
          ...input.outcome,
          manifestId: input.outcome.manifestId ?? input.manifestId,
          taskId: input.outcome.taskId ?? input.taskId,
          queue: input.outcome.queue ?? input.queue,
          runtime: input.outcome.runtime ?? input.runtime,
          createdAt: input.outcome.createdAt ?? input.createdAt ?? createdAt,
          endedAt: input.outcome.endedAt ?? input.endedAt,
          durationMs: input.outcome.durationMs ?? input.durationMs
        })
    : undefined;
  const execution = input.execution !== undefined
    ? isWorkerExecutionRecord(input.execution)
      ? cloneWorkerExecutionRecord(input.execution)
      : createWorkerExecutionRecord({
          ...input.execution,
          taskId: input.execution.taskId ?? input.taskId,
          terminalStatus: input.execution.terminalStatus ?? input.status ?? 'ok',
          startedAt: input.execution.startedAt ?? input.startedAt ?? createdAt,
          endedAt: input.execution.endedAt ?? input.endedAt,
          durationMs: input.execution.durationMs ?? input.durationMs
        })
    : undefined;
  const status = input.status ?? execution?.terminalStatus ?? 'ok';
  const waitingOnHuman = isWorkerWaitingOnHumanStatus(status);
  const startedAt = input.startedAt ?? execution?.startedAt;
  const endedAt = waitingOnHuman
    ? undefined
    : input.endedAt ?? execution?.endedAt ?? (isTerminalStatus(status) ? now : undefined);
  const durationMs = waitingOnHuman
    ? undefined
    : input.durationMs ?? execution?.durationMs ?? (startedAt !== undefined && endedAt !== undefined ? Math.max(0, endedAt - startedAt) : undefined);
  const normalizedExecution = !waitingOnHuman && execution
    ? {
        ...execution,
        taskId: input.taskId ?? execution.taskId ?? 'worker-task',
        terminalStatus: execution.terminalStatus ?? status,
        startedAt: execution.startedAt ?? startedAt ?? createdAt,
        ...(execution.endedAt !== undefined ? { endedAt: execution.endedAt } : endedAt !== undefined ? { endedAt } : {}),
        ...(execution.durationMs !== undefined
          ? { durationMs: execution.durationMs }
          : execution.startedAt !== undefined && (execution.endedAt ?? endedAt) !== undefined
            ? { durationMs: Math.max(0, (execution.endedAt ?? endedAt)! - execution.startedAt) }
            : {}),
        touchedFiles: uniqueStrings(execution.touchedFiles),
        producedArtifacts: uniqueStrings(execution.producedArtifacts),
        ...(execution.tokenUsage ? { tokenUsage: execution.tokenUsage } : {})
      }
    : undefined;
  const base: Omit<FrontierWorkerRecord, 'proofHash'> = {
    kind: FRONTIER_WORKER_RECORD_KIND,
    version: FRONTIER_WORKER_RECORD_VERSION,
    id: normalizeId(input.id ?? 'worker-record:' + stableHash([input.manifestId, input.taskId, input.queue, status, createdAt, endedAt, input.causeId]), 'worker record id'),
    manifestId: normalizeId(input.manifestId ?? 'worker', 'worker manifest id'),
    ...(input.taskId ? { taskId: input.taskId } : {}),
    ...(input.queue ? { queue: input.queue } : {}),
    ...(input.runtime ? { runtime: input.runtime } : {}),
    ...(input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : {}),
    status,
    attempt: Math.max(0, Math.floor(input.attempt ?? 0)),
    createdAt,
    ...(input.queuedAt !== undefined ? { queuedAt: input.queuedAt } : {}),
    ...(startedAt !== undefined ? { startedAt } : {}),
    ...(endedAt !== undefined ? { endedAt } : {}),
    ...(durationMs !== undefined ? { durationMs } : {}),
    ...optionalJsonValue('input', input.input),
    ...optionalJsonValue('output', input.output),
    ...(outcome ? { outcome } : {}),
    patches: (input.patches ?? []).map(normalizePatchTemplate),
    producedAssets: (input.producedAssets ?? []).map(normalizeAsset),
    ...(normalizedExecution ? { execution: normalizedExecution } : {}),
    logs: (input.logs ?? []).map((log) => normalizeLog(log, createdAt)),
    traceIds: uniqueStrings(input.traceIds),
    ...(input.nextRetryAt !== undefined ? { nextRetryAt: input.nextRetryAt } : {}),
    ...(input.causeId ? { causeId: input.causeId } : {}),
    ...(input.parentId ? { parentId: input.parentId } : {}),
    ...optionalPolicy('policyDecision', input.policyDecision),
    ...(input.error !== undefined ? { error: stringifyError(input.error) } : {}),
    ...optionalObject('metadata', input.metadata)
  };
  return {
    ...base,
    proofHash: input.proofHash ?? stableHash(redactWorkerValue(base as unknown as JsonValue | FrontierWorkerRecord))
  };
}

export function createWorkerExecutionRecord(input: FrontierWorkerExecutionRecordInput | FrontierWorkerExecutionRecord = {} as FrontierWorkerExecutionRecordInput): FrontierWorkerExecutionRecord {
  if (isWorkerExecutionRecord(input)) return cloneWorkerExecutionRecord(input);
  const now = Date.now();
  const status = input.terminalStatus ?? 'ok';
  const startedAt = input.startedAt ?? input.endedAt ?? now;
  const waitingOnHuman = isWorkerWaitingOnHumanStatus(status);
  const endedAt = waitingOnHuman ? undefined : input.endedAt ?? (isTerminalStatus(status) ? now : undefined);
  const durationMs = waitingOnHuman
    ? undefined
    : input.durationMs ?? (endedAt !== undefined ? Math.max(0, endedAt - startedAt) : undefined);
  return {
    kind: FRONTIER_WORKER_EXECUTION_RECORD_KIND,
    version: FRONTIER_WORKER_EXECUTION_RECORD_VERSION,
    taskId: normalizeId(input.taskId ?? 'worker-task', 'worker execution task id'),
    ...(input.agentId ? { agentId: input.agentId } : {}),
    ...(input.modelId ? { modelId: input.modelId } : {}),
    terminalStatus: status,
    startedAt,
    ...(endedAt !== undefined ? { endedAt } : {}),
    ...(durationMs !== undefined ? { durationMs } : {}),
    ...(input.tokenUsage !== undefined ? { tokenUsage: normalizeTokenUsage(input.tokenUsage) } : {}),
    touchedFiles: uniqueStrings(input.touchedFiles),
    producedArtifacts: uniqueStrings(input.producedArtifacts),
    ...optionalObject('metadata', input.metadata)
  };
}

export function createWorkerCoordinatorRecord(
  input: FrontierWorkerCoordinatorRecordInput | FrontierWorkerCoordinatorRecord = {} as FrontierWorkerCoordinatorRecordInput
): FrontierWorkerCoordinatorRecord {
  if (isWorkerCoordinatorRecord(input)) return cloneWorkerCoordinatorRecord(input);
  const now = Date.now();
  const queueScope = normalizeCoordinatorQueueScope(input.queueScope, input.queue);
  const selectedAssignment = input.selectedAssignment !== undefined
    ? normalizeCoordinatorAssignment(input.selectedAssignment)
    : undefined;
  const role = input.role ?? 'local-coordinator';
  const status = input.status ?? (input.terminalDecision ? normalizeCoordinatorTerminalDecision(input.terminalDecision).status : 'active');
  const startedAt = input.startedAt ?? input.endedAt ?? now;
  const terminalDecision = input.terminalDecision !== undefined
    ? normalizeCoordinatorTerminalDecision(input.terminalDecision)
    : isCoordinatorTerminalStatus(status)
      ? {
          status,
          decidedAt: input.endedAt ?? now
        }
      : undefined;
  const endedAt = input.endedAt ?? terminalDecision?.decidedAt ?? (isCoordinatorTerminalStatus(status) ? now : undefined);
  const durationMs = input.durationMs ?? (startedAt !== undefined && endedAt !== undefined ? Math.max(0, endedAt - startedAt) : undefined);
  const base: Omit<FrontierWorkerCoordinatorRecord, 'proofHash'> = {
    kind: FRONTIER_WORKER_COORDINATOR_RECORD_KIND,
    version: FRONTIER_WORKER_COORDINATOR_RECORD_VERSION,
    id: normalizeId(
      input.id ?? 'worker-coordinator-record:' + stableHash([
        input.manifestId,
        input.taskId,
        input.queue,
        queueScope.kind,
        queueScope.scopeId,
        queueScope.queueId,
        queueScope.queueIds,
        selectedAssignment,
        input.agentId,
        role,
        status,
        startedAt,
        endedAt,
        input.terminalDecision && isRecord(input.terminalDecision) ? input.terminalDecision.decisionId : undefined
      ]),
      'worker coordinator record id'
    ),
    manifestId: normalizeId(input.manifestId ?? 'worker', 'worker manifest id'),
    ...(input.taskId ? { taskId: input.taskId } : {}),
    ...(input.queue ? { queue: input.queue } : queueScope.queueId ? { queue: queueScope.queueId } : {}),
    ...(input.runtime ? { runtime: input.runtime } : {}),
    ...(input.agentId ? { agentId: input.agentId } : {}),
    role,
    queueScope,
    ...(selectedAssignment ? { selectedAssignment } : {}),
    leaseKeys: uniqueStrings(input.leaseKeys),
    verificationGates: (input.verificationGates ?? []).map(normalizeCoordinatorVerificationGate),
    ...(terminalDecision ? { terminalDecision } : {}),
    followUpQueueItems: (input.followUpQueueItems ?? []).map(normalizeCoordinatorFollowUpQueueItem),
    status,
    startedAt,
    ...(endedAt !== undefined ? { endedAt } : {}),
    ...(durationMs !== undefined ? { durationMs } : {}),
    ...(input.tokenUsage !== undefined ? { tokenUsage: normalizeTokenUsage(input.tokenUsage) } : {}),
    ...optionalObject('metadata', input.metadata)
  };
  return {
    ...base,
    proofHash: stableHash(redactWorkerValue(base as unknown as JsonValue | FrontierWorkerCoordinatorRecord))
  };
}

export function createWorkerMergeLeaseRecord(
  input: FrontierWorkerMergeLeaseRecordInput | FrontierWorkerMergeLeaseRecord = {} as FrontierWorkerMergeLeaseRecordInput
): FrontierWorkerMergeLeaseRecord {
  if (isWorkerMergeLeaseRecord(input)) return cloneWorkerMergeLeaseRecord(input);
  const now = Date.now();
  const assignedScope = normalizeCoordinatorQueueScope(input.assignedScope, input.queue);
  const humanQuestionRequested = input.status === 'true-human-question' || input.decision === 'true-human-question';
  const status = humanQuestionRequested
    ? FRONTIER_WORKER_WAITING_ON_HUMAN_STATUS
    : input.status ?? input.decision ?? (input.endedAt !== undefined ? 'completed' : 'active');
  const decision = input.decision ?? (status === 'active' ? undefined : isWorkerWaitingOnHumanStatus(status) ? 'true-human-question' : status);
  const createdAt = input.createdAt ?? input.startedAt ?? input.endedAt ?? now;
  const startedAt = input.startedAt ?? createdAt;
  const endedAt = input.endedAt ?? (status === 'active' || isWorkerWaitingOnHumanStatus(status) ? undefined : now);
  const durationMs = input.durationMs ?? (startedAt !== undefined && endedAt !== undefined ? Math.max(0, endedAt - startedAt) : undefined);
  const verificationResult = input.verificationResult !== undefined
    ? normalizeWorkerMergeLeaseVerificationResult(input.verificationResult)
    : undefined;
  const selectedAssignment = input.selectedAssignment !== undefined
    ? normalizeCoordinatorAssignment(input.selectedAssignment)
    : undefined;
  const promotionTarget = input.promotionTarget === undefined ? undefined : String(input.promotionTarget).trim();
  const base: Omit<FrontierWorkerMergeLeaseRecord, 'proofHash'> = {
    kind: FRONTIER_WORKER_MERGE_LEASE_RECORD_KIND,
    version: FRONTIER_WORKER_MERGE_LEASE_RECORD_VERSION,
    id: normalizeId(
      input.id ?? 'worker-merge-lease-record:' + stableHash([
        input.manifestId,
        input.taskId,
        input.queue,
        input.agentId,
        input.leaseId,
        input.leaseKey,
        assignedScope.kind,
        assignedScope.scopeId,
        assignedScope.queueId,
        assignedScope.queueIds,
        selectedAssignment,
        status,
        decision,
        createdAt,
        startedAt,
        endedAt,
        promotionTarget
      ]),
      'worker merge lease record id'
    ),
    manifestId: normalizeId(input.manifestId ?? 'worker', 'worker manifest id'),
    ...(input.taskId ? { taskId: input.taskId } : {}),
    ...(input.queue ? { queue: input.queue } : assignedScope.queueId ? { queue: assignedScope.queueId } : {}),
    ...(input.runtime ? { runtime: input.runtime } : {}),
    ...(input.agentId ? { agentId: input.agentId } : {}),
    ...(input.leaseId ? { leaseId: input.leaseId } : {}),
    ...(input.leaseKey ? { leaseKey: input.leaseKey } : {}),
    assignedScope,
    ...(selectedAssignment ? { selectedAssignment } : {}),
    ...(input.modelId ? { modelId: input.modelId } : {}),
    ...(input.tokenUsage !== undefined ? { tokenUsage: normalizeTokenUsage(input.tokenUsage) } : {}),
    touchedFiles: uniqueStrings(input.touchedFiles),
    producedArtifacts: uniqueStrings(input.producedArtifacts),
    ...(verificationResult ? { verificationResult } : {}),
    status,
    ...(decision ? { decision } : {}),
    ...(promotionTarget ? { promotionTarget } : {}),
    createdAt,
    ...(startedAt !== undefined ? { startedAt } : {}),
    ...(endedAt !== undefined ? { endedAt } : {}),
    ...(durationMs !== undefined ? { durationMs } : {}),
    ...optionalObject('metadata', input.metadata)
  };
  return {
    ...base,
    proofHash: input.proofHash ?? stableHash(redactWorkerValue(base as unknown as JsonValue))
  };
}

export function createWorkerOutcomeRecord(input: FrontierWorkerOutcomeRecordInput | FrontierWorkerOutcomeRecord = {} as FrontierWorkerOutcomeRecordInput): FrontierWorkerOutcomeRecord {
  if (isWorkerOutcomeRecord(input)) return cloneWorkerOutcomeRecord(input);
  const now = Date.now();
  const createdAt = input.createdAt ?? input.endedAt ?? now;
  const endedAt = input.endedAt;
  const durationMs = input.durationMs ?? (createdAt !== undefined && endedAt !== undefined ? Math.max(0, endedAt - createdAt) : undefined);
  const status = input.status ?? 'successful';
  const usage = input.usage !== undefined ? normalizeOutcomeUsage(input.usage) : undefined;
  const costEstimate = input.costEstimate !== undefined ? normalizeOutcomeCostEstimate(input.costEstimate) : undefined;
  const routingFeedbackHints = (input.routingFeedbackHints ?? []).map(normalizeRoutingFeedbackHint);
  const usefulOutput = input.usefulOutput ?? (status === 'successful'
    ? 'useful'
    : status === 'rerun'
      ? 'mixed'
      : status === 'rejected'
        ? 'not-useful'
        : 'unknown');
  const base: Omit<FrontierWorkerOutcomeRecord, 'proofHash'> = {
    kind: FRONTIER_WORKER_OUTCOME_RECORD_KIND,
    version: FRONTIER_WORKER_OUTCOME_RECORD_VERSION,
    id: normalizeId(input.id ?? 'worker-outcome:' + stableHash([input.manifestId, input.taskId, input.queue, status, input.modelChoice, createdAt, endedAt]), 'worker outcome id'),
    manifestId: normalizeId(input.manifestId ?? 'worker', 'worker manifest id'),
    ...(input.taskId ? { taskId: input.taskId } : {}),
    ...(input.queue ? { queue: input.queue } : {}),
    ...(input.runtime ? { runtime: input.runtime } : {}),
    status,
    ...(input.modelChoice ? { modelChoice: input.modelChoice } : {}),
    ...(usage ? { usage } : {}),
    ...(costEstimate ? { costEstimate } : {}),
    usefulOutput,
    routingFeedbackHints,
    createdAt,
    ...(endedAt !== undefined ? { endedAt } : {}),
    ...(durationMs !== undefined ? { durationMs } : {}),
    ...optionalObject('metadata', input.metadata)
  };
  return {
    ...base,
    proofHash: stableHash(redactWorkerValue(base as unknown as JsonValue | FrontierWorkerOutcomeRecord))
  };
}

export function createWorkerResultRecord(input: FrontierWorkerResultInput | FrontierWorkerResultRecord = {} as FrontierWorkerResultInput): FrontierWorkerResultRecord {
  if (isWorkerResultRecord(input)) return cloneWorkerResultRecord(input);
  const now = Date.now();
  const worker = normalizeWorkerResultIdentity(input);
  const modelId = input.modelId ?? input.execution?.modelId ?? input.outcome?.modelChoice;
  const tokenUsage = input.tokenUsage !== undefined
    ? normalizeTokenUsage(input.tokenUsage)
    : input.execution?.tokenUsage
      ? normalizeTokenUsage(input.execution.tokenUsage)
      : input.outcome?.usage
        ? normalizeTokenUsage({
            input: input.outcome.usage.inputTokens,
            output: input.outcome.usage.outputTokens,
            total: input.outcome.usage.totalTokens
          })
        : undefined;
  const changedFiles = normalizeWorkerResultStrings(
    input.changedFiles ?? input.touchedFiles ?? input.execution?.touchedFiles
  );
  const artifacts = normalizeWorkerResultArtifacts(
    input.artifacts ?? input.producedArtifacts ?? input.execution?.producedArtifacts
  );
  const evidencePath = normalizeWorkerResultPath(input.evidencePath ?? input.evidence);
  const evidencePaths = normalizeWorkerResultEvidencePaths(input.evidencePaths, evidencePath, artifacts);
  const observedBundleState = input.observedBundleState !== undefined
    && input.observedBundleState !== null
    ? createWorkerMergeBundleState(input.observedBundleState)
    : input.mergeBundleState !== undefined
      && input.mergeBundleState !== null
      ? createWorkerMergeBundleState(input.mergeBundleState)
      : input.bundleState !== undefined && input.bundleState !== null
        ? createWorkerMergeBundleState(input.bundleState)
        : undefined;
  const expectedBundleState = input.expectedBundleState !== undefined
    && input.expectedBundleState !== null
    ? createWorkerMergeBundleState(input.expectedBundleState)
    : input.bundleState !== undefined && input.bundleState !== null
      ? createWorkerMergeBundleState(input.bundleState)
      : observedBundleState;
  const mergeBundleState = observedBundleState;
  const verificationState = input.verificationState !== undefined
    && input.verificationState !== null
    ? normalizeWorkerMergeLeaseVerificationResult(input.verificationState)
    : input.verificationResult !== undefined && input.verificationResult !== null
      ? normalizeWorkerMergeLeaseVerificationResult(input.verificationResult)
      : undefined;
  const changedFileCount = Math.max(0, Math.floor(input.changedFileCount ?? changedFiles.length));
  const generatedPatch = input.generatedPatch !== undefined
    ? !!input.generatedPatch
    : !!mergeBundleState && mergeBundleState.status !== 'missing' && mergeBundleState.status !== 'unknown';
  const noChange = input.noChange !== undefined
    ? !!input.noChange
    : changedFileCount === 0 && !generatedPatch;
  const plannedGateCount = normalizeWorkerResultCount(input.plannedGateCount);
  const selectedGateCount = normalizeWorkerResultCount(input.selectedGateCount);
  const requiredGateCount = normalizeWorkerResultCount(input.requiredGateCount);
  const passedGateCount = normalizeWorkerResultCount(input.passedGateCount);
  const failedGateCount = normalizeWorkerResultCount(input.failedGateCount);
  const gateStatus = input.gateStatus;
  const missingPatchReason = normalizeWorkerResultPath(
    input.missingPatchReason ?? deriveWorkerResultMissingPatchReason({
      changedFileCount,
      generatedPatch,
      noChange,
      expectedBundleState,
      observedBundleState: mergeBundleState,
      evidencePath,
      evidencePaths
    })
  );
  const completeness = createWorkerResultCompleteness({
    worker,
    modelId,
    tokenUsage,
    changedFiles,
    artifacts,
    evidencePath,
    evidencePaths,
    mergeBundleState,
    verificationState,
    plannedGateCount,
    selectedGateCount,
    requiredGateCount,
    passedGateCount,
    failedGateCount,
    gateStatus,
    generatedPatch,
    noChange
  });
  const gateBackedTerminalClassification = input.gateBackedTerminalClassification ?? inferWorkerResultGateBackedTerminalClassification({
    plannedGateCount,
    selectedGateCount,
    requiredGateCount,
    passedGateCount,
    failedGateCount,
    gateStatus,
    completeness
  });
  const terminalClassification = input.terminalClassification ?? input.classification ?? inferWorkerResultTerminalClassification({
    evidencePath,
    mergeBundleState,
    verificationState,
    completeness
  });
  const createdAt = input.createdAt ?? input.startedAt ?? input.queuedAt ?? input.endedAt ?? now;
  const updatedAt = input.updatedAt ?? input.endedAt ?? input.execution?.endedAt ?? createdAt;
  const endedAt = input.endedAt ?? input.execution?.endedAt;
  const base: Omit<FrontierWorkerResultRecord, 'proofHash'> = {
    kind: FRONTIER_WORKER_RESULT_RECORD_KIND,
    version: FRONTIER_WORKER_RESULT_RECORD_VERSION,
    id: normalizeId(
      input.id ?? 'worker-result:' + stableHash([
        worker.id,
        worker.agentId,
        worker.leaseId,
        worker.taskId,
        worker.queue,
        worker.runtime,
        modelId,
        evidencePath,
        expectedBundleState?.bundleId,
        expectedBundleState?.status,
        expectedBundleState?.path,
        mergeBundleState?.bundleId,
        mergeBundleState?.status,
        mergeBundleState?.path,
        observedBundleState?.bundleId,
        observedBundleState?.status,
        observedBundleState?.path,
        missingPatchReason,
        terminalClassification,
        plannedGateCount,
        selectedGateCount,
        requiredGateCount,
        passedGateCount,
        failedGateCount,
        gateStatus,
        gateBackedTerminalClassification,
        changedFileCount,
        generatedPatch,
        noChange,
        createdAt,
        updatedAt
      ]),
      'worker result id'
    ),
    worker,
    ...(modelId ? { modelId } : {}),
    ...(tokenUsage ? { tokenUsage } : {}),
    changedFiles,
    artifacts,
    ...(evidencePath ? { evidencePath } : {}),
    evidencePaths,
    ...(expectedBundleState ? { expectedBundleState } : {}),
    ...(mergeBundleState ? { observedBundleState: mergeBundleState } : {}),
    ...(mergeBundleState ? { mergeBundleState } : {}),
    changedFileCount,
    generatedPatch,
    ...(missingPatchReason ? { missingPatchReason } : {}),
    noChange,
    ...(plannedGateCount !== undefined ? { plannedGateCount } : {}),
    ...(selectedGateCount !== undefined ? { selectedGateCount } : {}),
    ...(requiredGateCount !== undefined ? { requiredGateCount } : {}),
    ...(passedGateCount !== undefined ? { passedGateCount } : {}),
    ...(failedGateCount !== undefined ? { failedGateCount } : {}),
    ...(gateStatus ? { gateStatus } : {}),
    gateBackedTerminalClassification,
    actionableDiagnostics: createWorkerResultActionableDiagnostics({
      completeness,
      changedFileCount,
      generatedPatch,
      missingPatchReason,
      noChange,
      plannedGateCount,
      selectedGateCount,
      requiredGateCount,
      passedGateCount,
      failedGateCount,
      gateStatus,
      gateBackedTerminalClassification,
      expectedBundleState,
      observedBundleState: mergeBundleState,
      evidencePaths,
      inputDiagnostics: input.actionableDiagnostics
    }),
    ...(verificationState ? { verificationState } : {}),
    terminalClassification,
    createdAt,
    updatedAt,
    ...(endedAt !== undefined ? { endedAt } : {}),
    completeness,
    ...optionalObject('metadata', input.metadata)
  };
  return {
    ...base,
    proofHash: stableHash(redactWorkerValue(base as unknown as JsonValue | FrontierWorkerResultRecord))
  };
}

export function createWorkerResultEnvelope(
  input: FrontierWorkerResultEnvelopeInput | FrontierWorkerResultRecord = {} as FrontierWorkerResultEnvelopeInput
): FrontierWorkerResultEnvelope {
  const record = isWorkerResultRecord(input) ? input : createWorkerResultRecord(input);
  return {
    kind: FRONTIER_WORKER_RESULT_ENVELOPE_KIND,
    version: FRONTIER_WORKER_RESULT_ENVELOPE_VERSION,
    changedFiles: record.changedFiles,
    ...(record.evidencePath ? { evidencePath: record.evidencePath } : {}),
    evidencePaths: record.evidencePaths,
    ...(record.plannedGateCount !== undefined ? { plannedGateCount: record.plannedGateCount } : {}),
    ...(record.selectedGateCount !== undefined ? { selectedGateCount: record.selectedGateCount } : {}),
    ...(record.requiredGateCount !== undefined ? { requiredGateCount: record.requiredGateCount } : {}),
    ...(record.passedGateCount !== undefined ? { passedGateCount: record.passedGateCount } : {}),
    ...(record.failedGateCount !== undefined ? { failedGateCount: record.failedGateCount } : {}),
    ...(record.gateStatus ? { gateStatus: record.gateStatus } : {}),
    gateBackedTerminalClassification: record.gateBackedTerminalClassification,
    terminalClassification: record.terminalClassification
  };
}

export const createWorkerTerminalResultEnvelope = createWorkerResultEnvelope;

export function validateWorkerResultRecord(recordOrInput: FrontierWorkerResultRecord | FrontierWorkerResultInput): FrontierWorkerResultCompleteness {
  return createWorkerResultRecord(recordOrInput).completeness;
}

export function updateWorkerCoordinatorRecord(
  recordInput: FrontierWorkerCoordinatorRecord,
  input: FrontierWorkerCoordinatorRecordInput = {}
): FrontierWorkerCoordinatorRecord {
  return createWorkerCoordinatorRecord({
    id: input.id ?? recordInput.id,
    manifestId: input.manifestId ?? recordInput.manifestId,
    taskId: input.taskId ?? recordInput.taskId,
    queue: input.queue ?? recordInput.queue,
    runtime: input.runtime ?? recordInput.runtime,
    agentId: input.agentId ?? recordInput.agentId,
    role: input.role ?? recordInput.role,
    queueScope: input.queueScope ?? recordInput.queueScope,
    selectedAssignment: input.selectedAssignment ?? recordInput.selectedAssignment,
    leaseKeys: input.leaseKeys ?? recordInput.leaseKeys,
    verificationGates: input.verificationGates ?? recordInput.verificationGates,
    terminalDecision: input.terminalDecision ?? recordInput.terminalDecision,
    followUpQueueItems: input.followUpQueueItems ?? recordInput.followUpQueueItems,
    status: input.status ?? recordInput.status,
    startedAt: input.startedAt ?? recordInput.startedAt,
    endedAt: input.endedAt ?? recordInput.endedAt,
    durationMs: input.durationMs ?? recordInput.durationMs,
    tokenUsage: input.tokenUsage ?? recordInput.tokenUsage,
    metadata: input.metadata ?? recordInput.metadata
  });
}

export function createWorkerHeartbeatRecord(input: FrontierWorkerHeartbeatInput | FrontierWorkerHeartbeat = {} as FrontierWorkerHeartbeatInput): FrontierWorkerHeartbeat {
  if (isWorkerHeartbeatRecord(input)) return cloneWorkerHeartbeatRecord(input);
  const now = Date.now();
  const lastSeenAt = input.lastSeenAt ?? now;
  const status = input.status ?? (input.waitingReason ? 'waiting' : 'active');
  const progress = input.progress !== undefined ? normalizeWorkerHeartbeatProgress(input.progress) : undefined;
  const currentTicket = input.currentTicket !== undefined ? normalizeWorkerHeartbeatTicket(input.currentTicket) : undefined;
  const tokenUsage = input.tokenUsage !== undefined ? normalizeTokenUsage(input.tokenUsage) : undefined;
  const metadata = input.metadata !== undefined ? toJsonObject(input.metadata) : undefined;
  const base: Omit<FrontierWorkerHeartbeat, 'proofHash'> = {
    kind: FRONTIER_WORKER_HEARTBEAT_KIND,
    version: FRONTIER_WORKER_HEARTBEAT_VERSION,
    id: normalizeId(
      input.id ?? 'worker-heartbeat:' + stableHash([input.agentId, input.leaseId, input.taskId, input.queue, input.modelId, status, lastSeenAt, progress, currentTicket]),
      'worker heartbeat id'
    ),
    ...(input.agentId ? { agentId: input.agentId } : {}),
    ...(input.leaseId ? { leaseId: input.leaseId } : {}),
    ...(input.taskId ? { taskId: input.taskId } : {}),
    ...(input.queue ? { queue: input.queue } : {}),
    ...(input.runtime ? { runtime: input.runtime } : {}),
    ...(input.modelId ? { modelId: input.modelId } : {}),
    status,
    lastSeenAt,
    ...(input.waitingReason ? { waitingReason: input.waitingReason } : {}),
    ...(progress !== undefined ? { progress } : {}),
    ...(currentTicket !== undefined ? { currentTicket } : {}),
    ...(tokenUsage !== undefined ? { tokenUsage } : {}),
    producedArtifactCount: Math.max(0, Math.floor(input.producedArtifactCount ?? 0)),
    ...(metadata !== undefined ? { metadata } : {})
  };
  return {
    ...base,
    proofHash: stableHash(redactWorkerValue(base as unknown as JsonValue | FrontierWorkerHeartbeat))
  };
}

export function updateWorkerOutcomeRecord(
  recordInput: FrontierWorkerOutcomeRecord,
  input: FrontierWorkerOutcomeRecordInput = {}
): FrontierWorkerOutcomeRecord {
  return createWorkerOutcomeRecord({
    ...recordInput,
    ...input,
    id: input.id ?? recordInput.id,
    manifestId: input.manifestId ?? recordInput.manifestId,
    taskId: input.taskId ?? recordInput.taskId,
    queue: input.queue ?? recordInput.queue,
    runtime: input.runtime ?? recordInput.runtime,
    status: input.status ?? recordInput.status,
    modelChoice: input.modelChoice ?? recordInput.modelChoice,
    usage: input.usage ?? recordInput.usage,
    costEstimate: input.costEstimate ?? recordInput.costEstimate,
    usefulOutput: input.usefulOutput ?? recordInput.usefulOutput,
    routingFeedbackHints: input.routingFeedbackHints ?? recordInput.routingFeedbackHints,
    createdAt: input.createdAt ?? recordInput.createdAt,
    endedAt: input.endedAt ?? recordInput.endedAt,
    durationMs: input.durationMs ?? recordInput.durationMs,
    metadata: input.metadata ?? recordInput.metadata
  });
}

export function updateWorkerHeartbeatRecord(
  recordInput: FrontierWorkerHeartbeat,
  input: FrontierWorkerHeartbeatInput = {}
): FrontierWorkerHeartbeat {
  const progress = input.progress !== undefined
    ? normalizeWorkerHeartbeatProgress({ ...(recordInput.progress ?? {}), ...input.progress } as FrontierWorkerHeartbeatProgressInput)
    : recordInput.progress;
  const currentTicket = input.currentTicket !== undefined
    ? normalizeWorkerHeartbeatTicket({ ...(recordInput.currentTicket ?? {}), ...input.currentTicket })
    : recordInput.currentTicket;
  const tokenUsage = input.tokenUsage !== undefined
    ? normalizeTokenUsage({ ...(recordInput.tokenUsage ?? {}), ...input.tokenUsage })
    : recordInput.tokenUsage;
  const metadata = input.metadata !== undefined ? toJsonObject(input.metadata) : recordInput.metadata;
  return createWorkerHeartbeatRecord({
    id: input.id ?? recordInput.id,
    agentId: input.agentId ?? recordInput.agentId,
    leaseId: input.leaseId ?? recordInput.leaseId,
    taskId: input.taskId ?? recordInput.taskId,
    queue: input.queue ?? recordInput.queue,
    runtime: input.runtime ?? recordInput.runtime,
    modelId: input.modelId ?? recordInput.modelId,
    status: input.status ?? recordInput.status,
    lastSeenAt: input.lastSeenAt ?? recordInput.lastSeenAt,
    waitingReason: input.waitingReason ?? recordInput.waitingReason,
    ...(progress !== undefined ? { progress } : {}),
    ...(currentTicket !== undefined ? { currentTicket } : {}),
    ...(tokenUsage !== undefined ? { tokenUsage } : {}),
    producedArtifactCount: input.producedArtifactCount ?? recordInput.producedArtifactCount,
    ...(metadata !== undefined ? { metadata } : {})
  } as FrontierWorkerHeartbeatInput);
}

export function createWorkerDedupeIndex(records: readonly (FrontierWorkerRecord | FrontierWorkerRecordInput)[] = []): FrontierWorkerDedupeIndex {
  let index: FrontierWorkerDedupeIndex = {
    kind: FRONTIER_WORKER_DEDUPE_INDEX_KIND,
    version: FRONTIER_WORKER_DEDUPE_INDEX_VERSION,
    entries: {}
  };
  for (const record of records) index = updateWorkerDedupeIndex(index, record);
  return index;
}

export function updateWorkerDedupeIndex(
  indexInput: FrontierWorkerDedupeIndex,
  recordInput: FrontierWorkerRecord | FrontierWorkerRecordInput
): FrontierWorkerDedupeIndex {
  const record = isWorkerRecord(recordInput) ? cloneWorkerRecord(recordInput) : createWorkerRecord(recordInput);
  if (!record.idempotencyKey) return cloneWorkerDedupeIndex(indexInput);
  const index = cloneWorkerDedupeIndex(indexInput);
  const existing = index.entries[record.idempotencyKey];
  const seenAt = record.queuedAt ?? record.createdAt;
  index.entries[record.idempotencyKey] = {
    key: record.idempotencyKey,
    taskIds: uniqueStrings((existing?.taskIds ?? []).concat(record.taskId ? [record.taskId] : [])),
    recordIds: uniqueStrings((existing?.recordIds ?? []).concat(record.id)),
    status: record.status,
    firstSeenAt: existing?.firstSeenAt ?? seenAt,
    updatedAt: record.endedAt ?? record.startedAt ?? record.queuedAt ?? record.createdAt,
    ...(existing?.runAt !== undefined ? { runAt: existing.runAt } : { runAt: record.queuedAt ?? record.createdAt }),
    ...(record.attempt !== undefined ? { attempt: record.attempt } : {}),
    ...(existing?.metadata ? { metadata: existing.metadata } : {})
  };
  return index;
}

export function createWorkerSession(input: FrontierWorkerSessionInput = {}): FrontierWorkerSession {
  const records = (input.records ?? []).map(createWorkerRecord);
  return {
    kind: FRONTIER_WORKER_SESSION_KIND,
    version: FRONTIER_WORKER_SESSION_VERSION,
    id: normalizeId(input.id ?? 'worker-session:' + stableHash([input.manifestId, records.length]), 'worker session id'),
    ...(input.manifestId ? { manifestId: input.manifestId } : {}),
    records,
    startedAt: input.startedAt ?? records[0]?.createdAt ?? Date.now(),
    ...(input.endedAt !== undefined ? { endedAt: input.endedAt } : {}),
    ...optionalObject('metadata', input.metadata),
    summary: summarizeSession(records)
  };
}

export function appendWorkerSessionRecord(
  sessionInput: FrontierWorkerSession,
  recordInput: FrontierWorkerRecord | FrontierWorkerRecordInput,
  endedAt?: number
): FrontierWorkerSession {
  const record = isWorkerRecord(recordInput) ? cloneWorkerRecord(recordInput) : createWorkerRecord(recordInput);
  const records = sessionInput.records.concat(record);
  return {
    ...sessionInput,
    records,
    ...(endedAt !== undefined ? { endedAt } : {}),
    summary: summarizeSession(records)
  };
}

export function createWorkerTimeline(sessionOrRecords: FrontierWorkerSession | readonly FrontierWorkerRecord[]): FrontierWorkerTimeline {
  const isSession = isWorkerSession(sessionOrRecords);
  const records = isSession ? sessionOrRecords.records : sessionOrRecords;
  const events = records
    .map((record: FrontierWorkerRecord) => ({
      id: record.id,
      at: record.endedAt ?? record.startedAt ?? record.queuedAt ?? record.createdAt,
      ...(record.taskId ? { taskId: record.taskId } : {}),
      ...(record.queue ? { queue: record.queue } : {}),
      status: record.status,
      ...(record.durationMs !== undefined ? { durationMs: record.durationMs } : {}),
      ...(record.error ? { message: record.error } : record.outcome ? { message: summarizeWorkerOutcome(record.outcome) } : {})
    }))
    .sort((left: FrontierWorkerTimelineEvent, right: FrontierWorkerTimelineEvent) => left.at - right.at);
  return {
    kind: 'frontier.worker.timeline',
    version: 1,
    ...(isSession ? { manifestId: sessionOrRecords.manifestId } : {}),
    events
  };
}

export function createWorkerHeartbeatDashboard(heartbeats: readonly (FrontierWorkerHeartbeat | FrontierWorkerHeartbeatInput)[]): FrontierWorkerHeartbeatDashboard {
  const records = heartbeats.map((heartbeat) => createWorkerHeartbeatRecord(heartbeat));
  const liveByKey = new Map<string, FrontierWorkerHeartbeat>();
  for (const heartbeat of records) {
    const key = workerHeartbeatKey(heartbeat);
    const current = liveByKey.get(key);
    if (!current || heartbeat.lastSeenAt >= current.lastSeenAt) liveByKey.set(key, heartbeat);
  }
  const live = Array.from(liveByKey.values()).sort((left, right) => left.lastSeenAt - right.lastSeenAt);
  return {
    kind: 'frontier.worker.heartbeat-dashboard',
    version: 1,
    heartbeats: records,
    live,
    summary: summarizeHeartbeats(live)
  };
}

export function createWorkerMergeLeaseDashboard(
  records: readonly (FrontierWorkerMergeLeaseRecord | FrontierWorkerMergeLeaseRecordInput)[]
): FrontierWorkerMergeLeaseDashboard {
  const normalized = records.map((record) => createWorkerMergeLeaseRecord(record));
  const rowsByAgent = new Map<string, FrontierWorkerMergeLeaseRecord[]>();
  for (const record of normalized) {
    const key = mergeLeaseRecordGroupKey(record);
    const current = rowsByAgent.get(key);
    if (current) current.push(record);
    else rowsByAgent.set(key, [record]);
  }
  const activeAgents = Array.from(rowsByAgent.entries())
    .map(([id, group]) => buildWorkerMergeLeaseAgentRow(id, group))
    .sort(compareWorkerMergeLeaseAgentRows);
  return {
    kind: FRONTIER_WORKER_MERGE_LEASE_DASHBOARD_KIND,
    version: 1,
    records: normalized,
    activeAgents,
    summary: summarizeWorkerMergeLeaseRows(activeAgents, normalized)
  };
}

export function createWorkerRegistryGraph(
  manifestOrCompiled: FrontierWorkerManifest | FrontierWorkerCompiled,
  options: { generatedAt?: number; package?: string; metadata?: JsonObject } = {}
): FrontierRegistryGraph {
  const manifest = isCompiledWorker(manifestOrCompiled) ? manifestOrCompiled.manifest : manifestOrCompiled;
  const entries: FrontierRegistryEntry[] = [workerRegistryEntry(manifest, options.package)];
  const edges: FrontierRegistryEdge[] = [];
  for (const queue of manifest.queues) {
    entries.push(queueRegistryEntry(queue, manifest, options.package));
    edges.push({ from: 'worker-manifest:' + manifest.id, to: 'queue:' + queue.id, kind: 'owns' });
  }
  for (const task of manifest.tasks) {
    entries.push(taskRegistryEntry(task, manifest, options.package));
    edges.push(...taskRegistryEdges(task, manifest));
  }
  return createFrontierRegistryGraph({
    generatedAt: options.generatedAt,
    entries,
    edges,
    metadata: options.metadata
  });
}

function mergeLeaseRecordGroupKey(record: FrontierWorkerMergeLeaseRecord): string {
  return record.agentId ?? record.leaseId ?? record.taskId ?? record.id;
}

function mergeLeaseRecordAt(record: FrontierWorkerMergeLeaseRecord): number {
  return record.endedAt ?? record.startedAt ?? record.createdAt;
}

function compareWorkerMergeLeaseAgentRows(left: FrontierWorkerMergeLeaseAgentRow, right: FrontierWorkerMergeLeaseAgentRow): number {
  const leftActive = isWorkerMergeLeaseLiveStatus(left.status);
  const rightActive = isWorkerMergeLeaseLiveStatus(right.status);
  if (leftActive !== rightActive) return leftActive ? -1 : 1;
  if (right.latestAt !== left.latestAt) return right.latestAt - left.latestAt;
  return left.title.localeCompare(right.title);
}

function isWorkerMergeLeaseLiveStatus(status: string): boolean {
  return status === 'active' || isWorkerWaitingOnHumanStatus(status);
}

export function isWorkerSessionFailedStatus(status: string): boolean {
  return status === 'failed';
}

export function isWorkerSessionBlockedStatus(status: string): boolean {
  return status === 'blocked';
}

export function isWorkerWaitingOnHumanStatus(status: string): boolean {
  return status === FRONTIER_WORKER_WAITING_ON_HUMAN_STATUS;
}

export function isWorkerSessionWaitingOnHumanStatus(status: string): boolean {
  return isWorkerWaitingOnHumanStatus(status);
}

function buildWorkerMergeLeaseAgentRow(id: string, records: readonly FrontierWorkerMergeLeaseRecord[]): FrontierWorkerMergeLeaseAgentRow {
  const sorted = [...records].sort((left, right) => mergeLeaseRecordAt(left) - mergeLeaseRecordAt(right));
  const latest = sorted[sorted.length - 1];
  const modelIds = uniqueStrings(records.map((record) => record.modelId).filter((value): value is string => !!value));
  const leaseIds = uniqueStrings(records.map((record) => record.leaseId).filter((value): value is string => !!value));
  const taskIds = uniqueStrings(records.map((record) => record.taskId).filter((value): value is string => !!value));
  const queues = uniqueStrings(records.map((record) => record.queue).filter((value): value is string => !!value));
  const statuses = uniqueStrings(records.map((record) => record.status));
  const promotionTargets = uniqueStrings(records.map((record) => record.promotionTarget).filter((value): value is string => !!value));
  const touchedFiles = uniqueStrings(records.flatMap((record) => record.touchedFiles));
  const producedArtifacts = uniqueStrings(records.flatMap((record) => record.producedArtifacts));
  const tokenUsage: FrontierWorkerTokenUsage = {};
  let tokenUsageSeen = false;
  for (const record of records) {
    if (record.tokenUsage?.input !== undefined) {
      tokenUsage.input = (tokenUsage.input ?? 0) + record.tokenUsage.input;
      tokenUsageSeen = true;
    }
    if (record.tokenUsage?.output !== undefined) {
      tokenUsage.output = (tokenUsage.output ?? 0) + record.tokenUsage.output;
      tokenUsageSeen = true;
    }
    if (record.tokenUsage?.total !== undefined) {
      tokenUsage.total = (tokenUsage.total ?? 0) + record.tokenUsage.total;
      tokenUsageSeen = true;
    }
  }
  const row: FrontierWorkerMergeLeaseAgentRow = {
    id,
    title: latest.agentId ? titleFromId(latest.agentId) : titleFromId(id),
    ...(latest.agentId ? { agentId: latest.agentId } : {}),
    ...(latest.leaseId ? { leaseId: latest.leaseId } : {}),
    ...(latest.taskId ? { taskId: latest.taskId } : {}),
    ...(latest.queue ? { queue: latest.queue } : {}),
    ...(latest.runtime ? { runtime: latest.runtime } : {}),
    status: latest.status,
    ...(latest.decision ? { decision: latest.decision } : {}),
    assignedScope: latest.assignedScope,
    ...(latest.selectedAssignment ? { selectedAssignment: latest.selectedAssignment } : {}),
    ...(latest.promotionTarget ? { promotionTarget: latest.promotionTarget } : {}),
    ...(latest.modelId ? { modelId: latest.modelId } : {}),
    modelIds,
    ...(tokenUsageSeen ? { tokenUsage } : {}),
    touchedFiles,
    producedArtifacts,
    ...(latest.verificationResult ? { verificationResult: latest.verificationResult } : {}),
    recordCount: records.length,
    createdAt: Math.min(...records.map((record) => record.createdAt)),
    latestAt: Math.max(...records.map((record) => mergeLeaseRecordAt(record))),
    recordIds: records.map((record) => record.id),
    leaseIds,
    taskIds,
    queues,
    statuses,
    promotionTargets,
    ...(latest.metadata ? { metadata: latest.metadata } : {})
  };
  return {
    ...row,
    summary: formatWorkerMergeLeaseAgentRow(row)
  };
}

function formatWorkerMergeLeaseAgentRow(row: FrontierWorkerMergeLeaseAgentRow): string {
  const scope = row.assignedScope.queueId ?? row.assignedScope.scopeId ?? row.assignedScope.kind;
  const assignment = row.selectedAssignment?.title ?? row.selectedAssignment?.queueItemId ?? row.selectedAssignment?.taskId ?? row.selectedAssignment?.id;
  const verification = row.verificationResult ? 'verify=' + row.verificationResult.status : undefined;
  const parts = [
    row.title,
    'status=' + row.status,
    row.decision ? 'decision=' + row.decision : undefined,
    row.modelId ? 'model=' + row.modelId : undefined,
    scope ? 'scope=' + scope : undefined,
    assignment ? 'assignment=' + assignment : undefined,
    row.promotionTarget ? 'promote=' + row.promotionTarget : undefined,
    verification,
    row.touchedFiles.length ? 'files=' + row.touchedFiles.length : undefined,
    row.producedArtifacts.length ? 'artifacts=' + row.producedArtifacts.length : undefined,
    row.recordCount > 1 ? 'records=' + row.recordCount : undefined
  ].filter((value): value is string => !!value);
  return parts.join(' · ');
}

export function traceWorkerImpact(
  manifestOrCompiled: FrontierWorkerManifest | FrontierWorkerCompiled,
  input: FrontierRegistryImpactInput = {}
): FrontierRegistryImpact & { manifestIds: string[]; taskIds: string[]; queueIds: string[] } {
  const compiled = isCompiledWorker(manifestOrCompiled) ? manifestOrCompiled : compileWorker(manifestOrCompiled);
  const manifest = compiled.manifest;
  const seedSet = new Set<string>();
  const normalizedPathSeeds = new Set<string>();
  for (const id of input.ids ?? []) seedSet.add(id);
  for (const node of input.nodes ?? []) {
    seedSet.add(node);
    normalizedPathSeeds.add(normalizeFrontierRegistryPath(node));
  }
  for (const path of input.paths ?? []) normalizedPathSeeds.add(normalizeFrontierRegistryPath(path));
  for (const path of normalizedPathSeeds) seedSet.add(path);
  const touchedTaskIds = new Set<string>();
  const touchedQueueIds = new Set<string>();
  const manifestEntryId = 'worker-manifest:' + manifest.id;
  if (seedSet.has(manifest.id) || seedSet.has(manifestEntryId)) {
    for (const task of manifest.tasks) touchedTaskIds.add(task.id);
    for (const queue of manifest.queues) touchedQueueIds.add(queue.id);
  }
  for (const queue of manifest.queues) {
    if (seedSet.has(queue.id) || seedSet.has('queue:' + queue.id)) {
      touchedQueueIds.add(queue.id);
      for (const taskId of compiled.tasksByQueue.get(queue.id) ?? []) touchedTaskIds.add(taskId);
    }
  }
  for (const task of manifest.tasks) {
    const taskEntryId = 'worker-task:' + task.id;
    if (seedSet.has(task.id) || seedSet.has(taskEntryId)) touchedTaskIds.add(task.id);
    else if (task.idempotencyKey && seedSet.has(task.idempotencyKey)) touchedTaskIds.add(task.id);
    else if (input.features?.includes(task.feature ?? manifest.feature ?? '')) touchedTaskIds.add(task.id);
    else if (input.packages?.includes(task.package ?? manifest.package ?? '')) touchedTaskIds.add(task.id);
    else if (input.tags && task.tags.some((tag) => input.tags?.includes(tag))) touchedTaskIds.add(task.id);
    else if (input.files && sources(task.source).some((source) => input.files?.includes(source.file))) touchedTaskIds.add(task.id);
    else if (task.reads.some((path) => normalizedPathSeeds.has(normalizeFrontierRegistryPath(path)))) touchedTaskIds.add(task.id);
    else if (task.writes.some((path) => normalizedPathSeeds.has(normalizeFrontierRegistryPath(path)))) touchedTaskIds.add(task.id);
    else if (task.resources.some((resource) => seedSet.has(resource))) touchedTaskIds.add(task.id);
    else if (task.effects.some((effect) => seedSet.has(effect))) touchedTaskIds.add(task.id);
  }
  for (const taskId of touchedTaskIds) {
    const task = compiled.tasksById.get(taskId);
    if (task) touchedQueueIds.add(task.queue);
  }
  const touchedEntries: FrontierRegistryEntry[] = [];
  const edges: FrontierRegistryEdge[] = [];
  if (touchedTaskIds.size !== 0 || touchedQueueIds.size !== 0 || seedSet.has(manifestEntryId)) {
    touchedEntries.push(workerRegistryEntry(manifest));
  }
  for (const queue of manifest.queues) {
    if (!touchedQueueIds.has(queue.id)) continue;
    touchedEntries.push(queueRegistryEntry(queue, manifest));
    edges.push({ from: 'worker-manifest:' + manifest.id, to: 'queue:' + queue.id, kind: 'owns' });
  }
  for (const task of manifest.tasks) {
    if (!touchedTaskIds.has(task.id)) continue;
    touchedEntries.push(taskRegistryEntry(task, manifest));
    edges.push(...taskRegistryEdges(task, manifest));
  }
  const visited = new Set<string>(seedSet);
  for (const entry of touchedEntries) visited.add(entry.id);
  for (const edge of edges) {
    visited.add(edge.from);
    visited.add(edge.to);
  }
  return {
    kind: 'frontier.registry.impact',
    version: 1,
    seeds: Array.from(seedSet),
    nodes: Array.from(visited),
    entries: touchedEntries,
    records: [],
    edges,
    manifestIds: touchedEntries.some((entry) => entry.id === manifestEntryId) ? [manifest.id] : [],
    taskIds: manifest.tasks.filter((task) => touchedTaskIds.has(task.id)).map((task) => task.id),
    queueIds: manifest.queues.filter((queue) => touchedQueueIds.has(queue.id)).map((queue) => queue.id)
  };
}

export function encodeWorkerJsonl(values: readonly unknown[]): string {
  return values.map((value) => JSON.stringify(value)).join('\n') + (values.length ? '\n' : '');
}

export function decodeWorkerJsonl(text: string): JsonValue[] {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim().length !== 0)
    .map((line) => JSON.parse(line) as JsonValue);
}

export function redactWorkerValue<T extends JsonValue | FrontierWorkerManifest | FrontierWorkerSession | FrontierWorkerRecord | FrontierWorkerOutcomeRecord | FrontierWorkerExecutionRecord | FrontierWorkerCoordinatorRecord | FrontierWorkerHeartbeat | FrontierWorkerResultRecord | FrontierWorkerMergeBundleState>(
  value: T,
  redactions: readonly string[] = ['token', 'secret', 'password', 'authorization', 'cookie', 'credential']
): T {
  return redactValue(value, redactions) as T;
}

export function redactWorkerManifest(manifest: FrontierWorkerManifest, redactions?: readonly string[]): FrontierWorkerManifest {
  return redactWorkerValue(manifest, redactions);
}

export function createWorkerProof(
  value: FrontierWorkerManifest | FrontierWorkerSession,
  options: { generatedAt?: number; metadata?: unknown } = {}
): FrontierWorkerProof {
  const generatedAt = options.generatedAt ?? Date.now();
  const manifestId = isWorkerManifest(value) ? value.id : value.manifestId ?? 'worker';
  const summary = isWorkerManifest(value) ? value.summary : value.summary;
  return {
    kind: FRONTIER_WORKER_PROOF_KIND,
    version: FRONTIER_WORKER_PROOF_VERSION,
    manifestId,
    generatedAt,
    hash: stableHash(redactWorkerValue(value as JsonValue | FrontierWorkerManifest | FrontierWorkerSession)),
    summary,
    ...(isWorkerManifest(value) ? { validation: validateWorkerManifest(value) } : {}),
    ...optionalObject('metadata', options.metadata)
  };
}

export function calculateWorkerRetryAt(policy: FrontierWorkerRetryPolicyInput | FrontierWorkerRetryPolicy, attempt: number, failedAt: number, jitterSeed = 0): number {
  const retry = normalizeRetry(policy);
  const exponent = Math.max(0, attempt - 1);
  const rawDelay = Math.min(retry.maxDelayMs, retry.initialDelayMs * Math.pow(retry.backoff, exponent));
  let delay = rawDelay;
  if (retry.jitter === 'full') delay = seededJitter(jitterSeed + attempt, 0, rawDelay);
  else if (retry.jitter === 'equal') delay = rawDelay / 2 + seededJitter(jitterSeed + attempt, 0, rawDelay / 2);
  return Math.max(failedAt, Math.floor(failedAt + delay));
}

function normalizeTask(input: FrontierWorkerTaskInput): FrontierWorkerTask {
  const id = normalizeId(input.id, 'worker task id');
  const output = normalizeOutput(input.output, input.produces);
  const expectedPatch = (input.expectedPatch ?? []).map(normalizePatchTemplate);
  return {
    kind: FRONTIER_WORKER_TASK_KIND,
    version: FRONTIER_WORKER_TASK_VERSION,
    id,
    title: input.title ?? titleFromId(id),
    ...(input.description ? { description: input.description } : {}),
    queue: normalizeId(input.queue ?? 'default', 'worker queue id'),
    runtime: input.runtime ?? 'worker',
    ...(input.region ? { region: input.region } : {}),
    input: toJsonObject(input.input),
    ...optionalObject('inputSchema', input.inputSchema),
    ...(input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : {}),
    dedupe: normalizeDedupe(input.dedupe, input.idempotencyKey),
    ...(input.concurrencyKey ? { concurrencyKey: input.concurrencyKey } : {}),
    reads: uniqueStrings(input.reads),
    writes: uniqueStrings(input.writes),
    effects: uniqueStrings(input.effects),
    resources: uniqueStrings(input.resources),
    requires: uniqueStrings(input.requires),
    retry: normalizeRetry(input.retry),
    ...(input.timeoutMs !== undefined ? { timeoutMs: Math.floor(input.timeoutMs) } : {}),
    priority: Math.floor(input.priority ?? 0),
    ...(input.runAt !== undefined ? { runAt: input.runAt } : {}),
    ...(input.delayMs !== undefined ? { delayMs: Math.max(0, Math.floor(input.delayMs)) } : {}),
    expectedPatch,
    output,
    produces: (input.produces ?? []).map(normalizeAsset),
    ...(input.owner ? { owner: input.owner } : {}),
    ...(input.package ? { package: input.package } : {}),
    ...(input.feature ? { feature: input.feature } : {}),
    tags: uniqueStrings(input.tags),
    ...(input.source ? { source: input.source } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeQueues(input: readonly FrontierWorkerQueueInput[] | undefined, tasks: readonly FrontierWorkerTask[]): FrontierWorkerQueue[] {
  const byId = new Map<string, FrontierWorkerQueue>();
  for (const item of input ?? []) {
    const id = normalizeId(item.id, 'worker queue id');
    byId.set(id, {
      id,
      ...(item.title ? { title: item.title } : {}),
      ...(item.description ? { description: item.description } : {}),
      ...(item.runtime ? { runtime: item.runtime } : {}),
      ...(item.concurrency !== undefined ? { concurrency: Math.max(1, Math.floor(item.concurrency)) } : {}),
      ...(item.rateLimit ? { rateLimit: { limit: Math.max(1, Math.floor(item.rateLimit.limit)), intervalMs: Math.max(1, Math.floor(item.rateLimit.intervalMs)) } } : {}),
      resources: uniqueStrings(item.resources),
      tags: uniqueStrings(item.tags),
      ...optionalObject('metadata', item.metadata)
    });
  }
  for (const task of tasks) {
    if (byId.has(task.queue)) continue;
    byId.set(task.queue, { id: task.queue, title: titleFromId(task.queue), runtime: task.runtime, resources: [], tags: [] });
  }
  return Array.from(byId.values());
}

function normalizeOutput(input: FrontierWorkerOutputSpecInput | undefined, produces: readonly FrontierWorkerAssetInput[] | undefined): FrontierWorkerOutputSpec {
  return {
    ...(input?.patchPath !== undefined ? { patchPath: normalizeFrontierRegistryPath(input.patchPath) } : {}),
    patches: (input?.patches ?? []).map(normalizePatchTemplate),
    producedAssets: (input?.producedAssets ?? input?.assets ?? produces ?? []).map(normalizeAsset),
    ...optionalObject('metadata', input?.metadata)
  };
}

function emptyOutputSpec(): FrontierWorkerOutputSpec {
  return { patches: [], producedAssets: [] };
}

function normalizeDedupe(input: FrontierWorkerDedupeMode | FrontierWorkerDedupePolicyInput | undefined, idempotencyKey: string | undefined): FrontierWorkerDedupePolicy {
  if (typeof input === 'string') return { mode: input };
  return {
    mode: input?.mode ?? (idempotencyKey ? 'drop' : 'none'),
    ...(input?.ttlMs !== undefined ? { ttlMs: Math.max(0, Math.floor(input.ttlMs)) } : {}),
    ...(input?.scope ? { scope: input.scope } : {}),
    ...optionalObject('metadata', input?.metadata)
  };
}

function normalizeRetry(input: FrontierWorkerRetryPolicyInput | FrontierWorkerRetryPolicy | undefined): FrontierWorkerRetryPolicy {
  const maxAttempts = input && 'maxAttempts' in input ? input.maxAttempts : undefined;
  return {
    attempts: Math.max(1, Math.floor(input?.attempts ?? maxAttempts ?? 1)),
    initialDelayMs: Math.max(0, Math.floor(input?.initialDelayMs ?? 1000)),
    maxDelayMs: Math.max(0, Math.floor(input?.maxDelayMs ?? 60_000)),
    backoff: Math.max(1, Number(input?.backoff ?? 2)),
    jitter: input?.jitter ?? 'none',
    retryOn: uniqueStrings(input?.retryOn),
    nonRetryable: uniqueStrings(input?.nonRetryable),
    ...optionalObject('metadata', input?.metadata)
  };
}

function normalizePatchTemplate(input: FrontierWorkerPatchTemplateInput): FrontierWorkerPatchTemplate {
  return {
    op: input.op ?? 'set',
    path: normalizeFrontierRegistryPath(input.path),
    ...(input.from !== undefined ? { from: normalizeFrontierRegistryPath(input.from) } : {}),
    ...optionalJsonValue('value', input.value),
    ...optionalJsonValue('oldValue', input.oldValue),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeAsset(input: FrontierWorkerAssetInput): FrontierWorkerAsset {
  return {
    id: normalizeId(input.id, 'worker asset id'),
    kind: input.kind ?? 'asset',
    ...(input.uri ? { uri: input.uri } : {}),
    ...(input.path ? { path: input.path } : {}),
    ...(input.contentType ? { contentType: input.contentType } : {}),
    ...(input.bytes !== undefined ? { bytes: Math.max(0, Math.floor(input.bytes)) } : {}),
    ...(input.hash ? { hash: input.hash } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeWorkerResultIdentity(input: FrontierWorkerResultInput): FrontierWorkerResultWorkerIdentity {
  const worker = isRecord(input.worker) ? input.worker : undefined;
  const agentId = input.agentId ?? (typeof worker?.agentId === 'string' ? worker.agentId : undefined);
  const leaseId = input.leaseId ?? (typeof worker?.leaseId === 'string' ? worker.leaseId : undefined);
  const taskId = input.taskId ?? (typeof worker?.taskId === 'string' ? worker.taskId : undefined);
  const queue = input.queue ?? (typeof worker?.queue === 'string' ? worker.queue : undefined);
  const runtime = input.runtime ?? (typeof worker?.runtime === 'string' ? worker.runtime : undefined);
  const id = input.workerId ?? (typeof worker?.id === 'string' ? worker.id : undefined);
  const generatedId = id ?? (agentId || leaseId || taskId || queue || runtime
    ? 'worker-result-worker:' + stableHash([agentId, leaseId, taskId, queue, runtime])
    : undefined);
  return {
    ...(generatedId ? { id: generatedId } : {}),
    ...(agentId ? { agentId } : {}),
    ...(leaseId ? { leaseId } : {}),
    ...(taskId ? { taskId } : {}),
    ...(queue ? { queue } : {}),
    ...(runtime ? { runtime } : {})
  };
}

function normalizeWorkerResultStrings(values: readonly (string | undefined | null)[] | undefined): string[] {
  return uniqueStrings(values);
}

function normalizeWorkerResultArtifacts(values: readonly (string | FrontierWorkerAssetInput | undefined | null)[] | undefined): string[] {
  const out: string[] = [];
  if (!values) return out;
  for (const value of values) {
    if (typeof value === 'string') {
      const normalized = value.trim();
      if (normalized && !out.includes(normalized)) out.push(normalized);
      continue;
    }
    if (!isRecord(value)) continue;
    const candidate = [value.id, value.path, value.uri].find((item): item is string => typeof item === 'string' && item.trim().length !== 0);
    if (!candidate) continue;
    const normalized = candidate.trim();
    if (normalized && !out.includes(normalized)) out.push(normalized);
  }
  return out;
}

function normalizeWorkerResultPath(value: string | undefined): string | undefined {
  const normalized = typeof value === 'string' ? value.trim() : '';
  return normalized || undefined;
}

function normalizeWorkerResultEvidencePaths(
  values: readonly (string | FrontierWorkerAssetInput | undefined | null)[] | undefined,
  evidencePath?: string,
  artifacts: readonly (string | FrontierWorkerAssetInput | undefined | null)[] = []
): string[] {
  return normalizeWorkerResultArtifacts([...(values ?? []), ...(evidencePath ? [evidencePath] : []), ...artifacts]);
}

function normalizeWorkerResultDiagnostic(
  value: string | FrontierWorkerResultDiagnosticInput | FrontierWorkerResultCompletenessIssue
): FrontierWorkerResultDiagnostic {
  if (typeof value === 'string') {
    return {
      code: 'worker-result-diagnostic',
      message: value,
      severity: 'info'
    };
  }
  const base: FrontierWorkerResultDiagnostic = {
    code: value.code ?? 'worker-result-diagnostic',
    message: value.message,
    ...(value.field ? { field: value.field } : {}),
    ...(value.hint ? { hint: value.hint } : {}),
    severity: value.severity ?? 'warning',
    ...(value.targetId ? { targetId: value.targetId } : {}),
    ...optionalObject('metadata', isRecord(value) ? (value as FrontierWorkerResultDiagnosticInput).metadata : undefined)
  };
  return base;
}

function normalizeWorkerResultDiagnostics(
  values: readonly (string | FrontierWorkerResultDiagnosticInput | FrontierWorkerResultCompletenessIssue)[] | undefined
): FrontierWorkerResultDiagnostic[] {
  const out: FrontierWorkerResultDiagnostic[] = [];
  const seen = new Set<string>();
  for (const value of values ?? []) {
    const diagnostic = normalizeWorkerResultDiagnostic(value);
    const key = [
      diagnostic.code,
      diagnostic.field ?? '',
      diagnostic.severity,
      diagnostic.targetId ?? '',
      diagnostic.message,
      diagnostic.hint ?? ''
    ].join('\u0000');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(diagnostic);
  }
  return out;
}

function createWorkerResultActionableDiagnostics(input: {
  completeness: FrontierWorkerResultCompleteness;
  changedFileCount: number;
  generatedPatch: boolean;
  missingPatchReason?: string;
  noChange: boolean;
  plannedGateCount?: number;
  selectedGateCount?: number;
  requiredGateCount?: number;
  passedGateCount?: number;
  failedGateCount?: number;
  gateStatus?: FrontierWorkerCoordinatorGateStatus;
  gateBackedTerminalClassification?: FrontierWorkerResultGateBackedTerminalClassification;
  expectedBundleState?: FrontierWorkerMergeBundleState;
  observedBundleState?: FrontierWorkerMergeBundleState;
  evidencePaths: readonly string[];
  inputDiagnostics?: readonly (string | FrontierWorkerResultDiagnosticInput | FrontierWorkerResultCompletenessIssue)[];
}): FrontierWorkerResultDiagnostic[] {
  const derived: (string | FrontierWorkerResultDiagnosticInput | FrontierWorkerResultCompletenessIssue)[] = [...input.completeness.issues];
  const missingGateFields = [
    'plannedGateCount',
    'selectedGateCount',
    'requiredGateCount',
    'passedGateCount',
    'failedGateCount',
    'gateStatus'
  ].filter((field) => input.completeness.missingFields.includes(field));
  if (missingGateFields.length > 0) {
    derived.push({
      code: 'missing-gate',
      message: 'worker result is missing explicit gate counts or gate status',
      field: missingGateFields[0],
      severity: 'error',
      targetId: 'worker-result',
      hint: 'Record planned, selected, required, passed, failed, and gate status fields instead of inferring verification from command strings.'
    });
  }
  if (
    input.gateBackedTerminalClassification === 'gate-backed-failed-gate'
    || input.gateStatus === 'failed'
    || (input.failedGateCount ?? 0) > 0
  ) {
    derived.push({
      code: 'failed-gate',
      message: 'worker result records a failed verification gate',
      field: 'gateStatus',
      severity: 'error',
      targetId: 'worker-result',
      hint: 'Review the gate counts and rerun or repair the worker result after the failed verification gate is resolved.'
    });
  }
  if (input.expectedBundleState && input.observedBundleState) {
    if (
      input.expectedBundleState.bundleId !== input.observedBundleState.bundleId
      || input.expectedBundleState.status !== input.observedBundleState.status
      || input.expectedBundleState.path !== input.observedBundleState.path
      || input.expectedBundleState.currentHead !== input.observedBundleState.currentHead
      || input.expectedBundleState.sourceHead !== input.observedBundleState.sourceHead
    ) {
      derived.push({
        code: 'bundle-state-mismatch',
        message: 'expected bundle state does not match the observed bundle state',
        field: 'expectedBundleState',
        severity: 'warning',
        hint: 'Review the merge collector output and update the expected bundle state or regenerate the patch bundle.'
      });
    }
  } else if (input.expectedBundleState && !input.observedBundleState) {
    derived.push({
      code: 'missing-observed-bundle-state',
      message: 'expected bundle state was recorded without an observed bundle state',
      field: 'observedBundleState',
      severity: 'warning',
      hint: 'Attach the observed merge bundle state collected from the worker run.'
    });
  }
  if (input.generatedPatch && input.changedFileCount === 0) {
    derived.push({
      code: 'generated-patch-without-changes',
      message: 'generatedPatch is true but changedFileCount is zero',
      field: 'generatedPatch',
      severity: 'warning',
      hint: 'Confirm the worker actually emitted a patch or clear generatedPatch for a no-change run.'
    });
  } else if (!input.generatedPatch) {
    derived.push({
      code: 'missing-patch',
      message: input.missingPatchReason ?? 'worker result did not capture a generated patch',
      field: 'missingPatchReason',
      severity: input.noChange ? 'info' : 'warning',
      ...(input.missingPatchReason ? { hint: input.missingPatchReason } : {
        hint: input.noChange
          ? 'Mark the run as no-change or attach the patch artifact if it exists.'
          : 'Attach the generated patch or mark the run as no-change when no edits were made.'
      })
    });
  }
  if (input.noChange && input.changedFileCount > 0) {
    derived.push({
      code: 'no-change-with-files',
      message: 'noChange is true but changedFileCount is greater than zero',
      field: 'noChange',
      severity: 'warning',
      hint: 'Set noChange only when the worker produced no file changes.'
    });
  }
  return normalizeWorkerResultDiagnostics([...(derived as (string | FrontierWorkerResultDiagnosticInput | FrontierWorkerResultCompletenessIssue)[]), ...(input.inputDiagnostics ?? [])]);
}

function deriveWorkerResultMissingPatchReason(input: {
  changedFileCount: number;
  generatedPatch: boolean;
  noChange: boolean;
  expectedBundleState?: FrontierWorkerMergeBundleState;
  observedBundleState?: FrontierWorkerMergeBundleState;
  evidencePath?: string;
  evidencePaths: readonly string[];
}): string | undefined {
  if (input.generatedPatch) return undefined;
  if (input.noChange || input.changedFileCount === 0) {
    return 'worker reported no file changes';
  }
  if (!input.observedBundleState || input.observedBundleState.status === 'missing' || input.observedBundleState.status === 'unknown') {
    return 'merge bundle state was not recorded';
  }
  if (input.expectedBundleState && input.observedBundleState && input.expectedBundleState.status !== input.observedBundleState.status) {
    return 'expected and observed bundle states diverged before a patch artifact was attached';
  }
  if (!input.evidencePath && input.evidencePaths.length === 0) {
    return 'evidence paths were not recorded for the bundle run';
  }
  return 'patch artifact was not attached';
}

export function createWorkerMergeBundleState(
  input: FrontierWorkerMergeBundleStateInput | FrontierWorkerMergeBundleState | null | undefined
): FrontierWorkerMergeBundleState {
  if (!input) {
    return {
      kind: FRONTIER_WORKER_MERGE_BUNDLE_STATE_KIND,
      version: FRONTIER_WORKER_MERGE_BUNDLE_STATE_VERSION,
      status: 'unknown'
    };
  }
  if (isWorkerMergeBundleState(input)) return cloneWorkerMergeBundleState(input);
  return {
    kind: FRONTIER_WORKER_MERGE_BUNDLE_STATE_KIND,
    version: FRONTIER_WORKER_MERGE_BUNDLE_STATE_VERSION,
    ...(input.bundleId ? { bundleId: input.bundleId } : {}),
    status: input.status ?? 'unknown',
    ...(input.path ? { path: input.path } : {}),
    ...(input.currentHead ? { currentHead: input.currentHead } : {}),
    ...(input.sourceHead ? { sourceHead: input.sourceHead } : {}),
    ...(input.checkedAt !== undefined ? { checkedAt: Math.max(0, Math.floor(input.checkedAt)) } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function createWorkerResultCompleteness(input: {
  worker: FrontierWorkerResultWorkerIdentity;
  modelId?: string;
  tokenUsage?: FrontierWorkerTokenUsage;
  changedFiles: readonly string[];
  artifacts: readonly string[];
  evidencePath?: string;
  evidencePaths?: readonly string[];
  mergeBundleState?: FrontierWorkerMergeBundleState;
  verificationState?: FrontierWorkerMergeLeaseVerificationResult;
  plannedGateCount?: number;
  selectedGateCount?: number;
  requiredGateCount?: number;
  passedGateCount?: number;
  failedGateCount?: number;
  gateStatus?: FrontierWorkerCoordinatorGateStatus;
  generatedPatch?: boolean;
  noChange?: boolean;
}): FrontierWorkerResultCompleteness {
  const requiredFields = [
    'worker',
    'modelId',
    'tokenUsage',
    'changedFiles',
    'artifacts',
    'evidencePaths',
    'mergeBundleState',
    'verificationState',
    'plannedGateCount',
    'selectedGateCount',
    'requiredGateCount',
    'passedGateCount',
    'failedGateCount',
    'gateStatus'
  ];
  const missingFields: string[] = [];
  const issues: FrontierWorkerResultCompletenessIssue[] = [];
  const workerHasIdentity = !!(input.worker.id || input.worker.agentId || input.worker.leaseId || input.worker.taskId || input.worker.queue || input.worker.runtime);
  if (!workerHasIdentity) addMissing('worker', 'worker result is missing worker identity; add worker, agentId, leaseId, taskId, queue, or runtime');
  if (input.modelId === undefined || input.modelId.trim().length === 0) addMissing('modelId', 'worker result is missing modelId; add the model that produced the run');
  if (!input.tokenUsage || Object.keys(input.tokenUsage).length === 0) addMissing('tokenUsage', 'worker result is missing tokenUsage; add input, output, and total token counts');
  if (input.changedFiles.length === 0 && !input.noChange) addMissing('changedFiles', 'worker result is missing changedFiles; add the files the worker touched or mark the run as no-change');
  if (input.artifacts.length === 0) addMissing('artifacts', 'worker result is missing artifacts; add produced artifact paths or ids');
  if (!(input.evidencePath || (input.evidencePaths && input.evidencePaths.length !== 0))) addMissing('evidencePaths', 'worker result is missing evidence paths; add the evidence file or directory');
  if (!input.mergeBundleState || input.mergeBundleState.status === 'missing') addMissing('mergeBundleState', 'worker result is missing merge bundle state; add the merge bundle status or mark the result as evidence-only');
  if (!input.verificationState) addMissing('verificationState', 'worker result is missing verificationState; add the verification outcome or command');
  if (input.plannedGateCount === undefined) addMissing('plannedGateCount', 'worker result is missing plannedGateCount; add the total number of verification gates planned for the run');
  if (input.selectedGateCount === undefined) addMissing('selectedGateCount', 'worker result is missing selectedGateCount; add the gates selected for this result');
  if (input.requiredGateCount === undefined) addMissing('requiredGateCount', 'worker result is missing requiredGateCount; add the number of gates required to pass');
  if (input.passedGateCount === undefined) addMissing('passedGateCount', 'worker result is missing passedGateCount; add the number of gates that passed');
  if (input.failedGateCount === undefined) addMissing('failedGateCount', 'worker result is missing failedGateCount; add the number of gates that failed');
  if (input.gateStatus === undefined) addMissing('gateStatus', 'worker result is missing gateStatus; add the verification gate status');
  return {
    complete: missingFields.length === 0,
    requiredFields,
    missingFields,
    issues
  };

  function addMissing(field: string, message: string): void {
    missingFields.push(field);
    issues.push({
      code: 'missing-field',
      field,
      message,
      targetId: 'worker-result',
      severity: 'error',
      hint: field === 'mergeBundleState'
        ? 'Use createWorkerMergeBundleState or copy the bundle state from the merge collector.'
        : field === 'verificationState'
          ? 'Use createWorkerMergeLeaseRecord().verificationResult or add the verification command and status.'
          : field === 'plannedGateCount' || field === 'selectedGateCount' || field === 'requiredGateCount' || field === 'passedGateCount' || field === 'failedGateCount' || field === 'gateStatus'
            ? 'Record the gate summary from the verification ledger instead of inferring it from raw command strings.'
          : undefined
    });
  }
}

function normalizeWorkerResultCount(value: number | undefined): number | undefined {
  return value !== undefined ? Math.max(0, Math.floor(value)) : undefined;
}

function inferWorkerResultGateBackedTerminalClassification(input: {
  plannedGateCount?: number;
  selectedGateCount?: number;
  requiredGateCount?: number;
  passedGateCount?: number;
  failedGateCount?: number;
  gateStatus?: FrontierWorkerCoordinatorGateStatus;
  completeness: FrontierWorkerResultCompleteness;
}): FrontierWorkerResultGateBackedTerminalClassification {
  const missing = new Set(input.completeness.missingFields);
  if (
    missing.has('plannedGateCount')
    || missing.has('selectedGateCount')
    || missing.has('requiredGateCount')
    || missing.has('passedGateCount')
    || missing.has('failedGateCount')
    || missing.has('gateStatus')
  ) {
    return 'gate-backed-missing-gate';
  }
  if ((input.failedGateCount ?? 0) > 0 || input.gateStatus === 'failed') {
    return 'gate-backed-failed-gate';
  }
  if (
    input.gateStatus === 'passed'
    && (input.requiredGateCount ?? 0) <= (input.selectedGateCount ?? 0)
    && (input.requiredGateCount ?? 0) <= (input.passedGateCount ?? 0)
  ) {
    return 'gate-backed-complete';
  }
  if (
    input.gateStatus === 'passed'
    || input.gateStatus === 'pending'
    || input.gateStatus === 'running'
    || input.gateStatus === 'blocked'
    || input.gateStatus === 'skipped'
  ) {
    return 'gate-backed-incomplete';
  }
  return 'gate-backed-unknown';
}

function inferWorkerResultTerminalClassification(input: {
  evidencePath?: string;
  mergeBundleState?: FrontierWorkerMergeBundleState;
  verificationState?: FrontierWorkerMergeLeaseVerificationResult;
  completeness: FrontierWorkerResultCompleteness;
}): FrontierWorkerResultTerminalClassification {
  if (input.completeness.complete) return 'complete';
  const missing = new Set(input.completeness.missingFields);
  if (input.evidencePath && missing.has('worker') && missing.has('modelId') && missing.has('tokenUsage') && missing.has('artifacts') && missing.has('mergeBundleState') && missing.has('verificationState') && !missing.has('changedFiles')) {
    return 'evidence-only';
  }
  if (missing.has('mergeBundleState')) return 'missing-bundle';
  if (missing.has('verificationState')) return 'missing-verification';
  return 'incomplete';
}

function isWorkerMergeBundleState(value: unknown): value is FrontierWorkerMergeBundleState {
  return isRecord(value) && value.kind === FRONTIER_WORKER_MERGE_BUNDLE_STATE_KIND;
}

function cloneWorkerMergeBundleState(record: FrontierWorkerMergeBundleState): FrontierWorkerMergeBundleState {
  return cloneJson(toJsonValue(record)) as unknown as FrontierWorkerMergeBundleState;
}

function normalizeCoordinatorQueueScope(
  input: FrontierWorkerCoordinatorQueueScopeInput | undefined,
  queue: string | undefined
): FrontierWorkerCoordinatorQueueScope {
  const queueId = input?.queueId ?? queue;
  const queueIds = uniqueStrings(input?.queueIds ?? (queueId ? [queueId] : []));
  return {
    kind: input?.kind ?? (queueId ? 'queue' : 'scope'),
    ...(input?.scopeId ? { scopeId: input.scopeId } : {}),
    ...(queueId ? { queueId: normalizeId(queueId, 'worker coordinator queue id') } : {}),
    queueIds,
    ...optionalObject('metadata', input?.metadata)
  };
}

function normalizeCoordinatorAssignment(
  input: FrontierWorkerCoordinatorAssignmentInput | FrontierWorkerCoordinatorAssignment | string
): FrontierWorkerCoordinatorAssignment {
  if (typeof input === 'string') {
    return {
      id: normalizeId(input, 'worker coordinator assignment id'),
      title: input,
      status: 'selected'
    };
  }
  const title = input.title ?? input.taskId ?? input.queueItemId ?? input.id ?? 'selected assignment';
  return {
    id: normalizeId(input.id ?? title, 'worker coordinator assignment id'),
    ...(input.queueId ? { queueId: normalizeId(input.queueId, 'worker coordinator assignment queue id') } : {}),
    ...(input.queueItemId ? { queueItemId: input.queueItemId } : {}),
    ...(input.taskId ? { taskId: input.taskId } : {}),
    ...(input.scopeId ? { scopeId: input.scopeId } : {}),
    ...(input.leaseKey ? { leaseKey: input.leaseKey } : {}),
    title,
    status: input.status ?? 'selected',
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeCoordinatorVerificationGate(
  input: FrontierWorkerCoordinatorVerificationGateInput | string
): FrontierWorkerCoordinatorVerificationGate {
  if (typeof input === 'string') {
    return {
      id: input,
      name: input,
      status: 'pending',
      required: false
    };
  }
  const name = input.name ?? input.id ?? 'verification-gate';
  return {
    id: normalizeId(input.id ?? name, 'worker coordinator verification gate id'),
    name,
    status: input.status ?? 'pending',
    ...(input.command ? { command: input.command } : {}),
    required: input.required ?? false,
    ...(input.startedAt !== undefined ? { startedAt: input.startedAt } : {}),
    ...(input.endedAt !== undefined ? { endedAt: input.endedAt } : {}),
    ...(input.durationMs !== undefined ? { durationMs: Math.max(0, Math.floor(input.durationMs)) } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeCoordinatorTerminalDecision(
  input: FrontierWorkerCoordinatorTerminalDecisionInput | FrontierWorkerCoordinatorTerminalDecision
): FrontierWorkerCoordinatorTerminalDecision {
  const status = input.status ?? 'committed';
  return {
    status,
    ...(input.reason ? { reason: input.reason } : {}),
    ...(input.decidedAt !== undefined ? { decidedAt: input.decidedAt } : {}),
    ...(input.decisionId ? { decisionId: input.decisionId } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeCoordinatorFollowUpQueueItem(
  input: FrontierWorkerCoordinatorFollowUpQueueItemInput | string
): FrontierWorkerCoordinatorFollowUpQueueItem {
  if (typeof input === 'string') return { queueItemId: input };
  return {
    ...(input.queueId ? { queueId: normalizeId(input.queueId, 'worker coordinator follow-up queue id') } : {}),
    ...(input.queueItemId ? { queueItemId: input.queueItemId } : {}),
    ...(input.taskId ? { taskId: input.taskId } : {}),
    ...(input.leaseKey ? { leaseKey: input.leaseKey } : {}),
    ...(input.reason ? { reason: input.reason } : {}),
    ...(input.status ? { status: input.status } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeTokenUsage(input: FrontierWorkerTokenUsageInput): FrontierWorkerTokenUsage {
  return {
    ...(input.input !== undefined ? { input: Math.max(0, Math.floor(input.input)) } : {}),
    ...(input.output !== undefined ? { output: Math.max(0, Math.floor(input.output)) } : {}),
    ...(input.total !== undefined ? { total: Math.max(0, Math.floor(input.total)) } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeWorkerMergeLeaseVerificationResult(
  input: FrontierWorkerMergeLeaseVerificationResultInput | FrontierWorkerMergeLeaseVerificationResult
): FrontierWorkerMergeLeaseVerificationResult {
  return {
    status: input.status ?? 'unknown',
    ...(input.command ? { command: input.command } : {}),
    ...(input.summary ? { summary: input.summary } : {}),
    ...(input.checkedAt !== undefined ? { checkedAt: Math.max(0, Math.floor(input.checkedAt)) } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeOutcomeUsage(input: FrontierWorkerOutcomeUsageInput): FrontierWorkerOutcomeUsage {
  return {
    ...(input.inputTokens !== undefined ? { inputTokens: Math.max(0, Math.floor(input.inputTokens)) } : {}),
    ...(input.cachedInputTokens !== undefined ? { cachedInputTokens: Math.max(0, Math.floor(input.cachedInputTokens)) } : {}),
    ...(input.uncachedInputTokens !== undefined ? { uncachedInputTokens: Math.max(0, Math.floor(input.uncachedInputTokens)) } : {}),
    ...(input.outputTokens !== undefined ? { outputTokens: Math.max(0, Math.floor(input.outputTokens)) } : {}),
    ...(input.totalTokens !== undefined ? { totalTokens: Math.max(0, Math.floor(input.totalTokens)) } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeOutcomeCostEstimate(input: FrontierWorkerOutcomeCostEstimateInput): FrontierWorkerOutcomeCostEstimate {
  return {
    currency: input.currency ?? 'USD',
    unitTokens: Math.max(1, Math.floor(input.unitTokens ?? 1_000_000)),
    ...(input.pricingModel ? { pricingModel: input.pricingModel } : {}),
    ...(input.pricingSource ? { pricingSource: input.pricingSource } : {}),
    ...(input.pricingSourceCheckedAt ? { pricingSourceCheckedAt: input.pricingSourceCheckedAt } : {}),
    ...(input.inputTokens !== undefined ? { inputTokens: Math.max(0, Math.floor(input.inputTokens)) } : {}),
    ...(input.cachedInputTokens !== undefined ? { cachedInputTokens: Math.max(0, Math.floor(input.cachedInputTokens)) } : {}),
    ...(input.uncachedInputTokens !== undefined ? { uncachedInputTokens: Math.max(0, Math.floor(input.uncachedInputTokens)) } : {}),
    ...(input.outputTokens !== undefined ? { outputTokens: Math.max(0, Math.floor(input.outputTokens)) } : {}),
    ...(input.totalTokens !== undefined ? { totalTokens: Math.max(0, Math.floor(input.totalTokens)) } : {}),
    ...(input.inputCostUsd !== undefined ? { inputCostUsd: roundUsd(input.inputCostUsd) } : {}),
    ...(input.cachedInputCostUsd !== undefined ? { cachedInputCostUsd: roundUsd(input.cachedInputCostUsd) } : {}),
    ...(input.uncachedInputCostUsd !== undefined ? { uncachedInputCostUsd: roundUsd(input.uncachedInputCostUsd) } : {}),
    ...(input.outputCostUsd !== undefined ? { outputCostUsd: roundUsd(input.outputCostUsd) } : {}),
    ...(input.estimatedCostUsd !== undefined ? { estimatedCostUsd: roundUsd(input.estimatedCostUsd) } : {}),
    estimated: input.estimated ?? false,
    ...(input.reason ? { reason: input.reason } : {}),
    ...optionalJsonValue('pricing', input.pricing),
    ...optionalObject('metadata', input.metadata)
  };
}

function roundUsd(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 1_000_000_000_000) / 1_000_000_000_000;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function normalizeRoutingFeedbackHint(input: FrontierWorkerRoutingFeedbackHintInput | string): FrontierWorkerRoutingFeedbackHint {
  if (typeof input === 'string') {
    return { kind: input };
  }
  return {
    kind: input.kind ?? 'routing-feedback',
    ...(input.direction ? { direction: input.direction } : {}),
    ...(input.reason ? { reason: input.reason } : {}),
    ...(input.modelChoice ? { modelChoice: input.modelChoice } : {}),
    ...(input.nextModelChoice ? { nextModelChoice: input.nextModelChoice } : {}),
    ...(input.confidence !== undefined ? { confidence: Math.max(0, Math.min(1, input.confidence)) } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeLog(input: FrontierWorkerLogInput, fallbackAt: number): FrontierWorkerLog {
  return {
    level: input.level ?? 'info',
    message: String(input.message),
    at: input.at ?? fallbackAt,
    ...optionalObject('fields', input.fields),
    ...optionalObject('metadata', input.metadata)
  };
}

function summarizeWorkerOutcome(outcome: FrontierWorkerOutcomeRecord): string {
  const parts = [outcome.status];
  if (outcome.modelChoice) parts.push('model=' + outcome.modelChoice);
  if (outcome.usefulOutput !== 'unknown') parts.push('useful=' + outcome.usefulOutput);
  if (outcome.usage) {
    const usage = outcome.usage;
    const usageParts = [
      usage.inputTokens !== undefined ? 'input=' + usage.inputTokens : undefined,
      usage.cachedInputTokens !== undefined ? 'cached=' + usage.cachedInputTokens : undefined,
      usage.uncachedInputTokens !== undefined ? 'uncached=' + usage.uncachedInputTokens : undefined,
      usage.outputTokens !== undefined ? 'output=' + usage.outputTokens : undefined,
      usage.totalTokens !== undefined ? 'total=' + usage.totalTokens : undefined
    ].filter((value): value is string => !!value);
    if (usageParts.length) parts.push('usage=' + usageParts.join(','));
  }
  return parts.join(' ');
}

function summarizeWorker(
  tasks: readonly FrontierWorkerTask[],
  queues: readonly FrontierWorkerQueue[],
  resources: readonly string[],
  effects: readonly string[]
): FrontierWorkerSummary {
  let edgeTaskCount = 0;
  let serverlessTaskCount = 0;
  let retryableCount = 0;
  let idempotentCount = 0;
  let outputPathCount = 0;
  let producedAssetCount = 0;
  for (const task of tasks) {
    if (task.runtime === 'edge') edgeTaskCount++;
    if (task.runtime === 'serverless') serverlessTaskCount++;
    if (task.retry.attempts > 1) retryableCount++;
    if (task.idempotencyKey) idempotentCount++;
    if (task.output.patchPath || task.output.patches.length || task.expectedPatch.length) outputPathCount++;
    producedAssetCount += task.produces.length + task.output.producedAssets.length;
  }
  return {
    taskCount: tasks.length,
    queueCount: queues.length,
    edgeTaskCount,
    serverlessTaskCount,
    retryableCount,
    idempotentCount,
    effectCount: effects.length,
    resourceCount: resources.length,
    outputPathCount,
    producedAssetCount
  };
}

function summarizeSession(records: readonly FrontierWorkerRecord[]): FrontierWorkerSessionSummary {
  let okCount = 0;
  let failedCount = 0;
  let waitingOnHumanCount = 0;
  for (const record of records) {
    if (record.status === 'ok') okCount++;
    // Keep human-question waits visible as their own live state instead of
    // folding them into terminal error buckets.
    else if (isWorkerSessionWaitingOnHumanStatus(record.status)) waitingOnHumanCount++;
    else if (isWorkerSessionFailedStatus(record.status)) failedCount++;
  }
  return {
    recordCount: records.length,
    okCount,
    failedCount,
    waitingOnHumanCount,
    retryCount: records.filter((record) => record.status === 'retrying' || record.nextRetryAt !== undefined).length,
    dedupedCount: records.filter((record) => record.status === 'deduped').length,
    timedOutCount: records.filter((record) => record.status === 'timed-out').length,
    taskIds: uniqueStrings(records.map((record) => record.taskId).filter((value): value is string => !!value)),
    queues: uniqueStrings(records.map((record) => record.queue).filter((value): value is string => !!value)),
    producedAssetIds: uniqueStrings(records.flatMap((record) => record.producedAssets.map((asset) => asset.id))),
    traceIds: uniqueStrings(records.flatMap((record) => record.traceIds))
  };
}

function summarizeHeartbeats(heartbeats: readonly FrontierWorkerHeartbeat[]): FrontierWorkerHeartbeatSummary {
  let activeCount = 0;
  let waitingCount = 0;
  let idleCount = 0;
  let finishedCount = 0;
  let latestSeenAt: number | undefined;
  let producedArtifactCount = 0;
  let progressCount = 0;
  const progresses: FrontierWorkerHeartbeatProgress[] = [];
  const heartbeatMetadatas: JsonObject[] = [];
  const progressMetadatas: JsonObject[] = [];
  const tokenUsage: FrontierWorkerTokenUsage = {};
  let tokenUsageSeen = false;
  const tokenUsages: FrontierWorkerTokenUsage[] = [];
  const tokenUsageMetadatas: JsonObject[] = [];
  const currentTicketsById = new Map<string, { ticket: FrontierWorkerHeartbeatTicket; lastSeenAt: number }>();
  for (const heartbeat of heartbeats) {
    if (heartbeat.status === 'active') activeCount++;
    else if (heartbeat.status === 'waiting') waitingCount++;
    else if (heartbeat.status === 'idle') idleCount++;
    else if (heartbeat.status === 'finished') finishedCount++;
    latestSeenAt = latestSeenAt === undefined ? heartbeat.lastSeenAt : Math.max(latestSeenAt, heartbeat.lastSeenAt);
    producedArtifactCount += heartbeat.producedArtifactCount;
    if (heartbeat.metadata) heartbeatMetadatas.push(heartbeat.metadata);
    if (heartbeat.progress) {
      progressCount++;
      progresses.push(heartbeat.progress);
      if (heartbeat.progress.metadata) progressMetadatas.push(heartbeat.progress.metadata);
    }
    if (heartbeat.tokenUsage?.input !== undefined) {
      tokenUsage.input = (tokenUsage.input ?? 0) + heartbeat.tokenUsage.input;
      tokenUsageSeen = true;
    }
    if (heartbeat.tokenUsage?.output !== undefined) {
      tokenUsage.output = (tokenUsage.output ?? 0) + heartbeat.tokenUsage.output;
      tokenUsageSeen = true;
    }
    if (heartbeat.tokenUsage?.total !== undefined) {
      tokenUsage.total = (tokenUsage.total ?? 0) + heartbeat.tokenUsage.total;
      tokenUsageSeen = true;
    }
    if (heartbeat.tokenUsage) {
      tokenUsages.push(heartbeat.tokenUsage);
      if (heartbeat.tokenUsage.metadata) tokenUsageMetadatas.push(heartbeat.tokenUsage.metadata);
    }
    if (heartbeat.currentTicket) {
      const current = currentTicketsById.get(heartbeat.currentTicket.id);
      if (!current || heartbeat.lastSeenAt >= current.lastSeenAt) {
        currentTicketsById.set(heartbeat.currentTicket.id, { ticket: heartbeat.currentTicket, lastSeenAt: heartbeat.lastSeenAt });
      }
    }
  }
  const currentTickets = Array.from(currentTicketsById.values())
    .sort((left, right) => left.lastSeenAt - right.lastSeenAt || left.ticket.id.localeCompare(right.ticket.id))
    .map((entry) => entry.ticket);
  const currentTicketMetadatas = currentTickets.flatMap((ticket) => (ticket.metadata ? [ticket.metadata] : []));
  return {
    heartbeatCount: heartbeats.length,
    activeCount,
    waitingCount,
    idleCount,
    finishedCount,
    ...(latestSeenAt !== undefined ? { latestSeenAt } : {}),
    agentIds: uniqueStrings(heartbeats.map((heartbeat) => heartbeat.agentId).filter((value): value is string => !!value)),
    leaseIds: uniqueStrings(heartbeats.map((heartbeat) => heartbeat.leaseId).filter((value): value is string => !!value)),
    taskIds: uniqueStrings(heartbeats.map((heartbeat) => heartbeat.taskId).filter((value): value is string => !!value)),
    queues: uniqueStrings(heartbeats.map((heartbeat) => heartbeat.queue).filter((value): value is string => !!value)),
    modelIds: uniqueStrings(heartbeats.map((heartbeat) => heartbeat.modelId).filter((value): value is string => !!value)),
    producedArtifactCount,
    progressCount,
    progresses,
    heartbeatMetadatas,
    progressMetadatas,
    currentTicketIds: currentTickets.map((ticket) => ticket.id),
    currentTickets,
    tokenUsages,
    currentTicketMetadatas,
    tokenUsageMetadatas,
    ...(tokenUsageSeen ? { tokenUsage } : {})
  };
}

function summarizeWorkerMergeLeaseRows(
  rows: readonly FrontierWorkerMergeLeaseAgentRow[],
  records: readonly FrontierWorkerMergeLeaseRecord[]
): FrontierWorkerMergeLeaseSummary {
  let activeCount = 0;
  let completedCount = 0;
  let appliedCount = 0;
  let rerunCount = 0;
  let conflictCount = 0;
  let waitingOnHumanCount = 0;
  let trueHumanQuestionCount = 0;
  let latestAt: number | undefined;
  const tokenUsage: FrontierWorkerTokenUsage = {};
  let tokenUsageSeen = false;
  for (const row of rows) {
    if (row.status === 'active') activeCount++;
    else if (row.status === 'completed') completedCount++;
    else if (row.status === 'applied') appliedCount++;
    else if (row.status === 'rerun') rerunCount++;
    else if (row.status === 'conflict') conflictCount++;
    else if (isWorkerWaitingOnHumanStatus(row.status)) waitingOnHumanCount++;
    if (row.decision === 'true-human-question') trueHumanQuestionCount++;
    latestAt = latestAt === undefined ? row.latestAt : Math.max(latestAt, row.latestAt);
    if (row.tokenUsage?.input !== undefined) {
      tokenUsage.input = (tokenUsage.input ?? 0) + row.tokenUsage.input;
      tokenUsageSeen = true;
    }
    if (row.tokenUsage?.output !== undefined) {
      tokenUsage.output = (tokenUsage.output ?? 0) + row.tokenUsage.output;
      tokenUsageSeen = true;
    }
    if (row.tokenUsage?.total !== undefined) {
      tokenUsage.total = (tokenUsage.total ?? 0) + row.tokenUsage.total;
      tokenUsageSeen = true;
    }
  }
  const agentIds = uniqueStrings(rows.map((row) => row.agentId ?? row.id));
  const leaseIds = uniqueStrings(rows.flatMap((row) => row.leaseIds));
  const taskIds = uniqueStrings(rows.flatMap((row) => row.taskIds));
  const queues = uniqueStrings(rows.flatMap((row) => row.queues));
  const promotionTargets = uniqueStrings(rows.flatMap((row) => row.promotionTargets));
  const modelIds = uniqueStrings(rows.flatMap((row) => row.modelIds));
  const touchedFileCount = uniqueStrings(records.flatMap((record) => record.touchedFiles)).length;
  const producedArtifactCount = uniqueStrings(records.flatMap((record) => record.producedArtifacts)).length;
  return {
    recordCount: records.length,
    agentCount: rows.length,
    activeCount,
    completedCount,
    appliedCount,
    rerunCount,
    conflictCount,
    waitingOnHumanCount,
    trueHumanQuestionCount,
    ...(latestAt !== undefined ? { latestAt } : {}),
    agentIds,
    leaseIds,
    taskIds,
    queues,
    promotionTargets,
    modelIds,
    touchedFileCount,
    producedArtifactCount,
    ...(tokenUsageSeen ? { tokenUsage } : {})
  };
}

function normalizeWorkerHeartbeatProgress(
  input: FrontierWorkerHeartbeatProgressInput | FrontierWorkerHeartbeatProgress | undefined
): FrontierWorkerHeartbeatProgress | undefined {
  if (!input) return undefined;
  const completed = typeof input.completed === 'number' && Number.isFinite(input.completed) ? input.completed : undefined;
  const total = typeof input.total === 'number' && Number.isFinite(input.total) ? input.total : undefined;
  const ratio = typeof input.ratio === 'number' && Number.isFinite(input.ratio) ? input.ratio : undefined;
  const hasData =
    completed !== undefined ||
    total !== undefined ||
    ratio !== undefined ||
    input.summary !== undefined ||
    input.reason !== undefined ||
    input.status !== undefined ||
    input.metadata !== undefined;
  if (!hasData) return undefined;
  const derivedRatio = completed !== undefined && total !== undefined && total > 0 ? completed / total : undefined;
  const status = input.status ?? (derivedRatio !== undefined || ratio !== undefined ? 'known' : 'unknown');
  const resolvedRatio = derivedRatio ?? ratio;
  const summary = input.summary ?? (status === 'known' && completed !== undefined && total !== undefined ? completed + ' of ' + total + ' complete' : undefined);
  return {
    status,
    completed: completed ?? null,
    total: total ?? null,
    ratio: resolvedRatio !== undefined && Number.isFinite(resolvedRatio) ? resolvedRatio : null,
    ...(summary !== undefined ? { summary } : {}),
    ...(input.reason !== undefined ? { reason: input.reason } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function normalizeWorkerHeartbeatTicket(
  input: FrontierWorkerHeartbeatTicketInput | FrontierWorkerHeartbeatTicket | undefined
): FrontierWorkerHeartbeatTicket | undefined {
  if (!input) return undefined;
  const hasData =
    input.id !== undefined ||
    input.title !== undefined ||
    input.summary !== undefined ||
    input.status !== undefined ||
    input.taskId !== undefined ||
    input.queue !== undefined ||
    input.leaseId !== undefined ||
    input.metadata !== undefined;
  if (!hasData) return undefined;
  const id = input.id ?? 'worker-ticket:' + stableHash([input.taskId, input.queue, input.leaseId, input.title, input.summary, input.status]);
  const title = input.title ?? input.summary ?? input.taskId ?? input.queue ?? input.leaseId ?? 'Current ticket';
  const status = input.status ?? (input.title || input.summary || input.taskId || input.queue || input.leaseId ? 'known' : 'unknown');
  return {
    id: normalizeId(id, 'worker heartbeat current ticket id'),
    title,
    status,
    ...(input.summary !== undefined ? { summary: input.summary } : {}),
    ...(input.taskId ? { taskId: input.taskId } : {}),
    ...(input.queue ? { queue: input.queue } : {}),
    ...(input.leaseId ? { leaseId: input.leaseId } : {}),
    ...optionalObject('metadata', input.metadata)
  };
}

function workerHeartbeatKey(heartbeat: FrontierWorkerHeartbeat): string {
  return heartbeat.leaseId ?? heartbeat.agentId ?? heartbeat.taskId ?? heartbeat.id;
}

function firstTaskIdForQueue(compiled: FrontierWorkerCompiled, queue: string | undefined): string | undefined {
  if (!queue) return compiled.manifest.tasks[0]?.id;
  return compiled.tasksByQueue.get(queue)?.[0];
}

function findTask(manifestOrCompiled: FrontierWorkerManifest | FrontierWorkerCompiled, taskId: string | undefined): FrontierWorkerTask {
  const compiled = isCompiledWorker(manifestOrCompiled) ? manifestOrCompiled : compileWorker(manifestOrCompiled);
  const id = taskId ?? compiled.manifest.tasks[0]?.id;
  if (!id) throw new TypeError('worker result requires a task id');
  return compiled.get(id);
}

function manifestFrom(manifestOrCompiled: FrontierWorkerManifest | FrontierWorkerCompiled): FrontierWorkerManifest {
  return isCompiledWorker(manifestOrCompiled) ? manifestOrCompiled.manifest : manifestOrCompiled;
}

function dueAtForTask(task: FrontierWorkerTask, now: number, dedupeIndex: FrontierWorkerDedupeIndex | undefined): number | undefined {
  const entry = task.idempotencyKey ? dedupeIndex?.entries[task.idempotencyKey] : undefined;
  if (entry?.runAt !== undefined && task.dedupe.mode === 'preserve-run-at') return entry.runAt;
  if (typeof task.runAt === 'number') return task.runAt;
  if (typeof task.runAt === 'string') {
    const parsed = Date.parse(task.runAt);
    if (Number.isFinite(parsed)) return parsed;
  }
  if (task.delayMs !== undefined) return now + task.delayMs;
  return undefined;
}

function collectPolicyBlocks(policy: FrontierWorkerPolicyDecision | undefined, task: FrontierWorkerTask, blockedReasons: string[]): void {
  if (!policy) return;
  if (policy.allowed === false || policy.access === 'deny') blockedReasons.push('policy-denied');
  if (policy.requiresApproval || policy.access === 'approval-required') blockedReasons.push('policy-approval-required');
  if (policy.allowedTasks?.length && !policy.allowedTasks.some((pattern) => wildcard(pattern, task.id))) blockedReasons.push('policy-task-not-allowed');
  if (policy.deniedTasks?.some((pattern) => wildcard(pattern, task.id))) blockedReasons.push('policy-task-denied');
  if (policy.allowedQueues?.length && !policy.allowedQueues.some((pattern) => wildcard(pattern, task.queue))) blockedReasons.push('policy-queue-not-allowed');
  if (policy.deniedQueues?.some((pattern) => wildcard(pattern, task.queue))) blockedReasons.push('policy-queue-denied');
  for (const effect of task.effects) {
    if (policy.allowedEffects?.length && !policy.allowedEffects.some((pattern) => wildcard(pattern, effect))) blockedReasons.push('policy-effect-not-allowed:' + effect);
    if (policy.deniedEffects?.some((pattern) => wildcard(pattern, effect))) blockedReasons.push('policy-effect-denied:' + effect);
  }
}

function collectDedupeBlocks(index: FrontierWorkerDedupeIndex | undefined, task: FrontierWorkerTask, blockedReasons: string[], now: number): void {
  if (!task.idempotencyKey || task.dedupe.mode === 'none' || !index) return;
  const entry = index.entries[task.idempotencyKey];
  if (!entry) return;
  if (task.dedupe.ttlMs !== undefined && entry.updatedAt + task.dedupe.ttlMs < now) return;
  if (task.dedupe.mode === 'replace' || task.dedupe.mode === 'preserve-run-at') return;
  blockedReasons.push('duplicate-idempotency-key:' + task.idempotencyKey);
}

function workerTaskPatchTemplates(task: FrontierWorkerTask): FrontierWorkerPatchTemplate[] {
  const patches = task.expectedPatch.concat(task.output.patches);
  if (task.output.patchPath) patches.push({ op: 'set', path: task.output.patchPath, value: '$output' });
  return patches;
}

function expandPatchTemplates(templates: readonly FrontierWorkerPatchTemplate[], input: JsonObject, output: JsonObject): FrontierWorkerPatchTemplate[] {
  const id = typeof input.id === 'string'
    ? input.id
    : typeof input.assetId === 'string'
      ? input.assetId
      : typeof input.taskId === 'string'
        ? input.taskId
        : undefined;
  return templates.map((patch) => ({
    ...patch,
    path: id ? patch.path.replace(/:id\b/g, id) : patch.path,
    ...(patch.from ? { from: id ? patch.from.replace(/:id\b/g, id) : patch.from } : {}),
    ...(patch.value === '$output' ? { value: output } : {}),
    ...(typeof patch.value === 'string' && patch.value.startsWith('$input.') ? { value: readPath(input, patch.value.slice('$input.'.length)) } : {}),
    ...(typeof patch.value === 'string' && patch.value.startsWith('$output.') ? { value: readPath(output, patch.value.slice('$output.'.length)) } : {})
  }));
}

function readPath(input: JsonObject, path: string): JsonValue {
  let value: JsonValue | undefined = input;
  for (const part of path.split('.')) {
    if (!isRecord(value)) return null;
    value = value[part];
  }
  return value ?? null;
}

function shouldRetryWorkerTask(policy: FrontierWorkerRetryPolicy, attempt: number, error: string | undefined): boolean {
  if (attempt >= policy.attempts) return false;
  if (error && policy.nonRetryable.some((pattern) => wildcard(pattern, error))) return false;
  if (policy.retryOn.length === 0) return true;
  return !!error && policy.retryOn.some((pattern) => wildcard(pattern, error));
}

function workerRegistryEntry(manifest: FrontierWorkerManifest, packageName?: string): FrontierRegistryEntry {
  return {
    id: 'worker-manifest:' + manifest.id,
    kind: 'worker-manifest',
    description: manifest.description ?? manifest.title,
    package: packageName ?? manifest.package,
    feature: manifest.feature,
    owner: manifest.owner,
    source: manifest.source,
    tags: manifest.tags,
    reads: manifest.resources,
    calls: manifest.tasks.map((task) => 'worker-task:' + task.id),
    metadata: {
      summary: toJsonObject(manifest.summary)
    }
  };
}

function queueRegistryEntry(queue: FrontierWorkerQueue, manifest: FrontierWorkerManifest, packageName?: string): FrontierRegistryEntry {
  return {
    id: 'queue:' + queue.id,
    kind: 'queue',
    description: queue.description ?? queue.title,
    package: packageName ?? manifest.package,
    feature: manifest.feature,
    owner: manifest.owner,
    reads: queue.resources,
    tags: queue.tags,
    metadata: {
      manifestId: manifest.id,
      runtime: queue.runtime ?? null,
      concurrency: queue.concurrency ?? null,
      rateLimit: queue.rateLimit ? toJsonObject(queue.rateLimit) : null
    }
  };
}

function taskRegistryEntry(task: FrontierWorkerTask, manifest: FrontierWorkerManifest, packageName?: string): FrontierRegistryEntry {
  return {
    id: 'worker-task:' + task.id,
    kind: 'task',
    description: task.description ?? task.title,
    package: packageName ?? task.package ?? manifest.package,
    feature: task.feature ?? manifest.feature,
    owner: task.owner ?? manifest.owner,
    source: task.source,
    reads: task.reads.concat(task.resources),
    writes: task.writes,
    calls: task.effects,
    produces: workerTaskPatchTemplates(task).map((patch) => patch.path).concat(task.produces.map((asset) => asset.id), task.output.producedAssets.map((asset) => asset.id)),
    tags: task.tags,
    metadata: {
      manifestId: manifest.id,
      queue: task.queue,
      runtime: task.runtime,
      idempotencyKey: task.idempotencyKey ?? null,
      dedupe: toJsonObject(task.dedupe),
      retry: toJsonObject(task.retry),
      timeoutMs: task.timeoutMs ?? null
    }
  };
}

function taskRegistryEdges(task: FrontierWorkerTask, manifest: FrontierWorkerManifest): FrontierRegistryEdge[] {
  const edges: FrontierRegistryEdge[] = [
    { from: 'worker-manifest:' + manifest.id, to: 'worker-task:' + task.id, kind: 'owns' },
    { from: 'worker-task:' + task.id, to: 'queue:' + task.queue, kind: 'enqueues-to' }
  ];
  for (const read of task.reads) edges.push({ from: 'worker-task:' + task.id, to: normalizeFrontierRegistryPath(read), kind: 'declares-read' });
  for (const write of task.writes) edges.push({ from: 'worker-task:' + task.id, to: normalizeFrontierRegistryPath(write), kind: 'declares-write' });
  for (const resource of task.resources) edges.push({ from: 'worker-task:' + task.id, to: resource, kind: 'uses' });
  for (const effect of task.effects) edges.push({ from: 'worker-task:' + task.id, to: effect, kind: 'calls' });
  for (const asset of task.produces.concat(task.output.producedAssets)) edges.push({ from: 'worker-task:' + task.id, to: asset.id, kind: 'produces' });
  return edges;
}

function isWorkerManifest(value: unknown): value is FrontierWorkerManifest {
  return isRecord(value) && value.kind === FRONTIER_WORKER_MANIFEST_KIND;
}

function isCompiledWorker(value: unknown): value is FrontierWorkerCompiled {
  return isRecord(value) && value.kind === 'frontier.worker.compiled';
}

function isWorkerTask(value: unknown): value is FrontierWorkerTask {
  return isRecord(value) && value.kind === FRONTIER_WORKER_TASK_KIND;
}

function isWorkerOutcomeRecord(value: unknown): value is FrontierWorkerOutcomeRecord {
  return isRecord(value) && value.kind === FRONTIER_WORKER_OUTCOME_RECORD_KIND;
}

function isWorkerRecord(value: unknown): value is FrontierWorkerRecord {
  return isRecord(value) && value.kind === FRONTIER_WORKER_RECORD_KIND;
}

function isWorkerResultRecord(value: unknown): value is FrontierWorkerResultRecord {
  return isRecord(value) && value.kind === FRONTIER_WORKER_RESULT_RECORD_KIND;
}

function isWorkerExecutionRecord(value: unknown): value is FrontierWorkerExecutionRecord {
  return isRecord(value) && value.kind === FRONTIER_WORKER_EXECUTION_RECORD_KIND;
}

function isWorkerCoordinatorRecord(value: unknown): value is FrontierWorkerCoordinatorRecord {
  return isRecord(value) && value.kind === FRONTIER_WORKER_COORDINATOR_RECORD_KIND;
}

function isWorkerMergeLeaseRecord(value: unknown): value is FrontierWorkerMergeLeaseRecord {
  return isRecord(value) && value.kind === FRONTIER_WORKER_MERGE_LEASE_RECORD_KIND;
}

function isWorkerHeartbeatRecord(value: unknown): value is FrontierWorkerHeartbeat {
  return isRecord(value) && value.kind === FRONTIER_WORKER_HEARTBEAT_KIND;
}

function isWorkerSession(value: unknown): value is FrontierWorkerSession {
  return isRecord(value) && value.kind === FRONTIER_WORKER_SESSION_KIND;
}

function isTerminalStatus(status: string): boolean {
  return status === 'ok' || status === 'failed' || status === 'cancelled' || status === 'deduped' || status === 'timed-out' || status === 'partial';
}

function isCoordinatorTerminalStatus(status: string): boolean {
  return status === 'committed' || status === 'superseded' || status === 'conflict-blocked' || status === 'rerun' || status === 'rejected' || status === 'failed' || status === 'skipped';
}

function cloneWorkerManifest(manifest: FrontierWorkerManifest): FrontierWorkerManifest {
  return cloneJson(toJsonValue(manifest)) as unknown as FrontierWorkerManifest;
}

function cloneWorkerRecord(record: FrontierWorkerRecord): FrontierWorkerRecord {
  return cloneJson(toJsonValue(record)) as unknown as FrontierWorkerRecord;
}

function cloneWorkerResultRecord(record: FrontierWorkerResultRecord): FrontierWorkerResultRecord {
  return cloneJson(toJsonValue(record)) as unknown as FrontierWorkerResultRecord;
}

function cloneWorkerOutcomeRecord(record: FrontierWorkerOutcomeRecord): FrontierWorkerOutcomeRecord {
  return cloneJson(toJsonValue(record)) as unknown as FrontierWorkerOutcomeRecord;
}

function cloneWorkerExecutionRecord(record: FrontierWorkerExecutionRecord): FrontierWorkerExecutionRecord {
  return cloneJson(toJsonValue(record)) as unknown as FrontierWorkerExecutionRecord;
}

function cloneWorkerCoordinatorRecord(record: FrontierWorkerCoordinatorRecord): FrontierWorkerCoordinatorRecord {
  return cloneJson(toJsonValue(record)) as unknown as FrontierWorkerCoordinatorRecord;
}

function cloneWorkerMergeLeaseRecord(record: FrontierWorkerMergeLeaseRecord): FrontierWorkerMergeLeaseRecord {
  return cloneJson(toJsonValue(record)) as unknown as FrontierWorkerMergeLeaseRecord;
}

function cloneWorkerHeartbeatRecord(record: FrontierWorkerHeartbeat): FrontierWorkerHeartbeat {
  return cloneJson(toJsonValue(record)) as unknown as FrontierWorkerHeartbeat;
}

function cloneWorkerDedupeIndex(index: FrontierWorkerDedupeIndex): FrontierWorkerDedupeIndex {
  return cloneJson(toJsonValue(index)) as unknown as FrontierWorkerDedupeIndex;
}

function toJsonObject(value: unknown): JsonObject {
  const json = toJsonValue(value);
  return isRecord(json) && !Array.isArray(json) ? json : {};
}

function toJsonValue(value: unknown): JsonValue {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (Array.isArray(value)) return value.map(toJsonValue);
  if (isRecord(value)) {
    const out: JsonObject = {};
    for (const [key, item] of Object.entries(value)) {
      const json = toJsonValue(item);
      if (json !== undefined) out[key] = json;
    }
    return out;
  }
  return null;
}

function optionalObject<K extends string>(key: K, value: unknown): Partial<Record<K, JsonObject>> {
  if (value === undefined) return {};
  const json = toJsonObject(value);
  return Object.keys(json).length || isRecord(value) ? { [key]: json } as Partial<Record<K, JsonObject>> : {};
}

function optionalJsonValue<K extends string>(key: K, value: unknown): Partial<Record<K, JsonValue>> {
  if (value === undefined) return {};
  return { [key]: toJsonValue(value) } as Partial<Record<K, JsonValue>>;
}

function optionalPolicy<K extends string>(key: K, value: FrontierWorkerPolicyDecision | null | undefined): Partial<Record<K, FrontierWorkerPolicyDecision>> {
  return value ? { [key]: value } as Partial<Record<K, FrontierWorkerPolicyDecision>> : {};
}

function redactValue(value: unknown, redactions: readonly string[]): JsonValue {
  if (Array.isArray(value)) return value.map((item) => redactValue(item, redactions));
  if (!isRecord(value)) return toJsonValue(value);
  const out: JsonObject = {};
  for (const [key, item] of Object.entries(value)) {
    if (redactions.some((pattern) => key.toLowerCase().includes(pattern.toLowerCase()))) out[key] = '[redacted]';
    else out[key] = redactValue(item, redactions);
  }
  return out;
}

function normalizeId(value: string, label: string): string {
  const id = String(value ?? '').trim();
  if (!id) throw new TypeError(label + ' must be a non-empty string');
  return id;
}

function uniqueStrings(values: readonly (string | undefined | null)[] | undefined): string[] {
  const out: string[] = [];
  if (!values) return out;
  for (const value of values) {
    if (typeof value !== 'string') continue;
    const normalized = value.trim();
    if (normalized && !out.includes(normalized)) out.push(normalized);
  }
  return out;
}

function pushUnique(target: string[], values: readonly string[]): void {
  for (const value of values) if (!target.includes(value)) target.push(value);
}

function pushMap(map: Map<string, string[]>, key: string, value: string): void {
  const list = map.get(key);
  if (list) {
    if (!list.includes(value)) list.push(value);
  } else {
    map.set(key, [value]);
  }
}

function freezeMapLists(map: Map<string, string[]>): ReadonlyMap<string, readonly string[]> {
  return new Map(Array.from(map, ([key, values]) => [key, Object.freeze(values.slice())]));
}

function overlaps(left: readonly string[], right: readonly string[]): boolean {
  return left.some((value) => right.includes(value));
}

function wildcard(pattern: string, value: string): boolean {
  if (pattern === value || pattern === '*') return true;
  if (!pattern.includes('*')) return false;
  const [head, ...tailParts] = pattern.split('*');
  const tail = tailParts.join('*');
  return value.startsWith(head) && value.endsWith(tail);
}

function titleFromId(id: string): string {
  const last = id.split(/[./:-]/).filter(Boolean).pop() ?? id;
  return last.charAt(0).toUpperCase() + last.slice(1).replace(/[-_]/g, ' ');
}

function readNow(now: number | (() => number) | undefined): number {
  return typeof now === 'function' ? now() : now ?? Date.now();
}

function stringifyError(error: unknown): string | undefined {
  if (error === undefined || error === null) return undefined;
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return JSON.stringify(toJsonValue(error));
}

function sources(source: FrontierRegistrySource | undefined): FrontierWorkerSourceInput[] {
  if (!source) return [];
  return Array.isArray(source) ? source as FrontierWorkerSourceInput[] : [source as FrontierWorkerSourceInput];
}

function isRecord(value: unknown): value is Record<string, JsonValue> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stableHash(value: unknown): string {
  const text = stableStringify(toJsonValue(value));
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

function stableStringify(value: JsonValue): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
  const keys = Object.keys(value).sort();
  return '{' + keys.map((key) => JSON.stringify(key) + ':' + stableStringify(value[key])).join(',') + '}';
}

function seededJitter(seed: number, min: number, max: number): number {
  let value = seed >>> 0;
  value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
  return min + (value / 0xffffffff) * (max - min);
}
