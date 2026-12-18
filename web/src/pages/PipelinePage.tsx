import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Plus, Timer, UserRound } from 'lucide-react'
import { TopBar } from '../components/Layout'
import { AgentIcon, Avatar, Modal, SourceTag } from '../components/ui'
import { NewTaskModal } from '../components/NewTaskModal'
import { PROJECTS } from '../api/seed'
import { approveGate, moveTask, STAGES, stageLabel, useStore } from '../api/store'
import type { Stage, Task } from '../api/types'
import { shortAgo } from '../lib/format'

export function PipelinePage() {
  const tasks = useStore((s) => s.tasks)
  const devs = useStore((s) => s.developers)
  const now = useStore((s) => s.now)
  const [project, setProject] = useState('All projects')
  const [dragId, setDragId] = useState<string | null>(null)
  const [over, setOver] = useState<Stage | null>(null)
  const [newIn, setNewIn] = useState<Stage | null>(null)
  const [params, setParams] = useSearchParams()
  const openId = params.get('task')
  const open = tasks.find((t) => t.id === openId)

  const shown = tasks.filter((t) => project === 'All projects' || t.project === project)
  const waiting = shown.filter((t) => t.waitingFor)
  const longestWait = waiting.reduce((m, t) => Math.max(m, now - t.enteredStageMs), 0)

  return (
    <>
      <TopBar crumbs={['Pipeline']}>
        <select className="select" value={project} onChange={(e) => setProject(e.target.value)}>
          <option>All projects</option>
          {PROJECTS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <button className="btn primary" onClick={() => setNewIn('triage')}>
          <Plus size={16} /> New task
        </button>
      </TopBar>
      <div className="content">
        <div className="page full stack" style={{ gap: 16 }}>
          <div className="row wrap" style={{ gap: 20 }}>
            <div>
              <div className="page-title" style={{ fontSize: '1.375rem' }}>From request to release</div>
              <div className="sub">Drag a card to move it. Dashed boxes are the points where a human signs off.</div>
            </div>
            <span className="spacer" />
            <div className="row" style={{ gap: 24 }}>
              <div>
                <div className="sub">Waiting for a human</div>
                <div className="big" style={{ fontSize: '1.5rem' }}>{waiting.length}</div>
              </div>
              <div>
                <div className="sub">Longest wait</div>
                <div className="big" style={{ fontSize: '1.5rem', color: longestWait > 3 * 3600_000 ? 'var(--bad)' : undefined }}>{shortAgo(now - longestWait, now)}</div>
              </div>
            </div>
          </div>
          <div className="pipeline">
            {STAGES.map((st) => {
              const col = shown.filter((t) => t.stage === st.id)
              return (
                <div
                  key={st.id}
                  className={`stage-col ${over === st.id ? 'drop' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setOver(st.id)
                  }}
                  onDragLeave={() => setOver(null)}
                  onDrop={() => {
                    if (dragId) moveTask(dragId, st.id)
                    setDragId(null)
                    setOver(null)
                  }}
                >
                  <div className="stage-head">
                    {st.label} <span className="n">{col.length}</span>
                    <span className="spacer" />
                    <button className="icon-btn plain sm" style={{ width: 26, height: 26 }} title={`New task in ${st.label}`} onClick={() => setNewIn(st.id)}>
                      <Plus size={15} />
                    </button>
                  </div>
                  {col.map((t) => (
                    <TaskCard key={t.id} task={t} now={now} devName={devs.find((d) => d.id === t.assigneeId)?.name ?? ''} onDrag={() => setDragId(t.id)} onOpen={() => setParams({ task: t.id })} />
                  ))}
                  {st.gateAfter && (
                    <div className="gate" style={{ marginTop: 'auto' }}>
                      <UserRound size={13} /> {st.gateAfter}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
      {newIn && <NewTaskModal stage={newIn} onClose={() => setNewIn(null)} />}
      {open && <TaskModal task={open} onClose={() => setParams({})} />}
    </>
  )
}

function TaskCard({ task, now, devName, onDrag, onOpen }: { task: Task; now: number; devName: string; onDrag: () => void; onOpen: () => void }) {
  const dev = useStore((s) => s.developers.find((d) => d.id === task.assigneeId))
  return (
    <div className="task-card" draggable onDragStart={onDrag} onClick={onOpen}>
      <div className="row" style={{ gap: 6 }}>
        <span className="k">{task.key}</span>
        {task.priority === 'high' && <span className="tag bad" style={{ height: 20, fontSize: '0.6875rem' }}>High</span>}
        <span className="spacer" />
        {task.agent && <AgentIcon kind={task.agent} size="sm" />}
        <span title={devName}>
          <Avatar dev={dev} size="sm" />
        </span>
      </div>
      <div className="t">{task.title}</div>
      <div className="row" style={{ gap: 6 }}>
        <span className="sub" style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{task.project}</span>
        <span className="sub">{shortAgo(task.enteredStageMs, now)}</span>
      </div>
      {task.waitingFor && (
        <div className="waiting">
          <Timer size={13} /> Waiting for {task.waitingFor.replace('-', ' ')}
        </div>
      )}
    </div>
  )
}

function TaskModal({ task, onClose }: { task: Task; onClose: () => void }) {
  const dev = useStore((s) => s.developers.find((d) => d.id === task.assigneeId))
  const runs = useStore((s) => s.runs).filter((r) => r.taskId === task.id)
  return (
    <Modal onClose={onClose}>
      <div className="mono subtle">{task.key} · {task.project}</div>
      <h3 style={{ marginTop: 4 }}>{task.title}</h3>
      <p className="muted" style={{ margin: '8px 0 16px' }}>{task.description}</p>
      <div className="meta-grid" style={{ gridTemplateColumns: '110px 1fr', marginBottom: 18 }}>
        <span className="k">Assignee</span>
        <span className="v" style={{ alignItems: 'center' }}>
          <Avatar dev={dev} size="sm" /> {dev?.name}
        </span>
        <span className="k">Stage</span>
        <span className="v">{stageLabel(task.stage)}</span>
        <span className="k">Source</span>
        <span className="v">
          <SourceTag source={task.source} />
        </span>
        <span className="k">Pull request</span>
        <span className="v">{task.pr ? `#${task.pr}` : '—'}</span>
        <span className="k">Agent runs</span>
        <span className="v">{runs.length ? runs.map((r) => r.title).join(', ') : '—'}</span>
      </div>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn" onClick={onClose}>Close</button>
        {task.stage !== 'ship' && (
          <button
            className="btn primary"
            onClick={() => {
              approveGate(task.id)
              onClose()
            }}
          >
            <Check size={15} /> {task.waitingFor ? 'Approve and move on' : 'Move to next stage'}
          </button>
        )}
      </div>
    </Modal>
  )
}
