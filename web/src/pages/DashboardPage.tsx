import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, Info } from 'lucide-react'
import { TopBar } from '../components/Layout'
import { LineChart, type Series } from '../components/charts'
import { AGENT_LABEL, Help, LegendCheck, Modal } from '../components/ui'
import { dayLabels, RUN_TYPES, scorers, series, SPEND_SOURCES } from '../api/seed'
import { usd } from '../lib/format'

type Tab = 'productivity' | 'spending' | 'scorers'
const RANGES = { 7: 'Last 7 days', 14: 'Last 14 days', 30: 'Last 30 days' } as const

export function DashboardPage() {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'productivity'
  const [range, setRange] = useState<7 | 14 | 30>(7)
  const factory = params.get('factory') === 'delivery' ? 'Client Delivery' : 'imploa'
  const labels = useMemo(() => dayLabels(range), [range])
  return (
    <>
      <TopBar crumbs={[[factory, '/factory/dashboard'], 'Dashboard']}>
        <select className="select" value={range} onChange={(e) => setRange(Number(e.target.value) as 7 | 14 | 30)} style={{ minWidth: 170 }}>
          {Object.entries(RANGES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button className="icon-btn" title="Numbers are fictional demo data">
          <Info size={17} />
        </button>
      </TopBar>
      <div className="content">
        <div className="page full stack" style={{ gap: 18 }}>
          <div className="seg">
            {(['productivity', 'spending', 'scorers'] as Tab[]).map((t) => (
              <button key={t} className={tab === t ? 'on' : ''} onClick={() => setParams({ tab: t })} style={{ textTransform: 'capitalize' }}>
                {t}
              </button>
            ))}
          </div>
          {tab === 'productivity' && <Productivity labels={labels} n={range} />}
          {tab === 'spending' && <Spending labels={labels} n={range} />}
          {tab === 'scorers' && <ScorerCards />}
        </div>
      </div>
    </>
  )
}

function useToggles(keys: string[]) {
  const [off, setOff] = useState<Set<string>>(new Set())
  return {
    on: (k: string) => !off.has(k),
    toggle: (k: string) =>
      setOff((s) => {
        const n = new Set(s)
        if (n.has(k)) n.delete(k)
        else if (keys.length - n.size > 1) n.add(k)
        return n
      }),
  }
}

function Productivity({ labels, n }: { labels: string[]; n: number }) {
  const hipr = useMemo(() => series(21, n, 16, 7, 9).map((v) => Math.round(v * 10) / 10), [n])
  const avg = hipr.reduce((a, b) => a + b, 0) / n
  const opened = useMemo(() => series(31, n, 60, 50, 8).map(Math.round), [n])
  const merged = useMemo(() => opened.map((v, i) => Math.round(v * (0.45 + ((i * 7) % 5) / 20))), [opened])
  const prToggle = useToggles(['opened', 'merged'])
  const [runsBy, setRunsBy] = useState<'agent' | 'source'>('agent')
  const groups = runsBy === 'agent' ? RUN_TYPES : SPEND_SOURCES.slice(0, 6)
  const runToggle = useToggles(groups.map((g) => g.key))
  const runSeries: Series[] = useMemo(
    () => groups.map((g, i) => ({ key: g.key, name: g.name, color: g.color, values: series(40 + i * 3 + (runsBy === 'source' ? 50 : 0), n, 60 - i * 7, 50, 4).map(Math.round) })),
    [groups, n, runsBy],
  )
  const totalRuns = runSeries.reduce((a, s) => a + s.values.reduce<number>((x, y) => x + (y ?? 0), 0), 0)
  const scale = n / 7
  return (
    <div className="grid-2">
      <div className="card pad">
        <div className="card-title">
          Human interactions per PR <Help text="Comments, approvals and follow-ups from people on each factory PR. Lower means the factory needs less hand-holding." />
        </div>
        <div className="big" style={{ margin: '4px 0 10px' }}>{avg.toFixed(1)}</div>
        <LineChart
          labels={labels}
          series={[{ key: 'h', name: 'Interactions per PR', color: 'var(--ink)', values: hipr }]}
          tooltipBody={(i) => (
            <div>
              <b style={{ fontSize: '0.9375rem' }}>{hipr[i]}</b> interactions / PR
            </div>
          )}
        />
      </div>
      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="card-title" style={{ padding: '18px 22px 14px', borderBottom: '1px solid var(--border)' }}>
          Median cycle time <Help text="Median time between steps for PRs merged in this period." />
        </div>
        <div className="kpi-grid">
          <div>
            <span className="k">Kickoff → merge <Help text="From the first request to the merged PR" /></span>
            <span className="v">{Math.round(13 * (0.9 + scale * 0.05))}h</span>
          </div>
          <div>
            <span className="k">Kickoff → PR <Help text="Agent time until a PR exists" /></span>
            <span className="v">{Math.round(38 + scale * 2)}m</span>
          </div>
          <div>
            <span className="k">PR → first human review <Help text="The biggest wait in the factory" /></span>
            <span className="v" style={{ color: 'var(--warn)' }}>3h 20m</span>
          </div>
          <div>
            <span className="k">First human review → merge <Help text="Rework and approval" /></span>
            <span className="v">22m</span>
          </div>
        </div>
      </div>
      <div className="card pad">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="card-title">
              Pull requests <Help text="Factory PRs opened and merged per day" />
            </div>
            <div className="big">{opened.reduce((a, b) => a + b, 0)}</div>
            <div className="sub">{merged.reduce((a, b) => a + b, 0)} merged</div>
          </div>
          <span className="spacer" />
          <div className="legend">
            <LegendCheck on={prToggle.on('opened')} color="var(--series-3)" label="Opened" onClick={() => prToggle.toggle('opened')} />
            <LegendCheck on={prToggle.on('merged')} color="var(--series-2)" label="Merged" onClick={() => prToggle.toggle('merged')} />
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <LineChart
            labels={labels}
            series={[
              { key: 'opened', name: 'Opened', color: 'var(--series-3)', values: opened },
              { key: 'merged', name: 'Merged', color: 'var(--series-2)', values: merged },
            ].filter((s) => prToggle.on(s.key))}
          />
        </div>
      </div>
      <div className="card pad">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="card-title">
              Total runs <Help text="Agent runs started per day, including child runs" />
            </div>
            <div className="big">{totalRuns.toLocaleString('en-US')}</div>
            <div className="sub">{Math.round(totalRuns * 0.43).toLocaleString('en-US')} top-level runs</div>
          </div>
          <span className="spacer" />
          <div style={{ display: 'grid', gap: 8, justifyItems: 'end', maxWidth: 330 }}>
            <select className="select" value={runsBy} onChange={(e) => setRunsBy(e.target.value as 'agent' | 'source')}>
              <option value="agent">By agent type</option>
              <option value="source">By source</option>
            </select>
            <div className="legend">
              {groups.map((g) => (
                <LegendCheck key={g.key} on={runToggle.on(g.key)} color={g.color} label={g.name} onClick={() => runToggle.toggle(g.key)} />
              ))}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <LineChart labels={labels} stacked series={runSeries.filter((s) => runToggle.on(s.key))} />
        </div>
      </div>
    </div>
  )
}

function Spending({ labels, n }: { labels: string[]; n: number }) {
  const [mode, setMode] = useState<'breakdown' | 'total'>('breakdown')
  const parts = useMemo(
    () => [
      { key: 'compute', name: 'Compute', color: 'var(--series-7)', values: series(61, n, 5.5, 3, 1.5) },
      { key: 'platform', name: 'Platform', color: 'var(--series-2)', values: series(62, n, 3, 1.4, 1) },
      { key: 'inference', name: 'Inference', color: 'var(--series-3)', values: series(63, n, 10, 3, 4) },
    ],
    [n],
  )
  const total = parts[0].values.map((_, i) => Math.round(parts.reduce((a, p) => a + (p.values[i] ?? 0), 0) * 100) / 100)
  const t = useToggles(parts.map((p) => p.key))
  const src = useToggles(SPEND_SOURCES.map((s) => s.key))
  const spend: Series[] = useMemo(() => SPEND_SOURCES.map((s, i) => ({ key: s.key, name: s.name, color: s.color, values: series(70 + i, n, [420, 160, 130, 90, 70, 40, 30, 25][i], [380, 140, 120, 80, 40, 30, 20, 20][i], 5) })), [n])
  const spendTotal = spend.reduce((a, s) => a + s.values.reduce<number>((x, y) => x + (y ?? 0), 0), 0)
  const prs = Math.round(310 * (n / 7))
  const avgPerPr = total.reduce((a, b) => a + b, 0) / n
  const [showTop, setShowTop] = useState(false)
  return (
    <div className="stack">
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '18px 22px' }}>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <div>
              <div className="card-title">
                Cost per PR <Help text="Attributed cost of all runs that led to a PR, divided by PRs" />
              </div>
              <div className="big">{usd(avgPerPr)}</div>
              <div className="sub">
                {usd(avgPerPr * prs)} total (approximate) · {prs} PRs
              </div>
            </div>
            <span className="spacer" />
            <div style={{ display: 'grid', gap: 8, justifyItems: 'end' }}>
              <select className="select" value={mode} onChange={(e) => setMode(e.target.value as 'breakdown' | 'total')}>
                <option value="breakdown">Cost breakdown</option>
                <option value="total">Total</option>
              </select>
              {mode === 'breakdown' && (
                <div className="legend">
                  {parts.map((p) => (
                    <LegendCheck key={p.key} on={t.on(p.key)} color={p.color} label={p.name} onClick={() => t.toggle(p.key)} />
                  ))}
                </div>
              )}
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <LineChart
              labels={labels}
              left={56}
              yFormat={(v) => usd(v)}
              series={mode === 'total' ? [{ key: 'total', name: 'Total', color: 'var(--ink)', values: total }] : parts.filter((p) => t.on(p.key))}
            />
          </div>
        </div>
        <button className="row" onClick={() => setShowTop(true)} style={{ width: '100%', border: 0, borderTop: '1px solid var(--border)', background: 'none', padding: '14px 22px', fontWeight: 500 }}>
          Most expensive PRs <span className="spacer" />
          <span className="sub">top 20 by attributed cost</span> <ChevronRight size={16} />
        </button>
      </div>
      <div className="card pad">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="card-title">
              Spend by source <Help text="Where the work that cost money came from" />
            </div>
            <div className="big">{usd(spendTotal)}</div>
            <div className="sub">
              {usd(spendTotal / SPEND_SOURCES.length)} per source, {SPEND_SOURCES.length} sources
            </div>
          </div>
          <span className="spacer" />
          <div className="legend" style={{ maxWidth: 640 }}>
            {SPEND_SOURCES.map((s) => (
              <LegendCheck key={s.key} on={src.on(s.key)} color={s.color} label={s.name} onClick={() => src.toggle(s.key)} />
            ))}
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <LineChart labels={labels} stacked left={64} height={260} yFormat={(v) => usd(v, 0)} valueFormat={(v) => usd(v)} series={spend.filter((s) => src.on(s.key))} />
        </div>
      </div>
      {showTop && (
        <Modal wide onClose={() => setShowTop(false)}>
          <h3>Most expensive PRs</h3>
          <p className="sub" style={{ marginBottom: 12 }}>Top by attributed cost, fictional data.</p>
          <table className="table">
            <thead>
              <tr>
                <th>PR</th>
                <th>Runs</th>
                <th className="num">Cost</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['#1176 Audit log export for works council', 14, 182.4],
                ['#1168 Usage dashboard for client admins', 11, 141.9],
                ['#1182 Retry webhook deliveries with backoff', 9, 96.12],
                ['#1179 Rate limit the public extraction API', 8, 88.75],
                ['#1184 OCR fallback for scanned notes', 7, 61.3],
                ['#1171 Onboarding checklist emails', 5, 39.02],
              ].map(([t, r, c]) => (
                <tr key={t as string}>
                  <td>{t}</td>
                  <td>{r}</td>
                  <td className="num">{usd(c as number)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}
    </div>
  )
}

export function ScorerCards() {
  const nav = useNavigate()
  const labels = useMemo(() => dayLabels(7), [])
  return (
    <div className="grid-2">
      {scorers.map((sc) => (
        <div className="card pad hover" key={sc.id} style={{ cursor: 'pointer' }} onClick={() => nav(`/factory/scorers/${sc.id}`)}>
          <div className="card-title">
            {sc.name} <Help text={sc.description} />
          </div>
          <div className="row" style={{ gap: 10, alignItems: 'baseline', margin: '2px 0 8px' }}>
            <span className="big">{Math.round((sc.passed / (sc.passed + sc.failed)) * 100)}%</span>
            <span className="sub">
              {sc.passed} passed · {sc.failed} failed
            </span>
          </div>
          <LineChart
            labels={labels}
            height={170}
            yTicks={[0, 50, 100]}
            yFormat={(v) => `${v}%`}
            series={[{ key: sc.id, name: sc.name, color: 'var(--series-3)', values: sc.week }]}
            tooltipBody={(i) => (
              <>
                <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{sc.week[i]}%</div>
                <div className="muted">
                  {sc.weekPassed[i]} passed · {sc.weekFailed[i]} failed
                </div>
              </>
            )}
          />
          <div className="row" style={{ marginTop: 10 }}>
            {sc.agents.slice(0, 3).map((a) => (
              <span className="tag soft" key={a}>
                {AGENT_LABEL[a].toLowerCase()}
              </span>
            ))}
            {sc.agents.length > 3 && <span className="sub">+{sc.agents.length - 3}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
