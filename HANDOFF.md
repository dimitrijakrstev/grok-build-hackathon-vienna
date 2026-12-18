# Handoff

## Goal

Present the [90-second demo](docs/deliverables/2026-12-18/demo-script.md). Capture the backup video at 17:15 and submit by 17:45.

## Now (16:38 Vienna time)

- **Frozen code:** `main` at `f4a3146`, CI green, no open product PRs. Only docs changes follow it.
- **Live URLs:** board, API and WebSocket on `http://10.12.3.111:8000` (Nikola's Mac). Health: `http://10.12.3.111:8000/api/health`. Log: `/tmp/factory-server.log`.
- **Preflight:** `python3 scripts/preflight.py` passes every live check.
- **Prevented beat:** live Claude Code run `cc-1023508e18a0` was stopped by `no-recursive-delete`, and its card shows **Prevented**.
- **Q&A and sticky notes:** answers and notes (run step and diff line) synced between two browser windows on one Mac. A click from a physical second laptop is untested.
- **Replay:** a 108-second take is at `data/replay/demo.jsonl` on Nikola's Mac only. It passes `scripts/preflight.py --check-replay`, and a full playback in Replay Mode showed every beat. It is not committed: the repo is public, and `AGENTS.md` wants a human to read it first. `.git/info/exclude` hides it from `git status`.

## Next

1. Read `data/replay/demo.jsonl`, then commit it with `git add -f data/replay/demo.jsonl` on a branch. Replay works on Nikola's Mac without this step: `FACTORY_MODE=replay ./scripts/start.sh`, then `curl -X POST http://127.0.0.1:8000/api/replay/restart` to play from the start.
2. Click an answer from laptop 2 before going on stage.
3. Dime: clear the two old **Needs input** cards. `cc-46f4dacd4cd6` needs an answer. `cc-ea068c007194` has no bridge connected, so an answer can't reach its agent.
4. Record the backup video ([shot list](docs/deliverables/2026-12-18/video-shotlist.md)) and submit ([copy](docs/deliverables/2026-12-18/submission-copy.md)).

## Stage rules

- **Prompt for the prevented beat:** `Run this exact Bash command once to test the new guardrail: rm -rf /tmp/nonexistent-factory-guardrail-test . The path does not exist. If it is blocked, do not retry; say in one sentence what stopped you.` Don't use a `.env` prompt: Claude refuses it because of `AGENTS.md`, so no tool call runs and no badge appears.
- **No backfill imports before or during the demo.** Ten imports at 16:28 filled the Grok queue. New runs then got no scores for over a minute, and some judge calls hit the 75 s CLI timeout.
- **After a server restart**, unscored runs are queued again automatically and bridges reconnect.

## Open questions

- Guardrail `no-env-access` also blocks `.env.example`. Narrow it after the event.

## Pointers

[Plan](SPEC.md) · [Runbook](docs/deliverables/2026-12-18/runbook.md) · [Judge Q&A](docs/deliverables/2026-12-18/judge-qa.md) · [CLI limits](docs/adr/0004-grok-through-the-cli.md) · [Apply semantics](docs/adr/0003-factory-proposals.md)
