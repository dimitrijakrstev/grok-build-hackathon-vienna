# Orchestration: many agents, one repo

How four people and their coding agents build in parallel without breaking each other's work. Sources and caveats: `docs/research/2026-12-06-sponsors/multi-agent-workflow.md` and `grok-build-and-bot.md` (same folder). Lines marked **(test first)** come from docs we couldn't run yet; confirm them on a real machine before the event.

## Roles

| Role | Who | Agent | Owns |
|---|---|---|---|
| Orchestrator | 1 person | Claude Code, Opus 5.5 | `SPEC.md`, the backlog, task briefs, reviews; merges to `main` only under hard rule 1 in `AGENTS.md` |
| Builders | 2–3 people | Grok Build (terminal or desktop), or Claude Code | One component each, with its own files |
| Delegated workers | Started by the orchestrator | `grok -p` headless, Claude subagents | One task brief each, in their own worktree |

One person owns each file. Two agents writing the same file is the main way parallel work breaks. Split work by component (UI, agent loop, tools, eval), not by kind of work (planner, coder, tester).

## What each agent reads in this repo

| Agent | Instructions | Skills | Enforced guardrails |
|---|---|---|---|
| Claude Code | `CLAUDE.md` → imports `AGENTS.md` | `.claude/skills/` | `.claude/settings.json` deny list, `.claude/hooks/guard.py`, git hooks |
| Grok Build terminal (`grok`) | `AGENTS.md` (root and subdirectories); `.grok/rules/`, `.cursor/rules/`, `.claude/rules/` (`*.md`) | `.grok/skills/` → symlink to `.claude/skills/` | git hooks; `--deny` rules; Grok hooks (`hooks.json`, path **(test first)**) |
| Grok Build desktop (formerly Cursor) | `AGENTS.md`; `.cursor/rules/*.mdc` | `.claude/skills/` (loaded for compatibility) | git hooks |
| Codex | `AGENTS.md` only | `.agents/skills/` (not created; see below) | git hooks; its sandbox (`.git` read-only in workspace-write) |
| Gemini / Antigravity CLI | Needs `context.fileName: ["AGENTS.md"]` in its settings | `.agents/skills/` | git hooks |

- **Codex:** if someone uses it, run `mkdir -p .agents && ln -s ../.claude/skills .agents/skills` on their machine only. Don't commit it: the Grok Build desktop app reads both `.agents/skills/` and `.claude/skills/` and would list every skill twice.
- **Gemini CLI** no longer serves free or consumer Pro/Ultra accounts (since 18 Jun 2026); its replacement is Antigravity CLI.

**Check on every laptop before the event (test first):** `grok inspect --json` in the repo root. It should list `AGENTS.md` and the skills. If it doesn't, fix it before the day.

## Guardrails: what actually stops a mistake

| Hard rule (`AGENTS.md`) | Stops Claude | Stops every agent |
|---|---|---|
| No commits to `main` | settings + git hook | git hook `no-commit-to-branch`, after `scripts/bootstrap.sh` on that laptop |
| No `--no-verify` | guard hook | Nothing local. Only server-side branch protection, which a private repo gets only on a paid GitHub plan |
| No force push, `reset --hard`, `clean` | settings deny list | Grok: pass `--deny` rules **(test first)**. Otherwise only branch protection |
| No secrets in commits | gitleaks (git hook + CI) | Same |
| Commit message format | commit-msg hook + CI | Same |

**Every human must run `scripts/bootstrap.sh` once after cloning.** Without it, their agents have no local hooks.

## The task brief

Every delegated task, whether to `grok -p`, a Claude subagent or a teammate, gets a brief like this. A vague brief leads to duplicated or drifting work.

```markdown
# Task NN: <verb> <thing>
Goal: <one sentence: what the user can do afterwards>
Branch / worktree: feat/<slug> in ../gbh-<slug>
Files you own: <exact paths>. Touch nothing else.
Interface: <function signatures, endpoint or JSON shape that other parts rely on>
Check: <one command that passes or fails, e.g. `uv run pytest tests/test_x.py`>
Done when: the check passes and <observable behaviour>.
Budget: max <N> agent turns; paid API calls capped at <N>.
Report: changed files, the check command with its output, open issues.
```

Keep briefs in `tasks/NN-<slug>.md` on `main`, so every agent and human sees the backlog. Before delegating, put `SPEC.md` and the new briefs in a small docs PR and merge it. Worktrees branch from `origin/main`, so a worker sees only what is on `main`. Assign one task per session; start a fresh session for the next one.

## Delegating to Grok Build headless (from the orchestrator)

```bash
git fetch origin main
git worktree add --no-track ../gbh-<slug> -b feat/<slug> origin/main   # from main, not your HEAD; no upstream, so a bare push can't hit main
mkdir -p logs                                           # logs/ is gitignored, so a fresh clone lacks it
grok -p "$(cat tasks/NN-<slug>.md)" \
  --cwd ../gbh-<slug> \
  -m <model> \
  --max-turns 40 \
  --output-format json > logs/grok-NN.json
```

- **Flags** are verified against the CLI reference: `-p`, `--cwd`, `-m/--model`, `--max-turns`, `--output-format plain|json|streaming-json`, `--allow/--deny`, `-w/--worktree`, `--effort`.
- **The JSON event schema and exit codes are not documented (test first).** Run one task, save the output, and record its shape here before scripting against it.
- **Auto-approve:** `--always-approve` (alias `--yolo`) lets the run edit and execute without asking. Use it only in a worktree, with `--deny` rules for `git push`, `git reset` and `rm -rf`. The rule syntax is on docs.grok.com/build/features/permissions **(test first)**.
- **Auth:** `grok login` on the machine, or `XAI_API_KEY` for scripted runs. Whether headless runs bill to the Grok Build plan or to API credits is unknown, so ask on site.
- **`.env` in the worktree:** a human copies it (`cp .env ../gbh-<slug>/.env`). Agents must not read or copy `.env` (hard rule 5). Claude Code's settings deny only its Read tool on `.env`, and nothing blocks `cp` in Bash, so this rule holds only if agents follow it.
- **When it finishes:** the orchestrator reads every change and runs the brief's check:
  - `git -C ../gbh-<slug> diff $(git -C ../gbh-<slug> merge-base origin/main HEAD)` shows tracked changes since the branch started. Diffing against `origin/main` directly would show other merged PRs as reversed.
  - `git -C ../gbh-<slug> status --porcelain` lists files the run left uncommitted. Read the `??` (untracked) files directly. It accepts only evidence, never the agent's summary.

Claude subagents that write code use `isolation: worktree` (they land in `.claude/worktrees/`, which is gitignored). Claude Code itself copies `.env` into them, because `.worktreeinclude` lists it; no agent touches the file.

## Merging: keep `main` demo-safe

1. Check passes in the worktree.
2. Fresh-context review (`/code-review`, or a reviewer subagent given `SPEC.md`), told to skip style.
3. Push the branch and open a PR. Squash-merge only. A human merges, or the orchestrator does when hard rule 1 in `AGENTS.md` allows it. On event day, keep reviews short (correctness only), but never skip the rule 1 conditions.
4. After each merge, re-run the demo path on `main`. If it breaks, revert first and fix after.
5. Remove worktrees you're done with: `git worktree remove ../gbh-<slug>`.

## Event-day rhythm

| Time | Orchestrator | Builders |
|---|---|---|
| 12:00–12:35 | `grill-me` round, `SPEC.md`, demo script, first 4–6 task briefs | Accounts, keys, `grok inspect`, read `SPEC.md` |
| 12:35–13:30 | Delegate the thin-path tasks, review, merge | One component each to a thin end-to-end path |
| 13:30–15:00 | Keep 2–3 tasks in flight, never more than reviews can keep up with | Demo path end to end |
| 15:00–16:30 | Eval for the one number; cut scope early | Polish only the demo path |
| 16:30–18:00 | Freeze: fixes only, backup video at 17:05, balance check at 17:30 | Rehearse the demo |
