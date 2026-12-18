import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, Check, CircleCheck, Eye, KeyRound, Plus, Search } from 'lucide-react'
import { TopBar } from '../components/Layout'
import { AGENT_LABEL, AgentIcon, Avatar, BrandMark, SimNote } from '../components/ui'
import { getState, resolveInbox, stageLabel, useStore } from '../api/store'
import type { InboxItem } from '../api/types'
import { ago, shortAgo } from '../lib/format'

// ---------- Ask the board ----------
const SUGGESTIONS = ["Who's blocked?", 'What did Anna ship today?', 'Which PRs wait for a human review?', 'How much did we spend this week?']

function answer(q: string): { trace: string[]; html: string } {
  const s = getState()
  const k = q.toLowerCase()
  const name = (id: string) => s.developers.find((d) => d.id === id)?.name ?? id
  if (k.includes('block')) {
    const devs = s.developers.filter((d) => d.state === 'blocked')
    const runs = s.runs.filter((r) => r.status === 'blocked')
    return {
      trace: [`Read ${s.developers.length} developers and ${s.tasks.length} tasks`, `Read ${s.runs.length} agent runs`, `Found ${devs.length + runs.length} blockers`],
      html: `<p><b>${devs.length + runs.length} things are blocked:</b></p><ul>${devs.map((d) => `<li>${d.name}: ${s.tasks.find((t) => t.id === d.taskId)?.description ?? 'no detail'}</li>`).join('')}${runs.map((r) => `<li>Run “${r.title}” (${name(r.ownerId)}): waiting on a human review</li>`).join('')}</ul><p>Want me to draft a nudge for each? Nothing is sent until you approve.</p>`,
    }
  }
  if (k.includes('ship') || k.includes('anna')) {
    const dev = s.developers.find((d) => k.includes(d.name.split(' ')[0].toLowerCase())) ?? s.developers[0]
    const done = s.runs.filter((r) => r.ownerId === dev.id && r.status === 'complete')
    return {
      trace: [`Matched “${dev.name}”`, `Read ${done.length} completed runs and their PRs`],
      html: `<p><b>${dev.name}</b> shipped ${dev.shippedToday} changes today and has ${dev.prsOpen} PR open.</p><ul>${done.slice(0, 4).map((r) => `<li>${r.title}</li>`).join('')}</ul>`,
    }
  }
  if (k.includes('review') || k.includes('pr')) {
    const waiting = s.tasks.filter((t) => t.waitingFor)
    return {
      trace: [`Read ${s.tasks.length} tasks`, `Filtered ${waiting.length} waiting for a human gate`],
      html: `<p><b>${waiting.length} items wait for a person:</b></p><ul>${waiting.map((t) => `<li>${t.key} ${t.title}: ${t.waitingFor?.replace('-', ' ')}, ${shortAgo(t.enteredStageMs)} (${name(t.assigneeId)})</li>`).join('')}</ul><p>The longest wait is the biggest cycle-time cost this week.</p>`,
    }
  }
  if (k.includes('spend') || k.includes('cost')) {
    const total = s.runs.reduce((a, r) => a + r.cost, 0)
    return {
      trace: [`Summed cost of ${s.runs.length} runs`, 'Grouped by source'],
      html: `<p>Runs on the board so far cost <b>$${total.toFixed(2)}</b>. Over the last 7 days the factory spent about <b>$5,250</b>, mostly from Slack-triggered work. See <a href="/factory/dashboard?tab=spending"><u>Spending</u></a>.</p>`,
    }
  }
  return {
    trace: ['Searched tasks, runs and developers'],
    html: `<p>I can answer questions about who is working on what, blockers, reviews, shipping and spend. Try one of the suggestions.</p>`,
  }
}

export function ChatPage() {
  const [msgs, setMsgs] = useState<{ q: string; a?: ReturnType<typeof answer> }[]>([])
  const [text, setText] = useState('')
  const ask = (q: string) => {
    if (!q.trim()) return
    setMsgs((m) => [...m, { q }])
    setText('')
    setTimeout(() => setMsgs((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, a: answer(q) } : x))), 700)
  }
  return (
    <>
      <TopBar crumbs={['Ask the board']}>
        <SimNote>Simulated answers, no Grok call yet</SimNote>
        {msgs.length > 0 && <button className="btn" onClick={() => setMsgs([])}><Plus size={15} /> New chat</button>}
      </TopBar>
      <div className="chat" style={{ flex: 1, minHeight: 0 }}>
        <div className="chat-scroll">
          {msgs.length === 0 ? (
            <div className="hero-chat">
              <div className="hero-pill">● Imploa Factory</div>
              <h1>What do you want to know?</h1>
              <p className="lead" style={{ margin: '10px auto 24px' }}>Ask about people, tasks, agents, reviews or spend. Answers show what the agent read.</p>
              <div className="chips" style={{ justifyContent: 'center' }}>
                {SUGGESTIONS.map((s) => <button key={s} className="btn" onClick={() => ask(s)}>{s}</button>)}
              </div>
            </div>
          ) : (
            <div className="chat-inner">
              {msgs.map((m, i) => (
                <div key={i} className="stack" style={{ gap: 12 }}>
                  <div className="bubble-user">{m.q}</div>
                  {m.a ? (
                    <>
                      <div className="trace">{m.a.trace.map((t) => <span key={t} className="step"><Check size={13} color="var(--good)" /> {t}</span>)}</div>
                      <div className="answer" dangerouslySetInnerHTML={{ __html: m.a.html }} />
                    </>
                  ) : <div className="subtle">Reading the board…</div>}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="followup" style={{ maxWidth: 808, width: '100%', margin: '0 auto' }}>
          <div className="box">
            <textarea placeholder="Ask the board" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(text) } }} />
            <div className="row"><span className="spacer" /><button className="icon-btn sm" style={{ background: 'var(--ink)', color: '#fff' }} onClick={() => ask(text)}><ArrowUp size={16} /></button></div>
          </div>
        </div>
      </div>
    </>
  )
}

// ---------- Inbox ----------
const VERB: Record<InboxItem['kind'], [string, string]> = {
  'spec-review': ['Approve spec', 'Spec approved'],
  'code-review': ['Open PR', 'Marked as reviewed'],
  'agent-ask': ['Allow once', 'Allowed once. The agent continues.'],
  proposal: ['Review proposals', 'Opened'],
  blocked: ['Draft nudge', 'Nudge drafted. Nothing sent yet.'],
}
export function InboxPage() {
  const items = useStore((s) => s.inbox)
  const now = useStore((s) => s.now)
  const [tab, setTab] = useState<'open' | 'done'>('open')
  const list = items.filter((i) => (tab === 'open' ? !i.done : i.done))
  return (
    <>
      <TopBar crumbs={['Inbox']} />
      <div className="content">
        <div className="page narrow stack">
          <div className="tabs"><button className={tab === 'open' ? 'on' : ''} onClick={() => setTab('open')}>Needs you</button><button className={tab === 'done' ? 'on' : ''} onClick={() => setTab('done')}>Done</button></div>
          {list.map((i) => (
            <div key={i.id} className="card pad row" style={{ alignItems: 'flex-start', gap: 14 }}>
              {i.agent ? <AgentIcon kind={i.agent} /> : <CircleCheck size={20} />}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{i.title}</div>
                <div className="muted" style={{ marginTop: 2 }}>{i.detail}</div>
                <div className="sub" style={{ marginTop: 6 }}>{i.agent && `${AGENT_LABEL[i.agent]} agent · `}{ago(i.at, now)}</div>
              </div>
              {!i.done && (
                <div className="row">
                  {i.runId && <Link className="btn sm" to={`/runs/${i.runId}`}><Eye size={14} /> Run</Link>}
                  {i.kind === 'proposal' ? <Link className="btn sm primary" to="/factory/self-improvement">{VERB[i.kind][0]}</Link> : <button className="btn sm primary" onClick={() => resolveInbox(i.id, VERB[i.kind][1])}>{VERB[i.kind][0]}</button>}
                  {i.kind === 'agent-ask' && <button className="btn sm" onClick={() => resolveInbox(i.id, 'Declined. The agent will stop and report.')}>Decline</button>}
                </div>
              )}
            </div>
          ))}
          {!list.length && <div className="empty">All clear.</div>}
        </div>
      </div>
    </>
  )
}

// ---------- Simple pages ----------
const APPS: { name: string; mark: 'slack' | 'github' | 'linear' | 'teams' | 'figma' | 'sentry' | 'grafana'; desc: string; on: boolean }[] = [
  { name: 'Slack', mark: 'slack', desc: 'Start runs from threads, post status updates', on: true },
  { name: 'GitHub', mark: 'github', desc: 'Branches, PRs, reviews, CI results', on: true },
  { name: 'Linear', mark: 'linear', desc: 'Issues, projects and cycles', on: true },
  { name: 'Microsoft Teams', mark: 'teams', desc: 'Requests and updates for client teams', on: true },
  { name: 'Figma', mark: 'figma', desc: 'Read the design library, create mock variants', on: false },
  { name: 'Sentry', mark: 'sentry', desc: 'Errors linked to runs and PRs', on: true },
  { name: 'Grafana', mark: 'grafana', desc: 'Dashboards and alerts', on: false },
]
export function McpsPage() {
  return (
    <>
      <TopBar crumbs={['MCPs and apps']}><button className="btn"><Plus size={15} /> Add MCP server</button></TopBar>
      <div className="content"><div className="page grid-auto">
        {APPS.map((a) => (
          <div key={a.name} className="card pad stack" style={{ gap: 10 }}>
            <div className="row"><BrandMark source={a.mark as 'slack'} size={22} /><b style={{ fontSize: '1rem', flex: 1 }}>{a.name}</b>{a.on ? <span className="tag good">Connected</span> : <span className="tag">Not connected</span>}</div>
            <div className="muted">{a.desc}</div>
            <div><button className="btn sm">{a.on ? 'Manage' : 'Connect'}</button></div>
          </div>
        ))}
      </div></div>
    </>
  )
}

export function SecretsPage() {
  const agents = useStore((s) => s.agents)
  const all = Array.from(new Set(agents.flatMap((a) => a.secrets)))
  return (
    <>
      <TopBar crumbs={['Secrets']}><button className="btn"><Plus size={15} /> New secret</button></TopBar>
      <div className="content"><div className="page narrow">
        <div className="card"><table className="table">
          <thead><tr><th>Name</th><th>Used by</th><th>Value</th></tr></thead>
          <tbody>{all.map((s) => (
            <tr key={s}><td><span className="row" style={{ gap: 8 }}><KeyRound size={15} color="var(--ink-subtle)" /><span className="mono">{s}</span></span></td>
              <td className="sub">{agents.filter((a) => a.secrets.includes(s)).map((a) => a.name).join(', ')}</td>
              <td className="mono subtle">••••••••••••</td></tr>
          ))}</tbody>
        </table></div>
        <p className="sub" style={{ marginTop: 12 }}>Values are never shown or sent to the browser.</p>
      </div></div>
    </>
  )
}

export function IntegrationsPage() {
  return (
    <>
      <TopBar crumbs={['Integrations']} />
      <div className="content"><div className="page narrow stack">
        {APPS.slice(0, 4).map((a) => (
          <div key={a.name} className="card pad row">
            <BrandMark source={a.mark as 'slack'} size={22} />
            <div style={{ flex: 1 }}><b>{a.name}</b><div className="sub">Read scope: tickets, PRs and threads the factory is mentioned in. Write scope: only after a human approves.</div></div>
            <span className="tag good">Connected</span>
          </div>
        ))}
      </div></div>
    </>
  )
}

export function UsersPage() {
  const devs = useStore((s) => s.developers)
  const tasks = useStore((s) => s.tasks)
  return (
    <>
      <TopBar crumbs={['Users']}><button className="icon-btn"><Search size={17} /></button><button className="btn"><Plus size={15} /> Invite</button></TopBar>
      <div className="content"><div className="page narrow">
        <div className="card"><table className="table">
          <thead><tr><th>Name</th><th>Role</th><th>Current task</th><th>Access</th></tr></thead>
          <tbody>
            <tr><td><span className="row"><span className="avatar" style={{ background: 'var(--tile-sand)' }}>EM</span>Elena Maier</span></td><td>Engineering lead</td><td className="sub">—</td><td><span className="tag ink">Admin</span></td></tr>
            {devs.map((d) => {
              const t = tasks.find((x) => x.id === d.taskId)
              return <tr key={d.id}><td><span className="row"><Avatar dev={d} />{d.name}</span></td><td>{d.role}</td><td className="sub">{t ? `${t.key} · ${stageLabel(t.stage)}` : '—'}</td><td><span className="tag">Member</span></td></tr>
            })}
          </tbody>
        </table></div>
      </div></div>
    </>
  )
}
