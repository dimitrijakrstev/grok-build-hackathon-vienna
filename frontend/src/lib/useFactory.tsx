"use client";

// The one client store. Holds the Snapshot from /ws, applies every WsMessage upsert
// by id, and exposes the REST actions from SPEC.md section 5. Without
// NEXT_PUBLIC_API_URL it runs on dev fixtures and says so in the UI.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type {
  FactoryFile,
  NewNote,
  Proposal,
  Question,
  RunEvent,
  Snapshot,
  StickyNote,
  Task,
  TaskStatus,
  WsMessage,
} from "./contract";
import { fixtureEvents, fixtureFactory, fixtureSnapshot } from "./fixtures";
import { CURRENT_USER } from "./profile";
import { clearTaskAssignees, setTaskAssignees } from "./taskAssignees";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
export const USING_FIXTURES = API_URL === "";

export type Connection = "fixtures" | "connecting" | "live" | "disconnected";

interface State {
  snapshot: Snapshot | null;
  events: Record<string, RunEvent[]>;
}

type Action =
  | { type: "snapshot"; snapshot: Snapshot }
  | { type: "upsert"; msg: WsMessage }
  | { type: "events"; events: RunEvent[] }
  | { type: "removeTask"; id: string };

const LISTS = {
  task: "tasks",
  run: "runs",
  question: "questions",
  note: "notes",
  score: "scores",
  cluster: "clusters",
  proposal: "proposals",
  presence: "teammates",
} as const;

function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  const i = list.findIndex((x) => x.id === item.id);
  if (i === -1) return [...list, item];
  const next = list.slice();
  next[i] = item;
  return next;
}

function addEvents(map: Record<string, RunEvent[]>, incoming: RunEvent[]) {
  const next = { ...map };
  for (const e of incoming) {
    const list = next[e.run_id] ?? [];
    if (list.some((x) => x.seq === e.seq)) continue; // idempotent on (run_id, seq)
    next[e.run_id] = [...list, e].sort((a, b) => a.seq - b.seq);
  }
  return next;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "snapshot":
      return { ...state, snapshot: action.snapshot };
    case "events":
      return { ...state, events: addEvents(state.events, action.events) };
    case "removeTask":
      if (!state.snapshot) return state;
      return { ...state, snapshot: { ...state.snapshot, tasks: state.snapshot.tasks.filter((t) => t.id !== action.id) } };
    case "upsert": {
      const { msg } = action;
      if (msg.type === "snapshot") return { ...state, snapshot: msg.data as unknown as Snapshot };
      if (msg.type === "event") return { ...state, events: addEvents(state.events, [msg.data as unknown as RunEvent]) };
      if (!state.snapshot) return state;
      if (msg.type === "spend") {
        const usd = Number(msg.data.grok_spend_usd ?? msg.data.usd ?? state.snapshot.grok_spend_usd);
        return { ...state, snapshot: { ...state.snapshot, grok_spend_usd: usd } };
      }
      const key = LISTS[msg.type];
      const list = state.snapshot[key] as { id: string }[];
      return {
        ...state,
        snapshot: { ...state.snapshot, [key]: upsertById(list, msg.data as unknown as { id: string }) },
      };
    }
  }
}

const noop = () => () => {};
/** False during server render, true in the browser. */
export function useIsClient() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

// ---------- toasts ----------

export interface Toast {
  id: number;
  text: string;
  tone: "info" | "error";
}

// ---------- context ----------

interface FactoryApi {
  snapshot: Snapshot | null;
  events: Record<string, RunEvent[]>;
  connection: Connection;
  me: string;
  toasts: Toast[];
  toast: (text: string, tone?: Toast["tone"]) => void;
  createTask: (body: { title: string; description: string; assignee_id: string | null; assignee_ids?: string[] }) => Promise<void>;
  patchTask: (id: string, body: { status?: TaskStatus; assignee_id?: string | null }) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  answerQuestion: (q: Question, answer: string) => Promise<void>;
  followUp: (runId: string, text: string) => Promise<void>;
  addNote: (note: NewNote) => Promise<void>;
  seeNote: (id: string) => Promise<void>;
  runOptimizer: () => Promise<void>;
  applyProposal: (id: string) => Promise<void>;
  loadEvents: (runId: string) => void;
  loadFactory: () => Promise<FactoryFile[]>;
}

const Ctx = createContext<FactoryApi | null>(null);

let localId = 0;
const newId = (p: string) => `${p}-${Date.now().toString(36)}-${(localId++).toString(36)}`;
const nowIso = () => new Date().toISOString();

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(API_URL + path, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} failed (${res.status})`);
  return (await res.json()) as T;
}

export function FactoryProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    snapshot: USING_FIXTURES ? fixtureSnapshot : null,
    events: USING_FIXTURES ? addEvents({}, fixtureEvents) : {},
  });
  const [connection, setConnection] = useState<Connection>(USING_FIXTURES ? "fixtures" : "connecting");
  const [toasts, setToasts] = useState<Toast[]>([]);
  // One signed-in user (mock profile) until there is auth.
  const me: string = CURRENT_USER.id;
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const toast = useCallback((text: string, tone: Toast["tone"] = "info") => {
    const id = ++localId;
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const upsert = useCallback((type: WsMessage["type"], data: object) => {
    dispatch({ type: "upsert", msg: { type, data: data as Record<string, unknown> } });
  }, []);

  // ---- WebSocket: snapshot, upserts, presence heartbeats, reconnect ----
  useEffect(() => {
    if (USING_FIXTURES) return;
    let ws: WebSocket | null = null;
    let closed = false;
    let retry = 0;
    let beat: ReturnType<typeof setInterval> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const open = () => {
      setConnection("connecting");
      // No ?teammate=: the server closes the socket for anyone outside its four teammates,
      // and the signed-in user (the CEO) isn't one of them.
      ws = new WebSocket(`${API_URL.replace(/^http/, "ws")}/ws`);
      ws.onopen = () => {
        retry = 0;
        setConnection("live");
        beat = setInterval(() => ws?.send(JSON.stringify({ type: "heartbeat", teammate: me })), 10_000);
      };
      ws.onmessage = (m) => {
        try {
          const msg = JSON.parse(String(m.data)) as WsMessage;
          dispatch({ type: "upsert", msg });
        } catch {
          /* ignore a frame that isn't JSON */
        }
      };
      ws.onclose = () => {
        clearInterval(beat);
        if (closed) return;
        setConnection("disconnected");
        timer = setTimeout(open, Math.min(5000, 500 * 2 ** retry++));
      };
    };
    open();
    return () => {
      closed = true;
      clearInterval(beat);
      clearTimeout(timer);
      ws?.close();
    };
  }, [me]);

  // Stable so pages can call it from an effect. Not in SPEC §5 yet: the Snapshot
  // carries no events, so a browser that joins late needs this to show earlier steps.
  const loadEvents = useCallback((runId: string) => {
    if (USING_FIXTURES) return;
    call<RunEvent[]>("GET", `/api/runs/${runId}/events`).then(
      (events) => dispatch({ type: "events", events }),
      () => {},
    );
  }, []);

  const loadFactory = useCallback(async () => {
    if (USING_FIXTURES) return fixtureFactory;
    const res = await call<{ files: FactoryFile[] }>("GET", "/api/factory");
    return res.files;
  }, []);

  const fail = useCallback((e: unknown) => toast(e instanceof Error ? e.message : String(e), "error"), [toast]);

  const api = useMemo<FactoryApi>(() => {
    const snap = () => stateRef.current.snapshot;
    const by = () => me;

    return {
      snapshot: state.snapshot,
      events: state.events,
      connection,
      me,
      toasts,
      toast,

      async createTask(body) {
        const assignee_ids = body.assignee_ids ?? (body.assignee_id ? [body.assignee_id] : []);
        const payload = { title: body.title, description: body.description, assignee_id: assignee_ids[0] ?? null };
        if (!USING_FIXTURES) {
          return void (await call<Task>("POST", "/api/tasks", payload).then((t) => {
            upsert("task", t);
            setTaskAssignees(t.id, assignee_ids);
          }, fail));
        }
        const task = {
          id: newId("t"),
          ...payload,
          run_id: null,
          status: "up_next" as const,
          artifacts: [],
          created_at: nowIso(),
          updated_at: nowIso(),
        } satisfies Task;
        upsert("task", task);
        setTaskAssignees(task.id, assignee_ids);
      },

      async patchTask(id, body) {
        if (!USING_FIXTURES) return void (await call<Task>("PATCH", `/api/tasks/${id}`, body).then((t) => upsert("task", t), fail));
        const t = snap()?.tasks.find((x) => x.id === id);
        if (t) upsert("task", { ...t, ...body, updated_at: nowIso() });
      },

      async deleteTask(id) {
        // Not in SPEC §5 yet: the server has no DELETE /api/tasks/{id}, and no WS message
        // for a removed task, so other browsers only drop it on their next snapshot.
        if (!USING_FIXTURES) {
          const res = await fetch(`${API_URL}/api/tasks/${id}`, { method: "DELETE" }).catch(() => null);
          if (!res?.ok) return toast("The server can't delete tasks yet", "error");
        }
        dispatch({ type: "removeTask", id });
        clearTaskAssignees(id);
      },

      async answerQuestion(q, answer) {
        if (!USING_FIXTURES) {
          await call<Question>("POST", `/api/questions/${q.id}/answer`, { answer, by: by() }).then((x) => upsert("question", x), fail);
          return;
        }
        // Fixture mode mimics what the server and bridge would broadcast.
        const s = snap();
        upsert("question", { ...q, status: "answered", answer, answered_by: by(), answered_at: nowIso() });
        const run = s?.runs.find((r) => r.id === q.run_id);
        const task = s?.tasks.find((t) => t.id === q.task_id);
        if (run) upsert("run", { ...run, status: "running" });
        if (task) upsert("task", { ...task, status: "in_progress", updated_at: nowIso() });
        const seq = (stateRef.current.events[q.run_id]?.at(-1)?.seq ?? -1) + 1;
        const base = { run_id: q.run_id, tool: null, args: { by: by() }, files: [], cost_usd: 0 };
        upsert("event", { ...base, id: newId("e"), seq, ts: nowIso(), kind: "answer", text: answer } satisfies RunEvent);
        setTimeout(
          () =>
            upsert("event", {
              ...base,
              args: null,
              id: newId("e"),
              seq: seq + 1,
              ts: nowIso(),
              kind: "assistant",
              text: `Got it: ${answer}. Continuing.`,
            } satisfies RunEvent),
          1200,
        );
      },

      async followUp(runId, text) {
        if (!USING_FIXTURES) {
          await call("POST", `/api/runs/${runId}/follow_up`, { text, by: by() }).then(() => toast("Sent to the agent"), fail);
          return;
        }
        const seq = (stateRef.current.events[runId]?.at(-1)?.seq ?? -1) + 1;
        upsert("event", {
          id: newId("e"),
          run_id: runId,
          seq,
          ts: nowIso(),
          kind: "follow_up",
          text,
          tool: null,
          args: { by: by() },
          files: [],
          cost_usd: 0,
        } satisfies RunEvent);
      },

      async addNote(note) {
        if (!USING_FIXTURES) {
          await call<StickyNote>("POST", "/api/notes", note).then((n) => upsert("note", n), fail);
          return;
        }
        upsert("note", { ...note, id: newId("n"), created_at: nowIso(), seen_at: null } satisfies StickyNote);
      },

      async seeNote(id) {
        if (!USING_FIXTURES) return void (await call<StickyNote>("POST", `/api/notes/${id}/seen`).then((n) => upsert("note", n), fail));
        const n = snap()?.notes.find((x) => x.id === id);
        if (n) upsert("note", { ...n, seen_at: nowIso() });
      },

      async runOptimizer() {
        if (!USING_FIXTURES) return void (await call<Proposal>("POST", "/api/optimizer/run").then((p) => upsert("proposal", p), fail));
        const s = snap();
        const cluster = s?.clusters[0];
        if (!cluster) return toast("No failing runs to group yet");
        const id = newId("p");
        const draft: Proposal = {
          id,
          cluster_id: cluster.id,
          title: "Drafting a fix…",
          problem: "",
          solution: "",
          kind: "agent_md",
          target_file: "factory/agents/implement/agent.md",
          unified_diff: "",
          branch: null,
          pr_number: null,
          pr_url: null,
          status: "drafting",
          grok_cost_usd: 0,
          created_at: nowIso(),
        };
        upsert("proposal", draft);
        setTimeout(() => {
          upsert("proposal", {
            ...draft,
            title: "Read matching skills before editing",
            problem: "Two runs wrote UI and server code without reading the skills that matched the files they touched.",
            solution: "Make step 2 of the implement agent a hard requirement and name the skills folder.",
            unified_diff: [
              "--- a/factory/agents/implement/agent.md",
              "+++ b/factory/agents/implement/agent.md",
              "@@ -6,2 +6,3 @@",
              " 1. Read AGENTS.md and the task file before editing anything.",
              "-2. Read every skill whose description matches the files you touch.",
              "+2. Before the first edit, list .claude/skills/ and read every skill whose",
              "+   description matches the files you touch. Say which ones you read.",
            ].join("\n"),
            branch: `factory/fix-${id}`,
            pr_number: 15,
            pr_url: "https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/15",
            status: "needs_review",
            grok_cost_usd: 0.18,
          } satisfies Proposal);
        }, 2500);
      },

      async applyProposal(id) {
        if (!USING_FIXTURES) return void (await call<Proposal>("POST", `/api/proposals/${id}/apply`).then((p) => upsert("proposal", p), fail));
        const p = snap()?.proposals.find((x) => x.id === id);
        if (p) upsert("proposal", { ...p, status: "applied" });
      },

      loadEvents,

      loadFactory,
    };
  }, [state, connection, me, toasts, toast, upsert, fail, loadEvents, loadFactory]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useFactory() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFactory must be used inside FactoryProvider");
  return v;
}

/** A clock that ticks every 15 s, for relative times. */
export function useNow(every = 15_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(t);
  }, [every]);
  return now;
}
