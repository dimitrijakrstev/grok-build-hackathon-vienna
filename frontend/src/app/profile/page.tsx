"use client";

import { useRef, useState, type ReactNode } from "react";
import { Camera, Clock, ExternalLink, Mail, Pencil } from "lucide-react";
import { Avatar, PageHead } from "@/components/ui";
import { useNow } from "@/lib/useFactory";
import {
  STATUS,
  effectiveStatus,
  inWorkingHours,
  resetAvatar,
  updateProfile,
  useProfile,
  type Status,
  type WorkingHours,
} from "@/lib/useProfile";

const DAYS = [
  { d: 1, label: "Mon" },
  { d: 2, label: "Tue" },
  { d: 3, label: "Wed" },
  { d: 4, label: "Thu" },
  { d: 5, label: "Fri" },
  { d: 6, label: "Sat" },
  { d: 0, label: "Sun" },
];

/** Square-crops and shrinks a picked image to 256px so it fits in localStorage. */
function toAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(img.width, img.height);
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      c.getContext("2d")?.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("That file isn't an image we can read."));
    img.src = URL.createObjectURL(file);
  });
}

export default function ProfilePage() {
  const u = useProfile();
  const file = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  return (
    <>
      <PageHead title="Profile" sub="Your account on Imploa Factory" />
      <div className="flex max-w-3xl flex-col gap-5 p-7">
        {/* Photo, name, position */}
        <section className="card flex flex-wrap items-center gap-5 p-6">
          <div className="flex flex-col items-center gap-2">
            <button
              className="group/photo relative rounded-full focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
              onClick={() => file.current?.click()}
              aria-label="Change profile picture"
            >
              <Avatar teammate={u} size={96} />
              <span className="absolute inset-0 grid place-items-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover/photo:opacity-100">
                <Camera size={22} />
              </span>
            </button>
            <input
              ref={file}
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                if (f.size > 8 * 1024 * 1024) return setPhotoError("Pick an image under 8 MB.");
                try {
                  updateProfile({ avatar: await toAvatar(f) });
                  setPhotoError(null);
                } catch (err) {
                  setPhotoError((err as Error).message);
                }
              }}
            />
            <div className="flex gap-3 text-[15px]">
              {u.avatar.startsWith("data:") && (
                <button className="text-ink-3 underline-offset-2 hover:underline" onClick={resetAvatar}>
                  Reset
                </button>
              )}
            </div>
            {photoError && <p className="max-w-40 text-center text-[15px] text-red">{photoError}</p>}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-semibold tracking-tight">{u.name}</h2>
            <EditableText
              label="Position"
              value={u.title}
              onSave={(title) => updateProfile({ title })}
              render={(v) => (
                <p className="text-base text-ink-2">
                  {v} · {u.company}
                </p>
              )}
            />
          </div>
          <a href={u.linkedin} target="_blank" rel="noreferrer" className="btn btn-sm self-start">
            LinkedIn <ExternalLink size={14} />
          </a>
        </section>

        <section className="card">
          <Row icon={<Mail size={18} />} label="Email" value={u.email} />
        </section>

        {/* About me */}
        <section className="card p-6">
          <h3 className="eyebrow mb-2">About me</h3>
          <EditableText
            label="About me"
            multiline
            value={u.bio}
            onSave={(bio) => updateProfile({ bio })}
            render={(v) =>
              v ? (
                <p className="text-base leading-relaxed whitespace-pre-wrap text-ink-2">{v}</p>
              ) : (
                <p className="text-base text-ink-3">Nothing here yet.</p>
              )
            }
          />
        </section>

        <StatusCard />
      </div>
    </>
  );
}

function StatusCard() {
  const u = useProfile();
  const now = useNow(30_000);
  const current = effectiveStatus(u, new Date(now));
  const h = u.hours;
  const setHours = (patch: Partial<WorkingHours>) => updateProfile({ hours: { ...h, ...patch } });
  const daysText = h.days.length === 7 ? "every day" : DAYS.filter((x) => h.days.includes(x.d)).map((x) => x.label).join(", ") || "no days";

  return (
    <section className="card divide-y divide-line">
      <div className="p-6">
        <div className="mb-3 flex items-center gap-2">
          <h3 className="eyebrow flex-1">Status</h3>
          <span className={`flex items-center gap-1.5 text-[15px] font-medium ${STATUS[current].text}`}>
            <span className={`size-2.5 rounded-full ${STATUS[current].dot}`} />
            {STATUS[current].label} now
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(STATUS) as Status[]).map((s) => {
            const on = !h.auto && u.status === s;
            return (
              <button
                key={s}
                onClick={() => updateProfile({ status: s, hours: { ...h, auto: false } })}
                className={`pill border ${on ? "pill-active border-ink" : "border-line"}`}
                aria-pressed={on}
              >
                <span className={`size-2.5 rounded-full ${STATUS[s].dot}`} />
                {STATUS[s].label}
              </button>
            );
          })}
        </div>
        {h.auto && (
          <p className="mt-3 text-[15px] text-ink-3">
            Set automatically from your working hours. Picking a status here turns that off.
          </p>
        )}
      </div>

      <div className="p-6">
        <div className="mb-4 flex items-start gap-3">
          <Clock size={19} className="mt-0.5 text-ink-3" />
          <div className="flex-1">
            <h3 className="font-semibold">Working hours</h3>
            <p className="text-[15px] text-ink-3">
              Online {h.start}–{h.end} on {daysText}, Unavailable otherwise. Uses this computer&apos;s time.
            </p>
          </div>
          <Toggle on={h.auto} onChange={(auto) => setHours({ auto })} label="Set my status automatically" />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="label">Days</span>
            <div className="flex flex-nowrap gap-1">
              {DAYS.map(({ d, label }) => {
                const on = h.days.includes(d);
                return (
                  <button
                    key={d}
                    onClick={() => setHours({ days: on ? h.days.filter((x) => x !== d) : [...h.days, d] })}
                    aria-pressed={on}
                    className={`h-9 w-12 shrink-0 rounded-lg border text-[15px] font-medium transition-colors ${
                      on ? "border-ink bg-ink text-white" : "border-line text-ink-2 hover:bg-hover"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-nowrap items-end gap-5">
            <label className="flex flex-col gap-2">
              <span className="label">From</span>
              <input type="time" className="field h-9 w-40 py-0" value={h.start} onChange={(e) => e.target.value && setHours({ start: e.target.value })} />
            </label>
            <label className="flex flex-col gap-2">
              <span className="label">To</span>
              <input type="time" className="field h-9 w-40 py-0" value={h.end} onChange={(e) => e.target.value && setHours({ end: e.target.value })} />
            </label>
          </div>
        </div>
        {h.auto && (
          <p className="mt-4 text-[15px] text-ink-2">
            {inWorkingHours(h, new Date(now)) ? "You're inside your working hours." : "You're outside your working hours."}
          </p>
        )}
      </div>
    </section>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-ink-2">
      <span className="max-sm:hidden">{label}</span>
      <button
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-green" : "bg-line-strong"}`}
      >
        <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
      </button>
    </label>
  );
}

/** Shows a value with an Edit button; editing swaps in an input with Save and Cancel. */
function EditableText({
  label,
  value,
  onSave,
  render,
  multiline,
}: {
  label: string;
  value: string;
  onSave: (v: string) => void;
  render: (v: string) => ReactNode;
  multiline?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  if (draft === null)
    return (
      <div className="group/edit flex items-start gap-2">
        <div className="min-w-0 flex-1">{render(value)}</div>
        <button className="icon-btn size-8 shrink-0 text-ink-3" onClick={() => setDraft(value)} aria-label={`Edit ${label.toLowerCase()}`} title={`Edit ${label.toLowerCase()}`}>
          <Pencil size={15} />
        </button>
      </div>
    );
  const save = () => {
    onSave(draft.trim());
    setDraft(null);
  };
  return (
    <form
      className="mt-1 flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {multiline ? (
        <textarea autoFocus rows={5} maxLength={1000} className="field resize-y" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={label} />
      ) : (
        <input autoFocus maxLength={80} className="field" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={label} />
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-sm" onClick={() => setDraft(null)}>
          Cancel
        </button>
        <button className="btn btn-primary btn-sm" disabled={!multiline && !draft.trim()}>
          Save
        </button>
      </div>
    </form>
  );
}

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-6 py-4">
      <span className="text-ink-3">{icon}</span>
      <span className="w-28 text-[15px] text-ink-3">{label}</span>
      <span className="min-w-0 flex-1 truncate text-base">{value}</span>
    </div>
  );
}
