"use client";

import { useState } from "react";
import { ArrowUp, Check, MessageCircleQuestion } from "lucide-react";
import type { Question } from "@/lib/contract";
import { ago } from "@/lib/format";
import { useFactory, useNow } from "@/lib/useFactory";
import { Spinner, useTeammate } from "./ui";

export function QuestionCard({ question, steerable }: { question: Question; steerable: boolean }) {
  const { answerQuestion, me, setPickerOpen } = useFactory();
  const now = useNow();
  const [text, setText] = useState("");
  const [sending, setSending] = useState<string | null>(null);
  const by = useTeammate(question.answered_by);

  const send = async (answer: string) => {
    if (!answer.trim() || sending) return;
    setSending(answer);
    const ok = await answerQuestion(question, answer.trim());
    setSending(null);
    if (ok) setText("");
  };

  if (question.status === "answered")
    return (
      <div className="rise rounded-2xl border border-line bg-card p-4">
        <div className="mb-1 flex items-center gap-2 text-[15px] text-ink-3">
          <MessageCircleQuestion size={17} /> The agent asked
        </div>
        <p className="text-base text-ink-2">{question.prompt}</p>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-green-bg px-3.5 py-2.5 text-base text-green">
          <Check size={18} className="shrink-0" />
          <span className="min-w-0 flex-1">
            <b className="font-semibold">{question.answer}</b>
            <span className="text-[15px]">
              {" "}
              · answered by {by?.name ?? question.answered_by} {ago(question.answered_at, now)}
            </span>
          </span>
        </div>
      </div>
    );

  return (
    <div className="glow rise rounded-2xl border bg-card p-5">
      <div className="mb-2 flex items-center gap-2 text-[15px] font-semibold text-amber">
        <MessageCircleQuestion size={18} /> Needs input · asked {ago(question.created_at, now)}
      </div>
      <p className="text-lg leading-snug font-medium">{question.prompt}</p>
      {steerable ? (
        <>
          {!me && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-line bg-amber-bg/60 px-3.5 py-2.5 text-[15px] text-ink">
              <span>Pick your teammate before answering so the agent knows who replied.</span>
              <button type="button" className="btn btn-sm border-ink" onClick={() => setPickerOpen(true)}>
                Pick teammate
              </button>
            </div>
          )}
          {question.options.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {question.options.map((o) => (
                <button key={o} className="btn h-11 border-ink px-5 text-base" disabled={!!sending} onClick={() => send(o)}>
                  {sending === o && <Spinner />}
                  {o}
                </button>
              ))}
            </div>
          )}
          <form
            className="mt-3 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
          >
            <input
              className="field h-11"
              placeholder="Or type an answer…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={!!sending}
            />
            <button className="btn btn-primary size-11 px-0" disabled={!text.trim() || !!sending} aria-label="Send answer">
              <ArrowUp size={18} />
            </button>
          </form>
          <p className="mt-2.5 text-[15px] text-ink-3">Your answer goes to the agent and it carries on.</p>
        </>
      ) : (
        <p className="mt-3 text-[15px] text-ink-3">View only: this run can&apos;t be answered from the board.</p>
      )}
    </div>
  );
}
