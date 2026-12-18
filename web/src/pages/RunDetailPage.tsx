import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowUp, Award, ChevronDown, ChevronRight, CodeXml, ExternalLink, FlaskConical, List, PanelRight, Plus, Settings, Square } from 'lucide-react'
import { TopBar } from '../components/Layout'
import { AGENT_LABEL, AgentIcon, ArtifactTag, BrandMark, CopyBtn, Dropdown, SourceTag, Toggle } from '../components/ui'
import { devById, followUp, stopRun, toast, useStore } from '../api/store'
import { agentColors } from '../api/seed'
import { timeline, transcript, type Block } from '../api/transcripts'
import type { AgentKind } from '../api/types'
import { clock, usd } from '../lib/format'

export function RunDetailPage() {
  const { id } = useParams()
  const run = useStore((s) => s.runs.find((r) => r.id === id))
  const now = useStore((s) => s.now)
  const nav = useNavigate()
  const [panel, setPanel] = useState(true)
  const [tab, setTab] = useState('Timeline')
  const [thinking, setThinking] = useState(true)
  const [tools, setTools] = useState(false)
  const [text, setText] = useState('')
  const owner = devById(run?.ownerId)
  const blocks = useMemo(() => (run ? transcript(run, owner?.name ?? 'Someone') : null), [run, owner])
  const [agent, setAgent] = useState<AgentKind | null>(null)
  if (!run || !blocks) return <div className="empty">Run not found.</div>
  const agents = Object.keys(blocks) as AgentKind[]
  const current = agent && blocks[agent] ? agent : run.agent
  const tl = timeline(run)

  return (
    <>
      <TopBar crumbs={[['Runs', '/runs'], [run.factory, '/runs'], run.title]} />
      <div className={`run-layout ${panel ? '' : 'no-panel'}`} style={{ flex: 1, minHeight: 0 }}>
        <div className="run-main">
          <div className="run-head">
            <Dropdown
              align="left"
              trigger={(_, toggle) => (
                <button className="agent-switch" onClick={toggle}>
                  <AgentIcon kind={current} size="sm" /> {run.factory} {AGENT_LABEL[current]} Agent <ChevronDown size={15} />
                </button>
              )}
            >
              {(close) =>
                agents.map((a) => (
                  <button key={a} className="menu-item" onClick={() => (setAgent(a), close())}>
                    <AgentIcon kind={a} size="sm" /> {AGENT_LABEL[a]} agent
                  </button>
                ))
              }
            </Dropdown>
            <span className="spacer" />
            {(run.source === 'slack' || run.source === 'teams') && (
              <button className="btn sm" onClick={() => toast('Would open the originating thread')}>
                <BrandMark source={run.source} /> View {run.source === 'slack' ? 'Slack' : 'Teams'}
              </button>
            )}
            <button className="icon-btn sm" title="Stop run" disabled={run.status !== 'running'} onClick={() => stopRun(run.id)}>
              <Square size={12} fill="currentColor" />
            </button>
            <Dropdown
              width={280}
              trigger={(_, toggle) => (
                <button className="icon-btn sm" title="More" onClick={toggle}>
                  ⋮
                </button>
              )}
            >
              {(close) => (
                <>
                  <div className="menu-item" style={{ cursor: 'default' }}>
                    <span style={{ flex: 1 }}>Show thinking</span> <Toggle on={thinking} onChange={setThinking} />
                  </div>
                  <div className="menu-item" style={{ cursor: 'default' }}>
                    <span style={{ flex: 1 }}>Show tool calls</span> <Toggle on={tools} onChange={setTools} />
                  </div>
                  <div className="menu-sep" />
                  <button className="menu-item" onClick={() => nav(`/factory/agents/${current}`)}>
                    <ExternalLink size={16} /> View agent
                  </button>
                  <button className="menu-item" onClick={() => (toast('Run queued for scoring'), close())}>
                    <Award size={16} /> Score run
                  </button>
                  <button className="menu-item" onClick={() => (toast('Added to ImploaBench 0.1'), close())}>
                    <FlaskConical size={16} /> Add to benchmark
                  </button>
                  <div className="menu-sep" />
                  <div className="menu-head">Debug</div>
                  {['Task trace', 'Ambient agent debugger', 'Multi-agent debugger'].map((d) => (
                    <button key={d} className="menu-item" onClick={() => (toast(`${d}: not in the draft yet`), close())}>
                      <CodeXml size={16} /> {d}
                    </button>
                  ))}
                  <div className="menu-sep" />
                  <button className="menu-item" onClick={() => nav('/runs')}>
                    <List size={16} /> My runs from this factory
                  </button>
                  <button className="menu-item" onClick={() => nav('/factory/settings')}>
                    <Settings size={16} /> Factory settings
                  </button>
                </>
              )}
            </Dropdown>
            <button className={`icon-btn sm ${panel ? 'active' : ''}`} title="Toggle side panel" onClick={() => setPanel((p) => !p)}>
              <PanelRight size={15} />
            </button>
          </div>
          <div className="transcript">
            {blocks[current].map((b, i) => (
              <BlockView key={i} b={b} thinking={thinking} tools={tools} />
            ))}
            {run.followUps.map((f) => (
              <div key={f.at} className="stack" style={{ gap: 10 }}>
                <div className="msg-user">
                  <div className="who">You · {clock(f.at)}</div>
                  {f.text}
                </div>
                {f.reply ? <div>{f.reply}</div> : <div className="subtle">Working…</div>}
              </div>
            ))}
            {run.status === 'running' && <div className="subtle">Working for {Math.max(1, Math.round((now - run.startedMs) / 60000))}m…</div>}
          </div>
          <div className="followup">
            <div className="box">
              <textarea
                placeholder="Follow up"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && text.trim()) {
                    e.preventDefault()
                    followUp(run.id, text.trim())
                    setText('')
                  }
                }}
              />
              <div className="row">
                <button className="icon-btn plain sm" title="Attach">
                  <Plus size={17} />
                </button>
                <span className="spacer" />
                <button
                  className="icon-btn sm"
                  disabled={!text.trim()}
                  style={{ background: text.trim() ? 'var(--ink)' : undefined, color: text.trim() ? '#fff' : undefined }}
                  onClick={() => {
                    followUp(run.id, text.trim())
                    setText('')
                  }}
                >
                  <ArrowUp size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
        {panel && (
          <div className="run-side">
            <div className="tabs">
              {['Timeline', 'Agents', 'Scores', 'Artifacts', 'Metadata'].map((t) => (
                <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                  {t}
                </button>
              ))}
            </div>
            {tab === 'Timeline' && <Swimlanes tl={tl} start={run.startedMs} onPick={setAgent} />}
            {tab === 'Agents' &&
              agents.map((a) => (
                <button key={a} className="boxed-item" onClick={() => setAgent(a)}>
                  <AgentIcon kind={a} /> <b style={{ flex: 1, textAlign: 'left' }}>{AGENT_LABEL[a]} agent</b> <ChevronRight size={16} />
                </button>
              ))}
            {tab === 'Scores' && (
              <table className="table">
                <tbody>
                  {['Change Requested', 'Slack MCP Reply', 'Personal Data in Logs'].map((s, i) => (
                    <tr key={s}>
                      <td>{s}</td>
                      <td className={i === 1 && run.status === 'failed' ? 'fail' : 'pass'}>{i === 1 && run.status === 'failed' ? 'Fail' : 'Pass'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {tab === 'Artifacts' && (
              <div className="row wrap">{run.artifacts.length ? run.artifacts.map((a, i) => <ArtifactTag key={i} a={a} />) : <span className="sub">No artifacts yet.</span>}</div>
            )}
            {tab === 'Metadata' && (
              <div className="meta-grid">
                <span className="k">Env details</span>
                <span className="v" style={{ display: 'grid' }}>
                  <span>Name: {run.factory} (managed) <CopyBtn text={run.factory} /></span>
                  <span>Image: imploa/agent-runner:latest <CopyBtn text="imploa/agent-runner:latest" /></span>
                  <span>Region: EU (Frankfurt)</span>
                </span>
                <span className="k">ID</span>
                <span className="v">
                  01b2{run.id}-7581-bf6d-c3c1ca33df09 <CopyBtn text={run.id} />
                </span>
                <span className="k">Run time</span>
                <span className="v">{run.durationMin} minutes</span>
                <span className="k">Created</span>
                <span className="v">{new Date(run.startedMs).toLocaleString('en-GB')}</span>
                <span className="k">Cost</span>
                <span className="v">{usd(run.cost)}</span>
                <span className="k">Source</span>
                <span className="v">
                  <SourceTag source={run.source} />
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}

function BlockView({ b, thinking, tools }: { b: Block; thinking: boolean; tools: boolean }) {
  const [open, setOpen] = useState(false)
  switch (b.t) {
    case 'user':
      return (
        <div className="msg-user">
          <div className="who">{b.who}</div>
          {b.text}
        </div>
      )
    case 'payload':
      return (
        <div className="msg-user">
          {b.lines.map((l, i) => (
            <p key={i} style={{ marginBottom: 10 }}>
              {l}
            </p>
          ))}
        </div>
      )
    case 'worked':
      return (
        <button className="worked" onClick={() => setOpen((o) => !o)}>
          Worked for {b.secs}s <ChevronRight size={14} style={{ transform: open ? 'rotate(90deg)' : undefined }} />
        </button>
      )
    case 'thinking':
      return thinking ? <div className="thinking">{b.text}</div> : null
    case 'tool':
      return tools ? (
        <div className="toolcall">
          <div className="h">
            <CodeXml size={14} /> {b.name}
          </div>
          <pre>
            {b.args}
            {'\n→ '}
            {b.out}
          </pre>
        </div>
      ) : null
    case 'approval':
      return (
        <div className="approval">
          <span className="avatar sm" style={{ background: 'var(--tile-sand)' }}>EM</span> <b style={{ color: 'var(--ink)' }}>{b.who}</b> {b.text}
        </div>
      )
    case 'agent':
      return (
        <div>
          {b.parts.map((p, i) =>
            Array.isArray(p) ? (
              <ul key={i}>
                {p.map((li) => (
                  <li key={li} dangerouslySetInnerHTML={{ __html: md(li) }} />
                ))}
              </ul>
            ) : (
              <p key={i} style={{ marginBottom: 8 }} dangerouslySetInnerHTML={{ __html: md(p) }} />
            ),
          )}
        </div>
      )
  }
}

// Tiny markdown for fixed demo strings only (bold and code).
function md(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
}

function Swimlanes({ tl, start, onPick }: { tl: ReturnType<typeof timeline>; start: number; onPick: (a: AgentKind) => void }) {
  const H = 520
  const top = 40
  const y = (m: number) => top + (m / tl.total) * (H - top - 30)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * tl.total)
  const cols = `70px repeat(${tl.lanes.length}, 1fr)`
  return (
    <div className="swimlanes">
      <div className="swim-head" style={{ gridTemplateColumns: cols }}>
        <div>CET</div>
        {tl.lanes.map((l) => (
          <div key={l.agent}>
            <AgentIcon kind={l.agent} size="sm" />
          </div>
        ))}
      </div>
      <div className="swim-body" style={{ gridTemplateColumns: cols, height: H }}>
        <div className="lane" style={{ position: 'relative' }}>
          {ticks.map((t) => (
            <span key={t} className="swim-time" style={{ top: y(t) }}>
              {clock(start + t * 60000)}
            </span>
          ))}
        </div>
        {tl.lanes.map((l) => (
          <div key={l.agent} className="lane">
            {l.bars.map((b, i) => (
              <span key={i}>
                <span
                  className="swim-bar"
                  title={`${AGENT_LABEL[l.agent]} · ${Math.round(b.end - b.start)} min`}
                  onClick={() => onPick(l.agent)}
                  style={{ top: y(b.start), height: Math.max(6, y(b.end) - y(b.start)), background: agentColors[l.agent] + '26', borderColor: agentColors[l.agent] + '99' }}
                />
                {b.done && (
                  <span className="swim-check" style={{ top: y(b.end) + 6 }}>
                    ✓
                  </span>
                )}
              </span>
            ))}
          </div>
        ))}
        {tl.idle && (
          <div className="idle-band" style={{ top: y(tl.idle.at) - 18, height: 34 }}>
            {tl.idle.label}
          </div>
        )}
      </div>
    </div>
  )
}
