# Software Factory board

**Beyond the terminal: see every teammate's coding agent, steer it from the browser, and let Grok fix what keeps going wrong.**

Built at the Grok Build Hackathon Vienna (18 Dec 2026) for Imploa AI's "Beyond the Terminal" challenge.

A dev team where everyone runs coding agents in a private terminal has no idea who is doing what, where an agent is stuck, or which mistakes keep repeating. This board fixes that:

- **See:** every teammate's Claude Code and Codex runs on one live board.
- **Steer:** answer an agent's question or send a follow-up from any laptop. The agent continues on its owner's machine.
- **Note:** pin a sticky note for the developer on a task, a run step or a diff line. It never goes into the agent's context.
- **Improve:** scorers judge every run (three in code, two by `grok-4.7`). A Grok-4.7 agent finds the failure that recurs across the team, opens a real PR to `factory/`, and once it's applied the same mistake is **prevented** live.

> Status: in progress during the event. The plan is [`SPEC.md`](SPEC.md).

## For judges

| Criterion | Where to look |
|---|---|
| Agent capability (30%) | Steerable agents through the bridge ([`backend/bridge/`](backend/bridge/)); the Grok-4.7 optimizer agent with tools ([`backend/app/optimizer/`](backend/app/optimizer/)) whose fixes become real PRs ([`backend/app/factory_git.py`](backend/app/factory_git.py)); guardrails enforced in code ([`factory/guardrails.yaml`](factory/guardrails.yaml)) |
| Usefulness & impact (25%) | Imploa's stated pain, shown on our own real sessions from today ([`SPEC.md` § 1](SPEC.md)) |
| Use of Grok Build (15%) | `grok-4.7` judges and optimizer, `grok-4.3` run summaries, all through one capped, Langfuse-traced client ([`backend/app/grok/`](backend/app/grok/)) |
| Creativity (15%) | Sticky notes pinned to a diff line for the human, not the agent; a factory that rewrites its own rules; a board that shows its own build |
| Demo & pitch (15%) | [90-second script](docs/deliverables/2026-12-18/demo-script.md); every screen is labelled LIVE, VIEW ONLY or REPLAY |

## Run it

```bash
cp .env.example .env                       # XAI_API_KEY, LANGFUSE_*, FACTORY_TEAMMATE
cd backend && uv sync && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000   # server
cd frontend && pnpm install && NEXT_PUBLIC_API_URL=http://<server-ip>:8000 pnpm dev   # board on :3000
cd backend && uv run python -m bridge.run --teammate <you> --harness claude-code "<task>"   # a steerable agent
cd backend && uv run python -m bridge.backfill --teammate <you> --since 12:00             # your earlier sessions
```

The server saves its state to `data/` and picks it up again after a restart. Two environment variables cover the stage fallback:

```bash
FACTORY_RECORD=data/replay/demo.jsonl uv run uvicorn app.main:app --host 0.0.0.0   # record the live stream
FACTORY_MODE=replay uv run uvicorn app.main:app --host 0.0.0.0                        # play it back, badged REPLAY
```

Checks: `cd backend && uv run ruff check . && uv run pytest -q` · `cd frontend && pnpm tsc --noEmit && pnpm lint && pnpm build`

## How it works

```text
laptops: bridge wraps claude/codex ──events──▶ FastAPI server ──WS──▶ Next.js board (any laptop)
         backfill reads session logs            scorers · grok · optimizer ──▶ GitHub PR to factory/
```

Details: [`SPEC.md` § 5](SPEC.md) and [ADR 0001](docs/adr/0001-stack-and-topology.md). Vocabulary: [`GLOSSARY.md`](GLOSSARY.md).

## Honesty notes

- The data is our own team's real agent sessions from today, redacted on each laptop before sending ([`backend/bridge/redact.py`](backend/bridge/redact.py)). Nothing is seeded or fictional.
- Replay Mode exists only as a stage fallback and puts a REPLAY badge on every screen. The loader marks every recorded run as a view-only replay, and the server refuses changes ([`backend/app/replay.py`](backend/app/replay.py)).
- Guardrails stop Claude Code only: Codex has no hook that runs before a tool call.
- There is no authentication: it is a LAN demo on our own machines.

## Pre-existing work

Before 12:00 on 18 Dec, only the repo setup existed: agent instructions, skills, hooks, CI and event research, plus the context notes in [`docs/context/`](docs/context/). All product code was written during the event; `git log` shows when.

## Team

Nikola M. (captain, server), Dime (bridge and scorers), Taskov (board UI and demo), Jakov (Grok and factory). How we work with our agents: [`AGENTS.md`](AGENTS.md), [`tasks/`](tasks/).
