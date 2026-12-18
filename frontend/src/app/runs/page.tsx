"use client";

import Link from "next/link";
import { useState } from "react";
import { ListTree } from "lucide-react";
import { NoteCount } from "@/components/notes";
import { Avatar, Empty, HarnessBadge, ModeBadge, PageHead, PreventedBadge, ScoreRing } from "@/components/ui";
import type { Run } from "@/lib/contract";
import { ago, usd } from "@/lib/format";
import { useFactory, useNow } from "@/lib/useFactory";

// SPEC.md section 3: Running | Needs input | Done | Failed | Mine, plus one teammate filter.
const FILTERS = ["All", "Running", "Needs input", "Done", "Failed", "Mine"] as const;
type Filter = (typeof FILTERS)[number];

const STATUS_DOT: Record<Run["status"], string> = {
  running: "bg-ink-2 dot-live",
  needs_input: "bg-amber",
  done: "bg-green",
  failed: "bg-red",
};

/* One set of tracks for the header and every row, so labels sit over their values.
   Mode fits two badges and wraps the third; from 2xl all three fit on one line. */
const RUN_COLS =
  "grid grid-cols-[0.75rem_minmax(0,1fr)_15.5rem_4rem_3rem_4rem_2.5rem_6rem] items-center gap-x-4 px-7 2xl:grid-cols-[0.75rem_minmax(0,1fr)_24rem_4rem_3rem_4rem_2.5rem_6rem] max-xl:grid-cols-[0.75rem_minmax(0,1fr)_4rem_3rem_4rem_2.5rem_6rem]";

export default function RunsPage() {
  const { snapshot, events, me, setPickerOpen } = useFactory();
  const now = useNow();
  const [filter, setFilter] = useState<Filter>("All");
  const [teammate, setTeammate] = useState<string>("");
  if (!snapshot) return null;

  const match: Record<Filter, (r: Run) => boolean> = {
    All: () => true,
    Running: (r) => r.status === "running",
    "Needs input": (r) => r.status === "needs_input",
    Done: (r) => r.status === "done",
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
      <PageHead title="Runs" sub="Every agent session from every teammate: live, backfilled and replayed">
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
                <span className="opacity-60 tabular-nums">{n}</span>
              </button>
            );
          })}
          <select
            aria-label="Filter by teammate"
            className="pill cursor-pointer bg-transparent"
            value={teammate}
            onChange={(e) => setTeammate(e.target.value)}
          >
            <option value="">All teammates</option>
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
          title={filtered ? "No runs match these filters" : "No runs yet"}
          hint={
            filter === "Mine" && !me
              ? "Pick your teammate in the sidebar to see your runs."
              : "Runs appear as soon as a bridge or backfill sends them."
          }
          icon={<ListTree size={28} />}
        />
      ) : (
        <>
          <div className={`${RUN_COLS} border-b border-line bg-canvas py-2 text-[15px] font-medium text-ink-3`}>
            <span aria-hidden />
            <span>Session</span>
            <span className="max-xl:hidden">Mode</span>
            <span className="text-center">Notes</span>
            <span className="text-center">Score</span>
            <span className="text-right">Cost</span>
            <span className="text-center">Who</span>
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
                    <span className={`size-3 rounded-full ${STATUS_DOT[r.status]}`} title={r.status.replace("_", " ")} />
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold">{r.title}</p>
                      <p className="truncate text-[15px] text-ink-3">{r.summary ?? "Summary coming from Grok…"}</p>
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
                    <span className="flex justify-center">
                      <Avatar teammate={owner} size={32} />
                    </span>
                    <span className="text-right text-[15px] text-ink-3">{ago(r.started_at, now)}</span>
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
