// The thin API layer. Pages only talk to this file.
// Today it holds fictional data in memory and simulates live activity.
// To connect the backend, replace the bodies of the action functions with fetch calls
// and feed server events (SSE / WebSocket) into `applyEvent` instead of the simulator.
import { useSyncExternalStore } from 'react'
import * as seed from './seed'
import type {
  AgentDef,
  AgentKind,
  Automation,
  BenchmarkSuite,
  Developer,
  FeedEvent,
  InboxItem,
  Proposal,
  ProposalStatus,
  Run,
  Stage,
  Task,
} from './types'

export interface State {
  now: number
  live: boolean
  developers: Developer[]
  tasks: Task[]
  runs: Run[]
  proposals: Proposal[]
  inbox: InboxItem[]
  feed: FeedEvent[]
  automations: Automation[]
  agents: AgentDef[]
  suites: BenchmarkSuite[]
  freshRunIds: string[]
  toasts: { id: number; text: string }[]
}

let state: State = {
  now: Date.now(),
  live: true,
  developers: seed.developers,
  tasks: seed.tasks,
  runs: seed.runs,
  proposals: seed.proposals,
  inbox: seed.inbox,
  feed: seed.feed,
  automations: seed.automations,
  agents: seed.agentDefs,
  suites: seed.benchmarkSuites,
  freshRunIds: [],
  toasts: [],
}

const listeners = new Set<() => void>()
function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const p = typeof patch === 'function' ? patch(state) : patch
  state = { ...state, ...p }
  listeners.forEach((l) => l())
}
function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state))
}
export const getState = () => state

// ---------- helpers ----------
let uid = 1000
const nextId = (p: string) => `${p}${++uid}`

export function devById(id: string | null | undefined) {
  return state.developers.find((d) => d.id === id)
}

export function toast(text: string) {
  const id = ++uid
  set((s) => ({ toasts: [...s.toasts, { id, text }] }))
  setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200)
}

function pushFeed(e: Omit<FeedEvent, 'id' | 'at'>) {
  const ev: FeedEvent = { ...e, id: nextId('f'), at: Date.now() }
  set((s) => ({ feed: [ev, ...s.feed].slice(0, 40) }))
  if (e.devId) touchDev(e.devId)
}

function touchDev(devId: string, patch: Partial<Developer> = {}) {
  set((s) => ({
    developers: s.developers.map((d) => (d.id === devId ? { ...d, lastUpdateMs: Date.now(), ...patch } : d)),
  }))
}

// ---------- actions: tasks ----------
export function moveTask(id: string, stage: Stage) {
  const t = state.tasks.find((x) => x.id === id)
  if (!t || t.stage === stage) return
  const gate: Task['waitingFor'] = stage === 'review' ? 'code-review' : stage === 'verify' ? 'product-review' : null
  set((s) => ({
    tasks: s.tasks.map((x) => (x.id === id ? { ...x, stage, enteredStageMs: Date.now(), waitingFor: gate } : x)),
  }))
  pushFeed({ devId: t.assigneeId, agent: 'foreman', text: `${t.key} moved to ${stageLabel(stage)}`, kind: stage === 'ship' ? 'ship' : 'note' })
  toast(`${t.key} moved to ${stageLabel(stage)}`)
}

export function createTask(input: Pick<Task, 'title' | 'project' | 'assigneeId' | 'priority' | 'description'> & { stage?: Stage }) {
  const n = 432 + state.tasks.length
  const task: Task = {
    id: nextId('t'),
    key: `IMP-${n}`,
    title: input.title,
    project: input.project,
    stage: input.stage ?? 'triage',
    assigneeId: input.assigneeId,
    agent: 'triage',
    source: 'web',
    enteredStageMs: Date.now(),
    waitingFor: null,
    priority: input.priority,
    pr: null,
    description: input.description,
  }
  set((s) => ({ tasks: [task, ...s.tasks] }))
  const run = startRun({ title: `Triage ${task.key}: ${task.title}`, agent: 'triage', ownerId: task.assigneeId, source: 'web', taskId: task.id })
  pushFeed({ devId: task.assigneeId, agent: 'triage', text: `New task ${task.key} created and sent to triage`, kind: 'run' })
  toast(`${task.key} created. Triage agent started.`)
  return { task, run }
}

export function approveGate(taskId: string) {
  const t = state.tasks.find((x) => x.id === taskId)
  if (!t) return
  const order: Stage[] = ['triage', 'spec', 'implement', 'review', 'verify', 'ship']
  const next = order[Math.min(order.length - 1, order.indexOf(t.stage) + 1)]
  moveTask(taskId, next)
}

// ---------- actions: runs ----------
export function startRun(p: { title: string; agent: AgentKind; ownerId: string; source: Run['source']; taskId?: string | null }) {
  const run: Run = {
    id: nextId('r'),
    title: p.title,
    status: 'running',
    source: p.source,
    artifacts: [],
    ownerId: p.ownerId,
    agent: p.agent,
    startedMs: Date.now(),
    durationMin: 6 + Math.round(Math.random() * 30),
    progress: 0.02,
    childCount: 0,
    factory: 'imploa',
    background: false,
    cost: 0,
    taskId: p.taskId ?? null,
    trigger: null,
    followUps: [],
  }
  set((s) => ({ runs: [run, ...s.runs], freshRunIds: [run.id, ...s.freshRunIds].slice(0, 6) }))
  return run
}

export function stopRun(id: string) {
  set((s) => ({ runs: s.runs.map((r) => (r.id === id ? { ...r, status: 'cancelled' } : r)) }))
  toast('Run stopped')
}

export function followUp(runId: string, text: string) {
  const at = Date.now()
  set((s) => ({
    runs: s.runs.map((r) => (r.id === runId ? { ...r, followUps: [...r.followUps, { text, at }], status: r.status === 'complete' ? 'running' : r.status } : r)),
  }))
  setTimeout(() => {
    set((s) => ({
      runs: s.runs.map((r) =>
        r.id === runId
          ? {
              ...r,
              followUps: r.followUps.map((f) =>
                f.at === at ? { ...f, reply: `Got it. I'll take "${text.slice(0, 60)}${text.length > 60 ? '…' : ''}" into account, update the branch and post the result in the original thread. (Simulated reply: no agent is connected yet.)` } : f,
              ),
            }
          : r,
      ),
    }))
  }, 1400)
}

// ---------- actions: self-improvement ----------
export function setProposalStatus(id: string, status: ProposalStatus) {
  set((s) => ({ proposals: s.proposals.map((p) => (p.id === id ? { ...p, status } : p)) }))
  toast(status === 'approved' ? 'Proposal approved. Draft PR marked ready for review.' : status === 'rejected' ? 'Proposal rejected' : 'Moved back to review')
}

export function runSelfImprovement() {
  startRun({ title: 'Self-improvement: scan last 7 days of failed runs', agent: 'foreman', ownerId: 'd5', source: 'self-improvement' })
  toast('Self-improvement run started')
}

// ---------- actions: inbox / automations / agents / benchmarks ----------
export function resolveInbox(id: string, verb = 'Done') {
  set((s) => ({ inbox: s.inbox.map((i) => (i.id === id ? { ...i, done: true } : i)) }))
  toast(verb)
}

export function toggleAutomation(id: string) {
  set((s) => ({ automations: s.automations.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)) }))
}

export function updateAgent(kind: AgentKind, patch: Partial<AgentDef>) {
  set((s) => ({ agents: s.agents.map((a) => (a.kind === kind ? { ...a, ...patch } : a)) }))
  toast('Saved locally. In the real app this opens a PR on imploa/factory.')
}

export function startBenchmark(suiteId: string) {
  const d = new Date()
  const label = `${d.getMonth() + 1}/${d.getDate()} at ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`
  set((s) => ({
    suites: s.suites.map((x) =>
      x.id === suiteId ? { ...x, runs: [{ id: nextId('b'), label, status: 'running', tasks: 29, configs: 2, runTime: null, cost: null }, ...x.runs] } : x,
    ),
  }))
  toast('Benchmark run started')
}

export function setLive(live: boolean) {
  set({ live })
}

// ---------- labels ----------
export const STAGES: { id: Stage; label: string; gateAfter?: string }[] = [
  { id: 'triage', label: 'Triage' },
  { id: 'spec', label: 'Spec', gateAfter: 'Human reviews the spec' },
  { id: 'implement', label: 'Implement' },
  { id: 'review', label: 'Code review', gateAfter: 'Human reviews the code' },
  { id: 'verify', label: 'Verify', gateAfter: 'Human reviews the product' },
  { id: 'ship', label: 'Shipped' },
]
export function stageLabel(s: Stage) {
  return STAGES.find((x) => x.id === s)?.label ?? s
}

// ---------- live simulator ----------
const incoming: [string, AgentKind, Run['source']][] = [
  ['Answer: is the Teams connector GDPR-ready?', 'foreman', 'teams'],
  ['Fix typo in onboarding email subject', 'implementation', 'slack'],
  ['Triage: login loop on Safari', 'triage', 'linear'],
  ['Review #1187 department filter styles', 'code-review', 'github'],
  ['Spec: bulk upload for delivery notes', 'spec', 'slack'],
  ['Summarize client feedback thread', 'foreman', 'slack'],
  ['Investigate slow answers in Knowledge Hub', 'triage', 'teams'],
  ['Add German translations for error states', 'implementation', 'linear'],
]
let incomingIdx = 0
let tickCount = 0

function tick() {
  tickCount++
  const now = Date.now()
  const s = state
  if (!s.live) {
    set({ now })
    return
  }
  // advance running runs
  let completed: Run | null = null
  const runs = s.runs.map((r) => {
    if (r.status !== 'running') return r
    const progress = Math.min(1, r.progress + 0.03 + Math.random() * 0.05)
    const cost = Math.round((r.cost + 0.05 + Math.random() * 0.2) * 100) / 100
    if (progress >= 1 && !completed && Math.random() < 0.5) {
      completed = { ...r, progress: 1, cost, status: 'complete', artifacts: r.agent === 'implementation' && !r.artifacts.some((a) => a.kind === 'pr') ? [...r.artifacts, { kind: 'pr', label: 'PR created' }] : r.artifacts }
      return completed
    }
    return { ...r, progress: Math.min(progress, 0.97), cost }
  })
  set({ now, runs })
  const done = completed as Run | null
  if (done) {
    pushFeed({ devId: done.ownerId, agent: done.agent, text: `Finished: ${done.title}`, kind: done.artifacts.some((a) => a.kind === 'pr') ? 'pr' : 'run' })
  }

  // a new run arrives every few ticks
  if (tickCount % 3 === 0) {
    const [title, agent, source] = incoming[incomingIdx++ % incoming.length]
    const active = s.developers.filter((d) => d.state !== 'idle')
    const owner = active[Math.floor(Math.random() * active.length)]
    startRun({ title, agent, ownerId: owner.id, source })
    pushFeed({ devId: owner.id, agent, text: `Started: ${title}`, kind: 'run' })
  } else if (Math.random() < 0.5) {
    const active = s.developers.filter((d) => d.state === 'active')
    const dev = active[Math.floor(Math.random() * active.length)]
    if (dev) touchDev(dev.id)
  }
}

let timer: number | undefined
export function startSimulator() {
  if (timer) return
  timer = window.setInterval(tick, 4000)
}

// Small hook for relative times that re-render with the store clock.
export function useNow() {
  return useStore((s) => s.now)
}
