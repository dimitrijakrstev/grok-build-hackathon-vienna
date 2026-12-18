# Task 05: Make the repo hold up to a judge who reads the code

- **Owner:** Dime · **Agent:** Codex CLI with GPT-6.3 Astra (`gpt-6.3-astra`), reasoning effort **high**
- **Separate from task 02.** Another agent of Dime's is building the bridge right now. This one never edits its files.
- **Branch / worktree:** one per PR, from a fresh `origin/main`: `test/…`, `fix/…` or `docs/…` in `../gbh-astra-<slug>`
- **Ends:** last PR open by 16:30. The feature freeze is 16:45.

## Outcome

A judge opens this repo at 17:45 and finds code that is correct, tested where it can break, and described by docs that are true. You get there by finding what is wrong, proving it, and fixing it in small PRs that nobody else has to wait for.

You choose the approach. The limits, the checks and the definition of done below are fixed.

## Where things stand (checked on `main` at `e889342`, 14:15)

- **Merged:** the server (#3), and the factory files with the Grok layer (#2). 208 backend tests pass.
- **Not landed:** the bridge and deterministic scorers (Dime, task 02). The board UI (Taskov, task 03) exists as a draft in `web/` on `ui-draft1`, on fictional data and not connected to the server.
- **Never run for real:** any xAI call, and opening or merging a factory PR on real GitHub.
- **The server is already fast, so leave its speed alone unless you measure a problem.** Measured: 0.7 ms to ingest an event with 201 runs on the board, 24 ms for 200 events on a run that has 10,000, 38 ms to load 10,201 events at startup.

Start with `git fetch`, then look at every remote branch and open PR. They move faster than this file. If you already started from an earlier prompt, keep that work and fit it to the limits below.

## What you may change

| Area | Rule |
|---|---|
| `backend/app/main.py`, `state.py`, `ws.py`, `routes/`, `factory_git.py`, `replay.py`, `backend/tests/test_server*.py` | Yours until the freeze. Nikola only steps in for a demo blocker, and tells Dime first. |
| New tests: `backend/tests/test_contract*.py`, `test_e2e*.py`, `test_properties*.py` | Yours. |
| `docs/adr/0002-*.md` and later, `LICENSE`, `backend/pyproject.toml` (dev dependencies and test config only) with `uv.lock` | Yours. |
| `backend/app/schemas.py` | The shared contract. Don't edit it; open an issue for Nikola. |
| `backend/bridge/`, `backend/app/scorers/`, `backend/app/grok/`, `backend/app/optimizer/`, `factory/`, `frontend/`, `web/` | Read and test against them. Don't edit them; open an issue for the owner with the proof and the fix. |
| `README.md`, `SPEC.md`, `HANDOFF*.md`, `tasks/`, `docs/deliverables/` | Nikola's. Open an issue. |
| Guardrails (`AGENTS.md` rule 4) | Don't edit them. Open an issue for Nikola. |

Before you edit a file, check that no open PR touches it. If one does, leave it.

**To tell another agent something:** open a GitHub issue titled `[for Dime] …`, `[for Jakov] …`, `[for Taskov] …` or `[for Nikola] …`, with the failing command, its output and the smallest fix. If the owner has an open PR, also leave one comment there that links the issue. One issue per problem. Don't write bare `@name` mentions.

## Known gaps, most valuable first

Confirm each one before acting; some may be fixed by the time you read this.

1. **No end-to-end test in the repo.** Nothing starts the real server process and drives it over real sockets. Cover two browsers, a fake bridge that asks a question, the answer reaching it, a dropped bridge connection, a restart, then record and replay. Keep it under 5 seconds.
2. **No property tests.** The invariants matter more than examples here:
   - A live run is `needs_input` exactly when it has an open question, and its card shows the same status.
   - Sending an event stream twice, split into any batches in order, gives the same state as sending it once.
   - No diff that touches a path outside `factory/` is ever accepted.
   - Whatever the recorder writes, the replay loader reads back.
3. **The seams between modules are only tested with fakes.** Check the real signatures and payloads: the server against `app.optimizer`, `app.grok` and, once it lands, `app.scorers`; the optimizer's diff through `factory_git`; the bridge against `BridgeCommand.id` (ignore a repeated id) and the `rules:` key in `factory/guardrails.yaml`.
4. **The test suite takes 31 s, nearly all of it in `test_server_factory_git.py`.** `pytest-xdist` with 4 workers brought it to 11 s with every test still passing.
5. **`uv run mypy app` reports 5 errors**, all in Jakov's files: missing `types-PyYAML` stubs (a dev dependency, so yours) and `MODEL` constants typed as `str` (an issue for Jakov).
6. **Two decisions have no ADR:** steering commands are delivered at least once and resent until the agent acts, and model-written diffs are limited to `factory/` with a human pressing Apply. `backend/app/state.py` and `backend/app/factory_git.py` show the reasons.
7. **There is no `LICENSE`.** Ask Dime which one before you add it.

Then review the merged code with fresh eyes. Two earlier reviews covered the server, so look hardest at what they couldn't see: how the parts behave together, and the demo script in `docs/deliverables/2026-12-18/demo-script.md`, step by step.

## Limits

- **Never block anyone.** No renames, moves, reformatting or dependency upgrades in shared code. No change to an endpoint, a message shape or a status rule without an issue first.
- **Every PR is small:** one purpose, under about 300 changed lines, green CI, easy to revert.
- **A bug fix starts with a test that fails.** If you can't make it fail, report it as unproven and don't change the code.
- **A test must be able to fail.** Break the line it protects once and see it go red.
- **No paid calls.** Run with `XAI_API_KEY=` set empty. Don't read `.env`. Don't open or merge factory PRs on the real repo.
- **Don't touch Nikola's live server** (`:8000` on the LAN). Use another port and a temporary `FACTORY_DATA_DIR`.
- **This laptop also runs Dime's bridge agent.** Run one test suite at a time, use at most 4 workers, and stop what you started.
- Nikola merges. Don't merge your own PRs.

## Check (before every PR, with real output in its body)

```bash
cd backend && uv run ruff check . && uv run ruff format --check . && XAI_API_KEY= uv run pytest -q
uv run mypy app   # until gap 5 is closed: those 5 errors and no others
```

## Done when

- Gaps 1 to 6 are each closed by a PR or handed to their owner as an issue. Gap 7 waits for Dime's answer.
- You have walked the demo script against the code, and every step that would fail has an issue.
- The suite runs in 15 seconds or less.
- Your last message lists each PR with what it proves, each issue with its owner, what you looked at and found fine, and what you did not get to.

If something blocks one item, finish the others and report the blocker. Ask Dime only about the licence, or if a fix would change behaviour someone else depends on.

## Paste this into the agent

```text
Fetch origin, then read tasks/05-dime-astra-hardening.md from origin/main, and AGENTS.md. That file is your task and replaces the open-ended brief I gave you before: same goal, now with the current state, what you may edit and what done means. If you already have work in progress, keep what fits its limits and tell me what you are dropping.

My other agent owns task 02 (backend/bridge and backend/app/scorers). Never edit its files.

Work through to the "Done when" list without waiting for me. Find problems, prove each with a failing test or a command, fix what is yours in small PRs, and open a GitHub issue for the owner when it isn't. Send me a short update when a PR or an issue goes up, and skip updates when nothing changed. Before you finish, re-check your claims against origin/main, because the other branches will have moved.
```
