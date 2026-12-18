# grok-build-hackathon-vienna

Our team's entry for the Grok Build Hackathon Vienna (Fri 18 Dec 2026, 6-hour build, 12:00–18:00). The organisers changed the topic at kickoff, so this is a fresh repo: same setup as our prep repo (`nmeskovski/grok-build-hackaton`), new idea. The idea is being locked now; see `docs/product/idea.md` and `HANDOFF.md`.

This file is the one source of instructions for every coding agent: Grok Build (terminal and desktop, formerly Cursor), Claude Code (reads this through `CLAUDE.md`), Codex and others. Agent-specific notes live in that agent's own file and never contradict this one.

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
- **Product state:** `docs/product/idea.md`: the problem, the users, the bet, constraints, deadlines and open questions.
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
- **The clock:** `grill-me` (one round) → `SPEC.md` and the 90-second demo script → thin path by 13:30 → demo path by 15:00 → feature freeze at 16:30.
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

- **Data.** The repo holds synthetic data only. Real user data, exports and notes from people go in `private/` or `data/real/` (both gitignored). Refer to interviewees as I1, I2, and so on.
- **LLM features** get an eval before any prompt or model change (`llm-evaluation`). The eval score is our one number on stage.
- **Honest demo.** Label every demo step as live, simulated or replayed; mark fictional data as fictional. Every README claim links to the file that implements it.
- **Pre-existing work** is listed in the README: only the repo setup (agent config, skills, hooks, CI, event research) existed before 12:00 on 18 Dec; everything else is built during the event.
- **Language.** Code, docs and commits are in English.

## Commands

- `scripts/bootstrap.sh`: one-time hook install per clone (every human, before their agents commit)
- `uvx pre-commit run --all-files`: hygiene and secrets scan (gitleaks)
- `python3 .claude/hooks/test_guard.py`: tests for the Claude guard hook
- `scripts/sync-skills.sh`: re-vendor pinned skills from `.claude/skills.lock`

**Stack:** not chosen yet. When it is, record an ADR and add its run, test, lint and typecheck commands here. Every agent uses these exact commands.

## Git

GitHub Flow with Conventional Commits. Full rules: `docs/agents/git-workflow.md`.

- Commit messages and PR titles: `type(scope): imperative summary`. Commits made by an agent end with a `Co-Authored-By:` trailer naming the agent and model.
- Agents push branches and open PRs. Who merges: hard rule 1.

## Writing for humans

Anything a judge, sponsor or user reads (README, demo script, docs, PR bodies) goes through `unslop`. Docs and ADRs follow `technical-writing`.

## Skill configuration

- **Issue tracker:** GitHub Issues for this repo (`gh` CLI). See `docs/agents/issue-tracker.md`.
- **Domain docs:** single-context, `GLOSSARY.md` at the root plus `docs/adr/`. See `docs/agents/domain.md`.
