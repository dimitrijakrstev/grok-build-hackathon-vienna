"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowRight, Gauge, Sparkles } from "lucide-react";
import { Avatar, Empty, PageHead, ScoreRing, Spinner } from "@/components/ui";
import type { ScorerName } from "@/lib/contract";
import { SCORERS, usd } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";

export default function ScorersPage() {
  const { snapshot, runOptimizer } = useFactory();
  const router = useRouter();
  const [only, setOnly] = useState<ScorerName | null>(null);
  const [starting, setStarting] = useState(false);
  const busy = useRef(false);
  if (!snapshot) return null;

  const names = Object.keys(SCORERS) as ScorerName[];
  const scoredRuns = snapshot.runs.filter((r) => snapshot.scores.some((s) => s.run_id === r.id));
  const failCount = (runId: string) => snapshot.scores.filter((s) => s.run_id === runId && !s.passed).length;
  // Failing runs first, so the red rows are on screen without scrolling.
  const shown = scoredRuns
    .filter((r) => !only || snapshot.scores.some((s) => s.run_id === r.id && s.scorer === only && !s.passed))
    .sort((a, b) => failCount(b.id) - failCount(a.id));
  const optimize = async () => {
    if (busy.current) return;
    busy.current = true;
    setStarting(true);
    try {
      await runOptimizer();
    } finally {
      busy.current = false;
      setStarting(false);
    }
    router.push("/self-improvement");
  };

  return (
    <>
      <PageHead title="Scorers" sub={`Three checks in code and two Grok judges run on every finished run · ${scoredRuns.length} runs scored`}>
        <button className="btn btn-primary" disabled={starting} onClick={optimize}>
          {starting ? <Spinner /> : <Sparkles size={17} />} Run optimizer
        </button>
      </PageHead>

      <div className="flex flex-col gap-7 p-7">
        <div className="flex flex-wrap gap-2">
          <span className="badge">3 code scorers</span>
          <span className="badge">2 grok-4.7 judges</span>
        </div>
        {snapshot.clusters.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="eyebrow">Recurring failures</h2>
            {snapshot.clusters.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-red/30 bg-red-bg px-5 py-4">
                <span className="size-3 shrink-0 rounded-full bg-red" />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-semibold text-red">{c.title}</p>
                  <p className="text-[15px] text-[#7f1d1d]">
                    {c.run_ids.length} runs · {c.teammate_ids.length} teammates · <b>{usd(c.wasted_usd)} wasted</b> · {SCORERS[c.scorer as ScorerName]?.label ?? c.scorer}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {c.run_ids.map((id) => {
                    const r = snapshot.runs.find((x) => x.id === id);
                    const t = snapshot.teammates.find((x) => x.id === r?.teammate_id);
                    return (
                      <Link
                        key={id}
                        href={`/runs/detail?id=${encodeURIComponent(id)}`}
                        className="badge h-9 border-red/40 bg-card pl-1 text-red hover:bg-red-bg"
                        title={r?.title}
                      >
                        <Avatar teammate={t} size={26} /> {t?.name ?? "Run"}
                        <ArrowRight size={14} />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        )}

        <section className="grid grid-cols-5 gap-3 max-2xl:grid-cols-3 max-lg:grid-cols-2">
          {names.map((name) => {
            const results = snapshot.scores.filter((s) => s.scorer === name);
            const failing = results.filter((s) => !s.passed).length;
            const rate = results.length ? Math.round(((results.length - failing) / results.length) * 100) : null;
            const meta = SCORERS[name];
            const active = only === name;
            return (
              <button
                key={name}
                onClick={() => setOnly(active ? null : name)}
                aria-pressed={active}
                className={`card flex flex-col gap-2 p-4 text-left transition-shadow hover:shadow-md ${failing ? "border-red/40 bg-red-bg" : ""} ${
                  active ? "ring-2 ring-ink" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="flex-1 font-semibold">{meta.label}</span>
                  <span className="badge bg-card">{meta.judge ? "Grok judge" : "Code"}</span>
                </div>
                <p className={`text-4xl font-bold tracking-tight tabular-nums ${failing ? "text-red" : rate === null ? "text-ink-3" : "text-green"}`}>
                  {rate === null ? "–" : `${rate}%`}
                </p>
                <div className="h-2 overflow-hidden rounded-full bg-line">
                  {rate !== null && <div className={`h-full rounded-full ${failing ? "bg-red" : "bg-green"}`} style={{ width: `${rate}%` }} />}
                </div>
                <p className={`text-[15px] ${failing ? "font-semibold text-red" : "text-ink-3"}`}>
                  {results.length === 0 ? "No runs scored" : failing ? `${failing} failing ${failing === 1 ? "run" : "runs"}` : "All passing"}
                </p>
                <p className="text-[15px] text-ink-3">Fails when: {meta.fails}</p>
              </button>
            );
          })}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="eyebrow">{only ? `Runs failing ${SCORERS[only].label}` : "Scored runs"}</h2>
          {shown.length === 0 ? (
            <div className="card">
              <Empty title="No scored runs yet" hint="Scorers run when a run reaches done, and on every backfilled run." icon={<Gauge size={28} />} />
            </div>
          ) : (
            <ul className="card divide-y divide-line">
              {shown.map((r) => {
                const rs = snapshot.scores.filter((s) => s.run_id === r.id);
                const fails = rs.filter((s) => !s.passed && (!only || s.scorer === only));
                const owner = snapshot.teammates.find((t) => t.id === r.teammate_id);
                return (
                  <li key={r.id} className={`flex items-start gap-4 px-5 py-4 ${fails.length ? "border-l-4 border-l-red" : "border-l-4 border-l-transparent"}`}>
                    <ScoreRing scores={rs} size={40} />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/runs/detail?id=${encodeURIComponent(r.id)}`}
                        className="flex items-center gap-1.5 text-base font-semibold hover:underline"
                      >
                        <span className="truncate">{r.title}</span>
                        <ArrowRight size={16} className="shrink-0 text-ink-3" />
                      </Link>
                      {fails.length === 0 ? (
                        <p className="text-[15px] font-medium text-green">All {rs.length} scorers passed</p>
                      ) : (
                        <div className="mt-2 flex flex-col gap-2">
                          {fails.map((s) => (
                            <div key={s.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                              <span className="badge border-red bg-red font-semibold text-white">Fail · {SCORERS[s.scorer].label}</span>
                              <span className="text-[15px] font-medium">{s.classification}</span>
                              {s.evidence[0] && (
                                <Link href={`/runs/detail?id=${encodeURIComponent(r.id)}#step-${s.evidence[0].event_id}`} className="rounded-md bg-hover px-2 py-0.5 font-mono text-[15px] text-ink-2 hover:bg-line">
                                  {s.evidence[0].excerpt}
                                </Link>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <Avatar teammate={owner} size={32} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
