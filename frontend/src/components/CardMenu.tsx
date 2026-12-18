"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, Trash2 } from "lucide-react";
import type { Task } from "@/lib/contract";
import { COLUMNS } from "@/lib/format";
import { useFactory } from "@/lib/useFactory";
import { Modal } from "./ui";

const EDGE = 8; // keep this far from the window edges
const GAP = 6; // between the button and the menu

/**
 * The "…" menu on a task card. It renders on <body> and is placed next to its button,
 * below it when there's room and above it when not, so it never runs off screen.
 */
export function CardMenu({ task, hasRun }: { task: Task; hasRun: boolean }) {
  const { patchTask, deleteTask } = useFactory();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement | null>(null);

  // Place the menu against the button once it's in the DOM and measurable.
  const place = (el: HTMLDivElement | null) => {
    menu.current = el;
    const b = button.current?.getBoundingClientRect();
    if (!el || !b) return;
    const m = el.getBoundingClientRect();
    const below = b.bottom + GAP;
    const top = below + m.height <= window.innerHeight - EDGE ? below : Math.max(EDGE, b.top - GAP - m.height);
    const left = Math.min(Math.max(EDGE, b.right - m.width), window.innerWidth - m.width - EDGE);
    el.style.top = `${top}px`;
    el.style.left = `${left}px`;
    el.style.visibility = "visible";
  };

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      const t = e.target as Node;
      if (menu.current?.contains(t) || button.current?.contains(t)) return;
      setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const shut = () => setOpen(false); // a fixed menu would drift away from its card
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    window.addEventListener("resize", shut);
    window.addEventListener("scroll", shut, true);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("resize", shut);
      window.removeEventListener("scroll", shut, true);
    };
  }, [open]);

  const item = "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[15px]";

  return (
    <>
      <button
        ref={button}
        className="icon-btn size-8 bg-card"
        title="Move or delete"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
      >
        <MoreHorizontal size={16} />
      </button>

      {open &&
        createPortal(
          <div ref={place} role="menu" className="card fixed z-50 w-60 p-1.5 font-sans text-ink shadow-xl" style={{ visibility: "hidden" }}>
            <p className="px-3 py-1.5 text-[15px] text-ink-3">Move to</p>
            {COLUMNS.filter((c) => c.status !== task.status).map((c) => (
              <button
                key={c.status}
                role="menuitem"
                className={`${item} hover:bg-hover`}
                onClick={() => {
                  patchTask(task.id, { status: c.status });
                  setOpen(false);
                }}
              >
                {c.label}
              </button>
            ))}
            <div className="mt-1 border-t border-line pt-1">
              <button
                role="menuitem"
                className={`${item} font-medium text-red hover:bg-red-bg`}
                onClick={() => {
                  setOpen(false);
                  setConfirm(true);
                }}
              >
                <Trash2 size={17} /> Delete task
              </button>
            </div>
          </div>,
          document.body,
        )}

      {confirm && (
        <Modal title="Delete task" onClose={() => setConfirm(false)}>
          <p className="text-base">
            Are you sure you want to delete <b>“{task.title}”</b>? This can&apos;t be undone.
          </p>
          {hasRun && <p className="mt-2 text-[15px] text-ink-3">Its agent run stays in Runs.</p>}
          <div className="mt-6 flex justify-end gap-2">
            <button className="btn" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button
              autoFocus
              className="btn border-red bg-red text-white hover:bg-[#991b1b]"
              onClick={() => {
                deleteTask(task.id);
                setConfirm(false);
              }}
            >
              <Trash2 size={16} /> Delete task
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
