# Handoff archive

Append-only. Finished work moves here from `HANDOFF.md`. Index with `grep -n '^## ' HANDOFF-DONE.md`, then read a range; never read it whole.

## 2026-12-18 12:25 — fresh repo

Topic changed at kickoff. Created this repo from the prep repo's setup (`nmeskovski/grok-build-hackaton`): `.claude/` (settings, guard hook, subagents, skills), `.grok/skills` symlink, `.github/` (CI, templates), `scripts/`, pre-commit and gitleaks config, `docs/agents/`, and the 6 Dec event, playbook and sponsor research. Old idea files (SPEC, tasks, ADR, glossary terms) were left behind.

## 2026-12-18 13:35 — plan locked

`/grill-me` rounds 1–5 settled Q1–Q30 (decision log in `SPEC.md` § 7). Pivoted from a read-only mirror to Jakov's steering-first direction ("Beyond the Terminal"), with sticky notes and a self-improving factory as differentiators. Moved the context package to `docs/context/`, wrote `SPEC.md`, ADR 0001, the glossary, the demo script, `backend/app/schemas.py` with tests, and the four teammate task files.

## 2026-12-18 14:15 — server built, reviewed and merged (task 01)

- **Outcome:** the FastAPI server is on `main`: live sync, steering, background summaries and scores, optimizer proposals as real PRs, and Replay Mode. A real-process run passed: two browsers, a bridge, a restart, then record and replay.
- **Where:** #3 (`4a964e6`), `backend/app/{main,state,ws,factory_git,replay}.py`, `backend/app/routes/`, `backend/tests/test_server*.py`.
- **Decisions:** `GET /api/runs/{id}/events` was added because `Snapshot` carries no events. `BridgeCommand` has an `id`: a command stays pending until the agent acts, and is resent on reconnect. Apply on a failed proposal retries its PR. A live run without a task gets its own card.
- **Learned:** a successful WebSocket send proves nothing on a dropped Wi-Fi link. anyio doesn't recognise its own cancellation after `asyncio.gather`, so the socket handlers use an anyio task group. Git's default merge message fails the commit-msg hook.

## 2026-12-18 14:15 — Grok layer and factory files merged (task 04, first part)

- **Outcome:** the factory definition, the xAI client with a spend cap, run summaries, two judges and the optimizer agent are on `main`, tested offline only. Together with the server, 208 tests pass.
- **Where:** #2 (`e889342`), `backend/app/grok/`, `backend/app/scorers/judge.py`, `backend/app/optimizer/`, `factory/`.
