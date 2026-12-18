"use client";

import Link from "next/link";
import { ListTree } from "lucide-react";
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

export default function RunsPage() {
  const { snapshot, events } = useFactory();
  const now = useNow();
  if (!snapshot) return null;

  const runs = [...snapshot.runs].sort((a, b) => b.started_at.localeCompare(a.started_at));

  return (
    <>
      <PageHead title="Runs" />

      {runs.length === 0 ? (
        <Empty title="No runs yet" hint="Runs appear as soon as a bridge or backfill sends them." icon={<ListTree size={28} />} />
      ) : (
        <ul className="divide-y divide-line">
          {runs.map((r) => {
            const owner = snapshot.teammates.find((t) => t.id === r.teammate_id);
            const scores = snapshot.scores.filter((s) => s.run_id === r.id);
            const notes = snapshot.notes.filter((n) => n.anchor.run_id === r.id);
            const prevented = (events[r.id] ?? []).some((e) => e.kind === "blocked");
            return (
              <li key={r.id}>
                <Link href={`/runs/detail?id=${encodeURIComponent(r.id)}`} className="flex items-center gap-4 px-7 py-4 transition-colors hover:bg-hover">
                  <span className={`size-3 shrink-0 rounded-full ${STATUS_DOT[r.status]}`} title={r.status.replace("_", " ")} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-semibold">{r.title}</p>
                    <p className="truncate text-[15px] text-ink-3">{r.summary ?? "Summary coming from Grok…"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 max-xl:hidden">
                    <ModeBadge run={r} />
                    <HarnessBadge harness={r.harness} />
                    {prevented && <PreventedBadge />}
                  </div>
                  <NoteCount notes={notes} />
                  <ScoreRing scores={scores} />
                  <span className="w-16 shrink-0 text-right text-[15px] text-ink-3 tabular-nums">{usd(r.cost_usd)}</span>
                  <Avatar teammate={owner} size={32} />
                  <span className="w-24 shrink-0 text-right text-[15px] text-ink-3">{ago(r.started_at, now)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
