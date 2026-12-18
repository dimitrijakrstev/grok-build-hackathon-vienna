# Judge Q&A

Ten short answers to likely judge questions, each linked to the file that implements it.

1. **What does Grok do here that deterministic scripts cannot?**
   The three deterministic scorers catch fixed patterns inside a single run ([`deterministic.py`](../../../backend/app/scorers/deterministic.py)). `grok-4.7` judges semantic rule adherence and unearned completion against `AGENTS.md` and `.claude/skills/`, writes plain-English run summaries, and runs a tool-using loop to diagnose a failure cluster and draft a `factory/` patch ([`judge.py`](../../../backend/app/scorers/judge.py), [`summarize.py`](../../../backend/app/grok/summarize.py), [`agent.py`](../../../backend/app/optimizer/agent.py)).

2. **How does the `grok-4.7` CLI fallback work safely without `XAI_API_KEY`?**
   When `XAI_API_KEY` is unset, [`client.py`](../../../backend/app/grok/client.py) falls back to [`cli_transport.py`](../../../backend/app/grok/cli_transport.py), which launches the signed-in macOS `grok` CLI inside `/usr/bin/sandbox-exec` with a Seatbelt profile denying all `$HOME` reads and writes except `$HOME/.grok` and read-only `$HOME/.local`. Each call runs in a fresh empty working directory and `HOME` with a minimal environment, `--max-turns 1`, `--deny` on all built-in tools (`Read`, `Bash`, `Edit`, `Write`, `Grep`, `Glob`, `MCPTool`), and a 75-second process-group timeout ([ADR 0004](../../adr/0004-grok-through-the-cli.md)).

3. **How are secrets and personal data kept off the server and out of git?**
   Every `RunEvent.text` and `RunEvent.args` value passes through [`redact.py`](../../../backend/bridge/redact.py) on the teammate's laptop before HTTP upload, stripping PEM keys, API key prefixes, bearer tokens, secret assignments, personal emails, and `/Users/<name>` or `/home/<name>` home paths. Runtime files stay in gitignored `data/`, and Replay Mode recordings are redacted again when written ([`replay.py`](../../../backend/app/replay.py)).

4. **How is Grok spend capped so an agent loop cannot drain team credits?**
   Every call goes through [`client.py`](../../../backend/app/grok/client.py), which reserves each call's `max_usd` against `GROK_SPEND_CAP_USD` (default `$10`) in a persistent ledger at `data/spend.jsonl`, caps judges at `$0.05` per call and `$3` per session ([`judge.py`](../../../backend/app/scorers/judge.py)), and caps the optimizer at 8 turns and `$0.50` ([`agent.py`](../../../backend/app/optimizer/agent.py)). Over the xAI API `max_output_tokens` bounds each reply directly, while over the CLI fallback the 75-second timeout bounds output and the ledger books list-price token estimates ([ADR 0004](../../adr/0004-grok-through-the-cli.md)).

5. **Which coding-agent harnesses are steerable, and where do guardrails actually block tool calls?**
   The bridge steers both Claude Code and Codex live and imports their earlier local logs as view-only runs ([`run.py`](../../../backend/bridge/run.py), [`backfill.py`](../../../backend/bridge/backfill.py)). Pre-tool guardrails in [`guardrails.yaml`](../../../factory/guardrails.yaml) block tool calls in Claude Code only through [`guard_hook.py`](../../../backend/bridge/guard_hook.py), because Codex CLI has no `PreToolUse` hook.

6. **How do you make sure a model-authored PR cannot modify files outside `factory/`?**
   [`factory_git.py`](../../../backend/app/factory_git.py) rejects any target path outside `factory/`, validates the unified diff both as text and against git's staged tree in a temporary detached worktree, pushes `factory/fix-<id>`, and opens a PR with `gh`. Clicking **Approve & Apply** verifies the PR matches the proposal, requests a squash merge, and refuses to overwrite dirty local files.

7. **How are sticky notes kept out of the agent's context?**
   Sticky notes are stored and broadcast as separate `StickyNote` objects anchored to a task, run step, or diff line and have no route into the bridge WebSocket ([`schemas.py`](../../../backend/app/schemas.py), [`board.py`](../../../backend/app/routes/board.py), [`notes.tsx`](../../../frontend/src/components/notes.tsx)). Only answered Question cards and explicit Follow-ups become `BridgeCommand` messages delivered to the agent ([`sockets.py`](../../../backend/app/routes/sockets.py)).

8. **How can a judge tell if the demo is live or replayed?**
   Starting the server with `FACTORY_MODE=replay` loads `data/replay/demo.jsonl`, rewrites every run to `mode="replay"` and `steerable=false` ([`replay.py`](../../../backend/app/replay.py)), pins a REPLAY banner on every page ([`Shell.tsx`](../../../frontend/src/components/Shell.tsx)), and makes the server reject all writes with HTTP 409 ([`deps.py`](../../../backend/app/routes/deps.py)). Live runs carry LIVE badges and backfilled logs carry VIEW ONLY badges.

9. **What existed in the repo before the hackathon began at 12:00 on 18 December?**
   Before noon on 18 December 2026, only repository setup existed: [`AGENTS.md`](../../../AGENTS.md), `.claude/skills/`, pre-commit and guard hooks ([`.pre-commit-config.yaml`](../../../.pre-commit-config.yaml)), CI ([`ci.yml`](../../../.github/workflows/ci.yml)), event research ([`docs/research/`](../../research/)), and background notes ([`docs/context/`](../../context/)). All product code in `backend/`, `frontend/`, `factory/`, and [`scripts/start.sh`](../../../scripts/start.sh) was written during the event.

10. **Is there authentication, and how does the single-process server handle restarts?**
    There is no authentication because the app is scoped to a trusted LAN demo on our own laptops ([ADR 0001](../../adr/0001-stack-and-topology.md)). One Uvicorn process on `:8000` serves the static Next.js export, REST API, and WebSockets ([`main.py`](../../../backend/app/main.py), [`start.sh`](../../../scripts/start.sh)), persists state atomically to `data/state.json` and `data/events.jsonl` ([`state.py`](../../../backend/app/state.py)), and deduplicates retried bridge events by `(run_id, seq)`.
