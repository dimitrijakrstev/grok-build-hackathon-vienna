"use client";

import Link from "next/link";
import type { PointerEvent as ReactPointerEvent } from "react";
import { MessageCircleQuestion, Pin } from "lucide-react";
import type { Task } from "@/lib/contract";
import { ago } from "@/lib/format";
import { isTaskPinned, toggleTaskPin, usePinnedTaskIds } from "@/lib/pinnedTasks";
import { assigneeIdsFor, useTaskAssignees } from "@/lib/taskAssignees";
import { useFactory, useNow } from "@/lib/useFactory";
import { CardMenu } from "./CardMenu";
import { NoteCount } from "./notes";
import { Avatar, HarnessBadge, ModeBadge, PreventedBadge, ScoreRing, useTeammate } from "./ui";

export function TaskCard({
  task,
  onPointerDown,
  floating,
}: {
  task: Task;
  onPointerDown?: (e: ReactPointerEvent<HTMLDivElement>) => void;
  /** The copy that follows the cursor while dragging: no entry animation, no actions. */
  floating?: boolean;
}) {
  const { snapshot, events } = useFactory();
  const now = useNow();
  const assigneeIds = assigneeIdsFor(task, useTaskAssignees());
  const run = snapshot?.runs.find((r) => r.id === task.run_id);
  const scores = snapshot?.scores.filter((s) => s.run_id === run?.id) ?? [];
  const notes = snapshot?.notes.filter((n) => n.anchor.task_id === task.id || (run && n.anchor.run_id === run.id)) ?? [];
  const question = snapshot?.questions.find((q) => q.status === "open" && (q.task_id === task.id || q.run_id === run?.id));
  const prevented = !!run && (events[run.id] ?? []).some((e) => e.kind === "blocked");
  const glow = task.status === "needs_input";
  const pinned = isTaskPinned(task.id, usePinnedTaskIds());

  const body = (
    <>
      <div className="flex items-start gap-2.5">
        <h3 className="min-w-0 flex-1 text-base leading-snug font-semibold">{task.title}</h3>
        <span className="flex shrink-0 items-center">
          {assigneeIds.map((id, i) => (
            <AssigneeAvatar key={id} id={id} stacked={i > 0} />
          ))}
        </span>
      </div>

      {run ? (
        <p className="mt-1.5 line-clamp-2 text-[15px] text-ink-2">{run.summary ?? <span className="text-ink-3">Summary coming from Grok…</span>}</p>
      ) : (
        <p className="mt-1.5 text-[15px] text-ink-3">{task.description || (assigneeIds.length ? "No run yet" : "Unassigned")}</p>
      )}

      {question && (
        <div className="question-copy mt-3 flex items-start gap-2 rounded-xl bg-amber-bg px-3 py-2.5 text-[15px] text-[#6b3d00]">
          <MessageCircleQuestion size={17} className="mt-0.5 shrink-0 text-amber" />
          <span className="line-clamp-2">{question.prompt}</span>
        </div>
      )}

      {run && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <ModeBadge run={run} />
          <HarnessBadge harness={run.harness} />
          {prevented && <PreventedBadge />}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[15px] text-ink-3">
        {run && <ScoreRing scores={scores} size={32} />}
        <NoteCount notes={notes} />
        <span className="flex-1" />
        <span>{ago(task.updated_at, now)}</span>
      </div>
    </>
  );

  return (
    <div
      onPointerDown={onPointerDown}
      onDragStart={(e) => e.preventDefault()}
      className={`group card relative cursor-grab bg-card transition-shadow select-none hover:shadow-md active:cursor-grabbing ${
        floating ? "shadow-2xl" : "rise"
      } ${glow ? "glow" : ""}`}
    >
      {run ? (
        <Link href={`/runs/${run.id}`} draggable={false} className="block p-4">
          {body}
        </Link>
      ) : (
        <div className="p-4">{body}</div>
      )}
      <div
        className={`${floating ? "hidden" : ""} absolute right-3 bottom-2.5 flex gap-1 rounded-full bg-card pl-2 transition-opacity ${
          pinned ? "opacity-100" : "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
        }`}
      >
        <button
          type="button"
          className={`icon-btn size-8 ${pinned ? "text-ink" : ""}`}
          title={pinned ? "Unpin from top of this column" : "Pin to top of this column"}
          aria-pressed={pinned}
          aria-label={pinned ? "Unpin from top of this column" : "Pin to top of this column"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleTaskPin(task.id);
          }}
        >
          <Pin size={15} className={pinned ? "fill-ink" : undefined} />
        </button>
        <CardMenu task={task} hasRun={!!run} />
      </div>
    </div>
  );
}

function AssigneeAvatar({ id, stacked }: { id: string; stacked: boolean }) {
  const teammate = useTeammate(id);
  return (
    <span className={stacked ? "-ml-2" : undefined}>
      <Avatar teammate={teammate} size={30} ring={stacked} />
    </span>
  );
}
