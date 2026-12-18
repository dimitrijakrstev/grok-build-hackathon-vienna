"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Boxes, Gauge, KanbanSquare, ListTree, LogOut, Moon, PanelLeftClose, PanelLeftOpen, Plug, ShieldCheck, Sparkles, Sun, UserRound, WifiOff } from "lucide-react";
import { STATUS, effectiveStatus, useProfile } from "@/lib/useProfile";
import { useFactory, useIsClient, useNow, type Connection } from "@/lib/useFactory";
import { Avatar, ImploaMark, Skeleton, Spinner } from "./ui";

const NAV = [
  { href: "/", label: "Board", icon: KanbanSquare },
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
  if (pathname === "/sign-out") return <>{children}</>;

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
  if (snapshot?.mode === "replay")
    return (
      <div className="flex items-center justify-center gap-2 bg-ink px-4 py-2 text-[15px] font-semibold tracking-wide text-white">
        REPLAY · a recorded stream from earlier today, not live
      </div>
    );
  if (connection === "disconnected" && snapshot)
    return (
      <div className="flex items-center justify-center gap-2 bg-red-bg px-4 py-2 text-[15px] font-medium text-red">
        <WifiOff size={16} /> Lost the server. Showing the last state; reconnecting…
      </div>
    );
  return null;
}

const COLLAPSED_KEY = "factory.sidebar-collapsed";
const THEME_KEY = "factory.theme";

function applyTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
}

function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    setTheme(saved);
    applyTheme(saved);
  }, []);
  const dark = theme === "dark";
  return (
    <button
      type="button"
      className="icon-btn size-8 text-ink-3 hover:text-ink"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      aria-pressed={dark}
      onClick={() => {
        const next = dark ? "light" : "dark";
        setTheme(next);
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          /* keep it for this page only */
        }
      }}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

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

const MENU = [
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/admin", label: "Admin Panel", icon: ShieldCheck },
  { href: "/stats", label: "My Stats", icon: BarChart3 },
  { href: "/connections", label: "Connections", icon: Plug },
] as const;

/** The signed-in user's circle. Same place when the sidebar is wide or narrow. */
function Footer({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { connection } = useFactory();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const c = CONN[connection];
  const me = useProfile();
  const now = useNow(30_000);
  const st = STATUS[effectiveStatus(me, new Date(now))];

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
    <div
      ref={box}
      className={`relative flex px-1.5 pt-2 ${
        collapsed ? "flex-col items-center gap-2" : "flex-row items-center justify-between gap-2"
      }`}
    >
      <button
        className="relative rounded-full ring-offset-2 ring-offset-canvas transition-shadow hover:ring-2 hover:ring-line-strong focus-visible:ring-2 focus-visible:ring-ink"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={`${me.name} · ${st.label} · server: ${c.label}`}
      >
        <Avatar teammate={me} size={40} />
        {/* The user's own status (Profile page); server status is in the tooltip and Admin Panel. */}
        <span className={`absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full ring-2 ring-canvas ${st.dot}`} />
      </button>
      <span className={`flex items-center gap-1 ${collapsed ? "flex-col" : ""}`}>
        <ThemeToggle />
        <button
          className="icon-btn size-8 text-ink-3 hover:text-ink"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </span>

      {open && (
        <div role="menu" className="card rise absolute bottom-full left-1.5 z-40 mb-2 w-64 p-1.5 shadow-xl">
          <div className="flex items-center gap-3 px-2.5 pt-2 pb-3">
            <Avatar teammate={me} size={40} />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-semibold">{me.name}</p>
              <p className="truncate text-[15px] text-ink-3">{me.title}</p>
              <p className={`flex items-center gap-1.5 text-[15px] font-medium ${st.text}`}>
                <span className={`size-2 rounded-full ${st.dot}`} /> {st.label}
              </p>
            </div>
          </div>
          <div className="border-t border-line py-1">
            {MENU.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-[15px] hover:bg-hover ${pathname === href ? "font-semibold" : ""}`}
              >
                <Icon size={18} className="text-ink-2" />
                {label}
              </Link>
            ))}
          </div>
          <div className="border-t border-line pt-1">
            <Link
              href="/sign-out"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-[15px] font-medium text-red hover:bg-red-bg"
            >
              <LogOut size={18} />
              Sign Out
            </Link>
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
