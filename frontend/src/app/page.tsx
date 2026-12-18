"use client";

import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { AssigneePicker } from "@/components/AssigneePicker";
import { TaskCard } from "@/components/TaskCard";
import { useCardDrag } from "@/components/useCardDrag";
import { Modal, PageHead } from "@/components/ui";
import type { Task, TaskStatus } from "@/lib/contract";
import { COLUMNS } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";

const COLUMN_DOT: Record<TaskStatus, string> = {
  up_next: "bg-line-strong",
  in_progress: "bg-blue",
  needs_input: "bg-amber",
  done: "bg-green",
};

const COLUMN_EMPTY: Record<TaskStatus, string> = {
  up_next: "Nothing waiting to start",
  in_progress: "No agent is working right now",
  needs_input: "Nothing needs your decision",
  done: "Nothing finished yet",
};

export default function BoardPage() {
  const { snapshot } = useFactory();
  const [creating, setCreating] = useState(false);
  const [pending, setPending] = useState<{ task: Task; to: TaskStatus } | null>(null);
  const onDrop = useCallback((task: Task, to: TaskStatus) => setPending({ task, to }), []);
  const { drag, begin } = useCardDrag(onDrop);
  const overCol = drag?.over ?? null;
  if (!snapshot) return null;

  const tasks = snapshot.tasks;
  const live = snapshot.runs.filter((r) => r.status === "running" || r.status === "needs_input").length;
  const liveRuns = new Set(snapshot.runs.filter((r) => r.mode === "live_bridge").map((r) => r.id));
  const waiting = snapshot.tasks.filter((t) => t.status === "needs_input").length;

  return (
    <>
      <PageHead
        title="Board"
        sub={
          <>
            <span className="tabular-nums">{live}</span> active {live === 1 ? "agent" : "agents"}
            {waiting > 0 && (
              <>
                {" · "}
                <span className="font-semibold text-amber tabular-nums">{waiting} {waiting === 1 ? "needs" : "need"} your decision</span>
              </>
            )}
          </>
        }
      >
        <button className="btn btn-primary" onClick={() => setCreating(true)}>
          <Plus size={17} /> New task
        </button>
      </PageHead>

      <div className="grid min-w-[1060px] grid-cols-4 gap-5 p-6">
        {COLUMNS.map((col) => {
          const list = tasks
            .filter((t) => t.status === col.status)
            .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
          return (
            <section
              key={col.status}
              data-col={col.status}
              className={`flex min-w-0 flex-col gap-3 rounded-2xl p-3 transition-colors ${
                overCol === col.status
                  ? "bg-hover ring-2 ring-ink/15"
                  : col.status === "needs_input" && list.length > 0
                    ? "bg-amber-bg/60 ring-1 ring-amber-line"
                    : "bg-canvas"
              }`}
            >
              <h2 className="flex items-center gap-2 px-1.5 pt-1 text-base font-semibold">
                <span className={`size-2.5 rounded-full ${COLUMN_DOT[col.status]}`} />
                {col.label}
                <span className={`ml-auto tabular-nums ${col.status === "needs_input" && list.length > 0 ? "font-bold text-amber" : "font-normal text-ink-3"}`}>
                  {list.length}
                </span>
              </h2>
              {list.map((t) => (
                drag?.task.id === t.id ? (
                  <div
                    key={t.id}
                    className="shrink-0 rounded-2xl border-2 border-dashed border-line-strong bg-card"
                    style={{ height: drag.height }}
                  />
                ) : (
                  <TaskCard key={t.id} task={t} onPointerDown={t.run_id && liveRuns.has(t.run_id) ? undefined : (e) => begin(e, t)} />
                )
              ))}
              {overCol === col.status && (
                <div className="grid min-h-20 place-items-center rounded-xl border-2 border-dashed border-ink/25 text-[15px] font-medium text-ink-2">
                  Drop to move to {col.label}
                </div>
              )}
              {list.length === 0 && overCol !== col.status && (
                <div className="grid min-h-28 place-items-center rounded-xl border border-dashed border-line-strong px-4 text-center text-[15px] text-ink-3">
                  {COLUMN_EMPTY[col.status]}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {drag && (
        <div
          className="pointer-events-none fixed z-50"
          style={{ left: drag.x - drag.dx, top: drag.y - drag.dy, width: drag.width }}
        >
          <div className="rotate-[1.5deg]">
            <TaskCard task={drag.task} floating />
          </div>
        </div>
      )}
      {creating && <NewTaskDialog onClose={() => setCreating(false)} />}
      {pending && <MoveDialog task={pending.task} to={pending.to} onClose={() => setPending(null)} />}
    </>
  );
}

const LABEL = Object.fromEntries(COLUMNS.map((c) => [c.status, c.label])) as Record<TaskStatus, string>;

function MoveDialog({ task, to, onClose }: { task: Task; to: TaskStatus; onClose: () => void }) {
  const { patchTask } = useFactory();
  return (
    <Modal title="Move task" onClose={onClose}>
      <p className="text-base">
        Move <b>“{task.title}”</b> to <b>{LABEL[to]}</b>?
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn" onClick={onClose}>
          Cancel
        </button>
        <button
          autoFocus
          className="btn btn-primary"
          onClick={() => {
            patchTask(task.id, { status: to });
            onClose();
          }}
        >
          Move to {LABEL[to]}
        </button>
      </div>
    </Modal>
  );
}

function NewTaskDialog({ onClose }: { onClose: () => void }) {
  const { snapshot, createTask } = useFactory();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const submit = async () => {
    if (!title.trim() || sending) return;
    setSending(true);
    const ok = await createTask({ title: title.trim(), description: description.trim(), assignee_id: assignee });
    setSending(false);
    if (ok) onClose();
  };
  return (
    <Modal title="New task" onClose={onClose}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="flex flex-col gap-2">
          <span className="label">Title</span>
          <input autoFocus className="field" placeholder="What should get done?" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="label">Description</span>
          <textarea rows={3} className="field resize-none" placeholder="Optional" value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <div className="flex flex-col gap-2">
          <span className="label">Assign to</span>
          <AssigneePicker people={snapshot?.teammates ?? []} value={assignee} onChange={setAssignee} />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!title.trim() || sending}>
            Create task
          </button>
        </div>
      </form>
    </Modal>
  );
}
