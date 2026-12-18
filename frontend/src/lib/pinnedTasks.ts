"use client";

// Board pins live in this browser. The server contract has no pin field yet, so a
// pinned task stays at the top of its column on this machine only.

import { useSyncExternalStore } from "react";

const KEY = "factory.pinnedTasks";
const EMPTY: string[] = [];

const listeners = new Set<() => void>();
let cached: string[] | null = null;

function read(): string[] {
  if (cached) return cached;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    cached = Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(next: string[]) {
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

export function usePinnedTaskIds() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function isTaskPinned(id: string, pinned = read()) {
  return pinned.includes(id);
}

/** Pin moves the task to the front of the list; unpin restores the usual order. */
export function toggleTaskPin(id: string) {
  const current = read();
  write(current.includes(id) ? current.filter((x) => x !== id) : [id, ...current.filter((x) => x !== id)]);
}
