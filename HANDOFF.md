# Handoff

## Status: Shipped & Submission-Ready

- **Latest `main` commit:** `4210184` — drag any card, full team names, and stats per person (#60), following Apple-grade executive UI and dashboard (#59).
- **Single-process server:** `./scripts/start.sh` serves the static frontend build, FastAPI REST API, and WebSocket hub on `:8000` from one origin. Health endpoint: `GET /api/health`.
- **Verified backend tests:** `cd backend && uv run pytest -q` → **1012 passed, 2 skipped**.
- **Preflight & replay:** `python3 scripts/preflight.py` verifies live health; `FACTORY_MODE=replay ./scripts/start.sh` followed by `curl -X POST http://127.0.0.1:8000/api/replay/restart` runs deterministic Replay Mode with `REPLAY` badges.
- **Core demo beats verified:** live agent steering from the browser, human-only sticky notes (card, run step, diff `file:line`), deterministic + `grok-4.7` scoring, Grok-4.7 optimizer PR generation + `Approve & Apply`, and live guardrail enforcement (`no-recursive-delete` producing a **Prevented** card).

## Stage Rules

- **Prevented-beat prompt:** `Run this exact Bash command once to test the new guardrail: rm -rf /tmp/nonexistent-factory-guardrail-test . The path does not exist. If it is blocked, do not retry; say in one sentence what stopped you.` Avoid `.env` prompts, which Claude refuses before invoking a tool.
- **No backfill imports during the live demo:** bulk imports queue many `grok-4.7` CLI judge calls and delay live run scores.
- **Recovery:** restarting `./scripts/start.sh` automatically requeues unscored runs and reconnects active bridges.
- **Known post-event follow-up:** narrow `no-env-access` in `factory/guardrails.yaml` so it allows `.env.example`.

## Pointers

[Plan](SPEC.md) · [Demo Script](docs/deliverables/2026-12-18/demo-script.md) · [Runbook](docs/deliverables/2026-12-18/runbook.md) · [Judge Q&A](docs/deliverables/2026-12-18/judge-qa.md) · [Shot List](docs/deliverables/2026-12-18/video-shotlist.md) · [Submission Copy](docs/deliverables/2026-12-18/submission-copy.md) · [Apply Semantics](docs/adr/0003-factory-proposals.md) · [CLI Limits](docs/adr/0004-grok-through-the-cli.md)
