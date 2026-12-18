"use client";

import { motion } from "motion/react";
import { AlertTriangle, CheckCircle2, MessageCircle, StickyNote } from "lucide-react";
import { PageHead } from "@/components/ui";
import type { Run } from "@/lib/contract";
import { usd } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = ["08", "10", "12", "14", "16", "18"];
/** Demo visit density. Live runs add a brighter cell on top. */
const VISITS = [
  [2, 4, 6, 8, 5, 3],
  [3, 7, 9, 8, 6, 2],
  [1, 5, 8, 9, 7, 4],
  [4, 6, 7, 5, 3, 1],
  [2, 3, 6, 8, 4, 2],
  [1, 2, 3, 2, 1, 0],
  [0, 1, 2, 1, 1, 0],
];

export default function StatsPage() {
  const { snapshot, me } = useFactory();
  if (!snapshot) return null;

  const answered = snapshot.questions.filter((q) => q.answered_by === me).length;
  const notes = snapshot.notes.filter((n) => n.author_id === me).length;
  const applied = snapshot.proposals.filter((p) => p.status === "applied").length;
  const scoredRuns = new Set(snapshot.scores.map((s) => s.run_id)).size;
  const failures = snapshot.scores.filter((s) => !s.passed).length;
  const wasted = snapshot.clusters.reduce((a, c) => a + c.wasted_usd, 0);
  const spend = snapshot.runs.reduce((a, r) => a + r.cost_usd, 0);
  const target = 10;
  const gauge = Math.min(1, spend / target);

  const bars = revenueBars(snapshot.runs);
  const maxBar = Math.max(...bars.map((b) => b.value), 0.01);
  const donut = harnessSlices(snapshot.runs);
  const heat = heatWithRuns(snapshot.runs);

  const kpis = [
    { label: "Questions answered", value: String(answered), hint: "by you", icon: MessageCircle },
    { label: "Notes pinned", value: String(notes), hint: "on the board", icon: StickyNote },
    { label: "Proposals applied", value: String(applied), hint: "factory changes", icon: CheckCircle2 },
    { label: "Failures caught", value: String(failures), hint: usd(wasted) + " wasted", icon: AlertTriangle },
  ];

  return (
    <>
      <PageHead title="My Stats" sub="Board activity, scored like a sales floor" />
      <div className="bg-[radial-gradient(1200px_circle_at_10%_-10%,#e7eef8,transparent_45%),radial-gradient(900px_circle_at_100%_0%,#f3e8ff,transparent_40%)] p-6">
        <motion.div
          className="grid gap-4"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
        >
          <div className="grid grid-cols-4 gap-3 max-xl:grid-cols-2 max-sm:grid-cols-1">
            {kpis.map((k) => (
              <motion.article
                key={k.label}
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                className="glass-card rounded-2xl border border-white/70 bg-white/55 p-4 shadow-[0_8px_30px_rgba(17,17,17,0.06)] backdrop-blur-md"
              >
                <div className="mb-3 flex items-center justify-between text-ink-3">
                  <span className="text-[15px]">{k.label}</span>
                  <k.icon size={18} />
                </div>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">{k.value}</p>
                <p className="mt-1 text-[15px] text-ink-3">{k.hint}</p>
              </motion.article>
            ))}
          </div>

          <div className="grid grid-cols-[280px_1fr] gap-4 max-lg:grid-cols-1">
            <motion.section
              variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
              className="glass-card rounded-2xl border border-white/70 bg-white/55 p-5 shadow-[0_8px_30px_rgba(17,17,17,0.06)] backdrop-blur-md"
            >
              <h2 className="font-semibold">Sales gauge</h2>
              <p className="text-[15px] text-ink-3">Agent spend against a $10 day</p>
              <Gauge value={gauge} label={usd(spend)} sub={`${scoredRuns} runs scored`} />
            </motion.section>

            <motion.section
              variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
              className="glass-card rounded-2xl border border-white/70 bg-white/55 p-5 shadow-[0_8px_30px_rgba(17,17,17,0.06)] backdrop-blur-md"
            >
              <h2 className="font-semibold">Revenue</h2>
              <p className="mb-4 text-[15px] text-ink-3">Run cost by day. Empty days use a demo baseline.</p>
              <div className="flex h-40 items-end gap-3">
                {bars.map((b) => (
                  <div key={b.label} className="flex flex-1 flex-col items-center gap-2">
                    <motion.div
                      className="w-full rounded-t-lg bg-ink"
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(8, (b.value / maxBar) * 140)}px` }}
                      transition={{ type: "spring", stiffness: 120, damping: 18 }}
                      title={usd(b.value)}
                    />
                    <span className="text-[15px] text-ink-3">{b.label}</span>
                  </div>
                ))}
              </div>
            </motion.section>
          </div>

          <div className="grid grid-cols-[1.4fr_0.8fr] gap-4 max-lg:grid-cols-1">
            <motion.section
              variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
              className="glass-card rounded-2xl border border-white/70 bg-white/55 p-5 shadow-[0_8px_30px_rgba(17,17,17,0.06)] backdrop-blur-md"
            >
              <h2 className="font-semibold">Visits</h2>
              <p className="mb-3 text-[15px] text-ink-3">Demo heatmap. Cells with a run today are darker.</p>
              <div className="grid grid-cols-[36px_repeat(6,1fr)] gap-1.5">
                <span />
                {HOURS.map((h) => (
                  <span key={h} className="text-center text-[15px] text-ink-3">
                    {h}
                  </span>
                ))}
                {heat.map((row, d) => (
                  <div key={DAYS[d]} className="contents">
                    <span className="self-center text-[15px] text-ink-3">{DAYS[d]}</span>
                    {row.map((n, i) => (
                      <span
                        key={i}
                        className="h-7 rounded-md"
                        style={{ background: `rgba(17,17,17,${0.08 + n * 0.09})` }}
                        title={`${DAYS[d]} ${HOURS[i]}:00 · ${n}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </motion.section>

            <motion.section
              variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
              className="glass-card rounded-2xl border border-white/70 bg-white/55 p-5 shadow-[0_8px_30px_rgba(17,17,17,0.06)] backdrop-blur-md"
            >
              <h2 className="font-semibold">Mix</h2>
              <p className="mb-2 text-[15px] text-ink-3">Runs by harness</p>
              <Donut slices={donut} />
            </motion.section>
          </div>
        </motion.div>
      </div>
    </>
  );
}

function Gauge({ value, label, sub }: { value: number; label: string; sub: string }) {
  const r = 70;
  const c = Math.PI * r;
  return (
    <div className="mt-2 grid place-items-center">
      <svg width="180" height="110" viewBox="0 0 180 110">
        <path d="M20 95 A70 70 0 0 1 160 95" fill="none" stroke="var(--ring-track)" strokeWidth="14" strokeLinecap="round" />
        <motion.path
          d="M20 95 A70 70 0 0 1 160 95"
          fill="none"
          stroke="var(--ring-empty)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value) }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <p className="-mt-8 text-2xl font-semibold tabular-nums">{label}</p>
      <p className="text-[15px] text-ink-3">{sub}</p>
    </div>
  );
}

function Donut({ slices }: { slices: { label: string; value: number; color: string }[] }) {
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-4">
      <svg width="120" height="120" viewBox="0 0 120 120" className="-rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--ring-track)" strokeWidth="16" />
        {slices.map((s) => {
          const len = (s.value / total) * c;
          const el = (
            <circle
              key={s.label}
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <ul className="min-w-0 text-[15px]">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2 py-0.5">
            <span className="size-2.5 rounded-full" style={{ background: s.color }} />
            <span className="truncate">{s.label}</span>
            <span className="ml-auto tabular-nums text-ink-3">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function revenueBars(runs: Run[]) {
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const values = labels.map(() => 0);
  for (const r of runs) {
    const day = (new Date(r.started_at).getDay() + 6) % 7;
    values[day] += r.cost_usd;
  }
  if (values.every((v) => v === 0)) return labels.map((label, i) => ({ label, value: [1.2, 1.8, 1.1, 2.4, 1.6, 0.4, 0.2][i] }));
  return labels.map((label, i) => ({ label, value: values[i] || [0.2, 0.35, 0.15, 0.4, 0.25, 0.05, 0.05][i] }));
}

function harnessSlices(runs: Run[]) {
  const colors = ["#71717a", "#a1a1aa", "#3f3f46", "#15803d", "#a15c00"];
  const counts = new Map<string, number>();
  for (const r of runs) counts.set(r.harness, (counts.get(r.harness) ?? 0) + 1);
  return [...counts.entries()].map(([label, value], i) => ({ label, value, color: colors[i % colors.length] }));
}

function heatWithRuns(runs: Run[]) {
  const grid = VISITS.map((row) => row.slice());
  for (const r of runs) {
    const d = new Date(r.started_at);
    const day = (d.getDay() + 6) % 7;
    const slot = Math.min(5, Math.max(0, Math.floor((d.getHours() - 8) / 2)));
    grid[day][slot] = Math.min(10, grid[day][slot] + 3);
  }
  return grid;
}
