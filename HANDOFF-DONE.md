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

## 2026-12-18 15:10 — bridge merged and the Grok CLI tested (task 02, start of task 07)

- **Outcome:** Dime's bridge, backfill and deterministic scorers are on `main`, with fixes for two blockers and several smaller findings from three review rounds. The spend ledger books every call that was sent. The Grok Build CLI works on Nikola's laptop and can replace the missing API key.
- **Where:** #32 (contains #25), #29 (contains #27), `backend/bridge/`, `tasks/07-nikola-grok-without-api-key.md`.
- **Decisions:** the bridge settles an open question when its session ends, because the server ignores `done` and `error` while a question is open. Grok goes in behind `_make_sdk()`, always inside `sandbox-exec`.
- **Learned:** `grok --tools ""` doesn't remove its tools: Grok still read a file outside its working directory. The CLI offers only `grok-4.7`, and its `input_tokens` leaves out cached tokens. Secrets in agent output often sit behind `grep -n` or `git diff` prefixes, so a redaction pattern must not expect the start of a word.

## 2026-12-18 15:05 — board merged and the demo path integrated (task 06, first part)

- **Outcome:** Taskov's Next.js board is on `main` and connected to the server. Each browser acts as one of the four teammates. The demo script and README claim only what the product does, and a stage runbook exists.
- **Where:** #31 (board), #33 (script and README), #23 (runbook). Also merged: #6, #7, #10, #16, #17, #20, #21, #22, #26, #29, #32.
- **Decisions:** `frontend/` is the UI and `web/` is dropped, so `SPEC.md`, ADR 0001 and CI stay as they are. The mock CEO user is gone: the server accepts only the four teammates, and the board claims to show real data.
- **Verified:** 24 checks in two browsers on one laptop, with synthetic data and a fake bridge; a reply cleared the card in the other browser in about 0.8 s. A real Claude Code run through the bridge was blocked by a guardrail, asked a question, resumed after the answer and took a follow-up.
- **Learned:** Next.js blocks its dev server for other hosts unless `allowedDevOrigins` lists them. `NEXT_PUBLIC_API_URL` is fixed at build time. The guard hook treats any flag that starts with `--no-verify` as `--no-verify`. PR heads moved during reviews, so merge with `--match-head-commit`.

## 2026-12-18 16:38 — live demo proven and code frozen (task 06, second part)

- **Outcome:** one process serves the board, API and WebSocket on port 8000. The question, sticky-note and prevented beats ran live on the merged code. A 108-second stage recording plays back in Replay Mode with all beats and ten scores.
- **Where:** `f4a3146`. Merged since the 15:48 handoff: #42, #43, #44, #45, #47, #48, #49, #50, #51, #52, #53, #54, #55. #34 is closed.
- **Decisions:** the stage recording drops the raw steps of imported runs and keeps their cards, summaries and scores. The full history fails `scripts/preflight.py --check-replay`, and one imported Codex session contained a real home path.
- **Learned:** the recording header holds every event of every run on the board, not only the take. A server started inside an agent session can die with it, so start it in its own session. Claude refuses a `.env` prompt before any tool call, so that prompt never shows a block. A backfill import fills the four Grok slots and delays live scores.
