# Software Factory board

## TL;DR

Coding agents run in private terminals, so teammates cannot see what another developer's agent is doing, answer its questions, or prevent the same mistake twice. Software Factory board puts every teammate's Claude Code and Codex run on one shared web board.

- **Watch and steer from any browser.** One FastAPI server on port 8000 streams live agent runs over WebSocket. Any teammate can answer a paused agent's question or send a follow-up, and the bridge delivers that reply to the agent on its owner's laptop.
- **Leave notes for humans only.** Teammates pin sticky notes to tasks, run steps, or diff lines. Notes stay on the server and never enter agent context.
- **Let `grok-4.7` fix repeat failures in code.** Three deterministic checks and two `grok-4.7` judges score every finished run. When failures cluster, a `grok-4.7` optimizer reads `factory/` and opens a real GitHub pull request with a new guardrail rule. Once a human merges that pull request, `guard_hook.py` blocks matching Claude Code tool calls before they run.
- **Try the hosted UI preview.** Open [nmeskovski.github.io/software-factory-board](https://nmeskovski.github.io/software-factory-board/) for a static preview built with sample data. Run `./scripts/start.sh --build` locally for live WebSockets, two-way bridging, and `grok-4.7` calls.

---

A shared web board where a dev team sees every teammate's coding agent live, answers an agent's question from any laptop, pins human-only sticky notes for the developer, and lets `grok-4.7` fix recurring failures with a real PR to [`factory/`](factory/). Built at the [Grok Build Hackathon Vienna (18 Dec 2026)](docs/research/2026-12-06-event-grok-build-vienna.md) for [Imploa AI's Beyond the Terminal challenge](docs/context/05-BEYOND-THE-TERMINAL-RESEARCH.md) as one FastAPI process on `:8000` serving the static [Next.js board](frontend/src/app/page.tsx), [REST API](backend/app/main.py), and [WebSockets](backend/app/routes/sockets.py).

**Quick links:** [Hosted preview (sample data)](https://nmeskovski.github.io/software-factory-board/) · [`llms.txt`](llms.txt) (AI-judge map) · [`SPEC.md`](SPEC.md) · [`demo-script.md`](docs/deliverables/2026-12-18/demo-script.md) · [`judge-qa.md`](docs/deliverables/2026-12-18/judge-qa.md)

![Software Factory board — live teammate agents, status columns, and prevented/needs-input states](docs/deliverables/2026-12-18/assets/hero-board.png)

## What it does

- **See.** [Board](frontend/src/app/page.tsx) (`/`), [Overview](frontend/src/app/dashboard/page.tsx) (`/dashboard`), [Activity](frontend/src/app/runs/page.tsx) (`/runs`), and [Spend & Impact](frontend/src/app/stats/page.tsx) (`/stats`) stream live bridged runs and imported local sessions over WebSocket.
- **Steer.** When a bridged Claude Code or Codex run pauses, anyone answers its [Question card](frontend/src/components/QuestionCard.tsx) or sends a follow-up in the browser; [`bridge/run.py`](backend/bridge/run.py) delivers it to the agent on its owner's laptop.
- **Note.** Teammates pin [sticky notes](frontend/src/components/notes.tsx) to a task, run step, or diff line ([`/runs/detail`](frontend/src/app/runs/detail/page.tsx)). Notes stay in [server state](backend/app/state.py) via [board routes](backend/app/routes/board.py) and never enter agent context.
- **Improve.** [Three deterministic checks](backend/app/scorers/deterministic.py) and [two `grok-4.7` judges](backend/app/scorers/judge.py) score finished runs ([`/scorers`](frontend/src/app/scorers/page.tsx)). The [`grok-4.7` optimizer](backend/app/optimizer/agent.py) diagnoses a failing cluster against [`factory/`](factory/) and [opens a GitHub PR](backend/app/factory_git.py); once merged, [`guard_hook.py`](backend/bridge/guard_hook.py) blocks repeat failures before a Claude Code tool call runs.

## Visual tour

| View | Preview |
| --- | --- |
| **Overview & KPIs** ([`/dashboard`](frontend/src/app/dashboard/page.tsx)) — active agents, decisions waiting, AI spend today, Grok fixes applied. | ![Executive Overview and KPI Dashboard](docs/deliverables/2026-12-18/assets/overview-dashboard.png) |
| **Auto-Fixes & Real PR** ([`/self-improvement`](frontend/src/app/self-improvement/page.tsx)) — `grok-4.7` diagnosis, unified diff, cited runs, one-click PR squash-merge. | ![Grok-4.7 Self-Improvement Proposal, Diff, and Real PR](docs/deliverables/2026-12-18/assets/self-improvement.png) |
| **Playbook & Guardrails (Dark Mode)** ([`/factory`](frontend/src/app/factory/page.tsx)) — live `factory/` rules and `guardrails.yaml` enforced in code. | ![Dark Mode Factory and Guardrails View](docs/deliverables/2026-12-18/assets/dark-mode-factory.png) |

## For judges (Claims Sheet & Rubric Evidence)

| Criterion | Weight | Verified implementation | Evidence |
| --- | --- | --- | --- |
| **Agent capability** | 30% | Two-way Claude Code / Codex bridge, multi-turn `grok-4.7` optimizer with typed tools, real GitHub PR creation & squash-merge ([PR #43](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/43)), code-enforced `PreToolUse` guardrails. | [`bridge/run.py`](backend/bridge/run.py), [`optimizer/agent.py`](backend/app/optimizer/agent.py), [`factory_git.py`](backend/app/factory_git.py), [`guard_hook.py`](backend/bridge/guard_hook.py), [`guardrails.yaml`](factory/guardrails.yaml) |
| **Usefulness & impact** | 25% | Fixes private-terminal blind spots for a real 4-person team using today's Claude Code & Codex sessions, with laptop-side redaction. | [`SPEC.md`](SPEC.md), [`backfill.py`](backend/bridge/backfill.py), [`redact.py`](backend/bridge/redact.py), [`dashboard`](frontend/src/app/dashboard/page.tsx), [`stats`](frontend/src/app/stats/page.tsx) |
| **Use of Grok Build** | 15% | `grok-4.7` writes run summaries, runs both semantic judges, and drives the optimizer through one capped client (`XAI_API_KEY` or sandboxed macOS `grok` CLI). | [`client.py`](backend/app/grok/client.py), [`cli_transport.py`](backend/app/grok/cli_transport.py), [`summarize.py`](backend/app/grok/summarize.py), [ADR 0004](docs/adr/0004-grok-through-the-cli.md) |
| **Creativity** | 15% | Human-only sticky notes anchored to steps or diff lines, a `grok-4.7` loop that PRs the team's own `factory/` rules, and a board built while showing its own build. | [`notes.tsx`](frontend/src/components/notes.tsx), [`self-improvement`](frontend/src/app/self-improvement/page.tsx), [`factory`](frontend/src/app/factory/page.tsx) |
| **Demo & pitch** | 15% | 90s two-laptop demo script, 10 source-linked Q&As, single-command preflight, and explicit LIVE / VIEW ONLY / REPLAY badges everywhere. | [`demo-script.md`](docs/deliverables/2026-12-18/demo-script.md), [`judge-qa.md`](docs/deliverables/2026-12-18/judge-qa.md), [`runbook.md`](docs/deliverables/2026-12-18/runbook.md), [`Shell.tsx`](frontend/src/components/Shell.tsx) |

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

Architecture & contract: [`SPEC.md`](SPEC.md), [ADR 0001](docs/adr/0001-stack-and-topology.md), [ADR 0004](docs/adr/0004-grok-through-the-cli.md), [`GLOSSARY.md`](GLOSSARY.md), [`backend/app/schemas.py`](backend/app/schemas.py).

## What worked live

During the [18 Dec rehearsal](docs/deliverables/2026-12-18/runbook.md), a bridged Claude Code run asked which check to run first; answering via [board routes](backend/app/routes/board.py) resumed the agent, which finished with a `grok-4.7` summary and all five scores in the [snapshot](backend/app/schemas.py).

The [`grok-4.7` optimizer](backend/app/optimizer/agent.py) clustered a real failing run (`cc-2b32f800-aa5c-48cb-9e9e-bd37e03d7e01`) and opened [PR #43 (`fix(factory): block .env access and rm -rf`)](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/43) with `Co-Authored-By: Grok 4.7 <noreply@x.ai>`. After hardening proposal validation against `.env.example` false positives in [PR #44](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/44), we squash-merged PR #43 into `main`. Both Grok-authored Bash rules (`no-env-access`, `no-recursive-delete`) now live in [`factory/guardrails.yaml`](factory/guardrails.yaml), and [`guard_hook.py`](backend/bridge/guard_hook.py) blocks matching Claude Code tool calls in code, marking the run **prevented**.

## Run it

### Single-process server on `:8000`

Copy [`.env.example`](.env.example) to `.env`. Set `XAI_API_KEY` (and optional Langfuse keys) for the xAI API, or leave it unset on macOS with a signed-in `grok` CLI to use [`cli_transport.py`](backend/app/grok/cli_transport.py) inside `sandbox-exec`.

```bash
cp .env.example .env
./scripts/start.sh --build
./scripts/preflight.py --frontend http://127.0.0.1:8000
```

Open `http://<server-ip>:8000/`. With `frontend/out` built, `cd backend && uv sync && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000` runs the same server directly.

### Connect a teammate's laptop

```bash
cd backend && export FACTORY_SERVER_URL=http://<server-ip>:8000
uv run python -m bridge.backfill --teammate <you> --since 12:00 --dry-run
uv run python -m bridge.run --teammate <you> --harness claude-code "<task>"
```

### Stage recording & Replay Mode

State saves to gitignored `data/state.json` and `data/events.jsonl` ([`state.py`](backend/app/state.py)). Record the live stream, verify integrity/privacy offline, and play back read-only via [`replay.py`](backend/app/replay.py) (or restart from [`/admin`](frontend/src/app/admin/page.tsx)):

```bash
FACTORY_RECORD=data/replay/demo.jsonl ./scripts/start.sh
./scripts/preflight.py --check-replay
FACTORY_MODE=replay ./scripts/start.sh
curl -X POST http://127.0.0.1:8000/api/replay/restart
```

### Verification checks

```bash
cd backend && uv run ruff check . && uv run ruff format --check . && uv run pytest -q
cd frontend && pnpm tsc --noEmit && pnpm lint && pnpm build
```

## Honesty notes

- **Real data, redacted on the laptop.** Sessions come from our four teammates building this repo today. [`redact.py`](backend/bridge/redact.py) strips secrets, emails, and home paths before upload. Nothing is seeded or fictional.
- **Replay Mode is strictly labeled & read-only.** [`replay.py`](backend/app/replay.py) marks recorded runs `replay` (`steerable=false`), [`Shell.tsx`](frontend/src/components/Shell.tsx) pins a REPLAY banner on every page, and [`deps.py`](backend/app/routes/deps.py) rejects mutating endpoints with HTTP 409 (only [`POST /api/replay/restart`](backend/app/routes/board.py) works in Replay Mode, and returns 409 live).
- **Guardrails block Claude Code only.** [`guard_hook.py`](backend/bridge/guard_hook.py) is a Claude Code `PreToolUse` hook; Codex is steerable via [`bridge/run.py`](backend/bridge/run.py) but has no pre-tool hook.
- **CLI spend-cap nuance.** Over the xAI API, [`client.py`](backend/app/grok/client.py) enforces `max_output_tokens` and `GROK_SPEND_CAP_USD`. Over the CLI fallback, calls have a 75s timeout and are booked at list-price token estimates ([ADR 0004](docs/adr/0004-grok-through-the-cli.md)).
- **No authentication.** Scoped to a trusted LAN during the hackathon demo ([ADR 0001](docs/adr/0001-stack-and-topology.md)).

## Pre-existing work

Before 12:00 on 18 Dec 2026, only repo setup existed: [`AGENTS.md`](AGENTS.md), `.claude/skills/`, [`.pre-commit-config.yaml`](.pre-commit-config.yaml), [`ci.yml`](.github/workflows/ci.yml), [`docs/research/`](docs/research/), and [`docs/context/`](docs/context/). All product code in `backend/`, `frontend/`, `factory/`, [`scripts/start.sh`](scripts/start.sh), and [`scripts/preflight.py`](scripts/preflight.py) was built during the event ([commit history](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/commits/main/)).

## Team

| Teammate | Role | Owned Surface |
| --- | --- | --- |
| **Nikola M.** | Captain & Server Lead | FastAPI server, state, WebSockets, schemas, Replay Mode, `scripts/start.sh` |
| **Dime** | Bridge & Scorers Lead | Claude Code / Codex bridge, backfill, redaction, deterministic scorers, `guard_hook.py` |
| **Taskov** | Board UI & Demo Lead | Next.js board, Overview, Activity, Auto-Fixes, Playbook, Spend & Impact, demo script |
| **Jakov** | Grok & Factory Lead | `grok-4.7` client & CLI transport, LLM judges, optimizer loop, GitHub PR automation, `factory/` |
