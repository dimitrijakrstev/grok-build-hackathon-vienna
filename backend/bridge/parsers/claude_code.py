"""Claude Code: `--output-format stream-json` lines and `~/.claude/projects/*/*.jsonl` log lines.

Both formats share the message shape, so one parser serves the live bridge and backfill:

- `{"type": "user", "message": {"content": "<str>" | [{"type": "text", ...}]}}` -> `prompt`
- `{"type": "user", "message": {"content": [{"type": "tool_result", ...}]}}` -> `tool_result`
- `{"type": "assistant", "message": {"content": [{"type": "text"}]}}` -> `assistant`
- `{"type": "assistant", "message": {"content": [{"type": "tool_use", "name", "input"}]}}` -> `tool_call`
- `thinking` blocks, `system`, `rate_limit_event`, `attachment`, `file-history-*` and other
  bookkeeping lines -> no events.
"""

from __future__ import annotations

from app.schemas import RunEvent
from bridge.parsers import Usage


def parse_line(line: str, run_id: str, seq_start: int) -> list[RunEvent]:
    """Turn one JSONL line into redacted `RunEvent`s numbered from `seq_start`.

    `ts` comes from the line's `timestamp` when present, otherwise now (UTC). `tool_call` events
    set `tool` (e.g. "Bash", "Edit"), redacted `args` and `files` (paths from `file_path`,
    `path`, `notebook_path`). Malformed or unknown lines return `[]`; never raises on bad input.
    """
    raise NotImplementedError


def parse_usage(line: str) -> Usage | None:
    """Token and cost totals carried by this line, or None.

    - stream-json `{"type": "result"}`: cumulative for the process so far: `total_cost_usd`,
      `usage.input_tokens` (+ cache creation and cache read input tokens) and `usage.output_tokens`.
    - session-log `{"type": "cost-state"}`: `totalCostUSD` and the summed `modelUsage` tokens.
    """
    raise NotImplementedError
