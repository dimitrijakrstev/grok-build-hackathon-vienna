import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDownWideNarrow, Search, SlidersHorizontal, X } from 'lucide-react'
import { TopBar } from '../components/Layout'
import { ArtifactTag, BrandMark, DevAvatar, Dropdown, SOURCE_LABEL, SourceTag, StatusIcon } from '../components/ui'
import { useStore } from '../api/store'
import type { RunStatus, Source } from '../api/types'
import { ago, usd } from '../lib/format'

const STATUS_CHIPS: [RunStatus, string][] = [
  ['running', 'Running'],
  ['complete', 'Complete'],
  ['failed', 'Failed'],
  ['blocked', 'Blocked'],
  ['cancelled', 'Cancelled'],
]
type Sort = 'newest' | 'oldest' | 'cost'

export function RunsPage() {
  const runs = useStore((s) => s.runs)
  const fresh = useStore((s) => s.freshRunIds)
  const now = useStore((s) => s.now)
  const devs = useStore((s) => s.developers)
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const owner = params.get('owner')
  const [status, setStatus] = useState<RunStatus | null>(null)
  const [mine, setMine] = useState(false)
  const [background, setBackground] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sources, setSources] = useState<Set<Source>>(new Set())
  const [sort, setSort] = useState<Sort>('newest')

  const list = useMemo(() => {
    let l = runs.filter((r) => (background ? true : !r.background))
    if (status) l = l.filter((r) => r.status === status)
    if (mine) l = l.filter((r) => r.source === 'web' || r.source === 'teams')
    if (owner) l = l.filter((r) => r.ownerId === owner)
    if (sources.size) l = l.filter((r) => sources.has(r.source))
    if (q.trim()) l = l.filter((r) => r.title.toLowerCase().includes(q.trim().toLowerCase()))
    return [...l].sort((a, b) => (sort === 'cost' ? b.cost - a.cost : sort === 'oldest' ? a.startedMs - b.startedMs : b.startedMs - a.startedMs))
  }, [runs, status, mine, background, owner, sources, q, sort])

  const anyFilter = status || mine || owner || sources.size || q
  return (
    <>
      <TopBar crumbs={['Runs']}>
        {searchOpen && <input className="input" autoFocus style={{ width: 240, borderRadius: 999 }} placeholder="Search runs" value={q} onChange={(e) => setQ(e.target.value)} />}
        <button className={`icon-btn ${searchOpen ? 'active' : ''}`} title="Search" onClick={() => setSearchOpen((o) => !o)}>
          <Search size={17} />
        </button>
        <Dropdown
          width={230}
          trigger={(_, toggle) => (
            <button className={`icon-btn ${sources.size ? 'active' : ''}`} title="Filter by source" onClick={toggle}>
              <SlidersHorizontal size={17} />
            </button>
          )}
        >
          {() => (
            <>
              <div className="menu-head">Source</div>
              {(Object.keys(SOURCE_LABEL) as Source[]).map((s) => (
                <button
                  key={s}
                  className="menu-item"
                  onClick={() =>
                    setSources((cur) => {
                      const n = new Set(cur)
                      if (n.has(s)) n.delete(s)
                      else n.add(s)
                      return n
                    })
                  }
                >
                  <BrandMark source={s} /> <span style={{ flex: 1 }}>{SOURCE_LABEL[s]}</span> {sources.has(s) && '✓'}
                </button>
              ))}
            </>
          )}
        </Dropdown>
        <Dropdown
          width={200}
          trigger={(_, toggle) => (
            <button className="icon-btn" title="Sort" onClick={toggle}>
              <ArrowDownWideNarrow size={17} />
            </button>
          )}
        >
          {(close) =>
            (['newest', 'oldest', 'cost'] as Sort[]).map((s) => (
              <button
                key={s}
                className="menu-item"
                onClick={() => {
                  setSort(s)
                  close()
                }}
              >
                <span style={{ flex: 1 }}>{s === 'cost' ? 'Highest cost' : s === 'newest' ? 'Newest first' : 'Oldest first'}</span> {sort === s && '✓'}
              </button>
            ))
          }
        </Dropdown>
      </TopBar>
      <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)' }} className="chips">
        {anyFilter && (
          <button
            className="icon-btn plain sm"
            title="Clear filters"
            onClick={() => {
              setStatus(null)
              setMine(false)
              setSources(new Set())
              setQ('')
              setParams({})
            }}
          >
            <X size={16} />
          </button>
        )}
        <button className={`chip ${mine ? 'on' : ''}`} onClick={() => setMine((m) => !m)}>
          My runs
        </button>
        {STATUS_CHIPS.map(([s, l]) => (
          <button key={s} className={`chip ${status === s ? 'on' : ''}`} onClick={() => setStatus((cur) => (cur === s ? null : s))}>
            {l}
          </button>
        ))}
        <button className={`chip ${background ? 'on' : ''}`} onClick={() => setBackground((b) => !b)}>
          Show background runs
        </button>
        {owner && <span className="tag ink">Owner: {devs.find((d) => d.id === owner)?.name}</span>}
        <span className="spacer" />
        <span className="sub">{list.length} runs</span>
      </div>
      <div className="content">
        <div style={{ padding: '8px 10px 40px' }}>
          {list.map((r) => (
            <div key={r.id} className={`list-row ${fresh.includes(r.id) ? 'fresh' : ''}`} onClick={() => nav(`/runs/${r.id}`)}>
              <StatusIcon status={r.status} kids={r.childCount} />
              <span className="title">{r.title}</span>
              <span className="row" style={{ gap: 6, flex: 'none' }}>
                {r.artifacts.slice(0, 2).map((a, i) => (
                  <ArtifactTag key={i} a={a} />
                ))}
                <SourceTag source={r.source} />
              </span>
              <DevAvatar id={r.ownerId} />
              <span className="time" title={`${usd(r.cost)} so far`}>{ago(r.startedMs, now)}</span>
            </div>
          ))}
          {!list.length && <div className="empty">No runs match these filters.</div>}
        </div>
      </div>
    </>
  )
}
