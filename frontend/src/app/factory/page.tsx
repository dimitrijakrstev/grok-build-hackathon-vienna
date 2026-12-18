"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileCode2, GitBranch, ShieldCheck } from "lucide-react";
import { Empty, PageHead, Skeleton } from "@/components/ui";
import type { FactoryFile, Proposal, ScorerName } from "@/lib/contract";
import { parseRoles, parseRules, parseScorers, parseStages } from "@/lib/factoryDoc";
import { SCORERS } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";

const STATUS: Record<Proposal["status"], string> = {
  drafting: "Drafting",
  needs_review: "Needs review",
  applied: "Applied",
  rejected: "Rejected",
  failed: "Failed",
};

export default function FactoryPage() {
  const { loadFactory, snapshot, events } = useFactory();
  const [files, setFiles] = useState<FactoryFile[] | null>(null);
  const [error, setError] = useState(false);
  const [path, setPath] = useState<string | null>(null);
  const applied = snapshot?.proposals.filter((p) => p.status === "applied").length ?? 0;

  useEffect(() => {
    let live = true;
    loadFactory().then(
      (f) => live && setFiles(f),
      () => live && setError(true),
    );
    return () => {
      live = false;
    };
    // Reload when a proposal is applied: the merge changes factory/ on disk.
  }, [loadFactory, applied]);

  const current = files?.find((f) => f.path === path) ?? files?.[0];
  const definition = files?.find((f) => f.path.endsWith("factory.yaml"))?.content ?? "";
  const guardrails = files?.find((f) => f.path.endsWith("guardrails.yaml"))?.content ?? "";
  const stages = parseStages(definition);
  const roles = parseRoles(definition);
  const scorers = parseScorers(definition);
  const rules = parseRules(guardrails);
  const rewrites = (snapshot?.proposals ?? []).filter((p) => p.target_file.startsWith("factory/") || p.kind === "guardrail" || p.kind === "agent_md");
  const prevented = Object.values(events).flat().filter((e) => e.kind === "blocked");

  const openAgent = (roleId: string) => {
    const role = roles.find((r) => r.id === roleId);
    const agentPath = role?.agent ? `factory/${role.agent.replace(/^factory\//, "")}` : `factory/agents/${roleId}/agent.md`;
    const file = files?.find((f) => f.path === agentPath || f.path.endsWith(`/${roleId}/agent.md`));
    if (file) setPath(file.path);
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
          <div className="grid grid-cols-[280px_1fr] gap-4">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        ) : files.length === 0 ? (
          <div className="card">
            <Empty title="No factory files yet" hint="factory/factory.yaml, agents/*/agent.md and guardrails.yaml will show here." />
          </div>
        ) : (
          <>
            {stages.length > 0 && (
              <section className="card p-5">
                <h2 className="eyebrow">Stages</h2>
                <p className="mt-1 text-[15px] text-ink-3">The order in factory.yaml. Each stage names the role whose procedure the bridge appends.</p>
                <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                  {stages.map((stage, i) => (
                    <li key={stage.id}>
                      <button
                        type="button"
                        onClick={() => openAgent(stage.role)}
                        className="flex h-full w-full flex-col gap-1 rounded-xl border border-line px-3 py-3 text-left hover:bg-hover"
                      >
                        <span className="text-[15px] font-medium text-ink-3">{i + 1}</span>
                        <span className="font-semibold capitalize">{stage.id}</span>
                        {stage.goal && <span className="text-[15px] text-ink-2">{stage.goal}</span>}
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
              {roles.length > 0 && (
                <section className="card p-5">
                  <h2 className="eyebrow">Roles</h2>
                  <ul className="mt-3 divide-y divide-line">
                    {roles.map((role) => (
                      <li key={role.id} className="flex items-center gap-3 py-2.5">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium capitalize">{role.id}</p>
                          <p className="truncate font-mono text-[15px] text-ink-3">{role.agent || "agent.md"}</p>
                        </div>
                        {role.model && <span className="badge">{role.model}</span>}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {scorers.length > 0 && (
                <section className="card p-5">
                  <h2 className="eyebrow">Scorers</h2>
                  <p className="mt-1 text-[15px] text-ink-3">Three checks in code, two judged by grok-4.7. They run on every finished run.</p>
                  <ul className="mt-3 divide-y divide-line">
                    {scorers.map((scorer) => {
                      const known = SCORERS[scorer.id as ScorerName];
                      const judge = scorer.kind === "llm_judge" || known?.judge;
                      return (
                        <li key={scorer.id} className="flex items-center gap-3 py-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">{known?.label ?? scorer.id}</p>
                            <p className="text-[15px] text-ink-3">{known?.fails ?? scorer.kind}</p>
                          </div>
                          <span className="badge">{judge ? scorer.model || "grok-4.7" : "Code"}</span>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>

            {rules.length > 0 && (
              <section className="card p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="eyebrow flex-1">Guardrails</h2>
                  {prevented.length > 0 && (
                    <span className="badge border-green bg-green-bg text-green">
                      <ShieldCheck size={14} /> Prevented {prevented.length}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[15px] text-ink-3">
                  The bridge reads these before a tool call. A match is blocked, and the run shows Prevented.
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {rules.map((rule) => (
                    <li key={rule.id} className="rounded-xl border border-line px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{rule.id}</span>
                        {rule.tool && <span className="badge">{rule.tool}</span>}
                      </div>
                      {rule.message && <p className="mt-1 text-[15px] text-ink-2">{rule.message}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="eyebrow flex-1">Factory rewrites</h2>
                <Link href="/self-improvement" className="text-[15px] font-medium text-ink-2 hover:text-ink">
                  Self-improvement
                </Link>
              </div>
              <p className="mt-1 text-[15px] text-ink-3">
                grok-4.7 reads the recurring failure and proposes a change to these files. Apply merges the pull request.
              </p>
              {rewrites.length === 0 ? (
                <p className="mt-3 text-[15px] text-ink-3">No proposal is waiting on factory/.</p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {rewrites.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{p.title}</p>
                        <p className="text-[15px] text-ink-3">
                          {STATUS[p.status]} · <span className="font-mono">{p.target_file}</span>
                        </p>
                      </div>
                      {p.pr_url && (
                        <a href={p.pr_url} target="_blank" rel="noreferrer" className="btn btn-sm">
                          Pull request <ExternalLink size={14} />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="grid grid-cols-[300px_1fr] gap-4 max-lg:grid-cols-1">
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
                <div className="card overflow-hidden">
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
