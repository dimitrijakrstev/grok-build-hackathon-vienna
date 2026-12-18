"""Codex: `codex exec --json` lines and `~/.codex/sessions/**/rollout-*.jsonl[.zst]` log lines.

`codex exec --json` (live bridge):
- `{"type": "thread.started", "thread_id"}` -> no event; see `thread_id`
- `{"type": "item.completed", "item": {"type": "agent_message", "text"}}` -> `assistant`
- `{"type": "item.completed", "item": {"type": "command_execution", "command", "aggregated_output",
  "exit_code"}}` -> `tool_call` (tool "shell") + `tool_result`
- `{"type": "item.completed", "item": {"type": "file_change", ...}}` -> `tool_call` (tool "apply_patch")
- `{"type": "turn.completed", "usage"}` -> no event; see `parse_usage`
- `{"type": "error"}` / `{"type": "turn.failed"}` -> `error`

Session log (backfill): `{"type": "response_item", "payload": {"type": "message" | "function_call" |
"function_call_output" | "custom_tool_call" | ...}}`, `{"type": "session_meta"}`, `{"type": "event_msg"}`.
"""

from __future__ import annotations

from app.schemas import RunEvent
from bridge.parsers import Usage


def parse_line(line: str, run_id: str, seq_start: int) -> list[RunEvent]:
    """Turn one JSONL line (either format above) into redacted `RunEvent`s numbered from `seq_start`.

    Malformed or unknown lines return `[]`; never raises on bad input.
    """
    raise NotImplementedError


def thread_id(line: str) -> str | None:
    """The session id to pass to `codex exec resume`, from a `thread.started` line; else None."""
    raise NotImplementedError


def parse_usage(line: str) -> Usage | None:
    """Tokens from a `turn.completed` line (`input_tokens`, `output_tokens`) or a log `token_count`
    event (`info.total_token_usage`, cumulative). Codex reports no cost, so `cost_usd` is 0.
    """
    raise NotImplementedError
