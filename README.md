# Software Factory board

Our entry for [Imploa AI's Beyond the Terminal challenge](docs/context/05-BEYOND-THE-TERMINAL-RESEARCH.md) at the [Grok Build Hackathon Vienna, 18 December 2026](docs/research/2026-12-06-event-grok-build-vienna.md).

When a teammate's coding agent stops to ask a question, you can [answer from the board](frontend/src/components/QuestionCard.tsx). The [bridge](backend/bridge/run.py) sends your answer to the agent on its owner's laptop. The [WebSocket](backend/app/routes/sockets.py) updates everyone watching.

## What worked live

In the [18 December rehearsal](docs/deliverables/2026-12-18/runbook.md), a Claude Code run asked which check to run first. We answered through the [API](backend/app/routes/board.py). The agent acknowledged the answer and finished. The [snapshot](backend/app/schemas.py) contained its summary and all five scores.

The [optimizer](backend/app/optimizer/agent.py) proposed two Bash guardrails in [PR #43](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/43). Its [cluster](backend/app/optimizer/cluster.py) contained one run by one teammate. The patch applied in a temporary copy. In a simulation, the [bridge matcher](backend/bridge/guard_hook.py) flagged a read of the public environment template. We did not approve that proposal during the rehearsal.

## What to try

| Action | How it works |
| --- | --- |
| Follow a run | The [board](frontend/src/app/page.tsx) shows live tasks. The [bridge](backend/bridge/run.py) steers Claude Code and Codex. [Backfill](backend/bridge/backfill.py) imports earlier sessions as view only. |
| Leave a sticky note | [Pin a note](frontend/src/components/notes.tsx) to a task, run step or diff line. [Notes and bridge commands](backend/app/schemas.py) are separate. |
| Check a result | [Three checks in code](backend/app/scorers/deterministic.py) look for unsafe actions, test tampering and edit loops. [Two Grok judges](backend/app/scorers/judge.py) check rule adherence and claims of completion. [Deterministic results survive a judge failure](backend/app/scorers/__init__.py). |
| Review a fix | [Self-improvement](frontend/src/app/self-improvement/page.tsx) shows the problem, solution and diff. The [Git integration](backend/app/factory_git.py) opens a PR under `factory/`. Approve & Apply requests a squash merge. The [Claude Code hook](backend/bridge/guard_hook.py) reads [guardrails](factory/guardrails.yaml) from the agent's own checkout. |

## Run the board

Use a trusted network. [The server has no authentication](docs/adr/0001-stack-and-topology.md). The [Grok client](backend/app/grok/client.py) uses the xAI API when `XAI_API_KEY` is set. Otherwise it uses the [signed-in Grok Build CLI on macOS](backend/app/grok/cli_transport.py). [Summaries](backend/app/grok/summarize.py), [judges](backend/app/scorers/judge.py) and the [optimizer](backend/app/optimizer/agent.py) use Grok 4.7. [CLI spend is a list-price estimate](docs/adr/0004-grok-through-the-cli.md).

For the [API](backend/app/main.py) and [board](frontend/README.md) on separate ports, run one command per terminal from the repo root. Open `http://localhost:3000/`.

```bash
cd backend && uv sync && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
cd frontend && pnpm install && pnpm dev --hostname 0.0.0.0
```

With the [single-process launcher in PR #42](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/blob/bd31cfa795b5f0967c60aaac416ffcc6c7a9a94e/scripts/start.sh), run these commands from the repo root in separate terminals. Open `http://localhost:8000/`. Run [preflight](scripts/preflight.py) to check the services. See the [runbook](docs/deliverables/2026-12-18/runbook.md) for the two-process setup, recording and replay.

```bash
./scripts/start.sh --build
./scripts/preflight.py --frontend http://127.0.0.1:8000
```

On an agent laptop, set [`FACTORY_SERVER_URL`](backend/bridge/client.py) to the server's LAN URL. Replace `dime` with your teammate ID. Preview [backfill](backend/bridge/backfill.py) before sending any sessions. Start a [bridged run](backend/bridge/run.py) with a task of your own.

```bash
cd backend
uv run python -m bridge.backfill --teammate dime --since 12:00 --dry-run
uv run python -m bridge.run --teammate dime --harness claude-code "Ask which check to run first."
```

The [redactor](backend/bridge/redact.py) filters known secrets and personal identifiers. Review recordings before sharing them. [Replay Mode](backend/app/replay.py) marks runs as replayed and the [server rejects writes](backend/app/routes/deps.py).

## Project history

Before noon, the repo contained [agent instructions and skills](AGENTS.md), [hooks](.pre-commit-config.yaml), [CI](.github/workflows/ci.yml), [research](docs/research/) and [context notes](docs/context/). The team built the product during the event. See the [commit history](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/commits/main/), [team assignments](tasks/00-START-HERE.md), [spec](SPEC.md) and [demo script](docs/deliverables/2026-12-18/demo-script.md).
