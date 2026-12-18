import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Bell, CircleCheck, GitPullRequest, Plus, ShieldCheck, Timer, TriangleAlert, Activity, Rocket, MessageSquareText } from 'lucide-react'
import { TopBar } from '../components/Layout'
import { AgentIcon, Avatar, Drawer, SourceTag, StatePill, StatusIcon, AGENT_LABEL } from '../components/ui'
import { NewTaskModal } from '../components/NewTaskModal'
import { PROJECTS } from '../api/seed'
import { moveTask, stageLabel, toast, useStore } from '../api/store'
import type { Developer, FeedEvent } from '../api/types'
import { ago, duration, shortAgo } from '../lib/format'

export function BoardPage() {
  const devs = useStore((s) => s.developers)
  const tasks = useStore((s) => s.tasks)
  const runs = useStore((s) => s.runs)
  const feed = useStore((s) => s.feed)
  const inbox = useStore((s) => s.inbox)
  const now = useStore((s) => s.now)
  const live = useStore((s) => s.live)
  const [project, setProject] = useState('All projects')
  const [newTask, setNewTask] = useState(false)
  const [params, setParams] = useSearchParams()
  const openDev = params.get('dev')

  const metrics = useMemo(() => {
    const open = tasks.filter((t) => t.stage !== 'ship')
    return {
      active: open.length,
      review: tasks.filter((t) => t.waitingFor).length,
      blocked: devs.filter((d) => d.state === 'blocked').length + runs.filter((r) => r.status === 'blocked').length,
      shipped: tasks.filter((t) => t.stage === 'ship').length + devs.reduce((a, d) => a + d.shippedToday, 0) - 2,
      agents: runs.filter((r) => r.status === 'running').length,
    }
  }, [tasks, devs, runs])

  const visibleDevs = devs.filter((d) => {
    if (project === 'All projects') return true
    const t = tasks.find((x) => x.id === d.taskId)
    return t?.project === project || tasks.some((x) => x.assigneeId === d.id && x.project === project)
  })

  return (
    <>
      <TopBar crumbs={['Live board']}>
        <span className="tag soft">
          <span className={`dot ${live ? 'live' : ''}`} /> {live ? 'Live' : 'Paused'}
        </span>
        <select className="select" value={project} onChange={(e) => setProject(e.target.value)}>
          <option>All projects</option>
          {PROJECTS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <button className="btn primary" onClick={() => setNewTask(true)}>
          <Plus size={16} /> New task
        </button>
      </TopBar>
      <div className="content">
        <div className="page full stack" style={{ gap: 20 }}>
          <div className="banner note">
            <ShieldCheck size={20} color="var(--series-1)" />
            <div className="txt">
              <b>Mirrors work, not people.</b> <span className="muted">The board reads tickets, pull requests and agent runs. No keystrokes, screen time or chat content.</span>
            </div>
          </div>

          <div className="metrics-strip">
            <Metric icon={<Activity size={14} />} label="Active tasks" value={metrics.active} />
            <Metric icon={<Timer size={14} />} label="Waiting for a human" value={metrics.review} />
            <Metric icon={<TriangleAlert size={14} />} label="Blocked" value={metrics.blocked} tone="bad" />
            <Metric icon={<Rocket size={14} />} label="Shipped today" value={metrics.shipped} />
            <Metric icon={<span className="dot live" style={{ width: 7, height: 7 }} />} label="Agents running" value={metrics.agents} />
          </div>

          <div className="board-layout">
            <div className="dev-grid">
              {visibleDevs.map((d) => (
                <DevCard key={d.id} dev={d} now={now} onOpen={() => setParams({ dev: d.id })} />
              ))}
            </div>
            <div className="stack" style={{ gap: 16, position: 'sticky', top: 0 }}>
              <div className="card pad">
                <div className="row" style={{ marginBottom: 6 }}>
                  <div className="section-title" style={{ fontSize: '1rem' }}>Waiting on you</div>
                  <span className="spacer" />
                  <Link to="/inbox" className="sub row" style={{ gap: 4 }}>
                    Inbox <ArrowRight size={13} />
                  </Link>
                </div>
                {inbox
                  .filter((i) => !i.done)
                  .slice(0, 3)
                  .map((i) => (
                    <Link to="/inbox" key={i.id} className="feed-item" style={{ gridTemplateColumns: '24px 1fr' }}>
                      <Bell size={16} color="var(--warn)" style={{ marginTop: 2 }} />
                      <div>
                        <div style={{ fontWeight: 500 }}>{i.title}</div>
                        <div className="when">{ago(i.at, now)}</div>
                      </div>
                    </Link>
                  ))}
              </div>
              <div className="card pad">
                <div className="section-title" style={{ fontSize: '1rem', marginBottom: 6 }}>Activity</div>
                <div className="feed">
                  {feed.slice(0, 12).map((e) => (
                    <FeedRow key={e.id} e={e} now={now} devs={devs} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {newTask && <NewTaskModal onClose={() => setNewTask(false)} />}
      {openDev && <DevDrawer id={openDev} onClose={() => setParams({})} />}
    </>
  )
}

function Metric({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone?: 'bad' }) {
  return (
    <div>
      <div className="k">
        {icon} {label}
      </div>
      <div className="v" style={tone === 'bad' && value > 0 ? { color: 'var(--bad)' } : undefined}>
        {value}
      </div>
    </div>
  )
}

function FeedRow({ e, now, devs }: { e: FeedEvent; now: number; devs: Developer[] }) {
  const dev = devs.find((d) => d.id === e.devId)
  const icon =
    e.kind === 'ship' ? <Rocket size={15} color="var(--good)" /> : e.kind === 'pr' ? <GitPullRequest size={15} color="var(--series-3)" /> : e.kind === 'blocked' ? <TriangleAlert size={15} color="var(--bad)" /> : e.kind === 'review' ? <CircleCheck size={15} color="var(--good)" /> : e.agent ? <AgentIcon kind={e.agent} size="sm" /> : <MessageSquareText size={15} />
  return (
    <div className="feed-item">
      <span style={{ display: 'grid', placeItems: 'center', height: 20 }}>{icon}</span>
      <div>
        <div>
          {dev && <b style={{ fontWeight: 600 }}>{dev.name.split(' ')[0]}</b>} {e.agent && <span className="muted">· {AGENT_LABEL[e.agent]} agent</span>}
        </div>
        <div>{e.text}</div>
        <div className="when">{ago(e.at, now)}</div>
      </div>
    </div>
  )
}

function DevCard({ dev, now, onOpen }: { dev: Developer; now: number; onOpen: () => void }) {
  const task = useStore((s) => s.tasks.find((t) => t.id === dev.taskId))
  const runs = useStore((s) => s.runs)
  const mine = runs.filter((r) => r.ownerId === dev.id && r.status === 'running')
  const today = runs.filter((r) => r.ownerId === dev.id && now - r.startedMs < 12 * 3600_000).length
  return (
    <div className="card dev-card" onClick={onOpen}>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <Avatar dev={dev} size="lg" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: '0.96875rem' }}>{dev.name}</div>
          <div className="sub">{dev.role}</div>
        </div>
        <div style={{ textAlign: 'right', display: 'grid', gap: 4, justifyItems: 'end' }}>
          <StatePill state={dev.state} />
          <span className="subtle" style={{ fontSize: '0.75rem' }}>updated {shortAgo(dev.lastUpdateMs, now)} ago</span>
        </div>
      </div>
      <div className="now">
        {task ? (
          <>
            <div className="row" style={{ gap: 6 }}>
              <span className="mono subtle">{task.key}</span>
              <span className="subtle">·</span>
              <span className="sub">{task.project}</span>
            </div>
            <div className="t">{task.title}</div>
            <div className="row sub" style={{ gap: 8 }}>
              <span className="tag soft" style={{ background: 'var(--surface)' }}>{stageLabel(task.stage)}</span>
              <span>in stage {shortAgo(task.enteredStageMs, now)}</span>
            </div>
            {dev.state === 'blocked' && <div className="sub" style={{ color: 'var(--bad)' }}>{task.description}</div>}
            {task.waitingFor && (
              <div className="sub" style={{ color: 'var(--warn)' }}>
                Waiting for {task.waitingFor.replace('-', ' ')} · {shortAgo(task.enteredStageMs, now)}
              </div>
            )}
          </>
        ) : (
          <div className="sub">No task in progress. Last activity {ago(dev.lastUpdateMs, now)}.</div>
        )}
      </div>
      <div className="dev-agents">
        <div className="label-up">Agents running</div>
        {mine.length === 0 && <div className="sub">None right now</div>}
        {mine.slice(0, 3).map((r) => (
          <div className="dev-agent" key={r.id}>
            <AgentIcon kind={r.agent} size="sm" />
            <span style={{ width: 132, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.title}>
              {r.title}
            </span>
            <span className="bar">
              <i style={{ width: `${Math.round(r.progress * 100)}%` }} />
            </span>
            <span className="subtle" style={{ width: 34, textAlign: 'right' }}>{shortAgo(r.startedMs, now)}</span>
          </div>
        ))}
      </div>
      <div className="row sub" style={{ gap: 14 }}>
        <span>
          <b style={{ color: 'var(--ink)' }}>{dev.shippedToday}</b> shipped today
        </span>
        <span>
          <b style={{ color: 'var(--ink)' }}>{dev.prsOpen}</b> open PRs
        </span>
        <span>
          <b style={{ color: 'var(--ink)' }}>{today}</b> runs today
        </span>
      </div>
    </div>
  )
}

function DevDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const dev = useStore((s) => s.developers.find((d) => d.id === id))
  const tasks = useStore((s) => s.tasks).filter((t) => t.assigneeId === id)
  const runs = useStore((s) => s.runs).filter((r) => r.ownerId === id)
  const devs = useStore((s) => s.developers)
  const now = useStore((s) => s.now)
  const nav = useNavigate()
  if (!dev) return null
  return (
    <Drawer onClose={onClose}>
      <div style={{ padding: '4px 32px 32px' }} className="stack">
        <div className="row" style={{ gap: 14 }}>
          <Avatar dev={dev} size="lg" />
          <div style={{ flex: 1 }}>
            <div className="page-title" style={{ fontSize: '1.5rem' }}>{dev.name}</div>
            <div className="sub">{dev.role} · updated {ago(dev.lastUpdateMs, now)}</div>
          </div>
          <StatePill state={dev.state} />
        </div>
        <div className="row">
          <button className="btn" onClick={() => toast(`Nudge drafted for ${dev.name.split(' ')[0]} in Slack. Nothing is sent until you confirm.`)}>
            <Bell size={15} /> Draft a nudge
          </button>
          <Link className="btn" to={`/runs?owner=${dev.id}`}>All runs</Link>
        </div>
        <div>
          <div className="section-title" style={{ fontSize: '1rem', marginBottom: 8 }}>Tasks</div>
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Stage</th>
                  <th>Reassign</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div className="mono subtle">{t.key}</div>
                      {t.title}
                    </td>
                    <td>
                      <select className="select soft" value={t.stage} onChange={(e) => moveTask(t.id, e.target.value as typeof t.stage)}>
                        {['triage', 'spec', 'implement', 'review', 'verify', 'ship'].map((s) => (
                          <option key={s} value={s}>
                            {stageLabel(s as typeof t.stage)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select className="select soft" defaultValue={t.assigneeId} onChange={(e) => toast(`${t.key} reassigned to ${devs.find((d) => d.id === e.target.value)?.name}`)}>
                        {devs.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {!tasks.length && (
                  <tr>
                    <td colSpan={3} className="subtle">No tasks assigned.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <div className="section-title" style={{ fontSize: '1rem', marginBottom: 8 }}>Agent runs</div>
          <div>
            {runs.map((r) => (
              <div className="list-row" key={r.id} onClick={() => nav(`/runs/${r.id}`)}>
                <StatusIcon status={r.status} kids={r.childCount} />
                <span className="title">{r.title}</span>
                <SourceTag source={r.source} />
                <span className="time">{r.status === 'running' ? `running ${duration((now - r.startedMs) / 60000)}` : ago(r.startedMs, now)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  )
}
