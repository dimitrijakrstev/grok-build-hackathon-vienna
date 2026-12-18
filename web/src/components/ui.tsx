import { useState, type ReactNode } from 'react'
import {
  Bot,
  Calendar,
  Check,
  CircleDashed,
  CircleHelp,
  CodeXml,
  Copy,
  ExternalLink,
  FileCode,
  FileText,
  Globe,
  Image,
  ListChecks,
  MessagesSquare,
  Sparkles,
  Square,
  Timer,
  TriangleAlert,
  Video,
  Workflow,
  Wrench,
  X,
  GitPullRequest,
  Hash,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { AgentKind, Artifact, DevState, Developer, RunStatus, Source } from '../api/types'
import { agentColors } from '../api/seed'
import { useStore } from '../api/store'
import { useOutside } from '../lib/format'

// ---------- Agent identity ----------
const AGENT_ICON: Record<AgentKind, typeof Bot> = {
  foreman: Workflow,
  implementation: CodeXml,
  'code-review': MessagesSquare,
  spec: FileCode,
  triage: CircleDashed,
  design: Bot,
}
export const AGENT_LABEL: Record<AgentKind, string> = {
  foreman: 'Foreman',
  implementation: 'Implementation',
  'code-review': 'Review',
  spec: 'Spec',
  triage: 'Triage',
  design: 'Design',
}

export function AgentIcon({ kind, size = 'md' }: { kind: AgentKind; size?: 'sm' | 'md' | 'lg' }) {
  const Icon = AGENT_ICON[kind]
  const c = agentColors[kind]
  const px = size === 'lg' ? 24 : size === 'sm' ? 13 : 16
  return (
    <span className={`agent-icon ${size === 'md' ? '' : size}`} style={{ background: c + '1f', color: c }} title={AGENT_LABEL[kind]}>
      <Icon size={px} strokeWidth={2} />
    </span>
  )
}

export function AgentBadge({ kind }: { kind: AgentKind }) {
  const Icon = AGENT_ICON[kind]
  return (
    <span className="tag">
      <Icon size={13} color={agentColors[kind]} /> {AGENT_LABEL[kind]}
    </span>
  )
}

// ---------- People ----------
export function Avatar({ dev, size }: { dev?: Pick<Developer, 'initials' | 'color' | 'name'>; size?: 'sm' | 'lg' }) {
  if (!dev) return <span className={`avatar ${size ?? ''}`} style={{ background: 'var(--canvas)' }}>?</span>
  return (
    <span className={`avatar ${size ?? ''}`} style={{ background: dev.color }} title={dev.name}>
      {dev.initials}
    </span>
  )
}

export function DevAvatar({ id, size }: { id: string; size?: 'sm' | 'lg' }) {
  const dev = useStore((s) => s.developers.find((d) => d.id === id))
  return <Avatar dev={dev} size={size} />
}

const STATE_LABEL: Record<DevState, string> = { active: 'Working', review: 'Waiting for review', blocked: 'Blocked', idle: 'No active task' }
export function StatePill({ state }: { state: DevState }) {
  return (
    <span className={`state-pill ${state}`}>
      {state === 'active' && <span className="dot live" style={{ width: 6, height: 6 }} />}
      {state === 'blocked' && <TriangleAlert size={12} />}
      {state === 'review' && <Timer size={12} />}
      {STATE_LABEL[state]}
    </span>
  )
}

// ---------- Sources & artifacts ----------
export function BrandMark({ source, size = 14 }: { source: Source | 'figma' | 'sentry' | 'grafana'; size?: number }) {
  switch (source) {
    case 'github':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden>
          <path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
        </svg>
      )
    case 'slack':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden>
          <rect x="6" y="1" width="2.6" height="7" rx="1.3" fill="#36c5f0" />
          <rect x="1" y="7.4" width="7" height="2.6" rx="1.3" fill="#2eb67d" />
          <rect x="7.4" y="8" width="2.6" height="7" rx="1.3" fill="#ecb22e" />
          <rect x="8" y="6" width="7" height="2.6" rx="1.3" fill="#e01e5a" />
        </svg>
      )
    case 'linear':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden>
          <circle cx="8" cy="8" r="7" fill="#5e6ad2" />
          <path d="M3.2 9.6l3.2 3.2M3.6 6.8l5.6 5.6M5 4.6l6.4 6.4M7.4 3.4l5.2 5.2" stroke="#fff" strokeWidth="1" strokeLinecap="round" />
        </svg>
      )
    case 'teams':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden>
          <rect x="1" y="2.5" width="11" height="11" rx="2.5" fill="#5b5fc7" />
          <path d="M4 5.6h5M6.5 5.6v5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="13" cy="5" r="2" fill="#7b83eb" />
        </svg>
      )
    case 'web':
      return <Globe size={size} />
    case 'orchestration':
      return <Workflow size={size} />
    case 'weekly':
      return <Calendar size={size} />
    case 'interval':
      return <Timer size={size} />
    case 'self-improvement':
      return <Wrench size={size} />
    case 'figma':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden>
          <circle cx="10" cy="8" r="2.4" fill="#1abcfe" />
          <path d="M3.6 3.2a2.4 2.4 0 012.4-2.4h2.4v4.8H6a2.4 2.4 0 01-2.4-2.4z" fill="#f24e1e" />
          <path d="M8.4.8h2.4a2.4 2.4 0 010 4.8H8.4z" fill="#ff7262" />
          <path d="M3.6 8A2.4 2.4 0 016 5.6h2.4v4.8H6A2.4 2.4 0 013.6 8z" fill="#a259ff" />
          <path d="M3.6 12.8A2.4 2.4 0 016 10.4h2.4v2.4a2.4 2.4 0 11-4.8 0z" fill="#0acf83" />
        </svg>
      )
    default:
      return <Hash size={size} />
  }
}

export const SOURCE_LABEL: Record<Source, string> = {
  slack: 'Slack',
  github: 'GitHub',
  linear: 'Linear',
  teams: 'Teams',
  web: 'Imploa Web',
  orchestration: 'Orchestration',
  weekly: 'Weekly',
  interval: 'Interval',
  'self-improvement': 'Self-improvement',
}

export function SourceTag({ source }: { source: Source }) {
  return (
    <span className="tag">
      <BrandMark source={source} size={13} /> {SOURCE_LABEL[source]}
    </span>
  )
}

const ART_ICON = { pr: GitPullRequest, video: Video, image: Image, plan: ListChecks, link: ExternalLink, report: FileText }
export function ArtifactTag({ a }: { a: Artifact }) {
  const Icon = ART_ICON[a.kind]
  const color = a.kind === 'video' || a.kind === 'image' ? 'var(--series-3)' : a.kind === 'link' ? 'var(--series-7)' : a.kind === 'plan' ? 'var(--series-1)' : undefined
  return (
    <span className="tag" style={{ maxWidth: 150 }}>
      <Icon size={13} color={color} /> {a.label}
    </span>
  )
}

// ---------- Run status ----------
export function StatusIcon({ status, kids = 0 }: { status: RunStatus; kids?: number }) {
  let inner: ReactNode
  let bg = 'var(--canvas)'
  switch (status) {
    case 'running':
      bg = '#e3f1f4'
      inner = (
        <svg width="16" height="16" viewBox="0 0 16 16" className="spin" aria-label="Running">
          <circle cx="8" cy="8" r="6.2" fill="none" stroke="#0b8aa6" strokeWidth="1.8" />
          <path d="M8 1.8A6.2 6.2 0 0114.2 8H8z" fill="#0b8aa6" />
        </svg>
      )
      break
    case 'complete':
      bg = 'var(--good-bg)'
      inner = <Check size={16} color="var(--good)" strokeWidth={2.6} aria-label="Complete" />
      break
    case 'failed':
      bg = 'var(--bad-bg)'
      inner = <TriangleAlert size={15} color="var(--bad)" strokeWidth={2.4} aria-label="Failed" />
      break
    case 'blocked':
      bg = '#fbeee3'
      inner = <Square size={12} fill="#c0561b" color="#c0561b" aria-label="Blocked" />
      break
    case 'cancelled':
      inner = <Square size={11} fill="var(--ink-subtle)" color="var(--ink-subtle)" aria-label="Cancelled" />
      break
  }
  return (
    <span className="status" style={{ background: bg }} title={status}>
      {inner}
      {kids > 0 && <span className="kids">{kids}</span>}
    </span>
  )
}

// ---------- Small controls ----------
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return <button className={`toggle ${on ? 'on' : ''}`} aria-pressed={on} aria-label={label} onClick={() => onChange(!on)} />
}

export function LegendCheck({ on, color, label, onClick }: { on: boolean; color: string; label: string; onClick: () => void }) {
  return (
    <button className={`check ${on ? '' : 'off'}`} onClick={onClick} aria-pressed={on}>
      <span className="box" style={{ background: color, borderColor: color, color: '#fff' }}>
        {on && <Check size={11} strokeWidth={3.5} />}
      </span>
      <span style={{ color: 'var(--ink-muted)' }}>{label}</span>
    </button>
  )
}

export function Help({ text }: { text: string }) {
  return (
    <span title={text} style={{ display: 'inline-flex', color: 'var(--ink-subtle)', cursor: 'help' }}>
      <CircleHelp size={14} />
    </span>
  )
}

export function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button
      className="copy"
      title="Copy"
      onClick={() => {
        navigator.clipboard?.writeText(text).catch(() => {})
        setOk(true)
        setTimeout(() => setOk(false), 1200)
      }}
    >
      {ok ? <Check size={14} /> : <Copy size={14} />}
    </button>
  )
}

export function Dropdown({ trigger, children, align = 'right', width }: { trigger: (open: boolean, toggle: () => void) => ReactNode; children: (close: () => void) => ReactNode; align?: 'left' | 'right'; width?: number }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const ref = useOutside<HTMLDivElement>(open, close)
  return (
    <div className="menu-wrap" ref={ref}>
      {trigger(open, () => setOpen((o) => !o))}
      {open && (
        <div className={`menu ${align}`} style={width ? { minWidth: width } : undefined}>
          {children(close)}
        </div>
      )}
    </div>
  )
}

export function Modal({ onClose, children, wide }: { onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={wide ? { width: 'min(760px, calc(100vw - 32px))' } : undefined}>
        {children}
      </div>
    </div>
  )
}

export function Drawer({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div className="overlay drawer-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer">
        <div className="row" style={{ justifyContent: 'flex-end', padding: '12px 14px 0' }}>
          <button className="icon-btn plain" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ManagedBanner({ what = 'Configuration' }: { what?: string }) {
  return (
    <div className="banner">
      <BrandMark source="github" size={20} />
      <div className="txt">
        <b>Managed in GitHub</b>
        <div className="muted">
          {what} is read-only here. Make changes in <b>imploa/factory</b> at <b>main:v1</b>.
        </div>
      </div>
      <Link className="btn" to="/factory/definition">
        Open in GitHub <ExternalLink size={14} />
      </Link>
    </div>
  )
}

export function SimNote({ children }: { children: ReactNode }) {
  return (
    <span className="tag soft" title="This draft uses fictional data; nothing is sent anywhere.">
      <Sparkles size={12} /> {children}
    </span>
  )
}

export function Toasts() {
  const toasts = useStore((s) => s.toasts)
  return (
    <div className="toast-wrap">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <Check size={15} /> {t.text}
        </div>
      ))}
    </div>
  )
}
