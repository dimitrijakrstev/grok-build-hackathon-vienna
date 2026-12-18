"use client";

// Members added in Admin live in this browser, beside the server snapshot.

import { useSyncExternalStore } from "react";
import type { Teammate } from "./contract";

const KEY = "factory.extraTeammates";
const EMPTY: Teammate[] = [];

const listeners = new Set<() => void>();
let cached: Teammate[] | null = null;

function read(): Teammate[] {
  if (cached) return cached;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    cached = Array.isArray(parsed)
      ? parsed.filter((t): t is Teammate => !!t && typeof t === "object" && typeof (t as Teammate).id === "string" && typeof (t as Teammate).name === "string")
      : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(next: Teammate[]) {
  cached = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep the change for this page only */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useExtraTeammates() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function addExtraTeammate(input: { name: string; role: string; online: boolean }) {
  const member: Teammate = {
    id: `local-${Date.now().toString(36)}`,
    name: input.name.trim(),
    role: input.role.trim() || "Teammate",
    online: input.online,
    last_seen: input.online ? new Date().toISOString() : null,
  };
  write([...read(), member]);
}
