"use client";

import { useState } from "react";
import Link from "next/link";
import { ListTree, Search } from "lucide-react";
import { NoteCount } from "@/components/notes";
import { Avatar, Empty, HarnessBadge, ModeBadge, PageHead, PreventedBadge, ScoreRing } from "@/components/ui";
import type { Run } from "@/lib/contract";
import { ago, usd } from "@/lib/format";
import { useFactory, useNow } from "@/lib/useFactory";

const STATUS_DOT: Record<Run["status"], string> = {
  running: "bg-ink dot-live",
  needs_input: "bg-amber",
  done: "bg-green",
  failed: "bg-red",
};

/** Same tracks for the header and every row, so labels sit over their values. */
const RUN_COLS =
  "grid grid-cols-[0.75rem_minmax(0,1fr)_21rem_3.25rem_2.25rem_4rem_2.5rem_6rem] items-center gap-x-4 px-7 max-xl:grid-cols-[0.75rem_minmax(0,1fr)_3.25rem_2.25rem_4rem_2.5rem_6rem]";

export default function RunsPage() {
  const { snapshot, events } = useFactory();
  const now = useNow();
  const [query, setQuery] = useState("");
  if (!snapshot) return null;

  const q = query.trim().toLowerCase();
  const runs = [...snapshot.runs]
    .sort((a, b) => b.started_at.localeCompare(a.started_at))
    .filter((r) => !q || r.title.toLowerCase().includes(q));

  return (
    <>
      <PageHead title="Runs">
        <label className="flex h-10 items-center gap-2 rounded-full border border-line-strong bg-card px-3 text-[15px]">
          <Search size={16} className="text-ink-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sessions"
            aria-label="Search sessions"
            className="w-44 bg-transparent outline-none placeholder:text-ink-3"
          />
        </label>
      </PageHead>

      {snapshot.runs.length === 0 ? (
        <Empty title="No runs yet" hint="Runs appear as soon as a bridge or backfill sends them." icon={<ListTree size={28} />} />
      ) : (
        <>
          <div className={`${RUN_COLS} border-b border-line py-2 text-[15px] font-medium text-ink-3`}>
            <span aria-hidden />
            <span>Session</span>
            <span className="max-xl:hidden">Mode</span>
            <span className="text-center">Notes</span>
            <span className="text-center">Score</span>
            <span className="text-right">Cost</span>
            <span className="text-center">Who</span>
            <span className="text-right">Started</span>
          </div>
          {runs.length === 0 ? (
            <Empty title="No matching sessions" hint={`Nothing matches “${query.trim()}”.`} icon={<Search size={28} />} />
          ) : (
        <ul className="divide-y divide-line">
          {runs.map((r) => {
            const owner = snapshot.teammates.find((t) => t.id === r.teammate_id);
            const scores = snapshot.scores.filter((s) => s.run_id === r.id);
            const notes = snapshot.notes.filter((n) => n.anchor.run_id === r.id);
            const prevented = (events[r.id] ?? []).some((e) => e.kind === "blocked");
            return (
              <li key={r.id}>
                <Link href={`/runs/${r.id}`} className={`${RUN_COLS} py-4 transition-colors hover:bg-hover`}>
                  <span className={`size-3 rounded-full ${STATUS_DOT[r.status]}`} title={r.status.replace("_", " ")} />
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold">{r.title}</p>
                    <p className="truncate text-[15px] text-ink-3">{r.summary ?? "Summary coming from Grok…"}</p>
                  </div>
                  <div className="flex min-w-0 items-center gap-1.5 max-xl:hidden">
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
          )}
        </>
      )}
    </>
  );
}
