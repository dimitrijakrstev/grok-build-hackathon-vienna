"use client";

import { ExternalLink } from "lucide-react";
import { PageHead } from "@/components/ui";
import { useFactory } from "@/lib/useFactory";

type Status = "connected" | "not_connected";

export default function ConnectionsPage() {
  const { connection } = useFactory();
  const items: { name: string; what: string; status: Status; href?: string }[] = [
    {
      name: "Factory server",
      what: "Live board state, runs and agent questions",
      status: connection === "live" ? "connected" : "not_connected",
    },
    {
      name: "GitHub",
      what: "Factory pull requests on grok-build-hackathon-vienna",
      status: "connected",
      href: "https://github.com/dimitrijakrstev/grok-build-hackathon-vienna",
    },
    { name: "xAI Grok", what: "Run summaries, judges and the optimizer", status: "not_connected" },
    { name: "Langfuse", what: "Traces and cost of every Grok call", status: "not_connected" },
    { name: "Linear", what: "Turn client requests into board tasks", status: "not_connected" },
    { name: "Slack", what: "Ping a developer when their agent needs input", status: "not_connected" },
  ];

  return (
    <>
      <PageHead title="Connections" sub="Tools the board reads from and writes to" />
      <div className="max-w-4xl p-7">
        <ul className="card divide-y divide-line">
          {items.map((i) => (
            <li key={i.name} className="flex items-center gap-4 px-6 py-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-hover font-semibold">{i.name[0]}</span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{i.name}</p>
                <p className="truncate text-[15px] text-ink-3">{i.what}</p>
              </div>
              {i.href && (
                <a href={i.href} target="_blank" rel="noreferrer" className="icon-btn" aria-label={`Open ${i.name}`}>
                  <ExternalLink size={16} />
                </a>
              )}
              {i.status === "connected" ? (
                <span className="badge border-green bg-green-bg text-green">Connected</span>
              ) : (
                <button className="btn btn-sm" disabled title="Not built yet">
                  Connect
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
