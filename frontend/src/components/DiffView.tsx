"use client";

import type { StickyNote } from "@/lib/contract";
import { NoteCard, PinNoteButton } from "./notes";

interface Line {
  text: string;
  type: "add" | "del" | "ctx" | "hunk" | "meta";
  oldNo: number | null;
  newNo: number | null;
}

function parse(diff: string): Line[] {
  const out: Line[] = [];
  let o = 0;
  let n = 0;
  for (const text of diff.split("\n")) {
    const h = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(text);
    if (h) {
      o = Number(h[1]);
      n = Number(h[2]);
      out.push({ text, type: "hunk", oldNo: null, newNo: null });
    } else if (text.startsWith("+++") || text.startsWith("---")) {
      out.push({ text, type: "meta", oldNo: null, newNo: null });
    } else if (text.startsWith("+")) {
      out.push({ text, type: "add", oldNo: null, newNo: n++ });
    } else if (text.startsWith("-")) {
      out.push({ text, type: "del", oldNo: o++, newNo: null });
    } else {
      out.push({ text, type: "ctx", oldNo: o++, newNo: n++ });
    }
  }
  return out;
}

const ROW: Record<Line["type"], string> = {
  add: "bg-green-bg text-[#14532d]",
  del: "bg-red-bg text-[#7f1d1d]",
  ctx: "text-ink-2",
  hunk: "bg-hover text-ink-3",
  meta: "text-ink-3",
};

export function DiffView({
  diff,
  file,
  prUrl,
  notes,
  defaultFor,
}: {
  diff: string;
  file: string;
  prUrl: string | null;
  notes: StickyNote[];
  defaultFor?: string | null;
}) {
  const lines = parse(diff).filter((l) => l.type !== "meta");
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="flex items-center gap-2 border-b border-line bg-canvas px-4 py-2 font-mono text-[15px] text-ink-2">{file}</div>
      <div className="overflow-x-auto font-mono text-[15px] leading-7">
        {lines.map((l, i) => {
          const line = l.newNo; // a note is pinned to the new file, so removed lines take none
          const pinned = line ? notes.filter((n) => n.anchor.kind === "diff_line" && n.anchor.file === file && n.anchor.line === line) : [];
          return (
            <div key={i}>
              <div className={`group/line flex min-w-max items-center ${ROW[l.type]}`}>
                <span className="w-11 shrink-0 pr-2 text-right text-ink-3 select-none">{l.oldNo ?? ""}</span>
                <span className="w-11 shrink-0 pr-3 text-right text-ink-3 select-none">{l.newNo ?? ""}</span>
                <span className="flex-1 pr-4 whitespace-pre">{l.text || " "}</span>
                <span className="sticky right-0 w-10 shrink-0 opacity-0 transition-opacity group-hover/line:opacity-100 focus-within:opacity-100">
                  {line && l.type !== "hunk" && (
                    <PinNoteButton
                      compact
                      anchor={{ kind: "diff_line", file, line, pr_url: prUrl }}
                      defaultFor={defaultFor}
                      where={`${file.split("/").pop()}:${line}`}
                    />
                  )}
                </span>
              </div>
              {pinned.length > 0 && (
                <div className="flex flex-col gap-2 border-y border-line bg-card px-4 py-3 font-sans">
                  {pinned.map((n) => (
                    <NoteCard key={n.id} note={n} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
