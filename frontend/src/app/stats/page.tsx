"use client";

import { PageHead } from "@/components/ui";
import { usd } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";

export default function StatsPage() {
  const { snapshot, me, setPickerOpen } = useFactory();
  if (!snapshot) return null;

  const current = snapshot.teammates.find((t) => t.id === me) ?? null;
  const answered = me ? snapshot.questions.filter((q) => q.answered_by === me).length : 0;
  const notes = me ? snapshot.notes.filter((n) => n.author_id === me).length : 0;
  const applied = snapshot.proposals.filter((p) => p.status === "applied").length;
  const scoredRuns = new Set(snapshot.scores.map((s) => s.run_id)).size;
  const failures = snapshot.scores.filter((s) => !s.passed).length;
  // Each failing run counts once, however many scorers it failed.
  const failedRuns = new Set(snapshot.scores.filter((s) => !s.passed).map((s) => s.run_id));
  const wasted = snapshot.runs.reduce((a, r) => a + (failedRuns.has(r.id) ? r.cost_usd : 0), 0);

  return (
    <>
      <PageHead title="My Stats" sub="What you did on the board, and what the team's runs added up to" />
      <div className="flex max-w-4xl flex-col gap-6 p-7">
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="eyebrow">{current ? `You · ${current.name}` : "You"}</h2>
            {!current && (
              <button type="button" className="btn btn-sm" onClick={() => setPickerOpen(true)}>
                Pick teammate
              </button>
            )}
          </div>
          {!current && <p className="text-[15px] text-ink-3">Pick your teammate in the sidebar to see your stats.</p>}
          <div className="grid grid-cols-3 gap-3 max-lg:grid-cols-1">
            <Tile label="Questions answered" value={answered} />
            <Tile label="Sticky notes pinned" value={notes} />
          </div>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="eyebrow">Team today</h2>
          <div className="grid grid-cols-3 gap-3 max-lg:grid-cols-1">
            <Tile label="Runs scored" value={scoredRuns} />
            <Tile label="Failures caught" value={failures} tone="red" />
            <Tile label="Spend on failing runs" value={usd(wasted)} tone="red" />
            <Tile label="Proposals applied" value={applied} />
          </div>
        </section>
      </div>
    </>
  );
}

function Tile({ label, value, tone }: { label: string; value: number | string; tone?: "red" }) {
  return (
    <div className="card px-5 py-4">
      <p className="text-[15px] text-ink-3">{label}</p>
      <p className={`text-3xl font-semibold tracking-tight tabular-nums ${tone === "red" && value ? "text-red" : ""}`}>{value}</p>
    </div>
  );
}
