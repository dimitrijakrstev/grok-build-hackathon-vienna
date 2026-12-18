"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { Harness, Run, ScoreResult, Teammate } from "@/lib/contract";
import { HARNESS, initials, runBadge, tile, type Badge } from "@/lib/format";
import { CURRENT_USER } from "@/lib/profile";
import { useProfile } from "@/lib/useProfile";
import { useFactory } from "@/lib/useFactory";

export function ImploaMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size * 0.52} height={size} viewBox="0 0 52 102" aria-hidden>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M25.15 97.75l-3.37-1.95L.43 83.48V34.18l21.35-12.33 3.37-1.95v15.58l-11.23 6.48v33.72l11.23 6.49zM25.15 82.17l3.37-1.95 21.35-12.32v-49.3L28.52 6.28l-3.37-1.95v15.58l11.23 6.48v33.72l-11.23 6.49z"
      />
    </svg>
  );
}

export function Avatar({
  teammate,
  size = 32,
  ring,
}: {
  teammate: (Pick<Teammate, "id" | "name"> & { avatar?: string }) | undefined;
  size?: number;
  ring?: boolean;
}) {
  const [broken, setBroken] = useState(false);
  if (!teammate) return null;
  const ringCls = ring ? "ring-2 ring-card" : "";
  if (teammate.avatar && !broken)
    return (
      <Image
        src={teammate.avatar}
        alt={teammate.name}
        title={teammate.name}
        width={size}
        height={size}
        onError={() => setBroken(true)}
        draggable={false}
        className={`shrink-0 rounded-full object-cover ${ringCls}`}
        style={{ width: size, height: size }}
      />
    );
  return (
    <span
      title={teammate.name}
      className={`avatar-tile inline-grid shrink-0 place-items-center rounded-full font-semibold text-ink ${ringCls}`}
      style={{ width: size, height: size, background: tile(teammate.id), fontSize: Math.max(15, size * 0.4) }}
    >
      {initials(teammate.name).slice(0, size < 38 ? 1 : 2)}
    </span>
  );
}

export function useTeammate(id: string | null | undefined): (Pick<Teammate, "id" | "name" | "role"> & { avatar?: string }) | undefined {
  const { snapshot } = useFactory();
  const me = useProfile();
  if (id === CURRENT_USER.id) return me;
  return snapshot?.teammates.find((t) => t.id === id);
}

export function HarnessBadge({ harness }: { harness: Harness }) {
  return <span className="badge bg-card">{HARNESS[harness]}</span>;
}

const BADGE_STYLE: Record<Badge, string> = {
  LIVE: "border-ink bg-ink text-white",
  "VIEW ONLY": "border-line-strong bg-hover text-ink-2",
  REPLAY: "border-ink bg-card text-ink",
};

export function ModeBadge({ run }: { run: Run }) {
  const { snapshot } = useFactory();
  const b = runBadge(run, snapshot?.mode ?? "live");
  return (
    <span className={`badge tracking-wide ${BADGE_STYLE[b]}`}>
      {b === "LIVE" && <span className="size-2 rounded-full bg-[#4ade80]" />}
      {b}
    </span>
  );
}

export function PreventedBadge() {
  return (
    <span className="badge border-green bg-green-bg text-green" title="A factory guardrail blocked a tool call in this run">
      Prevented
    </span>
  );
}

/** Passed scorers as a ring. Grey while unscored. */
export function ScoreRing({ scores, size = 34 }: { scores: ScoreResult[]; size?: number }) {
  const total = scores.length;
  const passed = scores.filter((s) => s.passed).length;
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  const color = total === 0 ? "var(--ring-empty)" : passed === total ? "var(--color-green)" : "var(--color-red)";
  const label = total === 0 ? "Not scored yet" : `${passed} of ${total} scorers passed`;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" title={label} aria-label={label}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={4} />
        {total > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={`${(passed / total) * c} ${c}`}
          />
        )}
      </svg>
      <span className="absolute text-[15px] leading-none font-semibold" style={{ color: total ? color : "var(--color-ink-3)" }}>
        {total ? passed : "–"}
      </span>
    </span>
  );
}

export function Modal({ onClose, title, children, wide }: { onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    // A dropdown inside the modal handles its own Escape and marks it handled.
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  // Portal to <body>: an animated (transformed) ancestor would otherwise trap the
  // fixed overlay, and a diff row would hand it its monospace font and colour.
  return createPortal(
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/25 p-6 font-sans text-ink"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`card rise w-full shadow-xl ${wide ? "max-w-2xl" : "max-w-lg"}`} role="dialog" aria-label={title}>
        <div className="flex items-center gap-3 border-b border-line px-6 py-4">
          <h2 className="flex-1 text-lg font-semibold">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Empty({ title, hint, icon }: { title: string; hint?: string; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      {icon && <div className="mb-1 text-ink-3">{icon}</div>}
      <p className="font-medium text-ink-2">{title}</p>
      {hint && <p className="max-w-sm text-[15px] text-ink-3">{hint}</p>}
    </div>
  );
}

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <span
      className="inline-block shrink-0 animate-spin rounded-full border-2 border-line-strong border-t-ink"
      style={{ width: size, height: size }}
      aria-label="Loading"
    />
  );
}

export function PageHead({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex min-h-[72px] flex-wrap items-center gap-3 border-b border-line px-7 py-3">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-xl font-semibold tracking-tight">{title}</h1>
        {sub && <p className="truncate text-[15px] text-ink-3">{sub}</p>}
      </div>
      {children}
    </header>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-hover ${className}`} />;
}
