"use client";

// Who may open each project. Stored in this browser, like the other admin edits.

import { useSyncExternalStore } from "react";
import { DEFAULT_PROJECT } from "./projects";

const KEY = "factory.projectAccess";
const DEFAULT_MEMBERS = ["nikola", "dime", "taskov", "jakov"];

type AccessMap = Record<string, string[]>;

const listeners = new Set<() => void>();
let cache: AccessMap | null = null;

function defaults(): AccessMap {
  return { [DEFAULT_PROJECT.id]: [...DEFAULT_MEMBERS] };
}

function read(): AccessMap {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const next: AccessMap = defaults();
      for (const [projectId, members] of Object.entries(parsed as Record<string, unknown>)) {
        if (Array.isArray(members)) next[projectId] = members.filter((id): id is string => typeof id === "string");
      }
      cache = next;
      return cache;
    }
  } catch {
    /* fall through to the default grants */
  }
  cache = defaults();
  return cache;
}

function write(next: AccessMap) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* keep the change for this page only */
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useProjectAccess() {
  return useSyncExternalStore(subscribe, read, defaults);
}

export function setProjectMember(projectId: string, teammateId: string, allowed: boolean) {
  const current = read();
  const members = new Set(current[projectId] ?? []);
  if (allowed) members.add(teammateId);
  else members.delete(teammateId);
  write({ ...current, [projectId]: [...members] });
}
