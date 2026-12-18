"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpen, Boxes, Check, ChevronsUpDown, Cpu, Factory, FlaskConical, FolderKanban, FolderPlus, Gauge, Globe, KanbanSquare, LayoutDashboard, ListTree, PanelLeftClose, PanelLeftOpen, Rocket, RotateCcw, Search, ShieldCheck, Sparkles, Trophy, UserRound, WifiOff, type LucideIcon } from "lucide-react";
import { usd } from "@/lib/format";
import { addProject, selectProject, useProjects, type ProjectIcon } from "@/lib/projects";
import { useFactory, useIsClient, type Connection } from "@/lib/useFactory";
import { Avatar, ImploaMark, Skeleton, Spinner } from "./ui";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/", label: "Progress Page", icon: KanbanSquare },
  { href: "/runs", label: "Runs", icon: ListTree },
  { href: "/scorers", label: "Scorers", icon: Gauge },
  { href: "/self-improvement", label: "Self-improvement", icon: Sparkles },
  { href: "/factory", label: "Factory", icon: Boxes },
] as const;

const CONN: Record<Connection, { label: string; dot: string }> = {
  live: { label: "Connected", dot: "bg-green dot-live" },
  connecting: { label: "Connecting…", dot: "bg-amber" },
  disconnected: { label: "Disconnected", dot: "bg-red" },
  fixtures: { label: "Dev fixtures", dot: "bg-ink-3" },
};

export function Shell({ children }: { children: ReactNode }) {
  const isClient = useIsClient();
  const { snapshot, connection, toasts } = useFactory();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useCollapsed();

  // Render nothing data-driven on the server: every screen is live client state.
  if (!isClient) return <LoadingShell />;

  const needsInput = snapshot?.tasks.filter((t) => t.status === "needs_input").length ?? 0;
  const toReview = snapshot?.proposals.filter((p) => p.status === "needs_review").length ?? 0;
  const counts: Record<string, number> = { "/": needsInput, "/self-improvement": toReview };

  return (
    <div
      data-collapsed={collapsed || undefined}
      className="group/shell grid h-screen grid-cols-[264px_1fr] overflow-hidden transition-[grid-template-columns] duration-200 data-[collapsed]:grid-cols-[76px_1fr]"
    >
      <aside className="flex min-h-0 flex-col px-3 pt-4 pb-3">
        <Link href="/" className="mb-5 flex items-center gap-3 px-3 py-1 text-lg font-semibold tracking-tight group-data-[collapsed]/shell:justify-center group-data-[collapsed]/shell:px-0">
          <ImploaMark size={32} />
          <span className="sidebar-label group-data-[collapsed]/shell:hidden">Imploa Factory</span>
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            const n = counts[href] ?? 0;
            return (
              <Link
                key={href}
                href={href}
                title={label}
                className={`flex h-11 items-center gap-3 rounded-xl px-3 text-base transition-colors group-data-[collapsed]/shell:justify-center ${
                  active ? "bg-card font-semibold shadow-[0_0_0_1px_var(--color-line)]" : "text-ink-2 hover:bg-hover"
                }`}
              >
                <Icon size={19} className="shrink-0" />
                <span className="sidebar-label flex-1 group-data-[collapsed]/shell:hidden">{label}</span>
                {n > 0 && (
                  <span
                    className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[15px] leading-none font-semibold sidebar-label group-data-[collapsed]/shell:hidden ${
                      href === "/" ? "bg-amber-bg text-amber" : "bg-ink text-white"
                    }`}
                    title={href === "/" ? `${n} waiting for input` : `${n} to review`}
                  >
                    {n}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="flex-1" />
        <Footer collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      </aside>

      <main className="relative m-2 ml-0 flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[20px] border border-line bg-card">
        <StatusStrip />
        <div className="min-h-0 flex-1 overflow-y-auto">
          {snapshot ? children : connection === "disconnected" ? <NoServer /> : <LoadingPage />}
        </div>
      </main>

      <div className="pointer-events-none fixed right-5 bottom-5 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rise rounded-xl px-4 py-3 text-[15px] shadow-lg ${t.tone === "error" ? "bg-red text-white" : "bg-ink text-white"}`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Global strips: REPLAY on everything, lost connection. */
function StatusStrip() {
  const { snapshot, connection } = useFactory();
  if (!snapshot) return null;
  return (
    <>
      {snapshot.mode === "replay" && (
        <div className="flex items-center justify-center gap-2 bg-ink px-4 py-2 text-[15px] font-semibold tracking-wide text-white">
          REPLAY · a recorded stream from earlier today, not live
        </div>
      )}
      {connection === "disconnected" && (
        <div className="flex items-center justify-center gap-2 bg-red-bg px-4 py-2 text-[15px] font-medium text-red">
          <WifiOff size={16} /> Lost the server. Showing the last state; reconnecting…
        </div>
      )}
    </>
  );
}

const COLLAPSED_KEY = "factory.sidebar-collapsed";

/** Sidebar open or closed. Remembered per browser; first visit closes it on screens under 1280px. */
function useCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      const saved = localStorage.getItem(COLLAPSED_KEY);
      if (saved !== null) return saved === "1";
    } catch {
      /* storage blocked: fall back to the screen width */
    }
    return window.matchMedia("(max-width: 1279px)").matches;
  });
  const set = (v: boolean) => {
    setCollapsed(v);
    try {
      localStorage.setItem(COLLAPSED_KEY, v ? "1" : "0");
    } catch {
      /* keep it for this page only */
    }
  };
  return [collapsed, set] as const;
}

const PROJECT_ICONS: Record<ProjectIcon, LucideIcon> = {
  trophy: Trophy,
  factory: Factory,
  flask: FlaskConical,
  replay: RotateCcw,
  docs: BookOpen,
  folder: FolderPlus,
  rocket: Rocket,
  globe: Globe,
  cpu: Cpu,
};

function ProjectSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { projects, selected } = useProjects();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const SelectedIcon = PROJECT_ICONS[selected.icon] ?? FolderKanban;
  const visible = projects.filter((project) => project.name.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className={`relative min-w-0 ${collapsed ? "" : "w-full"}`}>
      <button
        type="button"
        className={collapsed ? "icon-btn size-8 text-ink-3 hover:text-ink" : "flex h-10 w-full min-w-0 items-center gap-2 rounded-xl border border-line bg-card px-2.5 text-left hover:bg-hover"}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Project selector: ${selected.name}`}
        title={selected.name}
        onClick={() => {
          setOpen((value) => !value);
          setQuery("");
        }}
      >
        {collapsed ? <SelectedIcon size={16} /> : (
          <>
            <SelectedIcon size={16} className="shrink-0 text-ink-3" />
            <span className="min-w-0 truncate text-[15px] font-medium">{selected.name}</span>
          </>
        )}
      </button>
      {open && (
        <div role="menu" className={`card rise absolute bottom-full z-40 mb-2 p-2 shadow-xl ${collapsed ? "left-0 w-60" : "left-0 w-full"}`}>
          <label className="mb-2 flex h-8 items-center gap-1.5 px-1 text-ink-3">
            <Search size={13} className="shrink-0" />
            <input
              className="h-8 w-full bg-transparent text-[13px] text-ink-3 outline-none placeholder:text-ink-3"
              value={query}
              placeholder="Search projects"
              aria-label="Search projects"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <ul className="flex max-h-72 flex-col gap-1.5 overflow-y-auto">
            {visible.map((project) => {
              const Icon = PROJECT_ICONS[project.icon] ?? FolderKanban;
              const active = project.id === selected.id;
              return (
                <li key={project.id}>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2.5 text-left text-[15px] font-semibold shadow-sm ${
                      active ? "border-ink bg-ink text-white" : "border-line bg-hover text-ink hover:border-line-strong"
                    }`}
                    onClick={() => {
                      selectProject(project.id);
                      setOpen(false);
                      setQuery("");
                    }}
                  >
                    <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${active ? "bg-white/15" : "bg-card"}`}>
                      <Icon size={16} />
                    </span>
                    <span className="truncate">{project.name}</span>
                  </button>
                </li>
              );
            })}
            {visible.length === 0 && <li className="px-2 py-2 text-[13px] text-ink-3">No projects match</li>}
          </ul>
          <form
            className="mt-2 border-t border-line pt-2"
            onSubmit={(e) => {
              e.preventDefault();
              addProject(draft);
              setDraft("");
              setQuery("");
              setOpen(false);
            }}
          >
            <input
              className="field mb-1"
              value={draft}
              placeholder="Project name"
              aria-label="New project name"
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="btn w-full" disabled={!draft.trim()}>
              Add a new project
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

const MENU = [
  { href: "/admin", label: "Admin Panel", icon: ShieldCheck },
  { href: "/stats", label: "My Stats", icon: BarChart3 },
] as const;

/** Sidebar footer: connection dot, Grok spend, presence avatars and teammate switcher. */
function Footer({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { snapshot, connection, me, setMe, pickerOpen, setPickerOpen } = useFactory();
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const c = CONN[connection];
  const teammates = snapshot?.teammates ?? [];
  const current = teammates.find((t) => t.id === me) ?? null;
  const online = teammates.filter((t) => t.online);

  useEffect(() => {
    if (!pickerOpen) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setPickerOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPickerOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [pickerOpen, setPickerOpen]);

  return (
    <div ref={box} className="relative flex flex-col gap-2.5 pt-3">
      <button
        className="icon-btn size-8 text-ink-3 hover:text-ink group-data-[collapsed]/shell:mx-auto"
        onClick={onToggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
      </button>
      <div className="flex flex-col gap-2 px-2 group-data-[collapsed]/shell:hidden">
        <div className="flex items-center justify-between gap-2 text-[15px]">
          <span className="flex items-center gap-2 text-ink-2">
            <span className={`size-2.5 shrink-0 rounded-full ${c.dot}`} />
            {c.label}
          </span>
          {snapshot && (
            <span className="text-ink-3 tabular-nums" title="Total Grok spend on this server">
              Grok {usd(snapshot.grok_spend_usd)}
            </span>
          )}
        </div>
        {snapshot && (
          <div className="flex items-center gap-2" aria-label="Online teammates">
            {online.length > 0 && (
              <div className="flex items-center gap-1.5">
                {online.map((t) => (
                  <span key={t.id} className="relative inline-flex" title={`${t.name} · Online`}>
                    <Avatar teammate={t} size={26} />
                    <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-green ring-2 ring-canvas" />
                  </span>
                ))}
              </div>
            )}
            <span className="truncate text-[15px] text-ink-3">
              {online.length > 0 ? `${online.length} online` : "No one online"}
            </span>
          </div>
        )}
      </div>

      <div className={`flex min-w-0 flex-col gap-2 ${collapsed ? "items-center" : ""}`}>
        <ProjectSwitcher collapsed={collapsed} />
        <div className={`flex min-w-0 ${collapsed ? "justify-center" : "w-full"}`}>
        <button
          type="button"
          className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors group-data-[collapsed]/shell:w-auto group-data-[collapsed]/shell:rounded-full group-data-[collapsed]/shell:border-transparent group-data-[collapsed]/shell:bg-transparent group-data-[collapsed]/shell:p-0 ${
            current
              ? "border-line bg-card hover:bg-hover"
              : "border-amber-line bg-amber-bg/70 hover:bg-amber-bg"
          }`}
          onClick={() => setPickerOpen(!pickerOpen)}
          aria-haspopup="menu"
          aria-expanded={pickerOpen}
          title={current ? `${current.name} · ${c.label}` : `Pick teammate · ${c.label}`}
        >
          <span className="relative shrink-0">
            {current ? (
              <Avatar teammate={current} size={36} />
            ) : (
              <span className="grid size-9 place-items-center rounded-full bg-amber-bg text-amber">
                <UserRound size={19} />
              </span>
            )}
            <span className={`absolute -right-0.5 -bottom-0.5 hidden size-3 rounded-full ring-2 ring-canvas group-data-[collapsed]/shell:block ${c.dot}`} />
          </span>
          <span className="min-w-0 flex-1 leading-tight group-data-[collapsed]/shell:hidden">
            <span className="block truncate text-[15px] font-semibold text-ink">
              {current ? current.name : "Pick teammate"}
            </span>
            <span className={`block truncate text-[15px] ${current ? "text-ink-3" : "text-amber"}`}>
              {current ? current.role : "Choose who you are"}
            </span>
          </span>
          <ChevronsUpDown size={16} className={`shrink-0 group-data-[collapsed]/shell:hidden ${current ? "text-ink-3" : "text-amber"}`} />
        </button>
        </div>
      </div>

      {pickerOpen && (
        <div role="menu" className="card rise absolute bottom-full left-0 z-40 mb-2 w-full min-w-60 p-1.5 shadow-xl">
          <div className="pb-1">
            <p className="px-2.5 pt-1.5 pb-1 text-[15px] font-medium text-ink-3">Act as teammate</p>
            {teammates.length === 0 ? (
              <p className="px-2.5 py-2 text-[15px] text-ink-3">Waiting for server…</p>
            ) : (
              teammates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={me === t.id}
                  onClick={() => {
                    setMe(t.id);
                    setPickerOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[15px] transition-colors hover:bg-hover ${
                    me === t.id ? "bg-hover font-semibold" : ""
                  }`}
                >
                  <span className="relative shrink-0">
                    <Avatar teammate={t} size={30} />
                    {t.online && (
                      <span
                        className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-green ring-2 ring-card"
                        title="Online"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate">{t.name}</span>
                    <span className="block truncate text-[15px] font-normal text-ink-3">{t.role}</span>
                  </span>
                  {me === t.id && <Check size={17} className="shrink-0 text-ink" />}
                </button>
              ))
            )}
          </div>
          <div className="border-t border-line pt-1">
            {MENU.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                onClick={() => setPickerOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-[15px] hover:bg-hover ${pathname === href ? "font-semibold" : ""}`}
              >
                <Icon size={18} className="text-ink-2" />
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingPage() {
  return (
    <div className="flex flex-col gap-6 p-7">
      <div className="flex items-center gap-3 text-ink-3">
        <Spinner /> Connecting to the server…
      </div>
      <div className="grid grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-3">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-36" />
            <Skeleton className="h-36" />
          </div>
        ))}
      </div>
    </div>
  );
}

function NoServer() {
  return (
    <div className="grid h-full place-items-center p-10">
      <div className="max-w-md text-center">
        <WifiOff size={30} className="mx-auto mb-3 text-red" />
        <h2 className="text-lg font-semibold">Can&apos;t reach the server</h2>
        <p className="mt-1 text-[15px] text-ink-3">
          Trying again every few seconds. Check that the server runs with <code className="font-mono">--host 0.0.0.0</code> and
          that this laptop is on the same Wi-Fi.
        </p>
      </div>
    </div>
  );
}

export function LoadingShell() {
  return (
    <div className="grid h-screen grid-cols-[264px_1fr] max-xl:grid-cols-[76px_1fr]">
      <aside className="p-4">
        <Skeleton className="h-8 w-40" />
      </aside>
      <main className="m-2 ml-0 rounded-[20px] border border-line bg-card" />
    </div>
  );
}
