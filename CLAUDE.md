@AGENTS.md

# Claude Code notes

Everything in `AGENTS.md` applies. This file only adds what is specific to Claude Code.

- **Session start:** a SessionStart hook loads `HANDOFF.md`, so don't re-read it.
- **Guardrails in code:** `.claude/settings.json` denies destructive git and secret reads. `.claude/hooks/guard.py` blocks `--no-verify` and `curl | sh`. For `HANDOFF-DONE.md` it blocks Read calls without a `limit` and most Bash commands that would print the whole file; the regex in `guard.py` sometimes also matches the filename inside a quoted string. To change the archive, use Edit.
- **You are usually the orchestrator.** Claude Opus plans, hands tasks to Grok Build headless (`grok -p … --output-format json` in its own worktree) and reviews the results. It merges only when the merge rule in `AGENTS.md` allows it. Claude Code can't run Grok as a subagent, because Anthropic doesn't support routing to non-Claude models. Procedure: `docs/agents/orchestration.md`.
- **Your own subagents:**
  - `isolation: worktree` for any subagent that writes files.
  - A fresh-context reviewer (`/code-review`) before every merge.
  - Explore agents for wide reads.
- **Skills** are invoked as `/name`. `docs/agents/skills.md` lists which are manual-only.
