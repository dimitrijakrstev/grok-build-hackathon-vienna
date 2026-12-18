"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileCode2, GitBranch } from "lucide-react";
import { Empty, PageHead, Skeleton } from "@/components/ui";
import type { FactoryFile } from "@/lib/contract";
import { useFactory } from "@/lib/useFactory";

export default function FactoryPage() {
  const { loadFactory, snapshot } = useFactory();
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
        )}
      </div>
    </>
  );
}
