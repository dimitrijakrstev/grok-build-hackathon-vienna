"use client";

import { useState } from "react";
import { Avatar, PageHead } from "@/components/ui";
import { ago, usd } from "@/lib/format";
import { addExtraTeammate, useExtraTeammates } from "@/lib/extraTeammates";
import { useFactory, useNow } from "@/lib/useFactory";

// Demo figures for the Admin card. The live snapshot still carries the real spend.
const DEMO_SPEND_USD = 186;
const DEMO_CAP_USD = 1000;

export default function AdminPage() {
  const { snapshot } = useFactory();
  const extras = useExtraTeammates();
  const now = useNow();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [online, setOnline] = useState(true);
  if (!snapshot) return null;
  const team = [...snapshot.teammates, ...extras];
  const spendPct = Math.min(100, (DEMO_SPEND_USD / DEMO_CAP_USD) * 100);
  const add = () => {
    if (!name.trim()) return;
    addExtraTeammate({ name, role, online });
    setName("");
    setRole("");
    setOnline(true);
  };

  return (
    <>
      <PageHead title="Admin Panel" sub="Team and spend" />
      <div className="flex max-w-4xl flex-col gap-5 p-7">
        <section className="card">
          <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
            <h2 className="font-semibold">Team</h2>
          </div>
          <form
            className="flex flex-wrap items-end gap-3 border-b border-line px-6 py-4"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <label className="flex min-w-40 flex-1 flex-col gap-1">
              <span className="label">Name</span>
              <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="New teammate" aria-label="Member name" />
            </label>
            <label className="flex min-w-40 flex-1 flex-col gap-1">
              <span className="label">Role</span>
              <input className="field" value={role} onChange={(e) => setRole(e.target.value)} placeholder="What they do" aria-label="Member role" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="label">Status</span>
              <select className="field w-36" value={online ? "online" : "offline"} onChange={(e) => setOnline(e.target.value === "online")} aria-label="Member status">
                <option value="online">Online</option>
                <option value="offline">Offline</option>
              </select>
            </label>
            <button className="btn btn-primary" disabled={!name.trim()}>
              Add member
            </button>
          </form>
          <ul className="divide-y divide-line">
            {team.map((t) => (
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
          <h2 className="mb-3 font-semibold">Grok spend</h2>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold tabular-nums">{usd(DEMO_SPEND_USD)}</span>
            <span className="text-[15px] text-ink-3">of {usd(DEMO_CAP_USD)} cap on the shared server</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-hover">
            <div className={`h-full rounded-full ${spendPct > 80 ? "bg-red" : "bg-ink"}`} style={{ width: `${spendPct}%` }} />
          </div>
        </section>
      </div>
    </>
  );
}
