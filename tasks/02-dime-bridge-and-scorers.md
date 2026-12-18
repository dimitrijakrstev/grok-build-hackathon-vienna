# Task 02: Connect real coding agents to the board, and score every run

- **Owner:** Dime (technical lead) · **Agent:** Claude Code or Codex
- **Goal:** a Claude Code (or Codex) run started through the bridge streams every step to the board, asks a question the board can answer, takes follow-ups, gets blocked by factory guardrails, and is scored by three deterministic scorers. Earlier sessions from every tool are importable as view-only runs.
- **Branch / worktree:** `feat/bridge` in `../gbh-bridge`
- **Files you own:** `backend/bridge/` (`run.py`, `backfill.py`, `parsers/`, `redact.py`, `guard_hook.py`, `client.py`), `backend/app/scorers/__init__.py`, `backend/app/scorers/deterministic.py`, `backend/tests/test_bridge*.py`, `backend/tests/test_deterministic*.py`. Touch nothing else.
- **Read first:** `SPEC.md` § 5 "Bridge" and "Scorers", `backend/app/schemas.py`, `GLOSSARY.md`.

## Interface you provide

- CLI: `cd backend && uv run python -m bridge.run --teammate <id> --harness claude-code|codex [--task <task_id>] "<prompt>"`
- CLI: `cd backend && uv run python -m bridge.backfill --teammate <id> --since 12:00 [--dry-run]`
- `app.scorers.score_run(run: Run, events: list[RunEvent]) -> list[ScoreResult]` (async): runs `deterministic.score` and then Jakov's `judge.score` (import-guard it until it lands).
- `bridge.guard_hook`: a Claude Code PreToolUse hook. Reads the tool call JSON on stdin, matches it against `factory/guardrails.yaml` (`{id, tool, pattern, message}`), and exits 2 with the message on a match.

## Interfaces you call

Nikola's HTTP API: `POST /api/runs`, `POST /api/runs/{id}/events`, and `WS /ws/bridge/{run_id}` for `BridgeCommand`s. Server URL from `FACTORY_SERVER_URL`, teammate from `FACTORY_TEAMMATE`.

## Build order

1. **By 14:00, no server needed:** `parsers/claude_code.py`, which turns a Claude Code JSONL line into `RunEvent`s (types: `user` → prompt, `assistant` text/tool_use → assistant/tool_call, `tool_result` → tool_result; `message.usage` → tokens and cost). Plus `redact.py`. Unit-test both on a small redacted fixture you write by hand. Real logs never go into the repo.
2. **By 14:30 (thin path):** `run.py` for Claude Code. First verify the flags with `claude --help` (`-p`, `--input-format stream-json`, `--output-format stream-json`, `--verbose`, `--append-system-prompt`, `--settings`). Stream stdout → events → server. Detect `QUESTION:` / `OPTIONS:` at the end of a turn and emit a `question` event. Write answers and follow-ups from the bridge WS to stdin as user messages. The appended system prompt = the question protocol + `factory/agents/implementation/agent.md`.
3. **By 15:15:** `guard_hook.py` wired in through `--settings` (a temporary settings file with the PreToolUse hook). Blocked calls become `blocked` events. Then `deterministic.py`: `secret_overreach`, `test_tampering`, `edit_loop` per SPEC, each with quoted `Evidence`.
4. **By 16:00:** `backfill.py`: Claude Code (`~/.claude/projects/*/*.jsonl`) and Codex (`~/.codex/sessions/**/*.jsonl`). Keep only sessions whose `cwd` is inside this repo or a worktree of it, started after `--since`. Post them as `mode=backfill, steerable=false`. Then `run.py` for Codex (`codex exec --json`, then `codex exec resume <id> "<text>"`; verify with `codex exec --help`). Grok Build, Antigravity and T3 Code logs only if time allows.

## Check

```bash
cd backend && uv run ruff check . && uv run pytest -q tests/test_bridge*.py tests/test_deterministic*.py
```

Tests must cover: parser output on the fixture; redaction removes an `xai-…` key, a `Bearer …` token and `.env` lines; each deterministic scorer has a passing and a failing case with evidence; question parsing handles `OPTIONS: a | b | c`.

## Done when

The check passes, and live: you start `bridge.run` with a prompt that makes Claude Code ask a question, the question shows on the board, someone answers in another browser, and your agent continues with that answer.

## Budget

The bridge makes no Grok calls. Use cheap prompts for testing (small tasks in a scratch folder), and stop any agent that loops.

## Paste this into your agent

```text
You are building the agent bridge and deterministic scorers for our hackathon project. Read AGENTS.md, SPEC.md (§5 Bridge and Scorers), GLOSSARY.md, backend/app/schemas.py and tasks/02-dime-bridge-and-scorers.md, then follow tasks/02-dime-bridge-and-scorers.md exactly. Work only in the files it lists, and emit only the types in backend/app/schemas.py. Start with step 1 (the Claude Code log parser and redaction), test-first with a small hand-written redacted fixture. Never copy real session logs into the repo. Before using any CLI flag, check it with `claude --help` or `codex exec --help` and tell me what you found. After each step run `cd backend && uv run ruff check . && uv run pytest -q` and show me the output. Commit with Conventional Commits (feat(bridge): …) on branch feat/bridge.
```
