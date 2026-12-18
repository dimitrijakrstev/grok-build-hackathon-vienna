# Cross-agent repo conventions and Claude Code as orchestrator

Research date: 2026-12-06. Scope: instruction files, skills, guardrails, headless modes, and orchestration for Claude Code, Codex, Cursor, Gemini CLI and Grok Build. Tags: [verified] = read on the primary page this session; [unverified] = search excerpt or secondary source only, or page not readable.

## Key facts

- **AGENTS.md is the only instruction file read by most agents.** Listed as supported by Codex, Cursor, Gemini CLI, Grok Build and others; Claude Code reads it only when no CLAUDE.md exists in the working directory or above, or when a CLAUDE.md imports it. [verified] https://agents.md , https://code.claude.com/docs/en/memory
- **Put `@AGENTS.md` inside CLAUDE.md** so Claude Code and the others share one file. Claude Code treats `@path` imports as loaded content. [verified] https://code.claude.com/docs/en/memory
- **Codex does not read CLAUDE.md.** Its discovery checks only `AGENTS.override.md`, `AGENTS.md`, and names listed in `project_doc_fallback_filenames`; 32 KiB combined limit. [verified] https://learn.chatgpt.com/docs/agent-configuration/agents-md
- **Skills: `.agents/skills/` is the shared location.** Codex, Gemini CLI and Grok Build scan it; Grok Build also reads `.cursor/skills/`, `.claude/skills/` and `.codex/skills/`. Claude Code reads only `.claude/skills/` (plus its own plugin/personal paths). [verified] https://docs.grok.com/build/agents-window/skills , https://learn.chatgpt.com/docs/build-skills , https://geminicli.com/docs/cli/skills/ , https://code.claude.com/docs/en/skills
- **Gemini CLI is being retired for consumer plans.** Since 18 June 2026 it no longer serves free, AI Pro and AI Ultra users; Enterprise and paid API keys keep access. Replacement is Antigravity CLI, which keeps skills, hooks and subagents. Do not plan around `gemini` for the hackathon without checking the account tier. [verified] https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/
- **Claude Code will not route to non-Claude models through a gateway.** Anthropic's docs say it "doesn't support routing Claude Code to non-Claude models through any gateway." Subagent `model` accepts only `sonnet`, `opus`, `haiku`, `fable`, full Claude IDs, or `inherit`. So Grok/Codex must be called as external CLIs from Bash, not as Claude subagents via LiteLLM. [verified] https://code.claude.com/docs/en/llm-gateway , https://code.claude.com/docs/en/sub-agents
- **`codex mcp-server` has been removed**, not just deprecated. OpenAI's notice says integrations must migrate before upgrading; the replacement is the experimental Codex app server (JSON-RPC, not MCP). [verified] https://learn.chatgpt.com/docs/mcp-server
- **Local git hooks are not a hard gate.** `git commit --no-verify` bypasses pre-commit and commit-msg hooks. Enforce with branch protection, required CI checks and CODEOWNERS on the server. [verified] https://git-scm.com/docs/githooks , https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
- **Docs domain change:** cursor.com/docs/* (rules, skills, CLI headless, CLI overview, parameters) now 308-redirects to docs.grok.com/build/*. The Grok Build rules/skills pages use `.cursor/` paths and never say whether Grok Build and Cursor are the same product. [verified] https://cursor.com/docs/context/rules , https://docs.grok.com/build/agents-window/rules
- **Vienna event facts could not be verified** (18 Dec 2026, rules, sponsor tooling). x.ai/grokathon returned 403; search showed no Vienna Grok Build event. [unverified]

## Table: agent → instruction files → headless command → guardrail mechanism

| Agent | Instruction files read | Headless command | Guardrail mechanism |
|---|---|---|---|
| Claude Code | `./CLAUDE.md`, `./.claude/CLAUDE.md`, `./CLAUDE.local.md`, `~/.claude/CLAUDE.md`; `@path` imports (max 4 hops); `.claude/rules/*.md` (`paths:` frontmatter scopes); `AGENTS.md` only if no CLAUDE.md above cwd; skills in `.claude/skills/<name>/SKILL.md` [verified] https://code.claude.com/docs/en/memory , https://code.claude.com/docs/en/skills | `claude -p "<prompt>" --output-format json\|stream-json --allowedTools "..."` or `--permission-mode`; `--bare` skips hooks/CLAUDE.md discovery [verified] https://code.claude.com/docs/en/headless | `permissions.deny` holds in every mode incl. auto and bypassPermissions; hooks (exit 2 blocks; Stop hook can keep a turn going); sandbox; `--permission-prompts none`; `permissions.denyInsteadOfPrompting` [verified] https://code.claude.com/docs/en/best-practices , https://code.claude.com/docs/en/hooks , https://code.claude.com/docs/en/permissions |
| Codex CLI | `~/.codex/AGENTS.override.md` then `AGENTS.md`; per directory root→cwd, `AGENTS.override.md` > `AGENTS.md` > fallback names; skills `.agents/skills/` (repo, `~/.agents/skills`, `/etc/codex/skills`) [verified] https://learn.chatgpt.com/docs/agent-configuration/agents-md , https://learn.chatgpt.com/docs/build-skills | `codex exec "<prompt>"`; `--json` (JSONL events), `-o/--output-last-message`, `--output-schema`, `--sandbox workspace-write`; `resume --last`; needs git repo unless `--skip-git-repo-check` [verified] https://learn.chatgpt.com/docs/non-interactive-mode | `sandbox_mode` and `approval_policy` in `~/.codex/config.toml`; exec default sandbox read-only; `.git` stays read-only even in workspace-write; network off by default; `untrusted` approval policy retired [verified] https://learn.chatgpt.com/docs/agent-approvals-security |
| Cursor (cursor-agent) | `AGENTS.md` (Cursor listed as supporting it; nested behaviour for Cursor itself not read) [verified for listing only] https://agents.md ; `.cursor/rules/*.mdc` with `alwaysApply`, `globs`, `description` [verified via Grok Build page] https://docs.grok.com/build/agents-window/rules ; skills `.cursor/skills/`, also reads `.agents/`, `.claude/`, `.codex/` [verified via Grok Build page] | `cursor-agent -p --output-format stream-json "<prompt>"`; `--force` needed to apply file writes [unverified] https://cursor.com/docs/cli/headless (search excerpt only; page redirects) | Team admins can disable headless mode; team rules outrank project rules [unverified] |
| Gemini CLI (retired for free/Pro/Ultra) | `GEMINI.md` by default; `context.fileName` can be `["AGENTS.md","GEMINI.md"]`; `~/.gemini/GEMINI.md`; `@file` imports [verified] https://google-gemini.github.io/gemini-cli/docs/cli/gemini-md.html ; skills `.gemini/skills/`, `.agents/skills/` [verified] https://geminicli.com/docs/cli/skills/ | `gemini -p "<prompt>" --output-format text\|json` (no stream-json on the page); `--yolo`, `--approval-mode` [verified] https://google-gemini.github.io/gemini-cli/docs/cli/headless.html | Sandbox/approval config not read this session [unverified] |
| Grok CLI / Grok Build (`grok`) | `AGENTS.md` in project root and subdirectories (nearer file wins); `.cursor/rules/*.mdc` (Agents Window); `.grok/rules/*.md`, `.cursor/rules/`, `.claude/rules/` (TUI); skills `.agents/skills/`, `.cursor/skills/`, `.claude/skills/`, `.codex/skills/` [verified] https://docs.grok.com/build/agents-window/rules , https://docs.grok.com/build/agents-window/skills | `grok -p "<prompt>" --output-format plain\|json\|streaming-json --cwd <dir>`; `-c` continue, `-r` resume, `-s` session id, `-m` model [verified] https://docs.grok.com/build/cli/headless-scripting | `--always-approve` auto-approves tools; team/project/user rule precedence; `~/.grok/config.toml` for custom models. No permission-config file documented on the pages read [verified] https://docs.grok.com/build/overview |

## 1. Instruction files per agent

**Claude Code**
- Loads CLAUDE.md and CLAUDE.local.md from cwd and every ancestor; subdirectory files load on demand when Claude reads a file there. [verified] https://code.claude.com/docs/en/memory
- Target under 200 lines per CLAUDE.md; longer files reduce adherence. [verified] https://code.claude.com/docs/en/memory
- Rules without `paths` load at launch; path-scoped rules load only for matching files. [verified] https://code.claude.com/docs/en/memory
- AGENTS.md selection: default `claude-md-or-agents-md`; `claude-md-and-agents-md` reads both; `AGENTS.override.md` and `AGENTS.local.md` are NOT read. [verified] https://code.claude.com/docs/en/memory
- Project `.claude/settings.json` deny rules apply as soon as the repo is opened; its `allow` rules wait until each developer accepts the trust dialog for the folder. [verified] https://code.claude.com/docs/en/best-practices

**Codex**
- Global: `$CODEX_HOME` (default `~/.codex`), first non-empty of `AGENTS.override.md` / `AGENTS.md`. Project: root (git root) down to cwd, one file per directory; closer files appear later and override. [verified] https://learn.chatgpt.com/docs/agent-configuration/agents-md
- Size cap `project_doc_max_bytes`, default 32 KiB; extra content is truncated. [verified] same URL

**Cursor**
- agents.md lists Cursor as a supporting tool. [verified] https://agents.md
- Rules types on the Grok Build-hosted Cursor docs: Always, Apply Intelligently, Apply to Specific Files, Apply Manually. Team > Project > User precedence. [verified] https://docs.grok.com/build/agents-window/rules

**Gemini CLI**
- Hierarchy: `~/.gemini/GEMINI.md`, then project root (marked by `.git`) and ancestors, then subdirectories (respecting `.gitignore`/`.geminiignore`). `/memory show|refresh|add`. [verified] https://google-gemini.github.io/gemini-cli/docs/cli/gemini-md.html

**Grok Build**
- AGENTS.md in root and subdirectories; nested files combine with parent files and the more specific file wins. [verified] https://docs.grok.com/build/agents-window/rules
- Project `.mdc` rules must use `.mdc`; a plain `.md` in `.cursor/rules/` is ignored by the Agents Window. [verified] same URL

## 2. Skills portability (Agent Skills standard)

- Agent Skills = folder with `SKILL.md` (`name`, `description` required), optional `scripts/`, `references/`, `assets/`. [verified] https://agentskills.io/home
- Claude Code follows the standard and adds fields (`disable-model-invocation`, `context: fork`, `allowed-tools`, `hooks`, etc.); unknown fields are silently ignored in Claude Code but cause an error on claude.ai/Skills API. [verified] https://code.claude.com/docs/en/skills
- Grok Build requires `name` to match the parent folder name and supports `paths`, `disable-model-invocation`. [verified] https://docs.grok.com/build/agents-window/skills
- Codex: "Skills build on the open agent skills standard." [verified] https://learn.chatgpt.com/docs/build-skills
- Cursor: the Cursor-branded skills page now redirects to a Grok-hosted page that uses `.cursor/skills` paths and calls Agent Skills an open standard; Cursor's own statement not read directly. [verified for the Grok-hosted page only] https://docs.grok.com/build/agents-window/skills
- Portable choice for our repo: author skills in `.agents/skills/<name>/SKILL.md` (read by Codex, Gemini, Grok, Cursor) and symlink or copy into `.claude/skills/` for Claude Code. [inference from the lists above; Claude Code reading `.agents/skills` not verified]

## 3. Guardrails that work for every agent

- **Server-side is the only gate that every agent obeys.** GitHub branch protection can require PRs, approvals, required status checks, up-to-date branches, restricted pushes, and include admins. [verified] https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
- **CODEOWNERS:** file in `.github/`, root or `docs/`; last matching pattern wins; "Require review from Code Owners" makes owner approval mandatory; CODEOWNERS must be on the PR base branch. [verified] https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
- **Local pre-commit hooks:** live in `$GIT_DIR/hooks` or `core.hooksPath`; must be executable; bypassed by `--no-verify`. Shared hooks therefore need `core.hooksPath` pointing at a tracked directory (that last step is inference). [verified] https://git-scm.com/docs/githooks
- **Claude Code hooks:** `PreToolUse` with exit 2 blocks the tool call; `Stop` hook can keep Claude working; hook events include `TeammateIdle`, `TaskCompleted`. Hooks run under `claude -p` unless `--bare`. [verified] https://code.claude.com/docs/en/hooks , https://code.claude.com/docs/en/headless
- **Claude deny rules** are enforced by the client, not the model; CLAUDE.md is guidance only. Bash allow-prefix rules are fragile (e.g., `Bash(curl http://github.com/ *)` is bypassable). [verified] https://code.claude.com/docs/en/permissions , https://code.claude.com/docs/en/memory
- **Codex sandbox:** `workspace-write` plus `on-request` is the "Auto" preset; `.git`, `.agents`, `.codex`, `.aws` read-only even there. [verified] https://learn.chatgpt.com/docs/agent-approvals-security
- **Grok `--always-approve`** is the only documented approval switch; use without it for review runs. [verified] https://docs.grok.com/build/cli/headless-scripting
- **Cursor:** team rules can be enforced by admins; headless mode can be disabled by team admins. [unverified] https://cursor.com/docs/cli/headless (search excerpt)

## 4. Claude Code as orchestrator

**Headless invocation (verified)**
- `claude -p` exits 0 on success, non-zero on failure; in-run failures print on stdout. [verified] https://code.claude.com/docs/en/headless
- `--output-format json` returns `result`, `session_id`, `total_cost_usd`; `structured_output` with `--json-schema`. [verified] https://code.claude.com/docs/en/headless
- `--permission-mode auto|dontAsk|acceptEdits`; `-p` starts in Manual mode when nothing sets a mode (v2.1.302+). [verified] https://code.claude.com/docs/en/headless
- Bash fan-out example: `claude -p ... --output-format stream-json --verbose --include-partial-messages`. [verified] https://code.claude.com/docs/en/headless
- Bare mode (`--bare`) skips hooks, skills, subagents, MCP, CLAUDE.md; needs `ANTHROPIC_API_KEY`. Hooks do NOT run with `--bare`. [verified] https://code.claude.com/docs/en/headless

**Wrapping other agents from Claude Code**
- Call them as shell commands: `codex exec --json ...`, `grok -p ... --output-format streaming-json`, `gemini -p ... --output-format json`, `cursor-agent -p ...`. Each is a separate process with its own auth and sandbox. [inference from verified headless docs above]
- Codex MCP server path: removed (see Key facts). The official Codex plugin for Claude Code (`openai/codex-plugin-cc`) wraps the local Codex CLI/app server with `/codex:review` and `/codex:rescue`; primary page not fetched. [unverified] https://github.com/openai/codex-plugin-cc (search excerpt only)

**Claude Code subagents (verified)**
- Files in `.claude/agents/*.md`; `isolation: worktree` gives an isolated repo copy; worktree branches from default branch unless `worktree.baseRef: "head"`. [verified] https://code.claude.com/docs/en/sub-agents , https://code.claude.com/docs/en/worktrees
- Nested subagents up to three layers by default. [verified] https://code.claude.com/docs/en/sub-agents
- Custom subagents spawned from main conversation start in the background by default. [verified] https://code.claude.com/docs/en/sub-agents

**Agent teams (verified, experimental)**
- Enable with `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`; teammates share a task list and message each other; not spawned in `-p` mode. [verified] https://code.claude.com/docs/en/agent-teams
- "Two teammates editing the same file leads to overwrites. Break the work so each teammate owns a different set of files." [verified] https://code.claude.com/docs/en/agent-teams
- Token cost scales linearly with teammates; 3-5 teammates recommended. [verified] https://code.claude.com/docs/en/agent-teams
- Teammates start with the lead's permission mode; `bypassPermissions` propagates. [verified] https://code.claude.com/docs/en/agent-teams

**Git worktrees (verified)**
- `claude --worktree <name>` / `-w`: creates `.claude/worktrees/<name>/` on branch `worktree-<name>`, base = default remote branch. [verified] https://code.claude.com/docs/en/worktrees
- `.worktreeinclude` copies gitignored files (e.g., `.env`) into new worktrees; gitignored files do not count as work at cleanup. [verified] https://code.claude.com/docs/en/worktrees
- `-p` runs have no exit prompt, so their worktrees are not cleaned up; remove with `git worktree remove`. [verified] https://code.claude.com/docs/en/worktrees
- Git refuses to check out one branch in two worktrees, so each agent needs its own branch (git-worktree man page not fetched). [unverified] https://git-scm.com/docs/git-worktree
- Non-Claude agents (Codex, Grok, Cursor) do not create worktrees via Claude; create them yourself with `git worktree add ../repo-<agent> -b <agent>/<task>`. [inference]

**Claude-to-other-model limits (verified)**
- Anthropic does not support non-Claude models in Claude Code via any gateway; do not build the plan on LiteLLM-to-xAI inside Claude Code. [verified] https://code.claude.com/docs/en/llm-gateway

## 5. Anthropic guidance on multi-agent work

- Multi-agent systems use about 15x tokens of chat; agents about 4x. [verified] https://www.anthropic.com/engineering/multi-agent-research-system
- Each subagent needs "an objective, an output format", tool guidance, and clear boundaries; vague briefs duplicate work. [verified] same URL
- Poor fit: "domains requiring shared context or many inter-agent dependencies"; "most coding tasks involve fewer truly parallelizable tasks than research." [verified] same URL
- Best practice: give Claude a check to run (tests, typecheck, screenshot); ask for evidence, not "all tests pass." [verified] https://code.claude.com/docs/en/best-practices
- Use a fresh-context reviewer subagent with a spec file; tell it to "skip style" or it will always find something. [verified] https://code.claude.com/docs/en/best-practices
- Deterministic rules belong in hooks, deny rules or managed settings, not CLAUDE.md. [verified] https://code.claude.com/docs/en/best-practices

## 6. Practitioner patterns (weak sources, all [unverified])

- One worktree per agent, one branch per task, one agent per worktree. [unverified] https://www.vincentschmalbach.com/how-to-run-multiple-coding-agents-in-parallel-with-one-git-worktree-per-agent/ , https://augmentcode.com/guides/git-worktrees-parallel-ai-agent-execution
- Parallel agents are mostly a source-control and governance problem; one branch and working directory per agent. [unverified] https://dzone.com/articles/two-ai-coding-agents
- Read-only subagents fan out for research; writes serialized per worktree. [unverified] https://docs.openwebui.com/ecosystem/computer/use-cases/parallel-agents-on-worktrees
- More agents only help when review keeps pace. [unverified] https://www.vincentschmalbach.com/how-to-run-multiple-coding-agents-in-parallel-with-one-git-worktree-per-agent/
- No 2026 hackathon-winner write-up with concrete detail was found in search. [unverified]

## Implications for our repo (short)

- One AGENTS.md as source of truth; CLAUDE.md = `@AGENTS.md` plus Claude-only notes. Keep under 200 lines.
- Skills in `.agents/skills/`; symlink to `.claude/skills/` for Claude Code.
- Server-side gate: protected main, required CI, CODEOWNERS on `.github/`, `AGENTS.md`, `CLAUDE.md`, `.claude/`, `.cursor/`, `.grok/`.
- Do not depend on Gemini CLI or Claude-to-Grok routing. Grok/Codex run as Bash-invoked headless CLIs with per-agent worktrees.
- Verify the Grok Build CLI version and `--output-format` output on the day; the Cursor-to-Grok docs redirect is unexplained.

## Blocked / could not read

- https://x.ai/grokathon: HTTP 403.
- https://cursor.com/docs/* : 308 redirects to docs.grok.com; headless/parameters/output-format pages not read directly. Permissions config for cursor-agent unknown.
- https://developers.openai.com/codex/* : 308 to learn.chatgpt.com. learn.chatgpt.com/docs/security returned the Codex Security overview, not sandbox details; agent-approvals-security was read instead. learn.chatgpt.com/docs/skills returned 404 (build-skills was read).
- https://docs.grok.com/build/cli/overview and https://docs.grok.com/build/agents-window/overview: 404. docs.grok.com/build/overview was read instead.
- https://agentskills.io/clients.md: client list rendered empty (JS).
- https://code.claude.com/docs/en/hooks and /sub-agents: truncated at 100 KB; remaining sections (full decision control, context management) not read.
- https://github.com/openai/codex README: no mention of `exec`, `mcp`, or AGENTS.md.
- Not verified: whether Claude Code reads `.agents/skills/`; whether Codex reads `.claude/skills/` (page does not mention it); Gemini sandbox settings; Grok permission config file.
- Not verified: "Grok Build Hackathon Vienna" date (18 Dec 2026), rules, sponsor tooling.
