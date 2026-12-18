import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  ChevronRight,
  Cable,
  Inbox,
  KeyRound,
  Kanban,
  LayoutGrid,
  List,
  MessageCirclePlus,
  PanelLeft,
  Pin,
  Plus,
  Radio,
  Search,
  Users,
  ChevronsUpDown,
} from 'lucide-react'
import { MANAGER } from '../api/seed'
import { setLive, startSimulator, useStore } from '../api/store'
import { Toasts } from './ui'

function ImploaMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size * 0.52} height={size} viewBox="0 0 52 102" aria-hidden>
      <path fill="var(--ink)" fillRule="evenodd" d="M25.15 97.75l-3.37-1.95L.43 83.48V34.18l21.35-12.33 3.37-1.95v15.58l-11.23 6.48v33.72l11.23 6.49zM25.15 82.17l3.37-1.95 21.35-12.32v-49.3L28.52 6.28l-3.37-1.95v15.58l11.23 6.48v33.72l-11.23 6.49z" />
    </svg>
  )
}

function Item({ to, icon, label, count, hot, end }: { to: string; icon?: ReactNode; label: string; count?: number; hot?: boolean; end?: boolean }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={label}>
      {icon}
      <span className="hide-collapsed">{label}</span>
      {count ? <span className={`count hide-collapsed ${hot ? 'hot' : ''}`}>{count}</span> : null}
    </NavLink>
  )
}

export function Layout() {
  const narrowQuery = '(max-width: 1099px)'
  const [narrow, setNarrow] = useState(() => window.matchMedia(narrowQuery).matches)
  const [collapsed, setCollapsed] = useState(() => window.matchMedia(narrowQuery).matches)

  // Collapse automatically on small screens, expand again on wide ones.
  useEffect(() => {
    const mq = window.matchMedia(narrowQuery)
    const onChange = (e: MediaQueryListEvent) => {
      setNarrow(e.matches)
      setCollapsed(e.matches)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const [openCore, setOpenCore] = useState(true)
  const [openDelivery, setOpenDelivery] = useState(false)
  const [palette, setPalette] = useState(false)
  const inboxOpen = useStore((s) => s.inbox.filter((i) => !i.done).length)
  const proposalsOpen = useStore((s) => s.proposals.filter((p) => p.status === 'needs-review').length)
  const live = useStore((s) => s.live)

  useEffect(() => {
    startSimulator()
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const ic = { size: 17 }
  return (
    <div className={`app ${collapsed ? 'collapsed' : ''} ${narrow ? 'narrow' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-head">
          <Link to="/" className="logo hide-collapsed">
            <ImploaMark size={22} /> <span>Imploa Factory</span>
          </Link>
          <button className="icon-btn plain sm hide-collapsed" title="Search (Ctrl K)" onClick={() => setPalette(true)}>
            <Search size={17} />
          </button>
          <button className="icon-btn plain sm" title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed((c) => !c)}>
            <PanelLeft size={17} />
          </button>
        </div>
        <div className="sidebar-scroll">
          <Item to="/chat" icon={<MessageCirclePlus {...ic} />} label="Ask the board" />
          <Item to="/inbox" icon={<Inbox {...ic} />} label="Inbox" count={inboxOpen} hot />
          <Item to="/" end icon={<Radio {...ic} />} label="Live board" />
          <Item to="/pipeline" icon={<Kanban {...ic} />} label="Pipeline" />
          <Item to="/runs" icon={<List {...ic} />} label="Runs" />
          <Item to="/mcps" icon={<LayoutGrid {...ic} />} label="MCPs and apps" />
          <Item to="/secrets" icon={<KeyRound {...ic} />} label="Secrets" />
          <Item to="/integrations" icon={<Cable {...ic} />} label="Integrations" />
          <Item to="/users" icon={<Users {...ic} />} label="Users" />

          <div className="nav-section hide-collapsed">
            <span>Factories</span>
            <button className="icon-btn plain sm" title="New factory" style={{ width: 24, height: 24 }}>
              <Plus size={15} />
            </button>
          </div>
          <button className="nav-item factory-row" onClick={() => setOpenCore((o) => !o)} title="Imploa Factory">
            <span className="factory-badge">I</span>
            <span className="hide-collapsed" style={{ flex: 1 }}>imploa</span>
            <Pin size={14} className="hide-collapsed" style={{ color: 'var(--series-3)' }} />
            <span className="hide-collapsed">{openCore ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</span>
          </button>
          {openCore && (
            <div className="nav-sub">
              <Item to="/factory/dashboard" label="Dashboard" />
              <Item to="/factory/agents" label="Agents" />
              <Item to="/factory/automations" label="Automations" />
              <Item to="/factory/scorers" label="Scorers" />
              <Item to="/factory/self-improvement" label="Self-improvement" count={proposalsOpen} />
              <Item to="/factory/benchmarks" label="Benchmarks" />
              <Item to="/factory/definition" label="Factory definition" />
              <Item to="/factory/settings" label="Settings" />
            </div>
          )}
          <button className="nav-item factory-row" onClick={() => setOpenDelivery((o) => !o)} title="Client Delivery">
            <span className="factory-badge" style={{ background: 'var(--tile-petrol)' }}>C</span>
            <span className="hide-collapsed" style={{ flex: 1 }}>Client Delivery</span>
            <Pin size={14} className="hide-collapsed" style={{ color: 'var(--series-3)' }} />
            <span className="hide-collapsed">{openDelivery ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</span>
          </button>
          {openDelivery && (
            <div className="nav-sub">
              <Item to="/factory/dashboard?factory=delivery" label="Dashboard" />
              <Item to="/factory/agents?factory=delivery" label="Agents" />
            </div>
          )}
        </div>
        <div className="sidebar-foot">
          <button className="usage nav-item" onClick={() => setLive(!live)} title="Pause or resume the simulated live feed">
            <span className={`dot ${live ? 'live' : ''}`} style={live ? undefined : { background: 'var(--ink-subtle)' }} />
            <span className="hide-collapsed">{live ? 'Live updates on' : 'Live updates paused'}</span>
          </button>
          <div className="profile">
            <span className="avatar" style={{ background: 'var(--tile-sand)' }}>{MANAGER.initials}</span>
            <span className="who hide-collapsed">
              {MANAGER.name}
              <small>{MANAGER.role}</small>
            </span>
            <ChevronsUpDown size={15} className="hide-collapsed" color="var(--ink-subtle)" />
          </div>
          <div className="demo-flag hide-collapsed">Draft · all data is fictional</div>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
      {palette && <CommandPalette onClose={() => setPalette(false)} />}
      <Toasts />
    </div>
  )
}

export function TopBar({ crumbs, children }: { crumbs: (string | [string, string])[]; children?: ReactNode }) {
  return (
    <div className="topbar">
      <div className="crumbs">
        {crumbs.map((c, i) => (
          <span key={i} className="row" style={{ gap: 6, minWidth: 0 }}>
            {i > 0 && <ChevronRight size={16} />}
            {Array.isArray(c) ? <Link to={c[1]}>{c[0]}</Link> : <span className="current">{c}</span>}
          </span>
        ))}
      </div>
      <div className="topbar-actions">{children}</div>
    </div>
  )
}

const PAGES: [string, string][] = [
  ['Ask the board', '/chat'],
  ['Inbox', '/inbox'],
  ['Live board', '/'],
  ['Pipeline', '/pipeline'],
  ['Runs', '/runs'],
  ['Dashboard', '/factory/dashboard'],
  ['Agents', '/factory/agents'],
  ['Automations', '/factory/automations'],
  ['Scorers', '/factory/scorers'],
  ['Self-improvement', '/factory/self-improvement'],
  ['Benchmarks', '/factory/benchmarks'],
  ['Factory definition', '/factory/definition'],
  ['MCPs and apps', '/mcps'],
  ['Secrets', '/secrets'],
  ['Integrations', '/integrations'],
  ['Users', '/users'],
  ['Settings', '/factory/settings'],
]

function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const nav = useNavigate()
  const runs = useStore((s) => s.runs)
  const tasks = useStore((s) => s.tasks)
  const devs = useStore((s) => s.developers)
  const results = useMemo(() => {
    const all: { label: string; hint: string; to: string }[] = [
      ...PAGES.map(([label, to]) => ({ label, hint: 'Page', to })),
      ...devs.map((d) => ({ label: d.name, hint: 'Developer', to: `/?dev=${d.id}` })),
      ...tasks.map((t) => ({ label: `${t.key} ${t.title}`, hint: 'Task', to: `/pipeline?task=${t.id}` })),
      ...runs.slice(0, 40).map((r) => ({ label: r.title, hint: 'Run', to: `/runs/${r.id}` })),
    ]
    const k = q.trim().toLowerCase()
    return (k ? all.filter((r) => r.label.toLowerCase().includes(k)) : all).slice(0, 12)
  }, [q, runs, tasks, devs])
  const go = (to: string) => {
    nav(to)
    onClose()
  }
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette">
        <input
          autoFocus
          placeholder="Jump to a page, developer, task or run…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setSel(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose()
            if (e.key === 'ArrowDown') setSel((s) => Math.min(results.length - 1, s + 1))
            if (e.key === 'ArrowUp') setSel((s) => Math.max(0, s - 1))
            if (e.key === 'Enter' && results[sel]) go(results[sel].to)
          }}
        />
        <div className="results">
          {results.map((r, i) => (
            <button key={r.hint + r.to + r.label} className={`menu-item ${i === sel ? 'sel' : ''}`} onMouseEnter={() => setSel(i)} onClick={() => go(r.to)}>
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.label}</span>
              <span className="subtle" style={{ fontSize: '0.75rem' }}>{r.hint}</span>
            </button>
          ))}
          {!results.length && <div className="empty">Nothing matches “{q}”.</div>}
        </div>
      </div>
    </div>
  )
}
