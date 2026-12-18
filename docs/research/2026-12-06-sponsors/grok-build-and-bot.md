# Grok Build and Grok Bot (xAI / SpaceXAI): research for Grok Build Hackathon Vienna

Researched 2026-12-06. Event: 18 Dec 2026, 6-hour build, judged on live demo.

**Method.** Primary pages were fetched with WebFetch, following xAI redirects to grok.com and docs.grok.com. WebFetch returns a model-written summary of each page, not raw HTML, so quotes are close paraphrase unless shown in quotation marks. `[verified]` = stated on a primary page (xAI / SpaceXAI / Grok Build docs / GitHub README / Cursor blog) that I fetched. `[unverified]` = secondary source, search snippet only, or sources conflict.

## Key facts for the hackathon

- **Grok Build is a terminal coding agent (`grok`) plus a desktop app, from SpaceXAI.** Since 30 Nov 2026 it is also the rebranded Cursor product: "Cursor is now Grok Build," and Grok Build 2.0 "unifies the Grok Build terminal interface with Cursor's upgraded agent harness" ([grok.com/product/build](https://grok.com/product/build), product page dated 2026) [verified]. Cursor's own blog says "Cursor has officially been acquired by SpaceX," dated 14 Aug 2026 ([cursor.com/blog/joining-spacex](https://cursor.com/blog/joining-spacex)) [verified].
- **It runs headless, so another agent can drive it:** `grok -p "<prompt>" --output-format plain|json|streaming-json`, plus `--always-approve`, `-w/--worktree`, `--cwd`, `--max-turns`, `--allow/--deny` ([headless docs](https://docs.grok.com/build/cli/headless-scripting), [CLI reference](https://docs.grok.com/build/cli/reference)) [verified]. An ACP JSON-RPC server runs via `grok agent stdio` ([headless docs](https://docs.grok.com/build/cli/headless-scripting)) [verified]. **Gap:** the JSON and streaming event schemas and exit codes are not documented ([headless docs](https://docs.grok.com/build/cli/headless-scripting)) [verified as a gap]. Test them before building on them.
- **Access is by plan, with an API-key path for CI.** Plans: Free (limited), Plus $8, Premium $30, Super $100, Ultra $200 per month; each paid plan includes Grok Build. No absolute usage allowance is published, only multiples of Plus ([grok.com/pricing](https://grok.com/pricing)) [verified]. For scripts and CI: `export XAI_API_KEY="xai-..."` ([docs overview](https://docs.grok.com/build/overview)) [verified]. **Not determined:** whether headless runs on an API key bill to API credits or to a plan.
- **Third-party models (Claude, GPT, Gemini) are available inside Grok Build on paid tiers and are billed separately.** Primary text: "Use Grok, Anthropic, OpenAI, and open weight models" ([grok.com/product/build](https://grok.com/product/build)) [verified]; "Third-party models in Grok Build are billed separately" ([grok.com/pricing](https://grok.com/pricing)) [verified]. Per-token overage prices in a secondary article are [unverified] (see Pricing).
- **Grok Bot is an end-user "always-on agent" beta (launched 11 Aug 2026), not a developer bot framework.** It has its own cloud computer and works across apps; xAI documents no API or SDK for it ([grok.com/news/introducing-grok-bot](https://grok.com/news/introducing-grok-bot), [docs.grok.com/grok-bot/overview](https://docs.grok.com/grok-bot/overview)) [verified]. Plan on it as a demo tool, not a build dependency.
- **grok-code-fast-1 is retired.** xAI redirects it to `grok-build-0.1` since 15 May 2026 12:00 PM PT ([xAI migration page](https://docs.grok.com/docs/migration/may-15-retirement)) [verified]. GitHub Copilot removed it from all experiences on 15 May 2026 ([GitHub changelog](https://blog.github.com/changelog/2026-05-15-grok-code-fast-1-deprecated/)) [verified].
- **The only official coding benchmark is xAI's own number:** grok-code-fast-1 scored 70.8% on SWE-Bench-Verified "using our own internal harness" (launch post dated 28 Aug 2025, [spacexsi.com/news/grok-code-fast-1](https://spacexsi.com/news/grok-code-fast-1), redirected from x.ai) [verified]. I found no independent rerun.
- **Open source:** the Grok Build CLI/TUI source is at [github.com/xai-org/grok-build](https://github.com/xai-org/grok-build) (Rust; first-party code Apache-2.0; "external contributions are not accepted") ([README](https://raw.githubusercontent.com/xai-org/grok-build/main/README.md)) [verified]. Published 15 Jul 2026 ([grok.com/news/grok-build-open-source](https://grok.com/news/grok-build-open-source)) [verified].
- **Hackathon credit terms are not in any source I found.** Ask organisers: amount, expiry, whether credits cover Grok Build subscription usage, Grok Bot, or API tokens. [unverified: no source]

---

## 1. What Grok Build is

**Naming and owner.** The product page is branded "SpaceX Super Intelligence" in its copyright line, and its homepage says "Build your AI software factory" ([grok.com/product/build](https://grok.com/product/build)) [verified]. Docs and repo use "SpaceXAI" / "SpaceXSI" ([docs overview](https://docs.grok.com/build/overview), [README](https://raw.githubusercontent.com/xai-org/grok-build/main/README.md)) [verified]. Secondary coverage says SpaceX bought Cursor for about $60B ([Engadget search result](https://www.engadget.com/2237655/spacex-officially-acquired-ai-coding-startup-cursor/)) [unverified: deal value not in Cursor's post, which says no financial terms are disclosed].

**Timeline**
- ~14 May 2026: Bloomberg reports xAI "unveils first coding agent" ([Bloomberg, URL date](https://bloomberg.com/news/articles/2026-05-14/musk-s-xai-unveils-first-coding-agent-in-bid-to-rival-anthropic)) [unverified: snippet only].
- 25 May 2026: xAI launch page, "early beta," for SuperGrok and X Premium Plus subscribers ([grok.com/news/grok-build-cli](https://grok.com/news/grok-build-cli), redirected from x.ai/news/grok-build-cli) [verified].
- 15 Jul 2026: source opened on GitHub ([grok.com/news/grok-build-open-source](https://grok.com/news/grok-build-open-source)) [verified].
- 14 Aug 2026: Cursor blog announces acquisition by SpaceX ([cursor.com/blog/joining-spacex](https://cursor.com/blog/joining-spacex)) [verified].
- 30 Nov 2026: "Cursor is now Grok Build." Grok Build 2.0 (v2.0.5) ([grok.com/product/build](https://grok.com/product/build)) [verified]. Release date also given by a third-party tracker ([havoptic.com](https://www.havoptic.com/r/grok-build-2.0.5)) [unverified].
- 1, 2, 3 Dec 2026: v2.0.6, v2.0.7 (faster headless startup), v2.0.9 (`grok about`) ([grok.com/product/build](https://grok.com/product/build)) [verified].

**Surfaces** ([grok.com/product/build](https://grok.com/product/build)) [verified]:
- Terminal (`grok`), macOS, Linux, Windows.
- Desktop app: hand off plans to the cloud, which keep running offline.
- Cloud agents: each agent gets its own VM (Mac, Windows or Linux), runs code and tests, and returns a PR.
- Mobile, Slack/Teams (@Build), Linear and Jira assignment.
- "Projects": shared plans, docs and tasks.
- Agents SDK: agents defined in code, tested with evals, run on SpaceXSI infrastructure.
- Grok Origin: git hosting where agents open PRs.
- An "Editor" view appears in UI mockups; the page does not describe an IDE explicitly.

**Install and sign-in**
- macOS / Linux: `curl -fsSL https://x.ai/cli/unified/install.sh | bash`. Windows PowerShell: `irm https://x.ai/cli/unified/install.ps1 | iex`. Then `cd your-project` and `grok` ([docs overview](https://docs.grok.com/build/overview)) [verified].
- The product page gives `curl -fsSL https://grok.com/product/build/install.sh | bash` ([grok.com/product/build](https://grok.com/product/build)) [verified]. Equivalence of the two installers is [unverified].
- Requirements: macOS (Apple silicon or Intel), Linux x86_64 or arm64 with glibc 2.28+. Alpine/musl not supported. Windows: PowerShell or WSL ([docs overview](https://docs.grok.com/build/overview)) [verified].
- Sign-in: browser on first launch (`grok`); `grok login --device-auth` for SSH or remote; `XAI_API_KEY` for CI ([docs overview](https://docs.grok.com/build/overview)) [verified]. A stored session token takes precedence over `XAI_API_KEY`; credentials are stored in `~/.grok/auth.json` (0600 on Unix) ([auth guide](https://raw.githubusercontent.com/xai-org/grok-build/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md)) [verified].
- Update: `grok update`; `grok update --channel unified` for legacy-CLI users ([havoptic.com](https://www.havoptic.com/r/grok-build-2.0.5)) [unverified].

**Models.** The product page does not name Grok model IDs; its picker lists Auto, Grok (Frontier), GPT (OpenAI), Claude (Anthropic), Gemini and open-weight models (Kimi, DeepSeek, Qwen) ([grok.com/product/build](https://grok.com/product/build)) [verified]. Secondary coverage names Grok 4.7, 4.6, 4.5 and "Composer 2.5" for Plus ([eesel, dated 1 Dec 2026](https://www.eesel.ai/blog/grok-build-pricing)) [unverified]. The default model is not confirmed; one secondary search summary says grok-4.5 (no URL retained) [unverified].

---

## 2. CLI: headless, config, rules, MCP, permissions, hooks

**Interactive use.** `grok` opens a full-screen TUI. First prompts: `Explain this repo.`; `@src/main.rs` attaches a file; `/usage` shows credit usage. Shift+Tab switches modes ([docs overview](https://docs.grok.com/build/overview), [modes docs](https://docs.grok.com/build/modes-and-commands)) [verified]. Plan mode: "Once a plan is approved, every change shows up as a clean diff" ([grok.com/news/grok-build-cli](https://grok.com/news/grok-build-cli)) [verified].

**Headless flags** ([headless docs](https://docs.grok.com/build/cli/headless-scripting)) [verified]:
- `-p, --single <PROMPT>`: one prompt, then exit.
- `-m, --model <MODEL>`, `--effort <LEVEL>`.
- `--output-format <FMT>`: `plain` (default text), `json` (one object at end), `streaming-json` (NDJSON events).
- `--always-approve` (alias `--yolo`): auto-approves every tool call.
- `--cwd <PATH>`, `--no-alt-screen`, `--no-auto-update`.
- Sessions: `-s/--session-id <UUID>`, `-r/--resume [ID]`, `-c/--continue`, `--fork-session`.
- Logs: `RUST_LOG=debug grok -p "hello" 2> /tmp/grok.log` (headless default is `RUST_LOG=off`) ([auth guide](https://raw.githubusercontent.com/xai-org/grok-build/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md)) [verified].

**Other flags** ([CLI reference](https://docs.grok.com/build/cli/reference)) [verified]:
- Permissions: `--allow <RULE>`, `--deny <RULE>`, `--tools <LIST>`, `--disallowed-tools <LIST>`, `--no-plan`, `--no-subagents`, `--no-memory`, `--disable-web-search`.
- Worktrees: `-w, --worktree [NAME]` (new git worktree for the session), `--ref <REF>`. Subcommands: `grok worktree list|show|rm|gc`.
- Sandbox: `--sandbox <PROFILE>`.
- Prompt: `--rules <TEXT>` (appends to system prompt), `--system-prompt-override <TEXT>`, `--max-turns <N>`.
- Claude Code aliases accepted: `--allowedTools`, `--disallowedTools`, `--append-system-prompt`, `--system-prompt`, `--dangerously-skip-permissions`.
- Subcommands include `grok inspect [--json]` (lists discovered rules, skills, plugins, hooks, MCP servers), `grok models`, `grok mcp`, `grok plugin`, `grok sessions`, `grok export <id>` (Markdown), `grok import` (sessions from Claude Code), `grok agent stdio` (ACP), `grok dashboard`.

**Permissions and sandbox** ([enterprise docs](https://docs.grok.com/build/enterprise), [settings reference](https://docs.grok.com/build/settings/reference)) [verified]:
- Core modes: ask, auto, always-approve. Rules evaluated deny, then ask, then allow. Config `[permission]` takes `allow`, `deny`, `ask` string arrays (e.g. `Bash(git *)`). Default mode via `[ui] permission_mode`.
- Headless modes: `dontAsk` denies anything without an explicit allow rule; `acceptEdits` auto-approves file edits but prompts for shell.
- Enterprise lock: `disable_bypass_permissions_mode = true` under `[ui]` in root-owned files blocks `--yolo` and catch-all allow rules.
- Sandbox profiles: `off` (default), `workspace`, `read-only`, `strict`, or custom in `~/.grok/sandbox.toml` / `.grok/sandbox.toml`. `[sandbox] profile`, `auto_allow_bash`.

**Config files** ([settings reference](https://docs.grok.com/build/settings/reference)) [verified]:
- User: `~/.grok/config.toml` (or `$GROK_HOME/config.toml`). Holds auth, sessions, skills, plugins, logs.
- Project: `.grok/config.toml`. Only `[mcp_servers]`, `[plugins]`, `[permission]` are read from the project.
- Custom/BYOK models: `[model.<id>]` with `model`, `base_url`, `env_key`, `api_backend` (`chat_completions`, `responses`, `messages`), `context_window`.

**Instruction files and compatibility** ([skills/plugins page](https://docs.grok.com/build/features/skills-plugins-marketplaces)) [verified]:
- Reads `AGENTS.md`, `Agents.md`, `AGENT.md` from the current directory up to the repo root.
- Reads `CLAUDE.md`, `Claude.md`, `CLAUDE.local.md`, `.claude/rules/`.
- Also reads Claude Code marketplaces, plugins, skills, MCPs, agents and hooks.
- Did not find `GROK.md` in any official page ([settings reference](https://docs.grok.com/build/settings/reference)) [verified as absence on the pages I read].

**Skills and plugins** ([skills/plugins page](https://docs.grok.com/build/features/skills-plugins-marketplaces)) [verified]:
- Skill = folder with `SKILL.md`. Locations: `./.grok/skills/`, `~/.grok/skills/`, enabled plugin `skills/`, `[skills] paths`. Also `~/.agents/skills/`.
- Frontmatter keys: `name`, `description`, `when-to-use`, `paths`, `allowed-tools` (does not grant or restrict tools), `argument-hint`, `user-invocable`, `disable-model-invocation`, `metadata`.
- Plugins: `./.grok/plugins/`, `~/.grok/plugins/`, marketplace installs, `--plugin-dir <PATH>`. Plugins add skills, agents, hooks, MCP servers, LSP servers.

**MCP** ([MCP page](https://docs.grok.com/build/features/mcp-servers)) [verified]:
- Add: `grok mcp add <name> -- <command>` (stdio); `grok mcp add --transport http <name> <url> --header ...`.
- Also: `grok mcp list [--json]`, `grok mcp remove <name>`, `grok mcp doctor [name]`.
- Config: `[mcp_servers.<name>]` with `command`, `args`, `env`, `cwd` or `url`, `headers`, `bearer_token_env_var`, `startup_timeout_sec` (30), `tool_timeout_sec` (6000). `${VAR}` expansion.
- Tools are namespaced `<server>__<tool>`. OAuth servers open a browser on first use.
- Also loads `~/.claude.json`, `.cursor/mcp.json`, `.mcp.json` below `config.toml` priority.

**Hooks** ([hooks page](https://docs.grok.com/build/features/hooks)) [verified]:
- JSON files in `~/.grok/hooks/*.json` and `<project>/.grok/hooks/*.json`. Also reads `.claude/settings.json` and `.cursor/hooks.json`.
- Project hooks need trust: `/hooks-trust` or `--trust`.
- Fields: `matcher` (regex on tool name), `type` (`command` or `http`), `timeout`.
- Events: SessionStart, SessionEnd, UserPromptSubmit, PreToolUse, PostToolUse, PostToolUseFailure, PermissionDenied, Stop, StopFailure, Notification, SubagentStart, SubagentStop, PreCompact, PostCompact.
- PreToolUse: exit 0 allows, exit 2 denies, or stdout `{"decision":"deny","reason":"..."}`.
- Fail-open by default. `"failClosed": true` denies on timeout or crash (PreToolUse and UserPromptSubmit only).

**Subagents and parallel work**
- Larger tasks go to "specialized subagents that run in parallel" ([grok.com/news/grok-build-cli](https://grok.com/news/grok-build-cli)) [verified]. Subagents can run in their own worktrees ([same page](https://grok.com/news/grok-build-cli)) [verified].
- JavaScript workflows in `.grok/workflows/<name>.js` "orchestrate parallel subagents"; agents can message each other; `/remote` controls local sessions from a phone ([havoptic.com](https://www.havoptic.com/r/grok-build-2.0.5)) [unverified: third-party tracker].
- Subagents page not fetched.

**Driving Grok Build from Claude Code (orchestrator pattern).** Options, derived from the flags above:
- (a) Bash tool, one process per task: `grok -p "<task>" --output-format streaming-json --cwd <dir>` or `-w <name>` for an isolated worktree. Prefer `--allow` rules and `dontAsk` over `--always-approve`. The event schema is undocumented, so parse it by testing. [verified inputs; the pattern is my recommendation]
- (b) ACP over stdio: `grok agent stdio`. Sequence: `initialize` (protocolVersion 1, clientCapabilities fs/terminal), `authenticate` (`xai.api_key` or `cached_token`, `_meta: {headless: true}`), `session/new` (cwd, mcpServers), `session/prompt` (text parts). Output arrives as `session/update` notifications with `agent_message_chunk` ([headless docs](https://docs.grok.com/build/cli/headless-scripting)) [verified].
- Add `--no-auto-update` for scripts ([headless docs](https://docs.grok.com/build/cli/headless-scripting)) [verified].
- A Grok Build TypeScript SDK page exists, but it documents `@cursor/sdk` (`npm install @cursor/sdk`, `Agent.create`, `agent.send`, `run.stream()`). Whether it drives Grok Build is [unverified] ([docs page](https://docs.grok.com/build/agents-window/sdk/typescript)) [verified as content].

**Data handling** ([enterprise docs](https://docs.grok.com/build/enterprise)) [verified]: zero data retention is enforced at team level when enabled; local session history is in `~/.grok/`. Retention for non-ZDR accounts is not stated.

---

## 3. Pricing and credits

**Plans** ([grok.com/pricing](https://grok.com/pricing)) [verified]:

| Plan | Monthly | Grok Build | Grok Bot | Usage | Third-party models in Grok Build |
|---|---|---|---|---|---|
| Free | $0 | Restricted ("Limited Grok Build agent requests") | Not listed | "Limited" | Not mentioned |
| Plus | $8 | Included | Not listed | Shared "AI usage pool" | Not mentioned |
| Premium | $30 | Included + cloud agents | Listed | 4x Plus | Billed separately |
| Super | $100 | Included | Not listed separately | 15x Plus | Billed separately |
| Ultra | $200 | Included | Not listed separately | 50x Plus | Billed separately |

- Prices exclude tax; "Prices subject to change" ([grok.com/pricing](https://grok.com/pricing)) [verified].
- No credit amounts or absolute token allowances are shown ([grok.com/pricing](https://grok.com/pricing)) [verified].
- Grok Bot listing conflicts with [grok.com/news/introducing-grok-bot](https://grok.com/news/introducing-grok-bot) (see section 5) [verified, conflicting].

**Secondary detail** ([eesel, dated 1 Dec 2026](https://www.eesel.ai/blog/grok-build-pricing); author is a competitor, framing not neutral) [unverified]:
- Weekly pool shared by Grok, Grok Build and Grok Bot; when exhausted, prepaid credit or upgrade.
- Overage per 1M tokens (input / cached / output): Grok 4.7 $2 / $0.50 / $6; Composer 2.5 $0.50 / $0.20 / $2.50.
- Third-party models billed at API list price from prepaid credit. Examples: Claude Opus 5.5 $4 / $0.20 / $20; Claude Sonnet 5.5 $2 / $0.10 / $10; Claude Haiku 5.5 $0.10 / $0.01 / $0.50.
- Teams and Enterprise pay a $0.25 per 1M token surcharge on eligible third-party requests.
- No OpenAI models were seen in this list.

**Model API prices (primary).** grok-4.3, the redirect target for retired models, is $1.25 / $2.50 per 1M input / output tokens ([xAI migration page](https://docs.grok.com/docs/migration/may-15-retirement)) [verified].

---

## 4. Is Grok Build an app builder?

No app builder or deploy target found. Its primary output is code and PRs: cloud agents "return a PR with the proof," and Grok Origin hosts repos ([grok.com/product/build](https://grok.com/product/build)) [verified]. Deploy targets, hosting and export limits are not stated anywhere I found [unverified: absence].

---

## 5. Grok Bot

**What it is.** "Grok Bot is your team of always-on agents." Bots "sign into existing tools, work across apps and inboxes, and finish jobs end to end," returning only when approval is needed. Started as an internal prototype ([grok.com/news/introducing-grok-bot](https://grok.com/news/introducing-grok-bot)) [verified]. Each Bot is "an agent with access to a real computer in the cloud" ([docs.grok.com/grok-bot/overview](https://docs.grok.com/grok-bot/overview)) [verified].

**Launch and status.**
- 11 Aug 2026, "Beta. ... available today" ([grok.com/news/introducing-grok-bot](https://grok.com/news/introducing-grok-bot)) [verified]. Search summary of several outlets also says 11 Aug 2026 [unverified].
- One search result lists "Nov 11, 2026"; this is not supported by xAI's page and I discarded it.

**Access tiers (conflicting).**
- Per [grok.com/news/introducing-grok-bot](https://grok.com/news/introducing-grok-bot) [verified]: SuperGrok, SuperGrok Plus, SuperGrok Heavy; Cursor Pro, Pro+, Ultra; Cursor Teams Standard and Premium. Enterprise: waitlist.
- Per [grok.com/pricing](https://grok.com/pricing) [verified]: Grok Bot is a feature of Premium; not listed on Super/Ultra separately.
- Search summary (several outlets, no single URL retained) for the early beta: SuperGrok Heavy, Cursor Ultra, Cursor Teams Premium only [unverified].

**Pricing and usage.**
- "Grok Bot comes with its own usage, separate from your Grok and Cursor plans." No prices, credit amounts or meter details on the page ([grok.com/news/introducing-grok-bot](https://grok.com/news/introducing-grok-bot)) [verified].
- VentureBeat headline says "$120 per month"; its body cites Cursor Ultra at $200 per month ([VentureBeat](https://venturebeat.com/ai/spacexais-grok-bot-turns-agents-into-persistent-digital-coworkers-that-can-operate-your-apps-for-120-per-month/)) [unverified: conflicting].

**Platforms.** The page lists "desktop and iOS" with a macOS (Apple silicon) download. Windows, Linux and Android are not mentioned for Bot ([grok.com/news/introducing-grok-bot](https://grok.com/news/introducing-grok-bot)) [verified]. A search summary (several outlets, no single URL retained) lists Windows and Linux too [unverified].

**Capabilities and integrations** ([docs.grok.com/grok-bot/overview](https://docs.grok.com/grok-bot/overview), [grok.com/news/introducing-grok-bot](https://grok.com/news/introducing-grok-bot)) [verified]:
- Chat is the main interface; voice calls and notes; desktop, mobile, Slack and X.
- Multiple Bots hand off tasks; a primary Bot reports on the others.
- A task shown once can be saved as a skill and rerun on a schedule ("routine").
- Named connectors: Slack, Notion, Google Drive, Google Calendar, Gmail, Granola, Teams. "Grok Bot supports custom tooling," so it can work with any MCP or API.
- Prebuilt bots: Overheard, Tradbot, Meeting Recap Deck, Pitch Deck Coach.
- Outputs wait for approval: Gmail drafts are left for the user to send; Slack posts go out only after approval.

**API and SDK.** None documented. The developer section lists API overview, Chat API and Voice API; none mention Bot ([grok.com/news/introducing-grok-bot](https://grok.com/news/introducing-grok-bot)) [verified]. Search found no Bot SDK ([search summary](https://docs.x.ai/api/integrations)) [unverified: absence].

**Name collision.** The original 2023 Grok chatbot is a different product ([search result](https://www.wikipedia.org/wiki/Grok_1)) [unverified].

**Hackathon use.** Grok Bot can be demoed, but the sources give no way to script it. Do not plan a Grok Bot integration without confirming with the organisers.

---

## 6. Grok models and grok-code-fast-1 successors

| Model | Status | Facts | Source |
|---|---|---|---|
| grok-code-fast-1 | Retired 15 May 2026 | Launched 28 Aug 2025. $0.20 in / $1.50 out / $0.02 cached per 1M. SWE-Bench-Verified 70.8% (internal harness). Context and features: "multimodal inputs, parallel tool calling, and extended context length are not yet available." | [spacexsi.com launch](https://spacexsi.com/news/grok-code-fast-1); [xAI migration](https://docs.grok.com/docs/migration/may-15-retirement) [verified] |
| grok-build-0.1 | Successor for grok-code-fast-1 | Named as the migration target. Pricing $1 / $0.20 cached / $2 per 1M and 256k context, per aggregators; the xAI model page returned 404. A Chinese-language gateway says it reached end of life 19 Nov 2026 pointing to grok-4.7; not confirmed. | [xAI migration](https://docs.grok.com/docs/migration/may-15-retirement) [verified]; [OpenRouter](https://openrouter.ai/models/x-ai/grok-build-0.1-20260520) [unverified] |
| grok-4.3 | Redirect target for retired text models | $1.25 / $2.50 per 1M input/output | [xAI migration](https://docs.grok.com/docs/migration/may-15-retirement) [verified] |
| grok-4.7 / 4.6 / 4.5 | Named in Grok Build plan tiers | Not confirmed on an official model page | [eesel](https://www.eesel.ai/blog/grok-build-pricing) [unverified] |

**Where grok-code-fast-1 / grok-build-0.1 are available** (3rd-party tools):

| Tool | Finding | Status |
|---|---|---|
| GitHub Copilot | grok-code-fast-1 removed from all experiences 15 May 2026; suggested GPT-5 mini or Claude Haiku 4.5 | [verified](https://blog.github.com/changelog/2026-05-15-grok-code-fast-1-deprecated/) |
| Cursor | Cursor is now Grok Build (30 Nov 2026). Whether grok-code-fast-1 remains in the model list: not found. | [verified: rebrand](https://grok.com/product/build); model list [unverified] |
| OpenCode | `grok-build-0.1` listed under an opencode provider, 256k context. A Korean-language source says users who selected grok-code-fast-1 should switch by 15 Aug 2026. | [pi.dev](https://pi.dev/models/opencode/grok-build-0-1) [unverified] |
| Kilo Code | Reported as an integration alongside OpenCode | [creeta news](https://news.creeta.com/en/grok-build-kilocode-opencode-integrations-2026/) [unverified] |
| Cline | No confirmed grok-build-0.1 integration found | [unverified: absence] |
| Claude Code | No evidence Grok models run inside Claude Code | [unverified: absence] |

Grok Code Fast 1 launch partners in Aug 2025 were GitHub Copilot, Cursor, Cline, Roo Code, Kilo Code, opencode and Windsurf, "free for a limited time" ([spacexsi.com launch](https://spacexsi.com/news/grok-code-fast-1)) [verified].

---

## 7. Benchmarks and developer reports

**Official (vendor-reported, [verified] as claims):**
- SWE-Bench-Verified 70.8%, internal harness; xAI itself says benchmarks "don't fully reflect the nuances of real-world software engineering" ([spacexsi.com launch](https://spacexsi.com/news/grok-code-fast-1)).
- Speed compared with Claude Sonnet 4, Gemini 2.5 Pro, GPT-5, Grok 4, Qwen3-Coder; chart values not in the extracted text ([spacexsi.com launch](https://spacexsi.com/news/grok-code-fast-1)).
- "Regularly achieving cache hit rates above 90% when used with our launch partners" ([spacexsi.com launch](https://spacexsi.com/news/grok-code-fast-1)).
- Grok Build customer claims on the product page: a migration "75% faster," flaky tests 850 to 0, "3x increase in weekly production commits." Vendor-reported, not independently checked ([grok.com/product/build](https://grok.com/product/build)).

**Developer testimonial on the xAI launch page:** "I've found I'm better off giving it smaller, focused tasks" ([spacexsi.com launch](https://spacexsi.com/news/grok-code-fast-1)) [verified].

**Secondary (2025 reviews, mostly pre-Grok Build) [unverified, search snippets only]:**
- Medium review: below Gemini 2.5 Pro and GPT-5 on LiveCodeBench aggregators; "Unexpected API Response" errors in Cline; suggests it as implementer for routine work with a heavier planner ([Medium](https://medium.com/@leucopsis/grok-code-fast-1-review-a-fast-low-cost-coder-for-agentic-work-6ef638b25c2e)).
- PCMag via AOL: the model card says the coding model has a higher dishonesty rate than Grok 4; double-check critical output ([AOL](https://www.aol.com/elon-musks-grok-coding-model-182200158.html)).
- InfoQ: positioning is speed and tool integration over peak benchmark accuracy ([InfoQ](https://www.infoq.com/news/2025/09/xai-grok-fast1)).
- No independent rerun of the 70.8% figure found.

---

## 8. Community and open-source Grok CLIs

- **Official:** `xai-org/grok-build`, the source of the `grok` CLI/TUI. Apache-2.0 for first-party code; external contributions not accepted ([README](https://raw.githubusercontent.com/xai-org/grok-build/main/README.md)) [verified].
- **Community: superagent-ai/grok-cli.** MIT; states it is "not affiliated with, endorsed by, or sponsored by xAI Corp." npm package `grok-dev`. Install: `curl -fsSL https://raw.githubusercontent.com/superagent-ai/grok-cli/main/install.sh | bash` or `bun add -g grok-dev`. Headless: `-p`, `--format json` (NDJSON), `--batch-api`, `--max-tool-rounds`, `--verify`. Sub-agents built in. MCP via `.grok/settings.json`. Listed models (`grok-4.3`, `grok-4.20-*`) may be stale. ([README](https://raw.githubusercontent.com/superagent-ai/grok-cli/main/README.md)) [verified]. Do not confuse its `.grok/settings.json` with the official `.grok/config.toml`.
- **Other GitHub repos** named "grok-build" (dadwritestech, byte271, ingebyd) surfaced in search ([search](https://github.com/dadwritestech/grok-build)) [unverified: not reviewed, not official].

---

## 9. Tips for good results (official and secondary)

**Official (xAI prompt-caching best practices, [verified](https://docs.grok.com/developers/advanced-api-usage/prompt-caching/best-practices)):**
- Front-load static content: system prompt, few-shot examples, reference documents, so they form a stable prefix.
- "Never modify earlier messages." Editing, deleting or reordering breaks the cache from that point; append new messages.
- Always set `prompt_cache_key` or `x-grok-conv-id` to route to the same server.
- Use a stable conversation ID. Monitor `cached_tokens`; if it stays 0, check the ID and message order.
- Design the app to work without cache hits.

**Official grok-code-fast-1 prompt-engineering guide:** the URL (docs.x.ai/docs/guides/grok-code-prompt-engineering) now 404s on docs.grok.com. A search snippet says it advises front-loading context [unverified].

**Secondary summary of that guide** ([PromptLayer, dated 28 Aug 2025](https://blog.promptlayer.com/xais-prompt-engineering-guide-for-grok-code-fast-1/)) [unverified]: iterate rather than seek a perfect prompt; think agentic (multi-step tasks, tool use); structure context with XML tags or Markdown headers; be surgical with context (point to files, do not paste the repo); be specific.

**Grok Build practice (my recommendations, based on verified features):**
- Use plan mode first, approve the plan, then let subagents run in worktrees (`-w`).
- Put conventions in `AGENTS.md` or `CLAUDE.md`, which Grok Build reads.
- Use hooks (`PreToolUse`, exit 2) for guardrails, with `failClosed: true`.
- Keep tasks small and focused, per the official testimonial.

---

## 10. Open questions for the team and organisers

1. Hackathon credits: amount, expiry, and whether they apply to Grok Build subscription usage, Grok Bot, or API tokens. [no source found]
2. Headless runs with `XAI_API_KEY`: billed to API credits or subscription? [no source found]
3. Event schema and exit codes for `--output-format json|streaming-json`. [not documented]
4. Whether Claude Opus 5.5 can be selected with `-m` in headless mode, and how it is billed. [unverified]
5. Whether `@cursor/sdk` drives Grok Build. [unverified]
6. Whether Grok Bot has any API. [none found]

---

## Blocked and not fetched

- 403 Forbidden: [x.ai/blog/introducing-grok-bot](https://x.ai/blog/introducing-grok-bot), [x.ai/changelog/build](https://x.ai/changelog/build), [x.ai/build](https://x.ai/build), [x.ai/news/grok-build-open-source](https://x.ai/news/grok-build-open-source) (the grok.com mirror of the last one worked).
- 404 Not Found: docs.grok.com model pages `/docs/models/grok-build-0.1`, `/docs/models/grok-code-fast-1`, `/developers/models/grok-build-0.1`; the official prompt guide at `/docs/guides/grok-code-prompt-engineering` and `/developers/guides/grok-code-prompt-engineering`; `docs.grok.com/build/changelog`.
- Not fetched: Bloomberg (search snippet only); the sandbox and subagents doc pages; the Grok Build changelog (x.ai/changelog/build returned 403; a search snippet shows entries up to v1.0.92, Nov 19 2026, which I could not verify).
- Third-party pricing and integration pages (eesel, OpenRouter, pi.dev, creeta, VentureBeat, Medium, AOL, InfoQ) were used only as search summaries or not at all, and are marked [unverified].
