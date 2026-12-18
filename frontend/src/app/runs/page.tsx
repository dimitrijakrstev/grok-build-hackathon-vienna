"use client";

import Link from "next/link";
import { useState } from "react";
import { ListTree } from "lucide-react";
import { NoteCount } from "@/components/notes";
import { Avatar, Empty, HarnessBadge, ModeBadge, PageHead, PreventedBadge, ScoreRing } from "@/components/ui";
import type { Run } from "@/lib/contract";
import { ago, usd } from "@/lib/format";
import { useFactory, useNow } from "@/lib/useFactory";

// SPEC.md section 3: running, needs input, done, failed and mine in plain words, plus one teammate filter.
const FILTERS = ["All", "Working now", "Needs a decision", "Finished", "Failed", "Mine"] as const;
type Filter = (typeof FILTERS)[number];

const STATUS_DOT: Record<Run["status"], string> = {
  running: "bg-ink-2 dot-live",
  needs_input: "bg-amber",
  done: "bg-green",
  failed: "bg-red",
};
const STATUS_TEXT: Record<Run["status"], { label: string; cls: string }> = {
  running: { label: "Working now", cls: "text-ink-2" },
  needs_input: { label: "Needs a decision", cls: "text-amber" },
  done: { label: "Finished", cls: "text-ink-3" },
  failed: { label: "Failed", cls: "text-red" },
};

/* One set of tracks for the header and every row, so labels sit over their values.
   Type fits two badges and wraps the third; from 2xl all three fit on one line,
   and the developer's name joins the photo. */
const RUN_COLS =
  "grid grid-cols-[0.75rem_minmax(0,1fr)_15.5rem_3.5rem_3.5rem_4rem_5.5rem_6rem] items-center gap-x-4 px-7 2xl:grid-cols-[0.75rem_minmax(0,1fr)_24rem_3.5rem_3.5rem_4rem_9rem_6rem] max-xl:grid-cols-[0.75rem_minmax(0,1fr)_3.5rem_3.5rem_4rem_5.5rem_6rem]";

export default function RunsPage() {
  const { snapshot, events, me, setPickerOpen } = useFactory();
  const now = useNow();
  const [filter, setFilter] = useState<Filter>("All");
  const [teammate, setTeammate] = useState<string>("");
  if (!snapshot) return null;

  const match: Record<Filter, (r: Run) => boolean> = {
    All: () => true,
    "Working now": (r) => r.status === "running",
    "Needs a decision": (r) => r.status === "needs_input",
    Finished: (r) => r.status === "done",
    Failed: (r) => r.status === "failed",
    Mine: (r) => me !== null && r.teammate_id === me,
  };
  const byTeammate = (r: Run) => teammate === "" || r.teammate_id === teammate;
  const runs = snapshot.runs
    .filter((r) => byTeammate(r) && match[filter](r))
    .sort((a, b) => b.started_at.localeCompare(a.started_at));
  const pick = (f: Filter) => {
    if (f === "Mine" && !me) setPickerOpen(true);
    setFilter(f);
  };
  const filtered = filter !== "All" || teammate !== "";

  return (
    <>
      <PageHead title="Activity" sub="Every piece of work your engineers have given to an AI agent, newest first">
        <div className="flex flex-wrap items-center gap-1">
          {FILTERS.map((f) => {
            const n = snapshot.runs.filter((r) => byTeammate(r) && match[f](r)).length;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                className={`pill ${filter === f ? "pill-active" : ""}`}
                onClick={() => pick(f)}
              >
                {f}
                <span className="opacity-80 tabular-nums">{n}</span>
              </button>
            );
          })}
          <select
            aria-label="Show one developer"
            className="pill cursor-pointer bg-transparent"
            value={teammate}
            onChange={(e) => setTeammate(e.target.value)}
          >
            <option value="">All developers</option>
            {snapshot.teammates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </PageHead>

      {runs.length === 0 ? (
        <Empty
          title={filtered ? "Nothing matches these filters" : "No activity yet"}
          hint={
            filter === "Mine" && !me
              ? "Choose who you are in the sidebar to see your own sessions."
              : filtered ? "Try another filter or choose all developers." : "Sessions appear here as soon as an agent starts working."
          }
          icon={<ListTree size={28} />}
        />
      ) : (
        <>
          <div className={`${RUN_COLS} border-b border-line bg-canvas py-2 text-[15px] font-medium text-ink-3`}>
            <span aria-hidden />
            <span>Session</span>
            <span className="max-xl:hidden">Type</span>
            <span className="text-center">Notes</span>
            <span className="text-center">Checks</span>
            <span className="text-right">Cost</span>
            <span className="text-center 2xl:text-left">Developer</span>
            <span className="text-right">Started</span>
          </div>
          <ul className="divide-y divide-line">
            {runs.map((r) => {
              const owner = snapshot.teammates.find((t) => t.id === r.teammate_id);
              const scores = snapshot.scores.filter((s) => s.run_id === r.id);
              const notes = snapshot.notes.filter((n) => n.anchor.run_id === r.id);
              const prevented = (events[r.id] ?? []).some((e) => e.kind === "blocked");
              return (
                <li key={r.id}>
                  <Link href={`/runs/detail?id=${encodeURIComponent(r.id)}`} className={`${RUN_COLS} py-4 transition-colors hover:bg-hover`}>
                    <span className={`size-3 rounded-full ${STATUS_DOT[r.status]}`} title={STATUS_TEXT[r.status].label} />
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold">{r.title}</p>
                      <p className="truncate text-[15px] text-ink-3">
                        <span className={`font-medium ${STATUS_TEXT[r.status].cls}`}>{STATUS_TEXT[r.status].label}</span>
                        {" · "}
                        {r.summary ?? "No summary yet"}
                      </p>
                    </div>
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5 max-xl:hidden">
                      <ModeBadge run={r} />
                      <HarnessBadge harness={r.harness} />
                      {prevented && <PreventedBadge />}
                    </div>
                    <span className="flex justify-center">
                      <NoteCount notes={notes} />
                    </span>
                    <span className="flex justify-center">
                      <ScoreRing scores={scores} />
                    </span>
                    <span className="text-right text-[15px] text-ink-3 tabular-nums">{usd(r.cost_usd)}</span>
                    <span className="flex min-w-0 items-center justify-center gap-2 2xl:justify-start">
                      <Avatar teammate={owner} size={32} />
                      <span className="truncate text-[15px] text-ink-2 max-2xl:sr-only">{owner?.name ?? "Unknown"}</span>
                    </span>
                    <span className="text-right text-[15px] text-ink-3 tabular-nums">{ago(r.started_at, now)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
