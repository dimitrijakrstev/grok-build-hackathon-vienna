# Task 04: Make Grok judge the runs and fix the factory

- **Owner:** Jakov (deep diver) · **Agent:** Claude Code
- **Goal:** Grok writes a one-line summary of every run, judges runs on two scorers, and runs as an agent that finds a recurring failure across the team and drafts a concrete fix to `factory/`. The factory files are real and drive the bridged agents.
- **Branch / worktree:** `feat/grok-factory` in `../gbh-grok-factory`
- **Files you own:** `backend/app/grok/` (`client.py`, `summarize.py`), `backend/app/scorers/judge.py`, `backend/app/optimizer/`, `factory/`, `backend/tests/test_grok*.py`, `backend/tests/test_optimizer*.py`. Touch nothing else.
- **Read first:** `SPEC.md` § 5 "Scorers", "Grok", "Factory definition", `backend/app/schemas.py`, `docs/context/03-RESEARCH-DOSSIER.md` § 3–4 (the failure modes and xAI/Langfuse gotchas).

## Interface you provide

- `app.grok.client`: `async def respond(model: Literal["grok-4.7", "grok-4.3"], input, tools=None, max_usd: float) -> GrokResult`. xAI Responses API (`https://api.x.ai/v1`, `XAI_API_KEY`), Langfuse-traced, a spend ledger in memory plus `data/spend.json`, raises `SpendCapReached` above `GROK_SPEND_CAP_USD`. `current_spend_usd() -> float` for the sidebar.
- `app.grok.summarize.summarize_run(run, events) -> str` (async): `grok-4.3`, one line of at most 90 characters, plain English, what the agent is doing.
- `app.scorers.judge.score(run, events) -> list[ScoreResult]` (async): `skill_adherence` and `unearned_done` via `grok-4.7` with structured JSON output, parsed into `ScoreResult` (reject anything that doesn't parse), with quoted `Evidence`. Max $0.05 per call.
- `app.optimizer.run_optimizer(runs, events_by_run, scores, factory_dir) -> tuple[Cluster, Proposal]` (async): group failing scores by scorer, pick the cluster with the most runs × wasted spend, then run a `grok-4.7` tool loop (`list_failing_runs`, `read_run`, `read_factory_file`, `propose_change`), at most 8 turns and $0.50. Return a `Proposal` with a valid `unified_diff` against a file in `factory/`. Nikola's `factory_git.open_pr` turns it into a real PR.

## Factory files (write these first, by 14:15; Dime's bridge reads them)

- `factory/factory.yaml`: stages `triage → spec → implement → verify → review`, roles, model per role, enabled scorers.
- `factory/agents/implementation/agent.md`: YAML front matter (`model`, `harness`) plus a short procedure the bridge appends to every bridged agent: read `AGENTS.md` and matching skills first, run the task's check before claiming done, never read `.env`. Keep it short; the optimizer will improve it live.
- `factory/agents/{triage,spec,review}/agent.md`: short.
- `factory/guardrails.yaml`: a list of `{id, tool, pattern, message}`. Start with a single rule. The optimizer's demo fix adds a second one (for example blocking `cat .env` or `pytest … | tail`).

## Build order

1. **By 14:15:** factory files, then `client.py` with a smoke test (`grok-4.3`, "say ok", spend recorded). Add the Langfuse custom prices for `grok-4.7` ($2 / $0.50 cached / $6 per 1M) and `grok-4.3` ($1.25 / $0.20 / $2.50), or Langfuse shows $0.
2. **By 15:00:** `summarize_run`, then `judge.score` with a parsing test on a canned response (no network in unit tests).
3. **By 16:00:** `run_optimizer`, tested on canned runs and scores with a fake client, then one real run on today's backfilled data.
4. **If green at 16:00:** a Langfuse `run_experiment` comparing `grok-4.7` vs `grok-4.3` as judge on 10 labelled runs. Its accuracy is our **one number on stage**.

## Check

```bash
cd backend && uv run ruff check . && uv run pytest -q tests/test_grok*.py tests/test_optimizer*.py
```

## Done when

The check passes; `summarize_run` gives a good line on a real backfilled run; `run_optimizer` returns a proposal whose diff applies cleanly with `git apply --check`; total spend while building stays under $8.

## Paste this into your agent

```text
You are building the Grok layer and the factory definition for our hackathon project. Read AGENTS.md, SPEC.md (§5 Scorers, Grok, Factory definition), GLOSSARY.md, backend/app/schemas.py, docs/context/03-RESEARCH-DOSSIER.md (§3–4) and tasks/04-jakov-grok-and-factory.md, then follow tasks/04-jakov-grok-and-factory.md exactly. Work only in the files it lists. Write the factory/ files first. Every xAI call goes through backend/app/grok/client.py with a hard spend cap; use the Responses API at https://api.x.ai/v1 with grok-4.7 or grok-4.3 only, never grok-build-0.1. Parse every model output into the Pydantic types in backend/app/schemas.py and reject what doesn't parse. Unit tests use canned responses, not the network. After each step run `cd backend && uv run ruff check . && uv run pytest -q` and show me the output, plus the spend so far. Commit with Conventional Commits (feat(grok): … / feat(factory): …) on branch feat/grok-factory.
```
