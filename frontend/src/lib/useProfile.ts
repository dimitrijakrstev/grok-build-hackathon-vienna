"use client";

// The signed-in user's editable profile. No auth or profile API yet, so edits are
// kept in this browser's localStorage on top of the defaults in profile.ts.

import { useSyncExternalStore } from "react";
import { CURRENT_USER } from "./profile";

export type Status = "online" | "busy" | "unavailable";

export interface WorkingHours {
  auto: boolean; // set status from these hours
  days: number[]; // 0 = Sunday … 6 = Saturday
  start: string; // "09:00", local time
  end: string; // "17:00"
}

export interface ProfileEdits {
  title: string;
  bio: string;
  avatar: string; // URL or data URL
  status: Status; // the status chosen by hand
  hours: WorkingHours;
}

const KEY = "factory.profile";
const DEFAULTS: ProfileEdits = {
  title: CURRENT_USER.title,
  bio: CURRENT_USER.about,
  avatar: CURRENT_USER.avatar,
  status: "online",
  hours: { auto: false, days: [1, 2, 3, 4, 5], start: "09:00", end: "17:00" },
};

const listeners = new Set<() => void>();
let cached: ProfileEdits | null = null;

function read(): ProfileEdits {
  if (cached) return cached;
  try {
    const raw = localStorage.getItem(KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<ProfileEdits>) : {};
    cached = { ...DEFAULTS, ...saved, hours: { ...DEFAULTS.hours, ...saved.hours } };
  } catch {
    cached = DEFAULTS;
  }
  return cached;
}

export function updateProfile(patch: Partial<ProfileEdits>) {
  cached = { ...read(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(cached));
  } catch {
    /* storage full or blocked: keep the change for this page only */
  }
  listeners.forEach((l) => l());
}

export function resetAvatar() {
  updateProfile({ avatar: DEFAULTS.avatar });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Inside working hours right now? Handles hours that cross midnight. */
export function inWorkingHours(h: WorkingHours, now = new Date()): boolean {
  const mins = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = h.start.split(":").map(Number);
  const [eh, em] = h.end.split(":").map(Number);
  const start = sh * 60 + sm;
  const end = eh * 60 + em;
  const day = now.getDay();
  if (start <= end) return h.days.includes(day) && mins >= start && mins < end;
  // overnight, e.g. 22:00–06:00: the late part counts for today, the early part for yesterday
  return (h.days.includes(day) && mins >= start) || (h.days.includes((day + 6) % 7) && mins < end);
}

/** The status everyone sees: from working hours when automatic, else the hand-picked one. */
export function effectiveStatus(p: ProfileEdits, now = new Date()): Status {
  if (!p.hours.auto) return p.status;
  return inWorkingHours(p.hours, now) ? "online" : "unavailable";
}

export function useProfile() {
  const edits = useSyncExternalStore(subscribe, read, () => DEFAULTS);
  return { ...CURRENT_USER, ...edits, role: edits.title };
}

export const STATUS: Record<Status, { label: string; dot: string; text: string }> = {
  online: { label: "Online", dot: "bg-green", text: "text-green" },
  busy: { label: "Busy", dot: "bg-red", text: "text-red" },
  unavailable: { label: "Unavailable", dot: "bg-ink-3", text: "text-ink-3" },
};
