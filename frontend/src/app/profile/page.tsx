"use client";

import { Building2, ExternalLink, Mail, MapPin } from "lucide-react";
import { Avatar, PageHead } from "@/components/ui";
import { CURRENT_USER } from "@/lib/profile";

export default function ProfilePage() {
  const u = CURRENT_USER;
  return (
    <>
      <PageHead title="Profile" sub="Your account on Imploa Factory" />
      <div className="flex max-w-3xl flex-col gap-5 p-7">
        <section className="card flex flex-wrap items-center gap-5 p-6">
          <Avatar teammate={u} size={88} />
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-semibold tracking-tight">{u.name}</h2>
            <p className="text-base text-ink-2">
              {u.title} · {u.company}
            </p>
          </div>
          <a href={u.linkedin} target="_blank" rel="noreferrer" className="btn btn-sm">
            LinkedIn <ExternalLink size={14} />
          </a>
        </section>

        <section className="card divide-y divide-line">
          <Row icon={<Building2 size={18} />} label="Company" value={u.company} />
          <Row icon={<MapPin size={18} />} label="Location" value={u.location} />
          <Row icon={<Mail size={18} />} label="Email" value={u.email} />
        </section>

        <section className="card p-6">
          <h3 className="eyebrow mb-2">About</h3>
          <p className="text-base leading-relaxed text-ink-2">{u.about}</p>
        </section>
      </div>
    </>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-6 py-4">
      <span className="text-ink-3">{icon}</span>
      <span className="w-28 text-[15px] text-ink-3">{label}</span>
      <span className="min-w-0 flex-1 truncate text-base">{value}</span>
    </div>
  );
}
