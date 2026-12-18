"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, ChevronLeft, Eye, ExternalLink, PanelRight } from "lucide-react";
import { NoteCard, PinNoteButton } from "@/components/notes";
import { StepList } from "@/components/StepList";
import { Avatar, Empty, ModeBadge, PreventedBadge, ScoreRing, Spinner, useTeammate } from "@/components/ui";
import type { Run, RunEvent, ScoreResult } from "@/lib/contract";
import { HARNESS, SCORERS, ago, clock, usd } from "@/lib/format";
import { useFactory, useNow } from "@/lib/useFactory";

const STATUS: Record<Run["status"], { label: string; cls: string }> = {
  running: { label: "Running", cls: "bg-hover text-ink" },
  needs_input: { label: "Needs input", cls: "bg-amber-bg text-amber" },
  done: { label: "Done", cls: "bg-green-bg text-green" },
  failed: { label: "Failed", cls: "bg-red-bg text-red" },
};

const TABS = ["Timeline", "Scores", "Notes", "Artifacts"] as const;
type Tab = (typeof TABS)[number];

// A static route (/runs/detail?id=…) so the board builds with `output: "export"`.
export default function RunDetailPage() {
  return (
    <Suspense fallback={null}>
      <RunDetail />
    </Suspense>
  );
}

function RunDetail() {
  const id = useSearchParams().get("id") ?? "";
  const { snapshot, snapshotVersion, events, loadEvents } = useFactory();
  const now = useNow();
  const [drawer, setDrawer] = useState(true);
  const [tab, setTab] = useState<Tab>("Timeline");
  const run = snapshot?.runs.find((r) => r.id === id);
  const owner = useTeammate(run?.teammate_id);
  const scroller = useRef<HTMLDivElement>(null);
  const pinnedToBottom = useRef(true);
  const jumped = useRef(false);
  const stepCount = events[id]?.length ?? 0;

  // Chat-like: open at the latest step and follow new ones unless the reader scrolled up.
  useLayoutEffect(() => {
    // A link to one step (evidence on the Scorers page) wins once, when that step has loaded.
    const target = jumped.current || !window.location.hash ? null : document.getElementById(window.location.hash.slice(1));
    if (target) {
      jumped.current = true;
      pinnedToBottom.current = false;
      target.scrollIntoView();
      return;
    }
    const el = scroller.current;
    if (el && pinnedToBottom.current) el.scrollTop = el.scrollHeight;
  }, [stepCount, id]);

  useEffect(() => {
    if (id && snapshotVersion > 0) loadEvents(id);
  }, [id, snapshotVersion, loadEvents]);

  if (!snapshot) return null;
  if (!run)
    return (
      <Empty
        title="This run isn't on the board"
        hint="It may belong to another server session. Go back to Runs to pick one."
        icon={<Eye size={28} />}
      />
    );

  const evs = events[run.id] ?? [];
  const questions = snapshot.questions.filter((q) => q.run_id === run.id);
  const scores = snapshot.scores.filter((s) => s.run_id === run.id);
  const runNotes = snapshot.notes.filter((n) => n.anchor.run_id === run.id || (run.task_id && n.anchor.task_id === run.task_id));
  // A diff-line note belongs to a proposal, not to one run: it shows on each of the developer's runs until seen.
  const diffNotes = snapshot.notes.filter(
    (n) => n.anchor.kind === "diff_line" && n.for_teammate_id === run.teammate_id && !n.seen_at && !runNotes.includes(n),
  );
  const forOwner = [...diffNotes, ...runNotes.filter((n) => n.for_teammate_id === run.teammate_id && n.anchor.kind !== "run_step")];
  const task = snapshot.tasks.find((t) => t.id === run.task_id);
  const prevented = evs.some((e) => e.kind === "blocked");
  const st = STATUS[run.status];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-6 py-3.5">
        <Link href="/runs" className="icon-btn" aria-label="Back to runs">
          <ChevronLeft size={20} />
        </Link>
        <Avatar teammate={owner} size={36} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold">{run.title}</h1>
          <p className="truncate text-[15px] text-ink-3">
            {owner?.name} · {HARNESS[run.harness]}
            {run.model && <> · {run.model}</>}
            {run.branch && <> · {run.branch}</>} · started {ago(run.started_at, now)} · {usd(run.cost_usd)}
          </p>
        </div>
        <span className={`badge border-transparent ${st.cls}`}>{st.label}</span>
        <ModeBadge run={run} />
        {prevented && <PreventedBadge />}
        <button
          className={`icon-btn ${drawer ? "bg-hover" : ""}`}
          onClick={() => setDrawer((d) => !d)}
          aria-label="Toggle details drawer"
          title="Timeline, scores, notes, artifacts"
        >
          <PanelRight size={19} />
        </button>
      </header>

      <div className={`grid min-h-0 flex-1 ${drawer ? "grid-cols-[1fr_400px] max-xl:grid-cols-[1fr_340px]" : "grid-cols-1"}`}>
        <div className="flex min-h-0 flex-col">
          {forOwner.length > 0 && (
            <section className="max-h-[40%] shrink-0 overflow-y-auto border-b border-line px-6 py-4">
              <div className="mx-auto flex max-w-3xl flex-col gap-2">
                <p className="eyebrow">Notes for {owner?.name}</p>
                {forOwner.map((n) => (
                  <NoteCard key={n.id} note={n} showWhere />
                ))}
              </div>
            </section>
          )}
          <div
            ref={scroller}
            className="min-h-0 flex-1 overflow-y-auto"
            onScroll={(e) => {
              const el = e.currentTarget;
              pinnedToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
            }}
          >
            <div className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-6">
              {run.summary && (
                <p className="rounded-xl border border-line px-4 py-3 text-base text-ink-2">
                  <span className="mr-2 text-[15px] font-semibold text-ink-3">Grok summary</span>
                  {run.summary}
                </p>
              )}

              {evs.length || questions.some((q) => q.status === "open") ? (
                <StepList run={run} events={evs} questions={questions} notes={runNotes} />
              ) : (
                <Empty
                  title={run.status === "running" ? "Waiting for the first step…" : "No steps on this browser yet"}
                  hint="Steps appear here as the bridge sends them."
                  icon={run.status === "running" ? <Spinner size={22} /> : undefined}
                />
              )}
            </div>
          </div>
          <FollowUp run={run} />
        </div>

        {drawer && (
          <aside className="flex min-h-0 flex-col border-l border-line">
            <div className="flex gap-1 border-b border-line p-3">
              {TABS.map((t) => (
                <button key={t} className={`pill h-9 px-3.5 ${tab === t ? "pill-active" : ""}`} onClick={() => setTab(t)}>
                  {t}
                  {t === "Notes" && runNotes.length > 0 && <span className="opacity-70">{runNotes.length}</span>}
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {tab === "Timeline" && <Timeline events={evs} />}
              {tab === "Scores" && <Scores scores={scores} />}
              {tab === "Notes" && (
                <div className="flex flex-col gap-3">
                  {/* The server needs task_id for a task note, or run_id + event_id for a step note. */}
                  {run.task_id ? (
                    <PinNoteButton anchor={{ kind: "task", task_id: run.task_id, run_id: run.id }} defaultFor={run.teammate_id} where="this run" />
                  ) : evs.length > 0 ? (
                    <PinNoteButton anchor={{ kind: "run_step", run_id: run.id, event_id: evs[evs.length - 1].id }} defaultFor={run.teammate_id} where="the latest step" />
                  ) : null}
                  {runNotes.length ? runNotes.map((n) => <NoteCard key={n.id} note={n} showWhere />) : <Empty title="No sticky notes" hint="Pin one on a step or on the run." />}
                </div>
              )}
              {tab === "Artifacts" && <Artifacts events={evs} task={task} />}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function FollowUp({ run }: { run: Run }) {
  const { followUp, me, setPickerOpen } = useFactory();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const active = run.status === "running" || run.status === "needs_input";
  if (!run.steerable)
    return (
      <div className="border-t border-line bg-canvas px-6 py-4 text-center text-[15px] text-ink-3">
        <Eye size={16} className="mr-1.5 inline" />
        View only, started in {HARNESS[run.harness]}. Follow-ups work for live Claude Code and Codex runs.
      </div>
    );
  return (
    <form
      className="border-t border-line px-6 py-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!text.trim() || sending) return;
        setSending(true);
        const ok = await followUp(run.id, text.trim());
        setSending(false);
        if (ok) setText("");
      }}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-2">
        {active && !me && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-line bg-amber-bg/60 px-3.5 py-2 text-[15px] text-ink">
            <span>Pick your teammate to send a follow-up.</span>
            <button type="button" className="btn btn-sm border-ink" onClick={() => setPickerOpen(true)}>
              Pick teammate
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <input
            className="field h-12"
            placeholder={active ? (me ? "Follow up" : "Pick your teammate to send a follow-up…") : "This run has finished"}
            aria-label="Follow up"
            value={text}
            disabled={!active || sending}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="btn btn-primary size-12 px-0" disabled={!active || !text.trim() || sending} aria-label="Send follow-up">
            <ArrowUp size={19} />
          </button>
        </div>
      </div>
    </form>
  );
}

const KIND_LABEL: Record<RunEvent["kind"], string> = {
  prompt: "Prompt",
  assistant: "Agent",
  tool_call: "Tool",
  tool_result: "Result",
  question: "Question",
  answer: "Answer",
  follow_up: "Follow-up",
  blocked: "Prevented",
  artifact: "Artifact",
  error: "Error",
  done: "Done",
};
const KIND_DOT: Partial<Record<RunEvent["kind"], string>> = {
  question: "bg-amber",
  blocked: "bg-green",
  done: "bg-green",
  error: "bg-red",
  answer: "bg-ink",
  follow_up: "bg-ink",
  prompt: "bg-ink",
};

function Timeline({ events }: { events: RunEvent[] }) {
  if (!events.length) return <Empty title="No steps yet" />;
  return (
    <ol className="relative flex flex-col">
      {events.map((e, i) => {
        const prev = events[i - 1];
        const gap = prev ? (new Date(e.ts).getTime() - new Date(prev.ts).getTime()) / 60_000 : 0;
        return (
          <li key={e.id}>
            {gap >= 4 && <p className="py-1.5 pl-7 text-[15px] text-ink-3 italic">Idle for {Math.round(gap)}m</p>}
            <a href={`#step-${e.id}`} className="flex items-start gap-3 rounded-lg px-1.5 py-1.5 hover:bg-hover">
              <span className={`mt-2 size-2.5 shrink-0 rounded-full ${KIND_DOT[e.kind] ?? "bg-line-strong"}`} />
              <span className="w-12 shrink-0 pt-0.5 text-[15px] text-ink-3 tabular-nums">{clock(e.ts)}</span>
              <span className="line-clamp-2 min-w-0 text-[15px]">
                <b className="font-semibold">{KIND_LABEL[e.kind]}</b>{" "}
                <span className="text-ink-2">{e.kind === "tool_call" ? `${e.tool} ${e.files[0] ?? ""}` : e.text}</span>
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

function Scores({ scores }: { scores: ScoreResult[] }) {
  if (!scores.length) return <Empty title="Not scored yet" hint="Scorers run when the run reaches done." />;
  const passed = scores.filter((s) => s.passed).length;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 px-1 pb-1">
        <ScoreRing scores={scores} size={44} />
        <p className="text-base">
          <b>{passed}</b> of {scores.length} scorers passed
        </p>
      </div>
      {scores.map((s) => (
        <div key={s.id} className={`rounded-xl border p-3.5 ${s.passed ? "border-line" : "border-red/30 bg-red-bg/40"}`}>
          <div className="flex items-center gap-2">
            <span className={`size-2.5 rounded-full ${s.passed ? "bg-green" : "bg-red"}`} />
            <span className="flex-1 font-semibold">{SCORERS[s.scorer].label}</span>
            <span className="text-[15px] text-ink-3">{s.kind === "llm_judge" ? "Grok judge" : "Code"}</span>
          </div>
          <p className={`mt-1 text-[15px] ${s.passed ? "text-ink-3" : "font-medium text-red"}`}>{s.classification}</p>
          {s.evidence.map((ev) => (
            <a key={ev.event_id + ev.excerpt} href={`#step-${ev.event_id}`} className="mt-2 block rounded-lg bg-card px-2.5 py-1.5 font-mono text-[15px] break-all text-ink-2 ring-1 ring-line hover:ring-ink">
              {ev.excerpt}
            </a>
          ))}
        </div>
      ))}
    </div>
  );
}

function Artifacts({ events, task }: { events: RunEvent[]; task?: { artifacts: { kind: string; label: string; url: string | null }[] } }) {
  const fromEvents = events
    .filter((e) => e.kind === "artifact")
    .map((e) => ({ kind: "event", label: e.text ?? "Artifact", url: typeof e.args?.url === "string" ? e.args.url : null }));
  const all = [...(task?.artifacts ?? []), ...fromEvents].filter((a, i, arr) => arr.findIndex((b) => b.label === a.label) === i);
  if (!all.length) return <Empty title="No artifacts yet" hint="PRs, plans and test runs show up here." />;
  return (
    <ul className="flex flex-col gap-2">
      {all.map((a) => (
        <li key={a.label}>
          {a.url ? (
            <a href={a.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl border border-line px-3.5 py-3 hover:bg-hover">
              <span className="flex-1 font-medium">{a.label}</span>
              <ExternalLink size={16} className="text-ink-3" />
            </a>
          ) : (
            <div className="rounded-xl border border-line px-3.5 py-3 font-medium">{a.label}</div>
          )}
        </li>
      ))}
    </ul>
  );
}
