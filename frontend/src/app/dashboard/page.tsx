"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import type { Harness, ScorerName } from "@/lib/contract";
import { HARNESS, SCORERS, usd } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";

/** Chart colors from the Warp dashboard references: orange, purple, blue, green, pink. */
const INK = {
  orange: "#f97316",
  purple: "#7c3aed",
  blue: "#3b82f6",
  green: "#22c55e",
  pink: "#ec4899",
  amber: "#f59e0b",
  teal: "#14b8a6",
} as const;

const HARNESS_COLOR: Record<Harness, string> = {
  "claude-code": INK.blue,
  codex: INK.purple,
  antigravity: INK.green,
  "grok-build": INK.orange,
  "t3-code": INK.pink,
  opencode: INK.amber,
  custom: INK.teal,
};

const TABS = ["Productivity", "Spending", "Scorers"] as const;
type Tab = (typeof TABS)[number];

export default function DashboardPage() {
  const { snapshot } = useFactory();
  const [tab, setTab] = useState<Tab>("Productivity");
  if (!snapshot) return null;

  const runs = [...snapshot.runs].sort((a, b) => a.started_at.localeCompare(b.started_at));
  const questions = snapshot.questions.length;
  const answered = snapshot.questions.filter((q) => q.status === "answered").length;
  const notes = snapshot.notes.length;
  const needsInput = snapshot.tasks.filter((t) => t.status === "needs_input").length;
  const scored = snapshot.scores.length ? new Set(snapshot.scores.map((s) => s.run_id)).size : 0;
  const opened = snapshot.proposals.filter((p) => p.pr_url).length;
  const merged = snapshot.proposals.filter((p) => p.status === "applied").length;
  const spend = runs.reduce((sum, run) => sum + run.cost_usd, 0);
  const interactions = runs.map((run) => {
    const q = snapshot.questions.filter((item) => item.run_id === run.id).length;
    const n = snapshot.notes.filter((item) => item.anchor.run_id === run.id || item.anchor.task_id === run.task_id).length;
    return q + n;
  });

  return (
    <>
      <PageHead title="Dashboard" sub="Productivity, spend and scorers for this factory">
        <div className="flex gap-1">
          {TABS.map((name) => (
            <button key={name} className={`pill ${tab === name ? "pill-active" : ""}`} onClick={() => setTab(name)} aria-pressed={tab === name}>
              {name}
            </button>
          ))}
        </div>
      </PageHead>
      <div className="flex flex-col gap-4 p-6">
        {tab === "Productivity" && (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="card p-5">
                <h2 className="text-[15px] font-medium text-ink-2">Human interactions per run</h2>
                <p className="mt-1 text-4xl font-semibold tabular-nums">{average(interactions).toFixed(1)}</p>
                <p className="text-[15px] text-ink-3">
                  {answered} questions answered · {notes} notes for developers
                </p>
                <Line values={interactions.length ? interactions : [0]} color={INK.orange} />
              </section>
              <section className="card grid grid-cols-2">
                <Tile label="Needs input" value={String(needsInput)} hint="Waiting on a human" />
                <Tile label="Open questions" value={String(questions - answered)} hint="Steer from the board" />
                <Tile label="Notes pinned" value={String(notes)} hint="For the developer, not the agent" />
                <Tile label="Runs scored" value={String(scored)} hint="Three code checks, two Grok judges" />
              </section>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-medium text-ink-2">Factory pull requests</h2>
                    <p className="mt-1 text-4xl font-semibold tabular-nums">{opened}</p>
                    <p className="text-[15px] text-ink-3">{merged} applied</p>
                  </div>
                  <Legend items={[{ label: "Opened", color: INK.purple }, { label: "Applied", color: INK.orange }]} />
                </div>
                <Line values={cumulative(snapshot.proposals.map((p) => (p.pr_url ? 1 : 0)))} color={INK.purple} />
              </section>
              <section className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-medium text-ink-2">Total runs</h2>
                    <p className="mt-1 text-4xl font-semibold tabular-nums">{runs.length}</p>
                    <p className="text-[15px] text-ink-3">By harness</p>
                  </div>
                  <Legend
                    items={Object.entries(countBy(runs.map((run) => run.harness))).map(([id, n]) => ({
                      label: `${HARNESS[id as Harness]} ${n}`,
                      color: HARNESS_COLOR[id as Harness],
                    }))}
                  />
                </div>
                <Stack runs={runs} />
              </section>
            </div>
          </>
        )}

        {tab === "Spending" && (
          <>
            <section className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-medium text-ink-2">Agent spend</h2>
                  <p className="mt-1 text-4xl font-semibold tabular-nums">{usd(spend)}</p>
                  <p className="text-[15px] text-ink-3">
                    {usd(snapshot.grok_spend_usd)} of that is Grok · {runs.length} runs
                  </p>
                </div>
                <Legend
                  items={Object.keys(countBy(runs.map((run) => run.harness))).map((id) => ({
                    label: HARNESS[id as Harness],
                    color: HARNESS_COLOR[id as Harness],
                  }))}
                />
              </div>
              <MultiLine
                series={Object.keys(HARNESS_COLOR).map((id) => ({
                  color: HARNESS_COLOR[id as Harness],
                  values: cumulative(runs.map((run) => (run.harness === id ? run.cost_usd : 0))),
                }))}
              />
            </section>
            <section className="card p-5">
              <h2 className="text-[15px] font-medium text-ink-2">Most expensive runs</h2>
              <ul className="mt-3 divide-y divide-line">
                {[...runs]
                  .sort((a, b) => b.cost_usd - a.cost_usd)
                  .slice(0, 6)
                  .map((run) => (
                    <li key={run.id} className="flex items-center gap-3 py-2.5">
                      <span className="size-2.5 shrink-0 rounded-full" style={{ background: HARNESS_COLOR[run.harness] }} />
                      <Link href={`/runs/detail?id=${encodeURIComponent(run.id)}`} className="min-w-0 flex-1 truncate font-medium hover:underline">
                        {run.title}
                      </Link>
                      <span className="text-[15px] text-ink-3">{HARNESS[run.harness]}</span>
                      <span className="tabular-nums">{usd(run.cost_usd)}</span>
                    </li>
                  ))}
              </ul>
            </section>
          </>
        )}

        {tab === "Scorers" && (
          <div className="grid gap-4 md:grid-cols-2">
            {(Object.keys(SCORERS) as ScorerName[]).map((name) => {
              const rows = snapshot.scores.filter((score) => score.scorer === name);
              const failed = rows.filter((score) => !score.passed).length;
              const passed = rows.length - failed;
              const rate = rows.length ? Math.round((passed / rows.length) * 100) : 0;
              const series = runs.map((run) => {
                const hit = snapshot.scores.find((score) => score.run_id === run.id && score.scorer === name);
                return hit ? (hit.passed ? 100 : 0) : null;
              });
              const points = series.map((value, index) => {
                if (value !== null) return value;
                for (let i = index - 1; i >= 0; i--) if (series[i] !== null) return series[i] as number;
                return rate;
              });
              return (
                <section key={name} className="card p-5">
                  <h2 className="text-[15px] font-medium text-ink-2">{SCORERS[name].label}</h2>
                  <p className="mt-1 text-4xl font-semibold tabular-nums">{rows.length ? `${rate}%` : "–"}</p>
                  <p className="text-[15px] text-ink-3">
                    {passed} passed · {failed} failed · {SCORERS[name].judge ? "grok-4.7" : "code"}
                  </p>
                  <Line values={points.length ? points : [rate]} color={INK.purple} />
                  <Link href="/scorers" className="text-[15px] font-medium text-ink-2 hover:text-ink">
                    Open scorer
                  </Link>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

function Tile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="border-line p-5 odd:border-r even:border-l-0 [&:nth-child(-n+2)]:border-b">
      <p className="text-[15px] text-ink-3">{label}</p>
      <p className="mt-2 text-4xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-[15px] text-ink-3">{hint}</p>
    </div>
  );
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex max-w-56 flex-wrap justify-end gap-x-3 gap-y-1">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5 text-[15px] text-ink-2">
          <span className="size-2.5 rounded-sm" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

function Line({ values, color }: { values: number[]; color: string }) {
  return <MultiLine series={[{ values, color }]} />;
}

function MultiLine({ series }: { series: { values: number[]; color: string }[] }) {
  const width = 640;
  const height = 160;
  const all = series.flatMap((item) => item.values);
  const max = Math.max(1, ...all);
  const path = (values: number[]) =>
    values
      .map((value, index) => {
        const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
        const y = height - 12 - (value / max) * (height - 24);
        return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mt-3 h-40 w-full" role="img">
      {[0.25, 0.5, 0.75].map((step) => (
        <line key={step} x1="0" x2={width} y1={height * step} y2={height * step} stroke="currentColor" className="text-line" strokeWidth="1" />
      ))}
      {series.map((item) =>
        item.values.some((value) => value > 0) ? (
          <path key={item.color} d={path(item.values)} fill="none" stroke={item.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        ) : null,
      )}
    </svg>
  );
}

function Stack({ runs }: { runs: { harness: Harness }[] }) {
  const keys = [...new Set(runs.map((run) => run.harness))];
  const layers = keys.map((harness) => cumulative(runs.map((run) => (run.harness === harness ? 1 : 0))));
  const totals = runs.map((_, index) => layers.reduce((sum, layer) => sum + layer[index], 0));
  const max = Math.max(1, ...totals);
  const width = 640;
  const height = 160;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mt-3 h-40 w-full" role="img">
      {layers.map((layer, layerIndex) => {
        const below = totals.map((_, index) => layers.slice(0, layerIndex).reduce((sum, item) => sum + item[index], 0));
        const top = layer.map((value, index) => {
          const x = layer.length === 1 ? width / 2 : (index / (layer.length - 1)) * width;
          const y = height - 8 - ((below[index] + value) / max) * (height - 20);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        });
        const bottom = [...below]
          .reverse()
          .map((value, rev) => {
            const index = below.length - 1 - rev;
            const x = below.length === 1 ? width / 2 : (index / (below.length - 1)) * width;
            const y = height - 8 - (value / max) * (height - 20);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          });
        return <polygon key={keys[layerIndex]} points={`${top.join(" ")} ${bottom.join(" ")}`} fill={HARNESS_COLOR[keys[layerIndex]]} opacity="0.85" />;
      })}
    </svg>
  );
}

function cumulative(values: number[]) {
  let sum = 0;
  return values.map((value) => (sum += value));
}

function average(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function countBy(values: string[]) {
  return values.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
}
