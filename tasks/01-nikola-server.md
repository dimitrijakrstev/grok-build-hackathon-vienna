# Task 01: Build the server that every laptop and browser talks to

- **Status:** done, merged in #3. Nikola's next task is `tasks/06-nikola-integration.md`.
- **Owner:** Nikola (captain, merges PRs) · **Agent:** T3 Code or Antigravity
- **Goal:** two browsers and one bridged agent share live state through one FastAPI server, and a human answer in one browser reaches the agent.
- **Branch / worktree:** `feat/server` in `../gbh-server`
- **Files you own:** `backend/app/main.py`, `backend/app/state.py`, `backend/app/ws.py`, `backend/app/routes/`, `backend/app/factory_git.py`, `backend/app/replay.py`, `backend/app/schemas.py` (the contract), `backend/tests/test_server*.py`, `backend/pyproject.toml`. Touch nothing else.
- **Read first:** `SPEC.md` sections 3 to 5, `backend/app/schemas.py`, `GLOSSARY.md`.

## Interface you provide (others build against it now)

Every endpoint in `SPEC.md` § 5 "REST and WS endpoints", exactly as written. Others call into your code only through HTTP/WS, except:

- `factory_git.open_pr(proposal: Proposal) -> Proposal`: write `proposal.unified_diff` on a branch `factory/fix-<id>` in a temporary git worktree, commit, push, `gh pr create`, and return the proposal with `branch`, `pr_number`, `pr_url` and status `needs_review`.
- `factory_git.merge_pr(proposal: Proposal) -> Proposal`: `gh pr merge <n> --squash`, then `git pull` so `factory/` on disk is current; status `applied`.

## Interfaces you call

- `app.scorers.score_run(run, events) -> list[ScoreResult]` (Dime; async). Call it when a run reaches `done` and for every backfilled run. Until it lands, import-guard it and skip.
- `app.grok.summarize.summarize_run(run, events) -> str` (Jakov; async). Call on the first `prompt` event and on `done`.
- `app.optimizer.run_optimizer(runs, events_by_run, scores, factory_dir) -> tuple[Cluster, Proposal]` (Jakov; async). `POST /api/optimizer/run` calls it, then `factory_git.open_pr`.

## Build order

1. **By 14:00:** `main.py` app with CORS, `/ws` (Snapshot on connect, broadcast every upsert, presence from heartbeats), `GET /api/snapshot`, `POST /api/runs`, `POST /api/runs/{id}/events` (idempotent on `(run_id, seq)`; a `question` event creates a `Question` and sets the task to `needs_input`), `POST /api/questions/{id}/answer`, `POST /api/runs/{id}/follow_up` and `/ws/bridge/{run_id}`. Run it on `--host 0.0.0.0` and post your LAN IP in the team chat.
2. **By 14:30 (thin path):** tasks CRUD, JSON persistence in `data/` (atomic replace), seed the four `Teammate` rows.
3. **By 15:30:** notes endpoints, score and optimizer endpoints, `factory_git.py`, `GET /api/factory`.
4. **By 16:00:** `replay.py`: `FACTORY_MODE=replay` re-emits `data/replay/demo.jsonl` with original timing, and `Snapshot.mode = "replay"`.
5. **16:45 onward:** README judge's guide links, record `data/replay/demo.jsonl` at 17:00, merge.

## Check

```bash
cd backend && uv run ruff check . && uv run pytest -q
```

Tests must cover at least: event ingest is idempotent; a `question` event flips the task to `needs_input`; answering forwards a `BridgeCommand` and flips it back to `in_progress`; two WS clients both receive an upsert.

## Done when

The check passes, and with the server on your laptop: `curl -s http://<lan-ip>:8000/api/snapshot` works from another laptop, and a run posted with `curl` appears in two browsers within 1 second.

## Budget

No Grok calls in your code. Max 3 agent sessions; open a PR after each green check.

## Paste this into your agent

```text
You are building the FastAPI server for our hackathon project. Read AGENTS.md, SPEC.md (sections 3–5), GLOSSARY.md, backend/app/schemas.py and tasks/01-nikola-server.md, then follow tasks/01-nikola-server.md exactly. Work only in the files it lists. Use the types in backend/app/schemas.py as the only data shapes; don't redefine them. Build in the order given, starting with step 1. Write pytest tests first for the four behaviours under "Check". After each step, run `cd backend && uv run ruff check . && uv run pytest -q` and show me the output. Commit with Conventional Commits (feat(server): …) on branch feat/server and tell me when step 1 works so I can share my LAN IP.
```
