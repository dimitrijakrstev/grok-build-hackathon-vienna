"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, ListTree, MessageCircle, ShieldCheck, Sparkles, StickyNote, Wallet, type LucideIcon } from "lucide-react";
import { PageHead } from "@/components/ui";
import type { Run, RunStatus, ScoreResult, ScorerName, Teammate } from "@/lib/contract";
import { HARNESS, SCORERS, usd } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";

const STATUS_LABEL: Record<RunStatus, string> = {
  running: "Working now",
  needs_input: "Needs your decision",
  done: "Finished",
  failed: "Failed",
};

export default function StatsPage() {
  const { snapshot, me, setPickerOpen } = useFactory();
  if (!snapshot) return null;

  const { runs, scores, teammates } = snapshot;
  const current = teammates.find((t) => t.id === me) ?? null;
  const answered = me ? snapshot.questions.filter((q) => q.answered_by === me).length : 0;
  const notes = me ? snapshot.notes.filter((n) => n.author_id === me).length : 0;
  const myRuns = me ? runs.filter((r) => r.teammate_id === me) : [];
  const applied = snapshot.proposals.filter((p) => p.status === "applied").length;
  const scoredRuns = new Set(scores.map((s) => s.run_id)).size;
  const failures = scores.filter((s) => !s.passed).length;
  // Each failing run counts once, however many scorers it failed.
  const failedRuns = new Set(scores.filter((s) => !s.passed).map((s) => s.run_id));
  const wasted = spend(runs.filter((r) => failedRuns.has(r.id)));
  const grokSpend = finite(snapshot.grok_spend_usd);
  const mine = (value: number | string) => (current ? value : "–");

  return (
    <>
      <PageHead title="Spend & Impact" sub="What the team's AI work costs, what went wrong, and what you contributed" />
      <div className="flex max-w-6xl flex-col gap-10 p-8">
        <section className="flex flex-col gap-3">
          <h2 className="eyebrow">Team · all work on the board</h2>
          <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
            <Tile label="Work sessions" value={runs.length} hint={`${usd(spend(runs))} reported cost in total`} icon={ListTree} />
            <Tile label="Sessions checked" value={scoredRuns} hint={scoredRuns ? `${plural(scores.length, "check")} done` : "Nothing checked yet"} icon={ShieldCheck} />
            <Tile label="Problems found" value={failures} hint={`in ${plural(failedRuns.size, "session")}`} icon={AlertTriangle} alarm={failures > 0} />
            <Tile label="Spent on sessions with problems" value={usd(wasted)} hint="Full cost, each session counted once" icon={Wallet} alarm={wasted > 0} />
            <Tile label="Grok's own spend" value={usd(grokSpend)} hint="Summaries, checks and fixes. Separate from agent cost." icon={Sparkles} />
            <Tile label="Fixes applied" value={applied} hint={`of ${plural(snapshot.proposals.filter((p) => p.unified_diff && p.status !== "drafting").length, "fix", "fixes")} Grok suggested`} icon={CheckCircle2} good={applied > 0} />
          </div>

          <div className="grid grid-cols-[20rem_minmax(0,1fr)] gap-4 max-lg:grid-cols-1">
            <Panel title="Problem-free sessions" sub="Checked sessions that passed every check">
              <Gauge clean={scoredRuns - failedRuns.size} total={scoredRuns} />
            </Panel>
            <Panel title="Cost by person" sub="Only the cost agents report. Codex reports none.">
              <Bars rows={costByTeammate(runs, teammates, me)} empty={runs.length === 0 && "No sessions yet"} />
            </Panel>
          </div>

          <div className="grid grid-cols-2 gap-4 max-lg:grid-cols-1">
            <Panel title="When work starts" sub="Sessions by hour of the day, your local time">
              <HourChart runs={runs} />
            </Panel>
            <Panel title="Problems by check" sub="Problems found, out of all sessions checked">
              <Bars rows={failuresByScorer(scores)} empty={scores.length === 0 && "Nothing checked yet"} color="var(--chart-3)" max={1} />
            </Panel>
            <Panel title="AI tools used" sub="Sessions per tool">
              <Bars rows={countBy(runs, (r) => HARNESS[r.harness] ?? r.harness)} empty={runs.length === 0 && "No sessions yet"} />
            </Panel>
            <Panel title="Where work stands" sub="Every session, right now">
              <Bars rows={runsByStatus(runs)} empty={runs.length === 0 && "No sessions yet"} />
            </Panel>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="eyebrow">{current ? `You · ${current.name}` : "You"}</h2>
            {!current && (
              <button type="button" className="btn btn-sm" onClick={() => setPickerOpen(true)}>
                Choose your name
              </button>
            )}
          </div>
          {!current && <p className="text-[15px] text-ink-3">Choose your name to see what you contributed.</p>}
          <div className="grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
            <Tile label="Questions answered" value={mine(answered)} icon={MessageCircle} />
            <Tile label="Private notes written" value={mine(notes)} icon={StickyNote} />
            <Tile label="Your sessions" value={mine(myRuns.length)} icon={ListTree} />
            <Tile label="Your reported cost" value={mine(usd(spend(myRuns)))} icon={Wallet} />
          </div>
        </section>
      </div>
    </>
  );
}

// ---------- numbers ----------

/** A missing or malformed number from the server shows as 0, never NaN. */
const finite = (n: number | null | undefined) => (typeof n === "number" && Number.isFinite(n) ? n : 0);
const spend = (runs: Run[]) => runs.reduce((a, r) => a + finite(r.cost_usd), 0);
const plural = (n: number, noun: string, many = `${noun}s`) => `${n} ${n === 1 ? noun : many}`;

/** `value` sets the bar length, `text` is what the reader sees next to it. */
interface Row {
  key: string;
  label: string;
  value: number;
  text: string;
}

function costByTeammate(runs: Run[], teammates: Teammate[], me: string | null): Row[] {
  const names = new Map(teammates.map((t) => [t.id, t.name]));
  // A run whose owner is not in the teammate list still counts, under its raw id.
  for (const r of runs) if (!names.has(r.teammate_id)) names.set(r.teammate_id, r.teammate_id);
  return [...names]
    .map(([id, name]) => {
      const own = runs.filter((r) => r.teammate_id === id);
      const value = spend(own);
      return { key: id, label: id === me ? `${name} (you)` : name, value, text: `${usd(value)} · ${plural(own.length, "session")}` };
    })
    .sort((a, b) => b.value - a.value);
}

function failuresByScorer(scores: ScoreResult[]): Row[] {
  return (Object.keys(SCORERS) as ScorerName[])
    .map((name) => {
      const results = scores.filter((s) => s.scorer === name);
      const failed = results.filter((s) => !s.passed).length;
      // The bar is the share that failed, so a full bar means every checked session did.
      const value = results.length ? failed / results.length : 0;
      return { key: name, label: SCORERS[name].label, value, text: results.length ? `${failed} of ${results.length}` : "Not checked" };
    })
    .sort((a, b) => b.value - a.value);
}

function countBy(runs: Run[], label: (r: Run) => string): Row[] {
  const counts = new Map<string, number>();
  for (const r of runs) counts.set(label(r), (counts.get(label(r)) ?? 0) + 1);
  return [...counts].map(([key, value]) => ({ key, label: key, value, text: String(value) })).sort((a, b) => b.value - a.value);
}

function runsByStatus(runs: Run[]): Row[] {
  return (Object.keys(STATUS_LABEL) as RunStatus[]).map((status) => {
    const value = runs.filter((r) => r.status === status).length;
    return { key: status, label: STATUS_LABEL[status], value, text: String(value) };
  });
}

// ---------- pieces ----------

function Tile({ label, value, hint, icon: Icon, alarm, good }: { label: string; value: number | string; hint?: string; icon: LucideIcon; alarm?: boolean; good?: boolean }) {
  return (
    <div className="card px-6 py-5">
      <div className="flex items-center justify-between gap-3 text-ink-2">
        <p className="text-base font-medium">{label}</p>
        <Icon size={20} className={`shrink-0 ${alarm ? "text-red" : good ? "text-green" : "text-ink-3"}`} aria-hidden />
      </div>
      <p className={`mt-2 text-4xl font-semibold tracking-tight tabular-nums ${alarm ? "text-red" : good ? "text-green" : "text-ink"}`}>{value}</p>
      {hint && <p className="mt-2 text-[15px] text-ink-2">{hint}</p>}
    </div>
  );
}

function Panel({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <section className="card flex min-w-0 flex-col px-6 py-5">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mb-4 text-[15px] text-ink-3">{sub}</p>
      {children}
    </section>
  );
}

function NoData({ children }: { children: ReactNode }) {
  return <p className="grid min-h-28 flex-1 place-items-center text-base text-ink-3">{children}</p>;
}

/** Half-circle share of clean runs. With nothing scored it shows an empty track, not 0%. */
function Gauge({ clean, total }: { clean: number; total: number }) {
  const share = total > 0 ? clean / total : 0;
  const arc = Math.PI * 80;
  return (
    <div className="relative mx-auto w-full max-w-60 pb-1 text-center">
      <svg viewBox="0 0 200 108" className="w-full" aria-hidden>
        <path d="M20 98 A80 80 0 0 1 180 98" fill="none" stroke="var(--color-line)" strokeWidth="16" />
        {share > 0 && (
          <path d="M20 98 A80 80 0 0 1 180 98" fill="none" stroke="var(--color-green)" strokeWidth="16" strokeDasharray={`${share * arc} ${arc * 2}`} />
        )}
      </svg>
      <p className="-mt-14 text-4xl font-bold tracking-tight tabular-nums">{total > 0 ? `${Math.round(share * 100)}%` : "–"}</p>
      <p className="mt-3 text-base text-ink-2">{total > 0 ? `${clean} of ${plural(total, "checked session")}` : "Nothing checked yet"}</p>
    </div>
  );
}

/** Horizontal bars. Every row carries its label and value as text. */
function Bars({ rows, empty, color = "var(--chart-1)", max: fullBar }: { rows: Row[]; empty?: string | false; color?: string; max?: number }) {
  if (empty) return <NoData>{empty}</NoData>;
  const max = fullBar ?? Math.max(0, ...rows.map((r) => r.value));
  return (
    <ul className="grid grid-cols-[minmax(0,10rem)_minmax(3rem,1fr)_auto] gap-x-4 gap-y-3 text-base">
      {rows.map((r) => (
        <li key={r.key} className="col-span-3 grid grid-cols-subgrid items-center">
          <span className="truncate font-medium" title={r.label}>
            {r.label}
          </span>
          <span className="h-2.5 overflow-hidden rounded-full bg-hover" aria-hidden>
            {r.value > 0 && <span className="block h-full rounded-full" style={{ background: color, width: `${Math.max(3, (r.value / max) * 100)}%` }} />}
          </span>
          <span className="text-right font-semibold whitespace-nowrap tabular-nums">{r.text}</span>
        </li>
      ))}
    </ul>
  );
}

function HourChart({ runs }: { runs: Run[] }) {
  const hours = runs.map((r) => new Date(r.started_at).getHours()).filter((h) => !Number.isNaN(h));
  if (hours.length === 0) return <NoData>No sessions yet</NoData>;
  const first = Math.min(...hours);
  const bars = Array.from({ length: Math.max(...hours) - first + 1 }, (_, i) => {
    const hour = first + i;
    return { hour, n: hours.filter((h) => h === hour).length };
  });
  const max = Math.max(...bars.map((b) => b.n));
  return (
    <ol className="flex flex-1 items-end gap-1">
      {bars.map(({ hour, n }) => (
        <li key={hour} className="flex max-w-16 min-w-0 flex-1 flex-col items-center gap-1 tabular-nums" aria-label={`${hour}:00, ${plural(n, "session")}`}>
          <span className="text-[15px] font-semibold">{n > 0 && n}</span>
          <span className={`w-full rounded-t-md ${n > 0 ? "" : "bg-line"}`} style={{ background: n > 0 ? "var(--chart-1)" : undefined, height: n > 0 ? Math.max(8, (n / max) * 120) : 2 }} />
          <span className="text-[15px] text-ink-3">{String(hour).padStart(2, "0")}</span>
        </li>
      ))}
    </ol>
  );
}
