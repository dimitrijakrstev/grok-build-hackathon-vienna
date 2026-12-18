"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, FileCode2, GitBranch, RotateCcw, ShieldCheck } from "lucide-react";
import { Empty, PageHead, Skeleton } from "@/components/ui";
import type { FactoryFile, Harness, Proposal, ScorerName } from "@/lib/contract";
import { parseAgentHead, parseRoles, parseRules, parseScorers, parseStages } from "@/lib/factoryDoc";
import { HARNESS, SCORERS } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";

const STATUS: Record<Proposal["status"], { label: string; cls: string }> = {
  drafting: { label: "Drafting", cls: "" },
  needs_review: { label: "Needs review", cls: "border-transparent bg-amber-bg text-amber" },
  applied: { label: "Applied", cls: "border-transparent bg-green-bg text-green" },
  rejected: { label: "Rejected", cls: "" },
  failed: { label: "Failed", cls: "border-transparent bg-red-bg text-red" },
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** A one-colour logo drawn as a mask, so it follows the text colour in both themes. */
function Logo({ name, size = 18 }: { name: "grok" | "github"; size?: number }) {
  const mask = `url(/logos/${name}.svg) center / contain no-repeat`;
  return <span aria-hidden className="inline-block shrink-0 bg-ink-2" style={{ width: size, height: size, mask, WebkitMask: mask }} />;
}

function ModelBadge({ model }: { model: string }) {
  return (
    <span className="badge">
      {model.startsWith("grok") && <Logo name="grok" size={15} />}
      {model}
    </span>
  );
}

function Section({ title, sub, aside, children }: { title: string; sub: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="flex-1 text-lg font-semibold tracking-tight">{title}</h2>
        {aside}
      </div>
      <p className="mt-0.5 text-[15px] text-ink-3">{sub}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Missing({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line-strong px-4 py-5 text-base text-ink-3">{children}</p>;
}

export default function FactoryPage() {
  const { loadFactory, snapshot } = useFactory();
  const [files, setFiles] = useState<FactoryFile[] | null>(null);
  const [error, setError] = useState(false);
  const [path, setPath] = useState<string | null>(null);
  const viewer = useRef<HTMLDivElement>(null);
  const applied = snapshot?.proposals.filter((p) => p.status === "applied").length ?? 0;

  useEffect(() => {
    let live = true;
    loadFactory().then(
      (f) => {
        if (!live) return;
        setFiles(f);
        setError(false);
      },
      () => live && setError(true),
    );
    return () => {
      live = false;
    };
    // Reload when a proposal is applied: the merge changes factory/ on disk.
  }, [loadFactory, applied]);

  const current = files?.find((f) => f.path === path) ?? files?.[0];
  const open = (p: string) => {
    setPath(p);
    viewer.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <PageHead title="Factory" sub="How our agents work: stages, agent procedures and guardrails" />
      <div className="flex flex-col gap-5 p-7">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-canvas px-5 py-3.5">
          <GitBranch size={19} />
          <p className="flex-1 text-base">
            <b>Managed in Git.</b> Read-only here. Changes land as pull requests to <span className="font-mono">factory/</span>, including the
            ones Grok proposes.
          </p>
          {current && (
            <a href={current.github_url} target="_blank" rel="noreferrer" className="btn btn-sm">
              Open in GitHub <ExternalLink size={14} />
            </a>
          )}
        </div>

        {error ? (
          <div className="card">
            <Empty title="Couldn't load the factory files" hint="GET /api/factory didn't answer. Check the server." />
          </div>
        ) : !files ? (
          <>
            <Skeleton className="h-56" />
            <div className="grid grid-cols-2 gap-5">
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </div>
          </>
        ) : files.length === 0 ? (
          <div className="card">
            <Empty title="No factory files yet" hint="factory/factory.yaml, agents/*/agent.md and guardrails.yaml will show here." />
          </div>
        ) : (
          <>
            <Definition files={files} open={open} />
            <RewriteLoop />
            <div ref={viewer} className="grid scroll-mt-5 grid-cols-[300px_1fr] gap-4 max-lg:grid-cols-1">
              <ul className="card h-fit p-2">
                {files.map((f) => (
                  <li key={f.path}>
                    <button
                      onClick={() => setPath(f.path)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-mono text-[15px] ${
                        current?.path === f.path ? "bg-ink text-white" : "hover:bg-hover"
                      }`}
                    >
                      <FileCode2 size={17} className="shrink-0" />
                      <span className="truncate">{f.path.replace(/^factory\//, "")}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {current && (
                <div className="card min-w-0 overflow-hidden">
                  <div className="flex items-center gap-2 border-b border-line bg-canvas px-5 py-3 font-mono text-[15px]">
                    <span className="flex-1">{current.path}</span>
                    <a href={current.github_url} target="_blank" rel="noreferrer" className="icon-btn size-8" aria-label="Open on GitHub">
                      <ExternalLink size={15} />
                    </a>
                  </div>
                  <pre className="overflow-x-auto p-5 font-mono text-[15px] leading-7">
                    {current.content.split("\n").map((l, i) => (
                      <div key={i} className="flex">
                        <span className="w-10 shrink-0 pr-4 text-right text-ink-3 select-none">{i + 1}</span>
                        <span>{l || " "}</span>
                      </div>
                    ))}
                  </pre>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}

/** Stages, roles, scorers and guardrails, all read from the files in factory/. */
function Definition({ files, open }: { files: FactoryFile[]; open: (path: string) => void }) {
  const { snapshot } = useFactory();
  const definition = files.find((f) => f.path === "factory/factory.yaml");
  const guardrails = files.find((f) => f.path === "factory/guardrails.yaml");
  const stages = parseStages(definition?.content ?? "");
  const scorers = parseScorers(definition?.content ?? "");
  const rules = parseRules(guardrails?.content ?? "");
  const roles = parseRoles(definition?.content ?? "").map((role) => {
    const file = files.find((f) => f.path === `factory/${role.agent || `agents/${role.id}/agent.md`}`);
    const head = parseAgentHead(file?.content ?? "");
    return { ...role, file, model: role.model || head.model, harness: HARNESS[head.harness as Harness] ?? head.harness };
  });
  const absent = (what: string) => (definition ? `No ${what} found in factory.yaml.` : "factory/factory.yaml not found.");

  return (
    <>
      <Section title="Stages" sub="The order of work in factory.yaml. Each stage names the agent role that does it.">
        {stages.length === 0 ? (
          <Missing>{absent("stages")}</Missing>
        ) : (
          <ol className="grid auto-rows-fr gap-x-7 gap-y-3 min-[1200px]:auto-cols-fr min-[1200px]:grid-flow-col">
            {stages.map((stage, i) => (
              <li key={stage.id} className="relative flex flex-col rounded-xl border border-line bg-canvas p-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[15px] font-semibold text-white">{i + 1}</span>
                  <span className="text-lg font-semibold capitalize">{stage.id}</span>
                </div>
                {stage.goal && <p className="mt-2.5 flex-1 text-base text-ink-2">{stage.goal}</p>}
                {stage.role && (
                  <p className="mt-3 text-[15px] text-ink-3">
                    Role: <span className="font-medium text-ink-2">{stage.role}</span>
                  </p>
                )}
                {i < stages.length - 1 && (
                  <ArrowRight size={18} aria-hidden className="absolute top-1/2 -right-[23px] hidden -translate-y-1/2 text-ink-3 min-[1200px]:block" />
                )}
              </li>
            ))}
          </ol>
        )}
      </Section>

      <div className="grid gap-5 min-[1200px]:grid-cols-2">
        <Section title="Agent roles" sub="Which model and harness each role uses, and the procedure it follows.">
          {roles.length === 0 ? (
            <Missing>{absent("roles")}</Missing>
          ) : (
            <ul className="divide-y divide-line">
              {roles.map(({ file, ...role }) => (
                <li key={role.id} className="flex flex-wrap items-center gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold capitalize">{role.id}</p>
                    {file ? (
                      <button onClick={() => open(file.path)} className="text-[15px] text-ink-3 underline underline-offset-4 hover:text-ink">
                        Read agent.md
                      </button>
                    ) : (
                      <p className="text-[15px] text-ink-3">agent.md not found</p>
                    )}
                  </div>
                  {role.harness && <span className="badge">{role.harness}</span>}
                  {role.model ? <ModelBadge model={role.model} /> : <span className="text-[15px] text-ink-3">No model set</span>}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Scorers" sub="Checks on finished runs. Some are plain code, some are judged by a model.">
          {scorers.length === 0 ? (
            <Missing>{absent("scorers")}</Missing>
          ) : (
            <ul className="divide-y divide-line">
              {scorers.map((scorer) => {
                const known = SCORERS[scorer.id as ScorerName];
                const scores = snapshot?.scores.filter((s) => s.scorer === scorer.id) ?? [];
                const failed = scores.filter((s) => !s.passed).length;
                return (
                  <li key={scorer.id} className="flex items-center gap-2 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold">{known?.label ?? scorer.id}</p>
                      {known && <p className="text-[15px] text-ink-3">{known.fails}</p>}
                    </div>
                    {scores.length > 0 && (
                      <span className={`badge border-transparent ${failed ? "bg-red-bg text-red" : "bg-green-bg text-green"}`}>
                        {failed ? `${failed} of ${scores.length} failed` : `${scores.length} passed`}
                      </span>
                    )}
                    {scorer.model ? <ModelBadge model={scorer.model} /> : <span className="badge">{scorer.kind === "deterministic" ? "Code" : scorer.kind || "Unknown kind"}</span>}
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Guardrails" sub="Checked before each tool call in Claude Code runs started through the bridge. A match blocks the call.">
        {rules.length === 0 ? (
          <Missing>{guardrails ? "No rules found in guardrails.yaml." : "factory/guardrails.yaml not found."}</Missing>
        ) : (
          <ul className="grid gap-3 min-[1200px]:grid-cols-3">
            {rules.map((rule) => (
              <li key={rule.id} className="flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-canvas p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="shrink-0 text-green" />
                  <span className="min-w-0 flex-1 text-base font-semibold break-words">{rule.id}</span>
                  {rule.tool && <span className="badge">{rule.tool}</span>}
                </div>
                {rule.message && <p className="flex-1 text-base text-ink-2">{rule.message}</p>}
                {rule.pattern && (
                  <p className="text-[15px] text-ink-3">
                    Blocks <code className="rounded-md bg-hover px-1.5 py-0.5 font-mono break-all text-ink-2">{rule.pattern}</code>
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}

/** How Grok changes the files above, with the live counts and the latest proposals. */
function RewriteLoop() {
  const { snapshot } = useFactory();
  const proposals = [...(snapshot?.proposals ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const count = (status: Proposal["status"]) => proposals.filter((p) => p.status === status).length;
  const steps = [
    {
      icon: <Logo name="grok" size={22} />,
      title: "Grok reads failures",
      text: "It reads the runs that failed the same scorer, and the files in factory/.",
      live: snapshot && plural(new Set(snapshot.scores.filter((s) => !s.passed).map((s) => s.scorer)).size, "failing check"),
    },
    {
      icon: <Logo name="github" size={22} />,
      title: "It opens a pull request",
      text: "One small fix to a factory/ file, as a normal diff on GitHub.",
      live: snapshot && `${plural(proposals.filter((p) => p.pr_url).length, "pull request")} opened`,
    },
    {
      icon: <ShieldCheck size={22} className="text-ink-2" />,
      title: "A person reviews it",
      text: "Nothing changes until someone on the team presses Apply.",
      live: snapshot && `${count("needs_review")} waiting for review`,
    },
    {
      icon: <FileCode2 size={22} className="text-ink-2" />,
      title: "factory/ is rewritten",
      text: "Apply merges the pull request and updates the files on this page.",
      live: snapshot && `${count("applied")} applied`,
    },
  ];

  return (
    <Section
      title="How the factory rewrites itself"
      sub="Grok turns repeated agent failures into changes to the files above."
      aside={
        <Link href="/self-improvement" className="btn btn-sm">
          Self-improvement <ArrowRight size={15} />
        </Link>
      }
    >
      <ol className="grid gap-x-7 gap-y-3 min-[1200px]:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step.title} className="relative flex flex-col rounded-xl border border-line bg-canvas p-4">
            {step.icon}
            <p className="mt-3 text-base font-semibold">{step.title}</p>
            <p className="mt-1 flex-1 text-[15px] text-ink-2">{step.text}</p>
            {step.live && <p className="mt-3 text-[15px] font-semibold">{step.live}</p>}
            {i < steps.length - 1 && (
              <ArrowRight size={18} aria-hidden className="absolute top-1/2 -right-[23px] hidden -translate-y-1/2 text-ink-3 min-[1200px]:block" />
            )}
          </li>
        ))}
      </ol>
      <p className="mt-3 flex items-center justify-center gap-2.5 rounded-xl border border-dashed border-line-strong px-4 py-3 text-[15px] text-ink-2">
        <RotateCcw size={17} className="shrink-0" /> After a <code className="font-mono">git pull</code>, new runs use the new files. Their scores show whether the fix worked.
      </p>

      {proposals.length === 0 ? (
        <p className="mt-4 text-[15px] text-ink-3">No proposals yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {proposals.slice(0, 4).map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 py-3 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold">{p.title}</p>
                <p className="font-mono text-[15px] break-all text-ink-3">{p.target_file}</p>
              </div>
              <span className={`badge ${STATUS[p.status].cls}`}>{STATUS[p.status].label}</span>
              {p.pr_url && (
                <a href={p.pr_url} target="_blank" rel="noreferrer" className="btn btn-sm">
                  <Logo name="github" size={16} /> {p.pr_number ? `#${p.pr_number}` : "Pull request"}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
