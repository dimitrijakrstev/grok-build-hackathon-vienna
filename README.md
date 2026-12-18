# Software Factory board

A shared web board where a dev team sees every teammate's coding agent live, answers an agent's question from any laptop, pins sticky notes for the developer, and lets Grok fix recurring agent failures with a real pull request to [`factory/`](factory/).

Built at the [Grok Build Hackathon Vienna (18 December 2026)](docs/research/2026-12-06-event-grok-build-vienna.md) for [Imploa AI's Beyond the Terminal challenge](docs/context/05-BEYOND-THE-TERMINAL-RESEARCH.md). [`scripts/start.sh`](scripts/start.sh) runs one FastAPI process on port `:8000` that serves the static [Next.js board](frontend/src/app/page.tsx), the [REST API](backend/app/main.py), and the [WebSocket streams](backend/app/routes/sockets.py).

## What it does

- **See.** The [board](frontend/src/app/page.tsx) and [runs view](frontend/src/app/runs/page.tsx) show every teammate's live bridged runs and imported local sessions in one place, updated over WebSocket.
- **Steer.** When a bridged Claude Code or Codex run pauses on a decision, anyone can answer its [Question card](frontend/src/components/QuestionCard.tsx) or send a follow-up from the browser. The [bridge](backend/bridge/run.py) delivers the reply to the agent on its owner's laptop.
- **Note.** Teammates pin [sticky notes](frontend/src/components/notes.tsx) to a task card, run step, or diff line for another developer. Notes stay in [server state](backend/app/state.py) via [board routes](backend/app/routes/board.py) and have no path into the agent's context.
- **Improve.** [Three deterministic checks](backend/app/scorers/deterministic.py) and [two `grok-4.7` judges](backend/app/scorers/judge.py) score every finished run. The [`grok-4.7` optimizer](backend/app/optimizer/agent.py) reads a failing cluster and [`factory/`](factory/), then [opens a real GitHub PR](backend/app/factory_git.py). Once merged, [`guard_hook.py`](backend/bridge/guard_hook.py) enforces new guardrails in code before a Claude Code tool call runs.

## For judges

| Criterion | Weight | What implements it | Where to look |
| --- | --- | --- | --- |
| Agent capability | 30% | Two-way CLI bridge for Claude Code and Codex, multi-turn `grok-4.7` optimizer with typed tools, real GitHub PR creation and squash-merge (merged [PR #43](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/43)), code-enforced `PreToolUse` guardrails. | [`backend/bridge/run.py`](backend/bridge/run.py), [`backend/app/optimizer/agent.py`](backend/app/optimizer/agent.py), [`backend/app/factory_git.py`](backend/app/factory_git.py), [`backend/bridge/guard_hook.py`](backend/bridge/guard_hook.py), [`factory/guardrails.yaml`](factory/guardrails.yaml) |
| Usefulness and impact | 25% | Solves private-terminal blind spots across a real four-person team using today's sessions from Claude Code and Codex, with client-side redaction. | [`SPEC.md`](SPEC.md), [`backend/bridge/backfill.py`](backend/bridge/backfill.py), [`backend/bridge/redact.py`](backend/bridge/redact.py) |
| Use of Grok Build | 15% | `grok-4.7` writes run summaries, runs both LLM judges, and runs the optimizer through one capped client supporting `XAI_API_KEY` or the sandboxed local `grok` Build CLI. | [`backend/app/grok/client.py`](backend/app/grok/client.py), [`backend/app/grok/cli_transport.py`](backend/app/grok/cli_transport.py), [`backend/app/grok/summarize.py`](backend/app/grok/summarize.py), [`docs/adr/0004-grok-through-the-cli.md`](docs/adr/0004-grok-through-the-cli.md) |
| Creativity | 15% | Human-only sticky notes anchored to exact steps or diff lines, a `grok-4.7` optimizer that opens PRs to the team's own `factory/` rules, and a board built while showing its own build. | [`frontend/src/components/notes.tsx`](frontend/src/components/notes.tsx), [`frontend/src/app/self-improvement/page.tsx`](frontend/src/app/self-improvement/page.tsx), [`frontend/src/app/factory/page.tsx`](frontend/src/app/factory/page.tsx) |
| Demo and pitch | 15% | Strict 90-second two-laptop demo script, 10 judge Q&A answers linked to source, and explicit LIVE, VIEW ONLY, and REPLAY badges across the UI. | [`demo-script.md`](docs/deliverables/2026-12-18/demo-script.md), [`judge-qa.md`](docs/deliverables/2026-12-18/judge-qa.md), [`runbook.md`](docs/deliverables/2026-12-18/runbook.md), [`frontend/src/components/Shell.tsx`](frontend/src/components/Shell.tsx) |

## How it works

```mermaid
flowchart LR
    laptops["Teammate laptops (bridge.run / bridge.backfill + redact.py)"] -->|"Redacted events (HTTP)"| server["Single-process FastAPI + Next.js board (:8000, WebSocket + REST)"]
    server -->|"Answers & follow-ups (WS)"| laptops
    server --> scorers["Scorers (3 deterministic + 2 grok-4.7 judges)"]
    scorers -->|"Failing cluster"| optimizer["grok-4.7 Optimizer (tool loop)"]
    optimizer -->|"Unified diff"| pr["Real GitHub PR to factory/"]
    pr -->|"Merged guardrails.yaml"| guard["guard_hook.py prevents repeat failure"]
    guard -->|"Blocks Claude Code tool call"| laptops
```

Architecture decisions: [`SPEC.md`](SPEC.md), [ADR 0001](docs/adr/0001-stack-and-topology.md), [ADR 0004](docs/adr/0004-grok-through-the-cli.md). Shared vocabulary: [`GLOSSARY.md`](GLOSSARY.md).

## What worked live

During the [18 December rehearsal](docs/deliverables/2026-12-18/runbook.md), a bridged Claude Code run asked which check to run first. Answering through the [board API](backend/app/routes/board.py) resumed the agent, which finished and received a summary plus all five scores in the [snapshot](backend/app/schemas.py).

The [`grok-4.7` optimizer](backend/app/optimizer/agent.py) clustered a real failing run (`cc-2b32f800-aa5c-48cb-9e9e-bd37e03d7e01`) and opened [PR #43 (`fix(factory): block .env access and rm -rf`)](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/43) with `Co-Authored-By: Grok 4.7 <noreply@x.ai>`. After we hardened future proposal validation against `.env.example` false positives in [PR #44](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/44), we squash-merged [PR #43](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/43) into `main`. Both Grok-authored Bash guardrails (`no-env-access` and `no-recursive-delete`) now live in [`factory/guardrails.yaml`](factory/guardrails.yaml).

## Run it

### Single-process server on `:8000`

Copy [`.env.example`](.env.example) to `.env` and choose one Grok transport:

- **xAI API.** Set `XAI_API_KEY` in `.env` (plus `LANGFUSE_PUBLIC_KEY` and `LANGFUSE_SECRET_KEY` for Langfuse tracing).
- **Sandboxed Grok Build CLI fallback.** Leave `XAI_API_KEY` unset on a macOS host with a signed-in `grok` CLI. [`client.py`](backend/app/grok/client.py) routes calls through [`cli_transport.py`](backend/app/grok/cli_transport.py) inside macOS `sandbox-exec`.

Start the board, REST API, and WebSockets in one process on `:8000` from the repo root with [`scripts/start.sh`](scripts/start.sh) (builds `frontend/out` when missing or with `--build`), then verify `/api/snapshot`, `/`, `/ws`, `gh` auth, and the replay file with [`scripts/preflight.py`](scripts/preflight.py):

```bash
cp .env.example .env
./scripts/start.sh --build
./scripts/preflight.py --frontend http://127.0.0.1:8000
```

Once `frontend/out` exists, the equivalent direct server command is:

```bash
cd backend && uv sync && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Open `http://<server-ip>:8000/`. For hot-reloading frontend work on a second port (`:3000`), see [`runbook.md`](docs/deliverables/2026-12-18/runbook.md).

### Connect a teammate's laptop

Point [`FACTORY_SERVER_URL`](backend/bridge/client.py) at the server's LAN address, preview local backfill, and start a steerable run:

```bash
cd backend
export FACTORY_SERVER_URL=http://<server-ip>:8000
uv run python -m bridge.backfill --teammate <you> --since 12:00 --dry-run
uv run python -m bridge.run --teammate <you> --harness claude-code "<task>"
```

### Stage recording and Replay Mode

State saves to gitignored `data/state.json` and `data/events.jsonl` so restarts preserve runs ([`backend/app/state.py`](backend/app/state.py)). Record the live WebSocket stream, then verify recording integrity and zero leaked secrets or PII offline with [`scripts/preflight.py --check-replay`](scripts/preflight.py). In Replay Mode, [`POST /api/replay/restart`](backend/app/routes/board.py) resets every connected board and restarts playback from `t=0` on demand ([`backend/app/replay.py`](backend/app/replay.py)):

```bash
FACTORY_RECORD=data/replay/demo.jsonl ./scripts/start.sh   # record the live WebSocket stream
./scripts/preflight.py --check-replay                      # verify replay integrity and zero leaked secrets or PII
FACTORY_MODE=replay ./scripts/start.sh                     # play back read-only, badged REPLAY
curl -X POST http://127.0.0.1:8000/api/replay/restart      # reset connected boards and restart playback from t=0
```

### Verification checks

```bash
cd backend && uv run ruff check . && uv run ruff format --check . && uv run pytest -q
cd frontend && pnpm tsc --noEmit && pnpm lint && pnpm build
```

## Honesty notes

- **Real data, redacted on the laptop.** Sessions come from our four teammates building this repo today. [`backend/bridge/redact.py`](backend/bridge/redact.py) strips secrets, emails, and home paths before anything leaves the laptop. Nothing is seeded or fictional.
- **Replay Mode is strictly labeled and read-only.** [`backend/app/replay.py`](backend/app/replay.py) marks every recorded run as `replay` with `steerable=false`, [`Shell.tsx`](frontend/src/components/Shell.tsx) pins a REPLAY banner on every page, and [`deps.py`](backend/app/routes/deps.py) rejects state-changing endpoints with HTTP 409. [`POST /api/replay/restart`](backend/app/routes/board.py) is the only write endpoint enabled in Replay Mode to reset playback on demand, and it returns HTTP 409 in live mode.
- **Guardrails block Claude Code only.** [`backend/bridge/guard_hook.py`](backend/bridge/guard_hook.py) runs as a Claude Code `PreToolUse` hook. Codex is steerable via [`backend/bridge/run.py`](backend/bridge/run.py), but Codex CLI has no pre-tool hook.
- **CLI spend cap nuance.** Over the xAI API, [`client.py`](backend/app/grok/client.py) enforces both `max_output_tokens` and `GROK_SPEND_CAP_USD`. Over the Grok Build CLI fallback, the CLI has no `max_output_tokens` flag, so each call is bounded by a 75-second timeout and booked at list-price token estimates ([ADR 0004](docs/adr/0004-grok-through-the-cli.md)).
- **No authentication.** The server assumes a trusted LAN during the hackathon demo ([ADR 0001](docs/adr/0001-stack-and-topology.md)).

## Pre-existing work

Before 12:00 on 18 December 2026, only repository setup existed: agent rules ([`AGENTS.md`](AGENTS.md)), skills, pre-commit and guard hooks ([`.pre-commit-config.yaml`](.pre-commit-config.yaml)), CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), event research ([`docs/research/`](docs/research/)), and context notes ([`docs/context/`](docs/context/)). Every line of product code in `backend/`, `frontend/`, `factory/`, [`scripts/start.sh`](scripts/start.sh), and [`scripts/preflight.py`](scripts/preflight.py) was built during the event. See the [commit history](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/commits/main/).

## Team

Nikola M. (captain, server), Dime (bridge and scorers), Taskov (board UI and demo), Jakov (Grok and factory). Team workflow and file ownership: [`AGENTS.md`](AGENTS.md), [`tasks/00-START-HERE.md`](tasks/00-START-HERE.md).
