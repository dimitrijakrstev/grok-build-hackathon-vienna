"""Render a run's events as compact text for a Grok prompt.

Each line starts with the event id so a judge or the optimizer can quote evidence by id.
Events arrive already redacted by the bridge.
"""

from __future__ import annotations

import json
import re

from app.schemas import Run, RunEvent

LINE_CHARS = 400
GAP = "… [{n} events omitted] …"


def event_body(event: RunEvent) -> str:
    """The text a quote from this event must come from: its text plus its tool input."""
    parts = []
    if event.tool:
        parts.append(event.tool)
    if event.args:
        parts.append(json.dumps(event.args, ensure_ascii=False, default=str))
    if event.text:
        parts.append(event.text)
    return " ".join(parts)


def render_event(event: RunEvent) -> str:
    body = " ".join(event_body(event).split())
    if len(body) > LINE_CHARS:
        body = body[: LINE_CHARS - 1] + "…"
    return f"[{event.id}] {event.kind.value}: {body}"


def render_run(run: Run, events: list[RunEvent], max_chars: int) -> str:
    """Header plus event lines. Over budget, keeps the first prompt and the most recent steps."""
    header = f"run {run.id} · {run.harness.value} · status {run.status.value} · title: {run.title}"
    lines = [render_event(e) for e in sorted(events, key=lambda e: e.seq)]
    budget = max_chars - len(header) - len(GAP) - 20
    if sum(len(line) + 1 for line in lines) <= budget:
        return "\n".join([header, *lines])
    head, tail, used = lines[:1], [], len(lines[0]) + 1 if lines else 0
    for line in reversed(lines[1:]):
        if used + len(line) + 1 > budget:
            break
        tail.append(line)
        used += len(line) + 1
    omitted = len(lines) - len(head) - len(tail)
    return "\n".join([header, *head, GAP.format(n=omitted), *reversed(tail)])


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


def _plain_body(event: RunEvent) -> str:
    """Like event_body, but tool-input values as written, not JSON-escaped."""
    values = [str(v) for v in (event.args or {}).values()]
    return " ".join(p for p in (event.tool, *values, event.text) if p)


def quote_is_real(excerpt: str, event: RunEvent) -> bool:
    """True when the excerpt really appears in the event (whitespace and case ignored).

    The model sees tool input as JSON, but may quote a command with its quotes unescaped, and
    may copy the rendered line's "[<event id>] <kind>:" prefix along with the text.
    """
    needle = _norm(excerpt.strip("…").strip())
    needle = needle.removeprefix(_norm(f"[{event.id}]")).strip()
    needle = needle.removeprefix(f"{event.kind.value}:").strip()
    return bool(needle) and any(needle in _norm(body) for body in (event_body(event), _plain_body(event)))
