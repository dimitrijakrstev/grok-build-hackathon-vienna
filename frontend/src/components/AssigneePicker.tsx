"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import type { Teammate } from "@/lib/contract";
import { Avatar } from "./ui";

/** Searchable multi-select. Chosen people stay as removable chips above the list. */
export function AssigneePicker({
  people,
  value,
  onChange,
}: {
  people: Teammate[];
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const selected = value.map((id) => people.find((p) => p.id === id)).filter((p): p is Teammate => !!p);
  const q = query.trim().toLowerCase();
  const matches = people.filter((p) => !q || p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q));

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  const remove = (id: string) => onChange(value.filter((x) => x !== id));

  return (
    <div
      ref={box}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault(); // close only the dropdown, not the dialog
          setOpen(false);
        }
      }}
    >
      {selected.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {selected.map((p) => (
            <li key={p.id} className="flex h-9 items-center gap-2 rounded-full border border-green/40 bg-green-bg py-0 pr-1.5 pl-1">
              <Avatar teammate={p} size={26} />
              <span className="max-w-40 truncate text-[15px] font-medium">{p.name}</span>
              <button
                type="button"
                className="icon-btn size-7 text-ink-3"
                aria-label={`Remove ${p.name}`}
                title={`Remove ${p.name}`}
                onClick={() => remove(p.id)}
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex h-12 w-full items-center gap-2.5 rounded-xl border px-3 text-left text-base transition-colors ${
          selected.length ? "border-green/40 bg-green-bg" : "border-line-strong bg-card hover:bg-hover"
        } ${open ? "ring-2 ring-ink/10" : ""}`}
      >
        <span className={`min-w-0 flex-1 truncate ${selected.length ? "font-medium" : "text-ink-3"}`}>
          {selected.length === 0
            ? "Choose teammates"
            : selected.length === 1
              ? selected[0].name
              : `${selected.length} teammates`}
        </span>
        {selected.length > 0 && <Check size={18} className="text-green" />}
        <ChevronDown size={18} className={`shrink-0 text-ink-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="card rise absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden shadow-xl">
          <div className="flex items-center gap-2 border-b border-line px-3">
            <Search size={17} className="text-ink-3" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault(); // don't submit the form
                  if (matches[0]) toggle(matches[0].id);
                }
              }}
              placeholder="Search teammates"
              className="h-11 flex-1 bg-transparent text-base outline-none placeholder:text-ink-3"
            />
          </div>
          <ul role="listbox" aria-multiselectable="true" className="max-h-64 overflow-y-auto p-1.5">
            {matches.map((p) => {
              const on = value.includes(p.id);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => toggle(p.id)}
                    className={`flex w-full items-center gap-3 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      on ? "border-green/40 bg-green-bg" : "border-transparent hover:bg-hover"
                    }`}
                  >
                    <Avatar teammate={p} size={30} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{p.name}</span>
                      <span className="block truncate text-[15px] text-ink-3">{p.role}</span>
                    </span>
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-md border ${
                        on ? "border-green bg-green text-white" : "border-line-strong"
                      }`}
                    >
                      {on && <Check size={14} strokeWidth={3} />}
                    </span>
                  </button>
                </li>
              );
            })}
            {matches.length === 0 && <li className="px-3 py-4 text-center text-[15px] text-ink-3">No one matches “{query}”</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
