"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { TaskCard } from "@/components/TaskCard";
import { Avatar, Modal, PageHead } from "@/components/ui";
import type { TaskStatus } from "@/lib/contract";
import { COLUMNS } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";

const COLUMN_DOT: Record<TaskStatus, string> = {
  up_next: "bg-line-strong",
  in_progress: "bg-ink",
  needs_input: "bg-amber",
  done: "bg-green",
};

const COLUMN_EMPTY: Record<TaskStatus, string> = {
  up_next: "Nothing queued",
  in_progress: "No agent is working right now",
  needs_input: "No agent is waiting on a human",
  done: "Nothing finished yet",
};

export default function BoardPage() {
  const { snapshot } = useFactory();
  const [creating, setCreating] = useState(false);
  if (!snapshot) return null;

  const tasks = snapshot.tasks;
  const live = snapshot.runs.filter((r) => r.status === "running" || r.status === "needs_input").length;
  const waiting = snapshot.tasks.filter((t) => t.status === "needs_input").length;

  return (
    <>
      <PageHead
        title="Board"
        sub={
          <>
            {live} {live === 1 ? "agent" : "agents"} working
            {waiting > 0 && (
              <>
                {" · "}
                <span className="font-medium text-amber">{waiting} waiting on a human</span>
              </>
            )}
          </>
        }
      >
        <button className="btn btn-primary" onClick={() => setCreating(true)}>
          <Plus size={17} /> New task
        </button>
      </PageHead>

      <div className="grid min-w-[1000px] grid-cols-4 gap-4 p-5">
        {COLUMNS.map((col) => {
          const list = tasks
            .filter((t) => t.status === col.status)
            .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
          return (
            <section key={col.status} className="flex min-w-0 flex-col gap-3 rounded-2xl bg-canvas p-2.5">
              <h2 className="flex items-center gap-2 px-1.5 pt-1 text-base font-semibold">
                <span className={`size-2.5 rounded-full ${COLUMN_DOT[col.status]}`} />
                {col.label}
                <span className="font-normal text-ink-3">{list.length}</span>
              </h2>
              {list.map((t) => (
                <TaskCard key={t.id} task={t} />
              ))}
              {list.length === 0 && (
                <div className="grid min-h-28 place-items-center rounded-xl border border-dashed border-line-strong px-4 text-center text-[15px] text-ink-3">
                  {COLUMN_EMPTY[col.status]}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {creating && <NewTaskDialog onClose={() => setCreating(false)} />}
    </>
  );
}

function NewTaskDialog({ onClose }: { onClose: () => void }) {
  const { snapshot, createTask } = useFactory();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState<string | null>(null);
  const submit = async () => {
    if (!title.trim()) return;
    await createTask({ title: title.trim(), description: description.trim(), assignee_id: assignee });
    onClose();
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
          <div className="flex flex-wrap gap-2">
            {snapshot?.teammates.map((t) => (
              <button
                type="button"
                key={t.id}
                className={`pill border border-line pl-1.5 ${assignee === t.id ? "pill-active border-ink" : ""}`}
                onClick={() => setAssignee(assignee === t.id ? null : t.id)}
              >
                <Avatar teammate={t} size={26} />
                {t.name}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!title.trim()}>
            Create task
          </button>
        </div>
      </form>
    </Modal>
  );
}
