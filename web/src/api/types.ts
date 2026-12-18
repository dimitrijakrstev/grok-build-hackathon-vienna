// Shapes the backend is expected to return. Mock data in seed.ts follows them,
// so swapping the mock store for real fetch calls should not touch the pages.

export type AgentKind = 'foreman' | 'triage' | 'spec' | 'implementation' | 'code-review' | 'design'

export type RunStatus = 'running' | 'complete' | 'failed' | 'blocked' | 'cancelled'

export type Source =
  | 'slack'
  | 'github'
  | 'linear'
  | 'teams'
  | 'web'
  | 'orchestration'
  | 'weekly'
  | 'interval'
  | 'self-improvement'

export type ArtifactKind = 'pr' | 'video' | 'image' | 'plan' | 'link' | 'report'

export interface Artifact {
  kind: ArtifactKind
  label: string
}

export type DevState = 'active' | 'review' | 'blocked' | 'idle'

export interface Developer {
  id: string
  name: string
  initials: string
  role: string
  color: string
  state: DevState
  taskId: string | null
  lastUpdateMs: number
  shippedToday: number
  prsOpen: number
}

export type Stage = 'triage' | 'spec' | 'implement' | 'review' | 'verify' | 'ship'

export type Gate = 'spec-review' | 'code-review' | 'product-review'

export interface Task {
  id: string
  key: string
  title: string
  project: string
  stage: Stage
  assigneeId: string
  agent: AgentKind | null
  source: Source
  enteredStageMs: number
  waitingFor: Gate | null
  priority: 'low' | 'medium' | 'high'
  pr: number | null
  description: string
}

export interface AutomationTrigger {
  provider: string
  event: string
  deliveryId: string
  automationId: string
  channelId: string
  threadTs: string
  requester: string
}

export interface Run {
  id: string
  title: string
  status: RunStatus
  source: Source
  artifacts: Artifact[]
  ownerId: string
  agent: AgentKind
  startedMs: number
  durationMin: number
  progress: number
  childCount: number
  factory: string
  background: boolean
  cost: number
  taskId: string | null
  trigger: AutomationTrigger | null
  followUps: { text: string; at: number; reply?: string }[]
}

export interface AgentDef {
  kind: AgentKind
  name: string
  description: string
  model: string
  harness: string
  host: string
  runner: string
  mcps: { name: string; managed: boolean }[]
  secrets: string[]
  prompt: string
}

export interface Automation {
  id: string
  name: string
  agent: AgentKind
  trigger: string
  schedule: string
  enabled: boolean
  lastRunMs: number
}

export interface ScoredRun {
  at: string
  result: 'Pass' | 'Fail'
  score: number
  classification: string
  runTime: string
  cost: number
}

export interface Scorer {
  id: string
  name: string
  description: string
  classifications: number
  agents: AgentKind[]
  passed: number
  failed: number
  week: number[]
  weekPassed: number[]
  weekFailed: number[]
  trend30: (number | null)[]
  cost30: number[]
  allTimeCost: number
  runs: ScoredRun[]
}

export type ProposalStatus = 'needs-review' | 'approved' | 'rejected'

export interface Proposal {
  id: string
  agent: AgentKind
  title: string
  summary: string
  problem: string
  solution: string
  repo: string
  failedRuns: number
  ageLabel: string
  status: ProposalStatus
  pr: {
    number: number
    branch: string
    evidence: string[]
    expectedEffect: string
    file: string
    line: number
    removed: string
    added: string
    context: [string, string]
  }
}

export interface BenchmarkRunRow {
  id: string
  label: string
  status: 'complete' | 'cancelled' | 'failed' | 'running'
  tasks: number | null
  configs: number
  runTime: string | null
  cost: number | null
}

export interface BenchmarkSuite {
  id: string
  name: string
  agent: AgentKind
  ageLabel: string
  runs: BenchmarkRunRow[]
}

export interface ModelResult {
  name: string
  color: string
  correctness: number
  cost: number
  overall: number
  efficiency: number
  tasksScored: number
  tasksTotal: number
  isDefault: boolean
}

export interface FeedEvent {
  id: string
  at: number
  devId: string | null
  agent: AgentKind | null
  text: string
  kind: 'run' | 'pr' | 'review' | 'blocked' | 'ship' | 'note'
}

export interface InboxItem {
  id: string
  kind: 'spec-review' | 'code-review' | 'agent-ask' | 'proposal' | 'blocked'
  title: string
  detail: string
  devId: string | null
  agent: AgentKind | null
  at: number
  runId: string | null
  done: boolean
}
