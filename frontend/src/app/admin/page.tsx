"use client";

import Link from "next/link";
import { Avatar, PageHead } from "@/components/ui";
import { ago, usd } from "@/lib/format";
import { API_URL, USING_FIXTURES, useFactory, useNow } from "@/lib/useFactory";

// The shared server's Grok spend cap (SPEC §5, GROK_SPEND_CAP_USD default).
const SPEND_CAP_USD = 10;

export default function AdminPage() {
  const { snapshot, connection } = useFactory();
  const now = useNow();
  if (!snapshot) return null;
  const spendPct = Math.min(100, (snapshot.grok_spend_usd / SPEND_CAP_USD) * 100);

  return (
    <>
      <PageHead title="Admin Panel" sub="Team, workspace and spend" />
      <div className="flex max-w-4xl flex-col gap-5 p-7">
        <section className="card">
          <h2 className="border-b border-line px-6 py-4 font-semibold">Team</h2>
          <ul className="divide-y divide-line">
            {snapshot.teammates.map((t) => (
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
            <span className="text-3xl font-semibold tabular-nums">{usd(snapshot.grok_spend_usd)}</span>
            <span className="text-[15px] text-ink-3">of {usd(SPEND_CAP_USD)} cap on the shared server</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-hover">
            <div className={`h-full rounded-full ${spendPct > 80 ? "bg-red" : "bg-ink"}`} style={{ width: `${spendPct}%` }} />
          </div>
        </section>

        <section className="card divide-y divide-line">
          <h2 className="px-6 py-4 font-semibold">Workspace</h2>
          <Row label="Server" value={USING_FIXTURES ? "Not set (dev fixtures)" : API_URL} />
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
    </>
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
