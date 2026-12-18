"use client";

// Extra assignees live in this browser. The server contract still has one
// assignee_id, so the first selected person is sent as that field and the full
// list is kept locally for the board.

import { useSyncExternalStore } from "react";
import type { Task } from "./contract";

const KEY = "factory.taskAssignees";
const EMPTY: Record<string, string[]> = {};

const listeners = new Set<() => void>();
let cached: Record<string, string[]> | null = null;

function read(): Record<string, string[]> {
  if (cached) return cached;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    cached = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, string[]>) : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(next: Record<string, string[]>) {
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

export function useTaskAssignees() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function assigneeIdsFor(task: Task, stored = read()): string[] {
  const extra = stored[task.id];
  if (extra?.length) return extra;
  return task.assignee_id ? [task.assignee_id] : [];
}

export function setTaskAssignees(taskId: string, ids: string[]) {
  const next = { ...read() };
  if (ids.length) next[taskId] = ids;
  else delete next[taskId];
  write(next);
}

export function clearTaskAssignees(taskId: string) {
  if (!(taskId in read())) return;
  const next = { ...read() };
  delete next[taskId];
  write(next);
}
