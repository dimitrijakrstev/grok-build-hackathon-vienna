"use client";

// The selected project is local to this browser. Existing runs belong to the
// default project; a project you add starts empty until runs are filed there.

import { useSyncExternalStore } from "react";
import type { RunEvent, Snapshot } from "./contract";

export type ProjectIcon = "trophy" | "factory" | "flask" | "replay" | "docs" | "folder" | "rocket" | "globe" | "cpu";

export type Project = { id: string; name: string; icon: ProjectIcon };

export const DEFAULT_PROJECT: Project = {
  id: "cursor-hackathon-vienna",
  name: "Cursor Hackathon Vienna",
  icon: "trophy",
};

/** Built-in projects with no runs yet. Selecting one clears the board until runs are filed there. */
export const EMPTY_PROJECTS: Project[] = [
  { id: "warp-factory", name: "Warp Factory", icon: "factory" },
  { id: "scorer-lab", name: "Scorer Lab", icon: "flask" },
  { id: "replay-sandbox", name: "Replay Sandbox", icon: "replay" },
  { id: "docs-rewrite", name: "Docs Rewrite", icon: "docs" },
];

const EXTRA_ICONS: ProjectIcon[] = ["folder", "rocket", "globe", "cpu"];

export const SEED_PROJECTS: Project[] = [DEFAULT_PROJECT, ...EMPTY_PROJECTS];
const SEED_IDS = new Set(SEED_PROJECTS.map((project) => project.id));

const PROJECTS_KEY = "factory.projects";
const SELECTED_KEY = "factory.project";
const ASSIGN_KEY = "factory.projectRuns";

const listeners = new Set<() => void>();
let projectsCache: Project[] | null = null;
let selectedCache: string | null = null;

function readProjects(): Project[] {
  if (projectsCache) return projectsCache;
  let extra: Project[] = [];
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    if (Array.isArray(parsed)) {
      extra = parsed.flatMap((item, index) => {
        if (!item || typeof item !== "object") return [];
        const row = item as Partial<Project>;
        if (typeof row.id !== "string" || typeof row.name !== "string" || SEED_IDS.has(row.id)) return [];
        const icon = EXTRA_ICONS.includes(row.icon as ProjectIcon) ? (row.icon as ProjectIcon) : EXTRA_ICONS[index % EXTRA_ICONS.length];
        return [{ id: row.id, name: row.name, icon }];
      });
    }
  } catch {
    extra = [];
  }
  projectsCache = [...SEED_PROJECTS, ...extra];
  return projectsCache;
}

function readSelected(): string {
  if (selectedCache) return selectedCache;
  let id = DEFAULT_PROJECT.id;
  try {
    const stored = localStorage.getItem(SELECTED_KEY);
    if (stored && readProjects().some((project) => project.id === stored)) id = stored;
  } catch {
    id = DEFAULT_PROJECT.id;
  }
  selectedCache = id;
  return id;
}

function assignments(): Record<string, string> {
  try {
    const raw = localStorage.getItem(ASSIGN_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function projectIdForRun(runId: string) {
  return assignments()[runId] ?? DEFAULT_PROJECT.id;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useProjects() {
  const projects = useSyncExternalStore(subscribe, readProjects, () => SEED_PROJECTS);
  const selectedId = useSyncExternalStore(subscribe, readSelected, () => DEFAULT_PROJECT.id);
  return {
    projects,
    selectedId,
    selected: projects.find((project) => project.id === selectedId) ?? DEFAULT_PROJECT,
  };
}

export function selectProject(id: string) {
  if (!readProjects().some((project) => project.id === id)) return;
  try {
    localStorage.setItem(SELECTED_KEY, id);
  } catch {
    /* keep the choice for this page only */
  }
  selectedCache = id;
  listeners.forEach((listener) => listener());
}

export function addProject(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  const used = new Set(readProjects().map((item) => item.icon));
  const icon = EXTRA_ICONS.find((item) => !used.has(item)) ?? EXTRA_ICONS[readProjects().length % EXTRA_ICONS.length];
  const project: Project = { id: `project-${Date.now().toString(36)}`, name: trimmed, icon };
  const next = [...readProjects().filter((item) => !SEED_IDS.has(item.id)), project];
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
    localStorage.setItem(SELECTED_KEY, project.id);
  } catch {
    /* keep it for this page only */
  }
  projectsCache = [...SEED_PROJECTS, ...next];
  selectedCache = project.id;
  listeners.forEach((listener) => listener());
}

export function filterSnapshot<T extends Snapshot>(snapshot: T | null, projectId: string): T | null {
  if (!snapshot || projectId === DEFAULT_PROJECT.id) return snapshot;
  const runs = snapshot.runs.filter((run) => projectIdForRun(run.id) === projectId);
  const runIds = new Set(runs.map((run) => run.id));
  const tasks = snapshot.tasks.filter((task) => (task.run_id ? runIds.has(task.run_id) : false));
  const taskIds = new Set(tasks.map((task) => task.id));
  const clusters = snapshot.clusters.filter((cluster) => cluster.run_ids.some((id) => runIds.has(id)));
  const clusterIds = new Set(clusters.map((cluster) => cluster.id));
  return {
    ...snapshot,
    runs,
    tasks,
    questions: snapshot.questions.filter((question) => (question.run_id ? runIds.has(question.run_id) : taskIds.has(question.task_id ?? ""))),
    notes: snapshot.notes.filter((note) => (note.anchor.run_id ? runIds.has(note.anchor.run_id) : taskIds.has(note.anchor.task_id ?? ""))),
    scores: snapshot.scores.filter((score) => runIds.has(score.run_id)),
    clusters,
    proposals: snapshot.proposals.filter((proposal) => clusterIds.has(proposal.cluster_id)),
  };
}

export function filterEvents(events: Record<string, RunEvent[]>, snapshot: Snapshot | null, projectId: string) {
  if (!snapshot || projectId === DEFAULT_PROJECT.id) return events;
  const next: Record<string, RunEvent[]> = {};
  for (const run of snapshot.runs) {
    if (projectIdForRun(run.id) === projectId && events[run.id]) next[run.id] = events[run.id];
  }
  return next;
}
