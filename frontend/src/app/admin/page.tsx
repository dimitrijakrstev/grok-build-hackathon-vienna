"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar, Modal, PageHead } from "@/components/ui";
import { ago, usd } from "@/lib/format";
import { setProjectMember, useProjectAccess } from "@/lib/projectAccess";
import { useProjects } from "@/lib/projects";
import { USING_FIXTURES, apiUrl, useFactory, useNow } from "@/lib/useFactory";

export default function AdminPage() {
  const { snapshot, connection } = useFactory();
  const now = useNow();
  const [restarting, setRestarting] = useState(false);
  const [restartNote, setRestartNote] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [accessOpen, setAccessOpen] = useState(false);
  const { projects } = useProjects();
  const access = useProjectAccess();
  const [accessProjectId, setAccessProjectId] = useState(projects[0]?.id ?? "");
  if (!snapshot) return null;
  const online = snapshot.teammates.filter((t) => t.online).length;
  const q = query.trim().toLowerCase();
  const visible = snapshot.teammates.filter((t) => !q || t.name.toLowerCase().includes(q) || t.role.toLowerCase().includes(q));
  const accessProject = projects.find((project) => project.id === accessProjectId) ?? projects[0];
  const granted = new Set(accessProject ? (access[accessProject.id] ?? []) : []);
  const restart = async () => {
    setRestarting(true);
    setRestartNote(null);
    try {
      const res = await fetch(`${apiUrl()}/api/replay/restart`, { method: "POST" });
      setRestartNote(res.ok ? "Replay restarted from 0:00." : `Restart failed (${res.status}).`);
    } catch {
      setRestartNote("Restart failed. The server did not answer.");
    } finally {
      setRestarting(false);
    }
  };

  return (
    <>
      <PageHead title="Admin Panel" sub="Team, workspace and spend" />
      <div className="flex max-w-4xl flex-col gap-5 p-7">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Status label="Mode" value={snapshot.mode === "replay" ? "Replay" : "Live"} />
          <Status label="Connection" value={{ live: "Connected", connecting: "Connecting…", disconnected: "Disconnected", fixtures: "Dev fixtures" }[connection]} />
          <Status label="Online" value={String(online)} />
          <Status label="Grok spend" value={usd(snapshot.grok_spend_usd)} />
        </div>
        {snapshot.mode === "replay" && (
          <section className="card flex flex-wrap items-center gap-3 p-5">
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold">Replay</h2>
              <p className="text-[15px] text-ink-3">Start the recorded demo again from the beginning.</p>
            </div>
            <button className="btn btn-primary" type="button" disabled={restarting || USING_FIXTURES} onClick={restart}>
              {restarting ? "Restarting…" : "Restart Replay from 0:00"}
            </button>
            {restartNote && <p className="w-full text-[15px] text-ink-2">{restartNote}</p>}
          </section>
        )}
        <section className="card">
          <div className="flex flex-wrap items-center gap-3 border-b border-line px-6 py-4">
            <h2 className="font-semibold">Team</h2>
            <input
              className="field min-w-40 flex-1"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search"
            />
          </div>
          <ul className="divide-y divide-line">
            {visible.map((t) => (
              <li key={t.id} className="flex items-center gap-4 px-6 py-3.5">
                <span className="relative">
                  <Avatar teammate={t} size={38} />
                  {t.online && <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-green ring-2 ring-card" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{t.name}</p>
                  <p className="text-[15px] text-ink-3">{t.role}</p>
                </div>
                <span className={`text-[15px] ${t.online ? "font-medium text-green" : "text-ink-3"}`}>
                  {t.online ? "Online" : t.last_seen ? `Last seen ${ago(t.last_seen, now)}` : "Offline"}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Project access</h2>
              <p className="text-[15px] text-ink-3">Choose which employees can open each project.</p>
            </div>
            <button className="btn btn-primary" type="button" onClick={() => setAccessOpen(true)}>
              Manage access
            </button>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {projects.map((project) => {
              const count = (access[project.id] ?? []).length;
              return (
                <li key={project.id} className="flex items-center justify-between gap-3 py-2.5 text-[15px]">
                  <span className="font-medium">{project.name}</span>
                  <span className="text-ink-3">{count === 1 ? "1 employee" : `${count} employees`}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card p-6">
          <h2 className="mb-3 font-semibold">Grok spend</h2>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold tabular-nums">{usd(snapshot.grok_spend_usd)}</span>
            <span className="text-[15px] text-ink-3">on this server so far</span>
          </div>
        </section>

        <section className="card divide-y divide-line">
          <h2 className="px-6 py-4 font-semibold">Workspace</h2>
          <Row label="Server" value={USING_FIXTURES ? "Dev fixtures (NEXT_PUBLIC_API_URL=fixtures)" : apiUrl()} />
          <Row label="Connection" value={{ live: "Connected", connecting: "Connecting…", disconnected: "Disconnected", fixtures: "Dev fixtures" }[connection]} />
          <Row label="Mode" value={snapshot.mode === "replay" ? "Replay" : "Live"} />
          <div className="flex items-center gap-3 px-6 py-4">
            <span className="w-32 text-[15px] text-ink-3">Factory</span>
            <Link href="/factory" className="text-base underline">
              View the factory definition
            </Link>
          </div>
        </section>
      </div>
      {accessOpen && accessProject && (
        <Modal title="Project access" onClose={() => setAccessOpen(false)} wide>
          <div className="grid gap-4 sm:grid-cols-[13rem_1fr]">
            <ul className="flex flex-col gap-1">
              {projects.map((project) => (
                <li key={project.id}>
                  <button
                    type="button"
                    className={`w-full rounded-lg px-2.5 py-2 text-left text-[15px] hover:bg-hover ${project.id === accessProject.id ? "bg-hover font-semibold" : ""}`}
                    onClick={() => setAccessProjectId(project.id)}
                  >
                    {project.name}
                  </button>
                </li>
              ))}
            </ul>
            <div>
              <p className="mb-2 text-[15px] text-ink-3">Employees who can open {accessProject.name}</p>
              <ul className="divide-y divide-line rounded-xl border border-line">
                {snapshot.teammates.map((member) => {
                  const allowed = granted.has(member.id);
                  return (
                    <li key={member.id}>
                      <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5">
                        <Avatar teammate={member} size={32} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{member.name}</span>
                          <span className="block truncate text-[15px] text-ink-3">{member.role}</span>
                        </span>
                        <input
                          type="checkbox"
                          checked={allowed}
                          aria-label={`${allowed ? "Remove" : "Give"} ${member.name} access to ${accessProject.name}`}
                          onChange={(e) => setProjectMember(accessProject.id, member.id, e.target.checked)}
                        />
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

function Status({ label, value }: { label: string; value: string }) {
  return (
    <section className="card p-4">
      <p className="text-[15px] text-ink-3">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-6 py-4">
      <span className="w-32 text-[15px] text-ink-3">{label}</span>
      <span className="min-w-0 flex-1 truncate text-base">{value}</span>
    </div>
  );
}
