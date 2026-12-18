// Factory section: agents, automations, scorers, self-improvement, benchmarks, definition, settings.
// Rough draft: layouts follow the reference screens, data is fictional.
import { Fragment, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Archive, ChevronDown, ChevronRight, ExternalLink, FileText, Folder, KeyRound, MessageCirclePlus, Play, Search, ListFilter, Trash2, TriangleAlert, X, Check } from 'lucide-react'
import { TopBar } from '../components/Layout'
import { LineChart, ScatterChart } from '../components/charts'
import { AGENT_LABEL, AgentBadge, AgentIcon, BrandMark, Drawer, ManagedBanner, Toggle } from '../components/ui'
import { benchmarkResult, factoryFiles, scorers } from '../api/seed'
import { runSelfImprovement, setProposalStatus, startBenchmark, toggleAutomation, updateAgent, useStore } from '../api/store'
import type { AgentKind, Proposal } from '../api/types'
import { ago, usd } from '../lib/format'

const F: [string, string] = ['imploa', '/factory/dashboard']

// ---------- Agents ----------
export function AgentsPage() {
  const agents = useStore((s) => s.agents)
  const nav = useNavigate()
  const foreman = agents.find((a) => a.kind === 'foreman')!
  return (
    <>
      <TopBar crumbs={[F, 'Agents']}>
        <button className="icon-btn"><Search size={17} /></button>
        <button className="icon-btn"><ListFilter size={17} /></button>
        <button className="btn">New <ChevronDown size={15} /></button>
      </TopBar>
      <div className="content">
        <div className="page full stack" style={{ gap: 0 }}>
          <ManagedBanner />
          <div style={{ height: 18 }} />
          <div className="card foreman-card">
            <AgentIcon kind="foreman" size="lg" />
            <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => nav('/factory/agents/foreman')}>
              <h4 style={{ fontSize: '1.0625rem', fontWeight: 600, marginTop: 6 }}>imploa Foreman</h4>
              <p className="muted">{foreman.description}</p>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              <Link className="btn" to="/chat"><MessageCirclePlus size={15} /> New chat</Link>
              <button className="btn"><Archive size={15} /> Import</button>
            </div>
          </div>
          <div className="connector" />
          <div className="subagents">
            {agents.filter((a) => a.kind !== 'foreman').map((a) => (
              <div key={a.kind} className="card agent-card" onClick={() => nav(`/factory/agents/${a.kind}`)}>
                <AgentIcon kind={a.kind} size="lg" />
                <span className="kebab subtle">⋮</span>
                <h4>{a.name}</h4>
                <p className="muted">{a.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export function AgentDetailPage() {
  const { kind } = useParams()
  const agent = useStore((s) => s.agents.find((a) => a.kind === kind))
  const autos = useStore((s) => s.automations).filter((a) => a.agent === kind)
  const [tab, setTab] = useState<'Prompt' | 'Automations' | 'Settings'>('Settings')
  const [prompt, setPrompt] = useState(agent?.prompt ?? '')
  const [desc, setDesc] = useState(agent?.description ?? '')
  if (!agent) return <div className="empty">Agent not found.</div>
  const dirty = prompt !== agent.prompt || desc !== agent.description
  return (
    <>
      <TopBar crumbs={[F, ['Agents', '/factory/agents'], agent.name]}>
        <button className={`btn ${dirty ? 'primary' : ''}`} disabled={!dirty} onClick={() => updateAgent(agent.kind, { prompt, description: desc })}>Save</button>
      </TopBar>
      <div className="content">
        <div className="page narrow stack">
          <AgentIcon kind={agent.kind} size="lg" />
          <div className="page-title">{agent.name}</div>
          <div className="tabs">
            {(['Prompt', 'Automations', 'Settings'] as const).map((t) => (
              <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
          {tab === 'Prompt' && <textarea className="textarea" style={{ minHeight: 360, fontFamily: 'var(--mono)', fontSize: '0.8125rem' }} value={prompt} onChange={(e) => setPrompt(e.target.value)} />}
          {tab === 'Automations' && (
            <div className="boxed-list">
              {autos.length ? autos.map((a) => (
                <div key={a.id} className="boxed-item" style={{ cursor: 'default' }}>
                  <div style={{ flex: 1 }}><b>{a.name}</b><div className="sub">{a.trigger} · {a.schedule}</div></div>
                  <Toggle on={a.enabled} onChange={() => toggleAutomation(a.id)} />
                </div>
              )) : <div className="sub">No automations start this agent.</div>}
            </div>
          )}
          {tab === 'Settings' && (
            <div className="stack" style={{ gap: 6 }}>
              <div className="section-title">Description</div>
              <div className="sub">Summarize what this agent is responsible for.</div>
              <input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} />
              <div className="section-title" style={{ marginTop: 18 }}>Agent resources</div>
              <div className="sub">Resources attached to this {agent.name} agent.</div>
              <div>
                <Res k="MCPs">
                  <div className="row wrap">
                    {agent.mcps.map((m) => (
                      <span key={m.name} className={m.managed ? 'tag' : 'row'} style={{ gap: 6, height: 30, fontSize: '0.875rem' }}>
                        <BrandMark source={m.name.toLowerCase().replace('microsoft ', '') as 'slack'} size={16} /> {m.name}{m.managed ? ' (Imploa managed)' : ''}
                      </span>
                    ))}
                  </div>
                </Res>
                <Res k="Secrets">
                  <div className="row wrap" style={{ gap: 14 }}>
                    {agent.secrets.map((s) => <span key={s} className="row" style={{ gap: 6 }}><KeyRound size={15} color="var(--ink-subtle)" />{s}</span>)}
                  </div>
                </Res>
                <Res k="Harness">{agent.harness}</Res>
                <Res k="Model">
                  <select className="select soft" defaultValue={agent.model} onChange={(e) => updateAgent(agent.kind, { model: e.target.value })}>
                    {['grok 4.6 (high)', 'grok 4.6 fast', 'gpt-5.6 (high)', 'claude opus 5 (high)', 'glm 5.3 flash'].map((m) => <option key={m}>{m}</option>)}
                  </select>
                </Res>
                <Res k="Host">{agent.host}</Res>
                <Res k="Runner"><span className="row">{agent.runner} <Link to="/factory/settings" style={{ color: 'var(--series-3)', fontWeight: 500 }}>Manage runners</Link></span></Res>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
function Res({ k, children }: { k: string; children: React.ReactNode }) {
  return <div className="res-row"><span className="k">{k}</span><div style={{ fontSize: '0.9375rem' }}>{children}</div></div>
}

// ---------- Automations ----------
export function AutomationsPage() {
  const autos = useStore((s) => s.automations)
  const now = useStore((s) => s.now)
  return (
    <>
      <TopBar crumbs={[F, 'Automations']}><button className="btn">New</button></TopBar>
      <div className="content">
        <div className="page stack">
          <ManagedBanner what="Automations" />
          <div className="card">
            <table className="table">
              <thead><tr><th>Automation</th><th>Agent</th><th>Trigger</th><th>Last run</th><th>On</th></tr></thead>
              <tbody>
                {autos.map((a) => (
                  <tr key={a.id}>
                    <td className="strong">{a.name}</td>
                    <td><AgentBadge kind={a.agent} /></td>
                    <td><div>{a.trigger}</div><div className="sub">{a.schedule}</div></td>
                    <td className="sub">{ago(a.lastRunMs, now)}</td>
                    <td><Toggle on={a.enabled} onChange={() => toggleAutomation(a.id)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}

// ---------- Scorers ----------
export function ScorersPage() {
  const nav = useNavigate()
  return (
    <>
      <TopBar crumbs={[F, 'Scorers']}>
        <button className="icon-btn"><Search size={17} /></button>
        <button className="btn">New</button>
      </TopBar>
      <div className="content">
        <div className="page stack" style={{ gap: 12 }}>
          <ManagedBanner />
          {scorers.map((s) => (
            <div key={s.id} className="boxed-item" onClick={() => nav(`/factory/scorers/${s.id}`)}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '1rem' }}>{s.name}</div>
                <div className="sub">{s.classifications} outcome classifications • {s.agents.map((a) => a).join(' • ')}</div>
              </div>
              <button className="icon-btn plain" title="Delete (read-only here)" onClick={(e) => e.stopPropagation()}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export function ScorerDetailPage() {
  const { id } = useParams()
  const sc = scorers.find((s) => s.id === id)
  const [tab, setTab] = useState<'Details' | 'Config'>('Details')
  const [metric, setMetric] = useState<'pass' | 'cost'>('pass')
  const labels = useMemo(() => Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })), [])
  if (!sc) return <div className="empty">Scorer not found.</div>
  const file = Object.entries(factoryFiles).find(([k]) => k.includes('scorers/' + sc.id))?.[1] ?? `name: ${sc.name}\nagents: [${sc.agents.join(', ')}]\nclassifications: ${sc.classifications}\n`
  return (
    <>
      <TopBar crumbs={[F, ['Scorers', '/factory/scorers'], sc.name]} />
      <div className="content">
        <div className="page narrow stack">
          <div className="page-title">{sc.name}</div>
          <p className="lead" style={{ marginTop: -8 }}>{sc.description}</p>
          <div className="tabs">{(['Details', 'Config'] as const).map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
          {tab === 'Config' ? (
            <pre className="card pad mono" style={{ margin: 0 }}>{file}</pre>
          ) : (
            <>
              <div className="card pad">
                <div className="sub">All-time scorer cost</div>
                <div className="big" style={{ fontSize: '1.5rem' }}>{usd(sc.allTimeCost)}</div>
                <hr className="sep" />
                <div className="row">
                  <span className="sub">Scorer trend · last 30 days</span><span className="spacer" />
                  <div className="tabs"><button className={metric === 'pass' ? 'on' : ''} onClick={() => setMetric('pass')}>Pass rate</button><button className={metric === 'cost' ? 'on' : ''} onClick={() => setMetric('cost')}>Daily cost</button></div>
                </div>
                <LineChart labels={labels} height={200} left={50}
                  yTicks={metric === 'pass' ? [0, 50, 100] : undefined}
                  yFormat={(v) => (metric === 'pass' ? `${v}%` : usd(v, 0))}
                  valueFormat={(v) => (metric === 'pass' ? `${v}%` : usd(v))}
                  series={[{ key: 'm', name: metric === 'pass' ? 'Pass rate' : 'Daily cost', color: 'var(--series-3)', values: metric === 'pass' ? sc.trend30 : sc.cost30 }]} />
                <div className="row" style={{ marginTop: 8 }}>{sc.agents.map((a) => <span key={a} className="tag">{a}</span>)}</div>
              </div>
              <div className="card">
                <table className="table">
                  <thead><tr><th>Run</th><th>Result</th><th>Score</th><th>Classification</th><th>Run time</th><th className="num">Cost</th></tr></thead>
                  <tbody>
                    {sc.runs.map((r, i) => (
                      <tr key={i}><td className="strong">{r.at}</td><td className={r.result === 'Pass' ? 'pass' : 'fail'}>{r.result}</td><td>{r.score.toFixed(1)}</td><td>{r.classification}</td><td>{r.runTime}</td><td className="num">{usd(r.cost)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}

// ---------- Self-improvement ----------
export function SelfImprovementPage() {
  const proposals = useStore((s) => s.proposals)
  const [tab, setTab] = useState<'needs-review' | 'approved'>('needs-review')
  const [metric, setMetric] = useState<'Approval' | 'Cost'>('Approval')
  const [open, setOpen] = useState<string | null>('p6')
  const [pr, setPr] = useState<Proposal | null>(null)
  const total = 51
  const approved = 13 + proposals.filter((p) => p.status === 'approved').length - 2
  const rejected = 9 + proposals.filter((p) => p.status === 'rejected').length
  const list = proposals.filter((p) => (tab === 'approved' ? p.status === 'approved' : p.status === 'needs-review'))
  return (
    <>
      <TopBar crumbs={[F, 'Self-improvement']}>
        <button className="icon-btn"><Search size={17} /></button>
        <button className="btn" onClick={runSelfImprovement}>Run now</button>
        <button className="btn primary">Configure</button>
      </TopBar>
      <div className="content">
        <div className="page full stack">
          <div className="card pad">
            <div className="joined">{(['Approval', 'Cost'] as const).map((m) => <button key={m} className={metric === m ? 'on' : ''} onClick={() => setMetric(m)}>{m}</button>)}</div>
            {metric === 'Approval' ? (
              <>
                <div className="row" style={{ margin: '14px 0 10px' }}>
                  <span className="big" style={{ fontSize: '1.5rem' }}>{approved}/{total} <small>{Math.round((approved / total) * 100)}%</small></span>
                  <span className="spacer" />
                  <span className="row sub" style={{ gap: 14 }}>
                    <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: 'var(--series-3)' }} />Approved</span>
                    <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: '#e89a9a' }} />Rejected</span>
                    <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: 'var(--surface-muted)' }} />Pending review</span>
                  </span>
                </div>
                <div className="progress">
                  <i style={{ flexGrow: approved, background: 'var(--series-3)' }} />
                  <i style={{ flexGrow: rejected, background: '#e89a9a' }} />
                  <i style={{ flexGrow: total - approved - rejected, background: 'var(--surface-muted)' }} />
                </div>
                <div className="sub" style={{ marginTop: 10 }}>Changes grouped by PR or review opened time.</div>
              </>
            ) : (
              <div style={{ marginTop: 14 }}><span className="big" style={{ fontSize: '1.5rem' }}>{usd(412.8)}</span> <span className="sub">self-improvement spend in the last 30 days</span></div>
            )}
          </div>
          <div className="row">
            <span className="section-title" style={{ fontSize: '1.375rem', marginRight: 14 }}>Inbox</span>
            <div className="tabs">
              <button className={tab === 'needs-review' ? 'on' : ''} onClick={() => setTab('needs-review')}>Needs review</button>
              <button className={tab === 'approved' ? 'on' : ''} onClick={() => setTab('approved')}>Approved</button>
            </div>
            <span className="spacer" />
            <Link to="/runs" style={{ fontWeight: 600 }}>View all runs</Link>
          </div>
          <div className="card">
            {list.map((p) => (
              <div key={p.id} className="proposal">
                <div className="proposal-head" onClick={() => setOpen(open === p.id ? null : p.id)}>
                  {open === p.id ? <ChevronDown size={16} style={{ marginTop: 4 }} /> : <ChevronRight size={16} style={{ marginTop: 4 }} />}
                  <AgentIcon kind={p.agent} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="t">{p.title}</div>
                    {open !== p.id && <div className="s">{p.summary}</div>}
                  </div>
                  <button className="tag" onClick={(e) => (e.stopPropagation(), setPr(p))}><ExternalLink size={13} /> Open</button>
                  <span className="sub" style={{ width: 130, textAlign: 'right' }}>{p.ageLabel}</span>
                </div>
                {open === p.id && (
                  <div className="proposal-body">
                    <div><div className="label-up">Problem</div><p>{p.problem}</p></div>
                    <div><div className="label-up">Solution</div><p>{p.solution}</p></div>
                    <div className="proposal-foot">
                      <span>{p.repo}</span>·<b style={{ color: 'var(--ink)' }}>{AGENT_LABEL[p.agent].toLowerCase()}</b>·<span className="tag">{p.failedRuns} failed runs</span>·
                      <Link className="tag" to="/runs"><ExternalLink size={13} /> Self-improvement run</Link>
                      <span className="spacer" />
                      {p.status === 'needs-review' ? (
                        <>
                          <button className="btn sm" onClick={() => setProposalStatus(p.id, 'rejected')}><X size={14} /> Reject</button>
                          <button className="btn sm primary" onClick={() => setProposalStatus(p.id, 'approved')}><Check size={14} /> Approve</button>
                        </>
                      ) : <span className="tag good">Approved</span>}
                    </div>
                  </div>
                )}
              </div>
            ))}
            {!list.length && <div className="empty">Nothing here.</div>}
          </div>
        </div>
      </div>
      {pr && <PrDrawer p={pr} onClose={() => setPr(null)} />}
    </>
  )
}

function PrDrawer({ p, onClose }: { p: Proposal; onClose: () => void }) {
  const [tab, setTab] = useState<'Conversation' | 'Files changed'>('Conversation')
  return (
    <Drawer onClose={onClose}>
      <div className="pr-doc">
        <h2>{p.title} <span className="subtle">#{p.pr.number}</span></h2>
        <div className="row" style={{ margin: '10px 0 16px' }}>
          <span className="tag ink">Draft</span>
          <span className="sub"><b>imploa-agent[bot]</b> wants to merge 1 commit into <code>main</code> from <code>{p.pr.branch}</code></span>
        </div>
        <div className="tabs" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
          {(['Conversation', 'Files changed'] as const).map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        {tab === 'Conversation' ? (
          <>
            <h3>Problem</h3><p>{p.problem}</p>
            <h3>Solution</h3><p>{p.solution}</p>
            <h3>Evidence</h3><p>Procedure compliance judges flagged these runs: {p.pr.evidence.map((e) => <code key={e} style={{ marginRight: 6 }}>{e}</code>)}</p>
            <h3>Expected effect</h3><p>{p.pr.expectedEffect}</p>
          </>
        ) : (
          <div className="diff" style={{ marginTop: 16 }}>
            <div className="fh"><FileText size={14} /> {p.pr.file} <span className="pass">+1</span><span className="fail">−1</span></div>
            <div className="ln"><span>{p.pr.line - 1}</span><span> {p.pr.context[0]}</span></div>
            <div className="ln del"><span>{p.pr.line}</span><span>- {p.pr.removed}</span></div>
            <div className="ln add"><span>{p.pr.line}</span><span>+ {p.pr.added}</span></div>
            <div className="ln"><span>{p.pr.line + 1}</span><span> {p.pr.context[1]}</span></div>
          </div>
        )}
      </div>
    </Drawer>
  )
}

// ---------- Benchmarks ----------
export function BenchmarksPage() {
  const suites = useStore((s) => s.suites)
  const nav = useNavigate()
  return (
    <>
      <TopBar crumbs={[F, 'Benchmarks']}><button className="icon-btn"><Search size={17} /></button><button className="btn">New</button></TopBar>
      <div className="content">
        <div className="page full boxed-list">
          {suites.map((s) => (
            <div key={s.id} className="boxed-item" onClick={() => nav(`/factory/benchmarks/${s.id}`)}>
              <b style={{ flex: 1, fontSize: '0.96875rem' }}>{s.name}</b>
              <AgentBadge kind={s.agent} />
              <span className="sub" style={{ width: 130, textAlign: 'right' }}>{s.ageLabel}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export function BenchmarkSuitePage() {
  const { suiteId } = useParams()
  const suite = useStore((s) => s.suites.find((x) => x.id === suiteId))
  const nav = useNavigate()
  if (!suite) return <div className="empty">Suite not found.</div>
  return (
    <>
      <TopBar crumbs={[F, ['Benchmarks', '/factory/benchmarks'], suite.name]}>
        <button className="btn primary" onClick={() => startBenchmark(suite.id)}><Play size={15} /> Run</button>
      </TopBar>
      <div className="content">
        <div className="page narrow">
          <div className="card">
            <table className="table">
              <thead><tr><th>Run</th><th>Tasks</th><th>Configs</th><th className="num">Run time</th><th className="num">Cost</th></tr></thead>
              <tbody>
                {suite.runs.map((r) => (
                  <tr key={r.id} style={{ cursor: r.status === 'complete' ? 'pointer' : undefined }} onClick={() => r.status === 'complete' && nav(`/factory/benchmarks/${suite.id}/run`)}>
                    <td className="strong">{r.label} {r.status !== 'complete' && <span className={`tag ${r.status === 'failed' ? 'bad' : r.status === 'running' ? 'good' : ''}`} style={{ marginLeft: 6, height: 22 }}>{r.status === 'running' ? 'Running' : r.status === 'failed' ? 'Failed' : 'Cancelled'}</span>}</td>
                    <td>{r.tasks ?? '—'}</td>
                    <td style={{ textDecoration: 'underline dotted' }}>{r.configs}</td>
                    <td className="num">{r.runTime ?? '—'}</td>
                    <td className="num">{r.cost != null ? usd(r.cost) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}

export function BenchmarkRunPage() {
  const { suiteId } = useParams()
  const suite = useStore((s) => s.suites.find((x) => x.id === suiteId))
  const R = benchmarkResult
  const best = R.models[0]
  const cheap = [...R.models].sort((a, b) => a.cost - b.cost)[0]
  const [openRow, setOpenRow] = useState<string | null>(null)
  return (
    <>
      <TopBar crumbs={[F, ['Benchmarks', '/factory/benchmarks'], [suite?.name ?? 'Suite', `/factory/benchmarks/${suiteId}`], '12/2 at 10:45 PM']}>
        <button className="btn">Debug <ChevronDown size={15} /></button>
        <button className="btn primary" onClick={() => suiteId && startBenchmark(suiteId)}><Play size={15} /> Run</button>
      </TopBar>
      <div className="content">
        <div className="page stack">
          <div className="grid-2" style={{ alignItems: 'center' }}>
            <div className="blob-hero">
              <div>
                <span className="sub">Overall recommendation</span>
                <span style={{ fontSize: '2rem', fontWeight: 600, letterSpacing: '-0.02em' }}>{best.name}</span>
                <span className="tag" style={{ color: 'var(--series-3)' }}>Highest quality</span>
                <span>Overall {best.overall.toFixed(2)}</span>
              </div>
            </div>
            <div className="stack" style={{ gap: 14 }}>
              <div className="row wrap" style={{ gap: 28 }}>
                {[['Agent evaluated', R.agentEvaluated], ['Created by', R.createdBy], ['Completed', R.completed], ['Completed runs', R.completedRuns]].map(([k, v]) => (
                  <div key={k}><div className="sub">{k}</div><div style={{ fontWeight: 600, fontSize: '1.0625rem' }}>{v}</div></div>
                ))}
              </div>
              <div><div className="sub">Total cost</div><span style={{ fontWeight: 600, fontSize: '1.125rem', textDecoration: 'underline' }}>{usd(R.totalCost)}</span> <span className="muted">{R.duration}</span></div>
              <hr className="sep" style={{ margin: 0 }} />
              <div><b>Benchmark run summary:</b><p style={{ marginTop: 4 }}>{best.name} had the highest correctness at {best.overall.toFixed(2)}. {cheap.name} is both the cheapest and the most efficient option at {usd(cheap.cost)} per trial. The current default, grok 4.6 (high), scored 0.93. Each non-default configuration differed from the default by model only.</p></div>
              <div className="row" style={{ gap: 40 }}>
                <div><div className="sub">Most efficient</div><b>{cheap.name}</b><div className="sub">Overall {cheap.overall.toFixed(2)}</div></div>
                <div><div className="sub">Lowest cost option</div><b>{cheap.name}</b><div className="sub">{usd(cheap.cost)}/trial</div></div>
              </div>
            </div>
          </div>
          <div className="card pad">
            <div className="row" style={{ marginBottom: 10 }}>
              <select className="select soft"><option>Correctness</option><option>Overall</option></select>
              <span className="sub">vs</span>
              <select className="select soft"><option>Average cost</option><option>Run time</option></select>
            </div>
            <ScatterChart points={R.models.map((m) => ({ label: m.name, x: m.cost, y: m.correctness, color: m.color }))} xLabel="Average cost" yLabel="Correctness" xFormat={(v) => usd(v)} yFormat={(v) => `${(v * 100).toFixed(1)}%`} />
            <div className="banner warn" style={{ marginTop: 14 }}>
              <TriangleAlert size={18} color="var(--warn)" />
              <div className="txt">
                <div className="head">Some plotted scores are based on incomplete scorer results</div>
                <div className="sub">Use Rescore missing scores in the menu next to Run to retry unscored tasks.</div>
                <div className="row" style={{ marginTop: 8 }}>{R.models.filter((m) => m.tasksScored < m.tasksTotal).map((m) => <span key={m.name} className="tag mono">{m.name} · {m.tasksScored}/{m.tasksTotal} tasks scored</span>)}</div>
              </div>
            </div>
          </div>
          <div className="card">
            <table className="table">
              <thead><tr><th>Configuration</th><th className="num">Correctness</th><th className="num">Avg cost</th><th className="num">Overall ↓</th></tr></thead>
              <tbody>
                {R.models.map((m) => (
                  <Fragment key={m.name}>
                    <tr onClick={() => setOpenRow(openRow === m.name ? null : m.name)} style={{ cursor: 'pointer' }}>
                      <td><span className="row" style={{ gap: 8 }}><ChevronRight size={14} style={{ transform: openRow === m.name ? 'rotate(90deg)' : undefined }} /><span className="dot" style={{ background: m.color }} />{m.name}{m.isDefault && <span className="tag soft">default</span>}</span></td>
                      <td className="num">{m.correctness.toFixed(2)}</td>
                      <td className="num">{usd(m.cost)}</td>
                      <td className="num strong">{m.overall.toFixed(2)}</td>
                    </tr>
                    {openRow === m.name && <tr><td colSpan={4} className="sub" style={{ paddingLeft: 48 }}>Model: {m.name} · harness Grok Build · runner foreman · efficiency {m.efficiency.toFixed(2)} · {m.tasksScored}/{m.tasksTotal} tasks scored</td></tr>}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}

// ---------- Factory definition ----------
export function FactoryDefinitionPage() {
  const files = Object.keys(factoryFiles)
  const [sel, setSel] = useState('v1/agents/foreman/agent.md')
  const [view, setView] = useState<'Preview' | 'Code'>('Preview')
  const [openDirs, setOpenDirs] = useState(new Set(['v1', 'v1/agents', 'v1/agents/foreman']))
  const tree = useMemo(() => buildTree(files), [files])
  const text = factoryFiles[sel]
  const isMd = sel.endsWith('.md')
  return (
    <>
      <TopBar crumbs={[F, 'Factory definition']}>
        <span className="tag soft"><BrandMark source="github" /> imploa/factory · main</span>
        <a className="btn" href="https://github.com" target="_blank" rel="noreferrer">Open in GitHub <ExternalLink size={14} /></a>
      </TopBar>
      <div className="files" style={{ flex: 1, minHeight: 0 }}>
        <div className="tree">
          {tree.map((n) => {
            const parent = n.path.split('/').slice(0, -1)
            const hidden = parent.some((_, i) => !openDirs.has(parent.slice(0, i + 1).join('/')))
            if (hidden) return null
            return (
              <button key={n.path} className={`tree-item ${sel === n.path ? 'on' : ''}`} style={{ paddingLeft: 8 + n.depth * 16 }}
                onClick={() => n.dir ? setOpenDirs((s) => { const x = new Set(s); if (x.has(n.path)) x.delete(n.path); else x.add(n.path); return x }) : setSel(n.path)}>
                {n.dir ? (openDirs.has(n.path) ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : <span style={{ width: 14 }} />}
                {n.dir ? <Folder size={15} color="var(--series-7)" /> : <FileText size={15} color="var(--ink-subtle)" />} {n.name}
              </button>
            )
          })}
        </div>
        <div className="code-view">
          <div className="row" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
            <span className="mono">{sel}</span>
            <span className="spacer" />
            {isMd && <div className="joined">{(['Preview', 'Code'] as const).map((v) => <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v}</button>)}</div>}
            <span className="sub">{text.split('\n').length} lines</span>
          </div>
          {isMd && view === 'Preview' ? <MdPreview text={text} /> : (
            <pre>{text.split('\n').map((l, i) => <div className="code-line" key={i}><span>{i + 1}</span><span dangerouslySetInnerHTML={{ __html: yamlHl(l) }} /></div>)}</pre>
          )}
        </div>
      </div>
    </>
  )
}

function buildTree(files: string[]) {
  const nodes = new Map<string, { path: string; name: string; depth: number; dir: boolean }>()
  for (const f of files) {
    const parts = f.split('/')
    parts.forEach((name, i) => {
      const path = parts.slice(0, i + 1).join('/')
      if (!nodes.has(path)) nodes.set(path, { path, name, depth: i, dir: i < parts.length - 1 })
    })
  }
  return [...nodes.values()].sort((a, b) => {
    const pa = a.path.split('/'), pb = b.path.split('/')
    for (let i = 0; i < Math.min(pa.length, pb.length); i++) {
      if (pa[i] !== pb[i]) {
        const ad = i < pa.length - 1 || a.dir, bd = i < pb.length - 1 || b.dir
        if (ad !== bd) return ad ? -1 : 1
        return pa[i].localeCompare(pb[i])
      }
    }
    return pa.length - pb.length
  })
}

function esc(s: string) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;') }
function yamlHl(l: string) {
  const e = esc(l)
  if (/^\s*#/.test(l)) return `<span class="yc">${e}</span>`
  return e.replace(/^(\s*-?\s*)([\w.-]+)(:)/, '$1<span class="yk">$2</span>$3').replace(/(#.*)$/, '<span class="yc">$1</span>').replace(/("[^"]*")/g, '<span class="ys">$1</span>')
}

function MdPreview({ text }: { text: string }) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  const fm = m ? m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]) : []
  const body = m ? m[2] : text
  return (
    <div className="md">
      {fm.length > 0 && <table className="fm-table"><tbody>{fm.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>}
      {body.split('\n\n').map((block, i) => {
        const b = block.trim()
        if (b.startsWith('# ')) return <h1 key={i}>{b.slice(2)}</h1>
        if (b.startsWith('## ')) return <h2 key={i}>{b.slice(3)}</h2>
        return <p key={i} style={{ whiteSpace: 'pre-line' }}>{b}</p>
      })}
    </div>
  )
}

// ---------- Settings ----------
export function SettingsPage() {
  return (
    <>
      <TopBar crumbs={[F, 'Settings']}><button className="btn primary">Save</button></TopBar>
      <div className="content">
        <div className="page narrow stack">
          <div className="page-title">Factory settings</div>
          <div className="card pad stack" style={{ gap: 14 }}>
            <label className="field">Factory name<input className="input" defaultValue="imploa" /></label>
            <label className="field">Default model<select className="select"><option>grok 4.6 (high)</option><option>grok 4.6 fast</option></select></label>
            <label className="field">Region<select className="select"><option>EU (Frankfurt)</option><option>EU (Vienna, on-prem runner)</option></select></label>
            <label className="field">Budget per run (USD)<input className="input" defaultValue="25" /></label>
            <label className="field">Budget per day (USD)<input className="input" defaultValue="900" /></label>
          </div>
          <div className="card pad stack" style={{ gap: 12 }}>
            <div className="section-title" style={{ fontSize: '1rem' }}>Human gates</div>
            {['Spec review', 'Code review', 'Product review', 'Computer use that changes data'].map((g) => <div key={g} className="row"><span style={{ flex: 1 }}>{g}</span><Toggle on onChange={() => {}} /></div>)}
          </div>
          <div className="card pad stack" style={{ gap: 12 }}>
            <div className="section-title" style={{ fontSize: '1rem' }}>Privacy</div>
            <div className="row"><span style={{ flex: 1 }}>Mirror work only (tickets, PRs, agent runs). Never track keystrokes or screen time.</span><Toggle on onChange={() => {}} /></div>
            <div className="row"><span style={{ flex: 1 }}>Delete run transcripts after 30 days</span><Toggle on onChange={() => {}} /></div>
          </div>
        </div>
      </div>
    </>
  )
}

export type { AgentKind }
