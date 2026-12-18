"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Check, ExternalLink, GitPullRequest, ShieldCheck, Sparkles } from "lucide-react";
import { DiffView } from "@/components/DiffView";
import { Avatar, Empty, PageHead, Skeleton, Spinner } from "@/components/ui";
import type { Proposal } from "@/lib/contract";
import { ago, usd } from "@/lib/format";
import { useFactory, useNow } from "@/lib/useFactory";

const TABS = ["Needs review", "Applied", "All"] as const;
type Tab = (typeof TABS)[number];

const KIND: Record<Proposal["kind"], string> = { agent_md: "Agent procedure", skill: "Skill", guardrail: "Guardrail" };

export default function SelfImprovementPage() {
  const { snapshot, runOptimizer } = useFactory();
  const [tab, setTab] = useState<Tab>("Needs review");
  const [starting, setStarting] = useState(false);
  const busy = useRef(false);
  if (!snapshot) return null;

  const ps = [...snapshot.proposals].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const drafting = ps.some((p) => p.status === "drafting");
  const count = (s: Proposal["status"]) => ps.filter((p) => p.status === s).length;
  const shown = ps.filter((p) =>
    tab === "All" ? true : tab === "Applied" ? p.status === "applied" : p.status !== "applied" && p.status !== "rejected",
  );
  const spent = ps.reduce((a, p) => a + (Number.isFinite(p.grok_cost_usd) ? p.grok_cost_usd : 0), 0);
  const running = drafting || starting;
  const start = async () => {
    if (busy.current) return;
    busy.current = true;
    setStarting(true);
    setTab("Needs review");
    try {
      await runOptimizer();
    } finally {
      busy.current = false;
      setStarting(false);
    }
  };

  return (
    <>
      <PageHead title="Self-improvement" sub="Grok-4.7 reads the failing runs and the factory, then opens a real PR to fix the factory">
        <button className="btn btn-primary" disabled={running} onClick={start}>
          {running ? <Spinner /> : <Sparkles size={17} />}
          {running ? "Optimizer running…" : "Run optimizer"}
        </button>
      </PageHead>

      <div className="flex flex-col gap-6 p-7">
        <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-2">
          <Stat label="Needs review" value={count("needs_review")} />
          <Stat label="Applied" value={count("applied")} tone="green" />
          <Stat label="Rejected or failed" value={count("rejected") + count("failed")} />
          <Stat label="Optimizer spend" value={usd(spent)} />
        </div>

        <div className="flex gap-1">
          {TABS.map((t) => (
            <button key={t} className={`pill ${tab === t ? "pill-active" : ""}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {starting && !drafting && <Drafting />}
        {starting && !drafting ? null : shown.length === 0 ? (
          <div className="card">
            <Empty
              title={tab === "Applied" ? "Nothing applied yet" : "No proposals waiting"}
              hint="Run the optimizer once the scorers have found a recurring failure."
              icon={<Sparkles size={28} />}
            />
          </div>
        ) : (
          shown.map((p) => (p.status === "drafting" ? <Drafting key={p.id} /> : <ProposalCard key={p.id} p={p} />))
        )}
      </div>
    </>
  );
}

function Stat({ label, value, tone }: { label: string; value: number | string; tone?: "green" }) {
  return (
    <div className="card px-5 py-4">
      <p className="text-[15px] text-ink-3">{label}</p>
      <p className={`text-3xl font-bold tracking-tight tabular-nums ${tone === "green" && value ? "text-green" : ""}`}>{value}</p>
    </div>
  );
}

function Drafting() {
  return (
    <div className="card rise flex flex-col gap-4 border-2 border-ink p-6" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-lg font-semibold">
        <Spinner size={22} /> Grok-4.7 is reading the failing runs and the factory files…
      </div>
      <p className="-mt-2 text-[15px] text-ink-3">It drafts a fix, then opens a real pull request. This takes under a minute.</p>
      <div className="grid grid-cols-2 gap-6">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <Skeleton className="h-32" />
    </div>
  );
}

function ProposalCard({ p }: { p: Proposal }) {
  const { snapshot, events, applyProposal } = useFactory();
  const now = useNow();
  const [applying, setApplying] = useState(false);
  const busy = useRef(false);
  const apply = async () => {
    if (busy.current) return;
    busy.current = true;
    setApplying(true);
    try {
      await applyProposal(p.id);
    } finally {
      busy.current = false;
      setApplying(false);
    }
  };
  const cluster = snapshot?.clusters.find((c) => c.id === p.cluster_id);
  const notes = snapshot?.notes.filter((n) => n.anchor.kind === "diff_line" && n.anchor.pr_url === p.pr_url) ?? [];
  const firstOwner = cluster?.teammate_ids[0] ?? null;
  const prevented =
    p.status === "applied" && p.kind === "guardrail"
      ? (snapshot?.runs ?? []).filter((r) => (events[r.id] ?? []).some((e) => e.kind === "blocked" && e.ts >= p.created_at))
      : [];

  return (
    <article className="card rise overflow-hidden">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-6 py-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold">{p.title}</h2>
          <p className="text-[15px] text-ink-3">
            {KIND[p.kind]} · <span className="font-mono">{p.target_file}</span> · {ago(p.created_at, now)} · Grok {usd(p.grok_cost_usd)}
          </p>
        </div>
        {p.status === "applied" ? (
          <span className="badge h-10 border-green bg-green px-4 text-base font-semibold text-white" role="status">
            <Check size={18} /> Applied · PR merged
          </span>
        ) : p.status === "failed" ? (
          <>
            <span className="badge h-9 border-red bg-red-bg px-3.5 text-red">{p.unified_diff ? "PR failed" : "Optimizer failed"}</span>
            {p.unified_diff && (
              <button className="btn" disabled={applying} onClick={apply}>
                {applying && <Spinner />} {applying ? "Retrying…" : "Try again"}
              </button>
            )}
          </>
        ) : p.status === "rejected" ? (
          <span className="badge h-9 px-3.5">Rejected</span>
        ) : (
          <button className="btn btn-primary h-11 px-5 text-base" disabled={applying} onClick={apply}>
            {applying ? <Spinner /> : <Check size={18} />} {applying ? "Merging PR…" : "Approve & Apply"}
          </button>
        )}
      </header>

      <div className="grid grid-cols-2 divide-x divide-line border-b border-line max-lg:grid-cols-1 max-lg:divide-x-0">
        <div className="px-6 py-5">
          <p className="eyebrow mb-2 text-red">Problem</p>
          <p className="text-lg leading-relaxed">{p.problem}</p>
        </div>
        <div className="px-6 py-5">
          <p className="eyebrow mb-2 text-green">Solution</p>
          <p className="text-lg leading-relaxed">{p.solution}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-canvas px-6 py-3">
        {cluster && (
          <>
            <span className="badge border-red/30 bg-red-bg text-red">
              {cluster.run_ids.length} failing runs · {usd(cluster.wasted_usd)} wasted
            </span>
            {cluster.run_ids.map((id) => {
              const r = snapshot?.runs.find((x) => x.id === id);
              const t = snapshot?.teammates.find((x) => x.id === r?.teammate_id);
              return (
                <Link key={id} href={`/runs/detail?id=${encodeURIComponent(id)}`} className="badge bg-card pl-1 hover:bg-hover" title={r?.title}>
                  <Avatar teammate={t} size={22} /> {t?.name ?? id}
                </Link>
              );
            })}
          </>
        )}
        <span className="flex-1" />
        {p.pr_url && (
          <a href={p.pr_url} target="_blank" rel="noreferrer" className="btn border-ink font-semibold">
            <GitPullRequest size={17} /> {p.pr_number ? `PR #${p.pr_number}` : "Pull request"} <ExternalLink size={15} />
          </a>
        )}
      </div>

      <div className="flex flex-col gap-3 px-6 py-5">
        {p.unified_diff ? (
          <DiffView diff={p.unified_diff} file={p.target_file} prUrl={p.pr_url} notes={notes} defaultFor={firstOwner} />
        ) : (
          <p className="text-[15px] text-ink-3">No diff attached.</p>
        )}
        {prevented.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-green-bg px-4 py-3 text-green">
            <ShieldCheck size={18} />
            <span className="font-semibold">Prevented in {prevented.length} {prevented.length === 1 ? "run" : "runs"} since it was applied</span>
            {prevented.map((r) => (
              <Link key={r.id} href={`/runs/detail?id=${encodeURIComponent(r.id)}`} className="underline">
                {r.title}
              </Link>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
