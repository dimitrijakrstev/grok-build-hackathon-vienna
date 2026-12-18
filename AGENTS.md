# grok-build-hackathon-vienna

Our team's entry for the Grok Build Hackathon Vienna (Fri 18 Dec 2026, build 12:00–18:00), for Imploa AI's "Beyond the Terminal" challenge: **a Software Factory board**. A dev team sees every teammate's coding agent live, answers an agent's question from any laptop, pins sticky notes for the developer, and lets Grok find recurring agent failures and fix them with a real PR to `factory/`. **`SPEC.md` is the plan; read it before any work.**

This file is the one source of instructions for every coding agent we use today: Claude Code (reads this through `CLAUDE.md`), Codex, Antigravity, T3 Code and others. Agent-specific notes live in that agent's own file and never contradict this one.

## Hard rules for every agent

Break none of these, even if a task seems to need it. Stop and ask the human instead.

1. **Work on your own branch, never on `main`.** One task = one branch = one worktree: `<type>/<short-task>`, e.g. `feat/x-search-tool`. `main` changes only through squash-merged pull requests. A human merges, or the orchestrator merges when all of these hold:
   - Checks pass on the PR.
   - One or two fresh-context reviews are done, and no important finding is open.
   - There are no conflicts.
   - The PR touches no guardrail (rule 4) and no secrets handling.

   If any of these is in doubt, leave the merge to a human.
2. **Touch only the files your task names.** Other agents are editing other files at the same time. If you need a change elsewhere, say so in your report; don't make it.
3. **Never bypass the safety net:** no `--no-verify`, no `git push --force`, no `git reset --hard`, no `git clean`, no deleting branches, no `curl … | sh`.
4. **Leave guardrails alone** unless the task is about them: `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`, `.claude/hooks/`, `.pre-commit-config.yaml`, `.gitleaks.toml`, `.github/workflows/`.
5. **Secrets stay in `.env`.** Never read it into output, print keys, or commit them. New variables go into `.env.example` with a one-line comment.
6. **Cap paid calls.** Any loop that calls a paid API (xAI, Apify, Daytona, Mazed) has a hard limit on iterations or spend. Credits are shared by the whole team, and xAI rejects requests once they run out.
7. **Finish with evidence.** End every task by running its check (test, typecheck, script, or screenshot of the running app) and report the exact command and its output. "Should work" isn't done.

## Orientation

- **Session state:** `HANDOFF.md`. History is in `HANDOFF-DONE.md`, an append-only archive: index it with `grep -n '^## ' HANDOFF-DONE.md`, then read a range. Never read it whole.
- **The plan:** `SPEC.md` (scope, data contract, endpoints, scorers, clock). It wins over everything in `docs/context/`.
- **Your task:** `tasks/00-START-HERE.md`, then your own `tasks/0N-*.md`. File ownership is in `tasks/00-START-HERE.md`.
- **The contract:** `backend/app/schemas.py`. Build against it; only its owner changes it.
- **Background:** `docs/context/` (idea brief, Warp Factories transcript, judges and API gotchas, team, Jakov's research). Read when a task points you there.
- **Hackathon:** read these three before planning anything for the event:
  - `docs/research/2026-12-06-event-grok-build-vienna.md` (event facts)
  - `docs/research/2026-12-06-hackathon-playbook.md` (how to win)
  - `docs/research/2026-12-06-sponsors/SYNTHESIS.md` (sponsor tech and agent workflow)
- **Multi-agent work:** `docs/agents/orchestration.md` (who does what, worktrees, task contract, merging).
- **Domain:** use the terms in `GLOSSARY.md` exactly. Hard-to-reverse decisions live in `docs/adr/`. Both follow `docs/agents/domain.md`.
- **Research:** `docs/research/YYYY-MM-DD-<topic>.md`, cited, with verified vs unverified claims marked.
- **Deliverables:** `docs/deliverables/YYYY-MM-DD/` (demo script, backup video notes, README for judges).
- **Skills** live in `.claude/skills/` (Grok Build's terminal UI sees them through the `.grok/skills` symlink). `docs/agents/skills.md` explains which skill fits which stage. In Claude Code, invoke one as `/name`; in other agents, ask for the skill by name.

## How we work

1. **Align before building.** For a new direction, feature or plan, use the `grill-me` skill (or `grill-with-docs` when terms or decisions are fuzzy). Act only once the human confirms shared understanding.
2. **Spec, then tickets, then build.** `to-spec`, then `to-tickets`, then `implement` (test-first via `tdd`). Review before the PR. Work too big for one session goes through `wayfinder`.
3. **Rigor mode.** Use `poteto-mode` for non-trivial, multi-step or unattended work.
4. **Facts are your job.** Look things up (code, docs, primary sources via the `research` skill) before asking. Put decisions to the human.
5. **Close the session** with the `handoff` skill.

**Event day** (build 12:00–18:00):
- **The clock:** start 13:40 → thin path **14:30** → demo path **16:00** → feature freeze **16:45** → replay recording 17:00 → backup video 17:15 → submit by 17:45.
- **What to skip and keep:** skip tickets; keep branches, hooks and checks.
- **The deliverable:** a live demo plus a backup video. The event bans slideware.
- **Grok is load-bearing:** the product must not work without it.


## Engineering principles

Each principle has a leaf skill at `.claude/skills/principle-<name>/SKILL.md`. Read it when its trigger fires.

- **Name the data shape first** (`foundational-thinking`, `model-the-domain`). Encode the domain in types, state machines and tables, not scattered conditionals.
- **Deep modules** (`codebase-design`). Small interfaces over large behaviour; the interface is the test surface.
- **Parse at boundaries** (`boundary-discipline`, `type-system-discipline`). Validate external data (user input, API responses, files, LLM output) once at entry into typed models; trust types inside.
- **Smallest change** (`laziness-protocol`, `subtract-before-you-add`). Delete before adding. Add no abstraction until a second real caller exists.
- **Idempotent operations** (`make-operations-idempotent`). Jobs and imports converge to the same state after retries and crashes.
- **Prove it works** (`prove-it-works`, `test-behavior-not-implementation`). Done means verified on the real artifact.
- **Fix root causes** (`fix-root-causes`). Trace a symptom back to where the system first went wrong.
- **Encode lessons in structure** (`encode-lessons-in-structure`, `correct`). A mistake that happens twice becomes a type, test, lint or hook, not more prose here.

## Project rules

- **Data.** The board shows our own real agent sessions. Raw session logs never enter the repo; everything leaving a laptop goes through `backend/bridge/redact.py`. Runtime state lives in `data/` (gitignored). The only committed session data is `data/replay/demo.jsonl`, after a human reads it.
- **Grok calls** go only through `backend/app/grok/client.py` (spend cap, Langfuse tracing). Models: `grok-4.7` and `grok-4.3`; never `grok-build-0.1`. Parse every model output into a Pydantic type and reject what doesn't parse.
- **Honest demo.** Label every demo step as live, simulated or replayed; mark fictional data as fictional. Every README claim links to the file that implements it.
- **Pre-existing work** is listed in the README: only the repo setup (agent config, skills, hooks, CI, event research) existed before 12:00 on 18 Dec; everything else is built during the event.
- **Language.** Code, docs and commits are in English.

## Commands

- `scripts/bootstrap.sh`: one-time hook install per clone (every human, before their agents commit)
- `uvx pre-commit run --all-files`: hygiene and secrets scan (gitleaks)
- `python3 .claude/hooks/test_guard.py`: tests for the Claude guard hook
- `scripts/sync-skills.sh`: re-vendor pinned skills from `.claude/skills.lock`

**Stack** (ADR `docs/adr/0001-stack-and-topology.md`). Every agent uses these exact commands:

- Server: `cd backend && uv sync && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`
- Backend check: `cd backend && uv run ruff check . && uv run ruff format --check . && uv run pytest -q`
- Bridge: `cd backend && uv run python -m bridge.run --teammate <id> --harness claude-code "<prompt>"`
- Frontend: `cd frontend && pnpm install && pnpm dev`
- Frontend check: `cd frontend && pnpm tsc --noEmit && pnpm lint && pnpm build`

## Git

GitHub Flow with Conventional Commits. Full rules: `docs/agents/git-workflow.md`.

- Commit messages and PR titles: `type(scope): imperative summary`. Commits made by an agent end with a `Co-Authored-By:` trailer naming the agent and model.
- Agents push branches and open PRs. Who merges: hard rule 1.

## Writing for humans

Anything a judge, sponsor or user reads (README, demo script, docs, PR bodies) goes through `unslop`. Docs and ADRs follow `technical-writing`.

## Skill configuration

- **Issue tracker:** GitHub Issues for this repo (`gh` CLI). See `docs/agents/issue-tracker.md`.
- **Domain docs:** single-context, `GLOSSARY.md` at the root plus `docs/adr/`. See `docs/agents/domain.md`.
