# Sponsor tech and agent workflow: synthesis

Research date: 6 Dec 2026, for the Grok Build Hackathon Vienna (18 Dec, build 12:00–18:00). This file combines nine topic notes in this folder. Each claim is cited in its topic note; this file names the note. Claims tagged *unverified* there stay unverified here. The four claims that drive decisions were re-checked on their primary pages on 6 Dec: Grok Build is Cursor, Grok Build's rules and skills paths, `grok -p` flags, and the Austin rules.

| Note | Covers |
|---|---|
| `xai-api.md` | Models, prices, Responses API, limits, billing traps |
| `xai-agent-tools.md` | Server-side tools (web, X, code, collections), remote MCP, voice, Imagine, cookbook |
| `grok-build-and-bot.md` | Grok Build (coding agent, formerly Cursor), Grok Bot, headless CLI |
| `multi-agent-workflow.md` | Which files each agent reads, headless commands, guardrails, orchestration |
| `langfuse.md`, `daytona.md`, `apify.md` | The three developer-tool sponsors |
| `other-sponsors-and-organiser.md` | Mazed, Imploa, ABC Research, WU Ignite Ventures, SpaceXSI |
| `past-grok-hackathons.md` | Sibling events, their rules and winners |

## The five things that change our plan

1. **Grok Build *is* Cursor.** SpaceX acquired Cursor (Cursor blog, 14 Aug 2026). Since 30 Nov 2026 "Cursor is now Grok Build", and Grok Build 2.0 merges the `grok` terminal agent with Cursor's agent harness. Teammates on "Cursor" and on "Grok Build" use the same product. *(grok-build-and-bot.md)*
2. **Expect "Grok must be load-bearing" and "built during the event".** The sibling Austin event, by the same organiser, said: "Grok 4.6 has to be load-bearing in what you ship". It also said: "Everything you submit is built during this hackathon. Ideas, designs, and accounts are fine. A finished repo you restyle is not." Its rules also said "Cursor is how you build". Vienna has published none of this yet. *(other-sponsors-and-organiser.md, past-grok-hackathons.md)*
3. **Claude Code can't run Grok as a subagent.** Anthropic's docs say Claude Code does not route to non-Claude models through any gateway, so Grok can't be a Claude subagent. Opus orchestrates by calling `grok -p … --output-format json` from the shell, one git worktree per task. *(multi-agent-workflow.md)*
4. **The xAI API does most of the agent loop on the server.** One Responses API call to `grok-4.7` with `web_search`, `x_search` and `code_execution` runs the whole tool loop on xAI's side. Remote MCP servers (Apify, Langfuse) plug in as tools. A visible, multi-tool agent therefore needs very little of our own code. *(xai-agent-tools.md, xai-api.md)*
5. **Credits are a hard stop.** xAI's default invoiced limit is $0: when prepaid credits run out, requests are rejected. Our demo must cap its own spend, and we check the balance before going on stage. *(xai-api.md)*

## Recommended tech for the product (the demo agent)

| Layer | Choice | Why | Watch out |
|---|---|---|---|
| Model | `grok-4.7` via the Responses API (`https://api.x.ai/v1/responses`); `grok-4.3` for cheap, high-volume steps | Flagship, 500k context, reasoning effort low→xhigh; $2/$0.50/$6 per 1M (<200k prompt). grok-4.3 can turn reasoning off: $1.25/$0.20/$2.50 | Chat Completions is legacy; the Anthropic-style `/v1/messages` endpoint is deprecated. Reasoning can't be turned off on 4.7. Function calls arrive whole, not streamed. `parallel_tool_calls` is on by default. Don't enable ZDR (it disables stateful Responses) |
| Live data | Built-in `x_search` (date and handle filters) and `web_search` | Live X data is the strongest Grok-only hook, and xAI judges have rewarded it before. $5 per 1k calls or posts | X search also bills $10 per 1k profiles |
| Web actions, scraping | Apify via its hosted MCP (`https://mcp.apify.com`), passed to Grok as a remote MCP tool | Thousands of ready-made Actors. RAG Web Browser 16–31 s; Google Search and Maps scrapers cost cents | The Grok + Apify MCP combination is untested. The sync endpoint caps runs at 300 s, and `call-actor` waits at most 45 s. Free plan: $5/month. Social-media scrapers are unreliable |
| Running code safely | Daytona sandboxes (SDK v2, `daytona` 2.8.0) | Agent-written code runs isolated. Preview URLs show a running app; computer use is available on a desktop image | Docs quickstart still shows the v0 API. Default sandbox 1 vCPU / 1 GiB. The preview token is a credential. No official Grok example |
| Trace and eval | Langfuse Cloud **EU** (`cloud.langfuse.com`), Python SDK v5 / JS v6 | Official Grok drop-in (`from langfuse.openai import openai`, `base_url=https://api.x.ai/v1`); public trace links for the judges; `run_experiment` gives our one number | Grok isn't in the price list (add a custom model or cost shows 0). Call `flush()` before exit. Old v2/v3 tutorials no longer work. Free tier: 50k units |
| Voice (optional) | Grok Voice Agent API, `wss://api.x.ai/v1/realtime`, supports German, accepts tools and MCP | Voice won at past xAI events (Grok Interview, ThinkVoice) | Price conflict ($0.05 vs $0.08/min). Live audio is a demo risk at a 300-person venue |
| Media (optional) | Grok Imagine: image $0.04, video $0.08/s (async, ~45 s for 8 s 720p) | Halftime (video ad placement) was xAI's highlighted 2025 project | Video latency means pre-generate or show progress |
| Mazed | mazed.ai, a voice/video/phone agent builder | Credits are handed out for it on site | API, SDK and MCP docs are "under construction", and no Grok link was found. Don't depend on it until we see it on site |
| Grok Bot | End-user "always-on agents" beta with its own cloud computer | Demo prop or a quick win for a non-coder | No API or SDK. Don't build on it |

**Not useful for building:** Imploa (enterprise agent consultancy, Freiburg), ABC Research (Austrian Blockchain Center; matters only if we pick the Web3 theme), and WU Ignite Ventures (WU pre-seed fund, up to EUR 50k; relevant afterwards if a teammate has a WU link). All three are possible judges, so know what they care about. *(other-sponsors-and-organiser.md)*

**Pattern to aim for, from past winners:** Grok as a reasoning component inside a larger pipeline, not as a chatbot. Examples:
- Nova (1st, SF 2026): Grok decompiles binaries into readable C.
- Grok for Mayor (1st, London 2026): Grok plus 20+ government APIs, producing campaign videos.
- ThinkVoice (3rd, SF): Grok Voice plus brain-sensing hardware.

Real data, an unusual input or output, and a visible result. *(past-grok-hackathons.md)*

## Recommended workflow for building it (the coding agents)

| Role | Agent | How |
|---|---|---|
| Orchestrator | Claude Code (Opus 5.5) on one laptop | Owns `SPEC.md`, the task backlog and merges. Sends tasks to Grok Build headless (`grok -p "<task>" --output-format json -m <model> --cwd <worktree> --max-turns N`), one worktree and branch per task. Reviews diffs, runs the checks, merges to a demo-safe `main` |
| Builders | Grok Build (TUI or desktop) on each laptop, plus Claude Code where people prefer it | One owner per component and per set of files. Use plan mode, then build, then the check |
| Reviewer | A fresh-context Claude subagent (`/code-review`) | Reviews against `SPEC.md`, skips style, asks for evidence |

Full procedure: `docs/agents/orchestration.md`.

**Why Grok Build should do most of the coding:** it's the event's namesake, the credits are for it, and Austin said "Cursor is how you build". Grok Build can also use Claude models inside it (billed separately), so we don't lose Opus if the organisers require Grok Build. Confirm this with them (question 2 below).

**Repo facts that make this safe** (verified on the docs; still check with `grok inspect` on the day):
- Grok Build reads `AGENTS.md` at the root and in subdirectories.
- Its desktop app loads skills from `.claude/skills/`; its terminal UI loads them from `.grok/skills/` (we symlink it to `.claude/skills/`).
- It reads `.cursor/rules/*.mdc` (desktop) and `.grok/rules/`, `.cursor/rules/`, `.claude/rules/` (terminal).
- It has `PreToolUse` hooks (exit 2 blocks) in a `hooks.json` file, whose path isn't documented.

**Guardrails every agent obeys:** git hooks run for every agent, but `--no-verify` skips them. Only server-side rules are a hard gate (protected `main`, required CI). GitHub offers those for private repos only on paid plans (decision for you below).

## Risks, ranked

| Risk | Mitigation |
|---|---|
| Rules forbid prepared code or non-Grok coding agents | Ask now (questions below). Until answered, prepare only ideas, designs, accounts, research and repo conventions |
| Credits run out or hit rate limits mid-demo (Tier 0 limits; $0 invoiced default) | A spend cap in the app, `grok-4.3` for bulk steps, a balance check at 17:30, replay mode |
| Grok headless JSON format and exit codes are undocumented | Run `grok -p … --output-format json` once before the day and record the format in `docs/agents/orchestration.md` |
| Grok + Apify MCP + Langfuse wiring breaks under time pressure | Try each on our own accounts before the day (accounts are allowed); keep the examples in docs, not in product code |
| Venue Wi-Fi with 300 people | Phone hotspot, recorded responses, backup video |

## Questions for the organisers (send before the event)

1. Judging criteria, judges and prizes. Are there per-sponsor prizes (Langfuse, Daytona, Apify, Mazed)?
2. Must Grok Build be the coding tool, or may we also use Claude Code and other agents? Must Grok be "load-bearing" in the product?
3. Is pre-event preparation allowed? Austin allowed "ideas, designs, and accounts" but not "a finished repo you restyle". May we bring a repo with only tooling (agent instructions, CI, hooks) and no product code?
4. Credit amounts per team: xAI API, Grok Build, Grok Bot, Mazed. When are they handed out, and do they expire? Do API credits count toward xAI rate-limit tiers?
5. Submission format: repo link, video, form? What's the deadline relative to 18:00?
6. What is Mazed's role? Is there an API or SDK we should try in advance?

## Before the day: accounts and checks (allowed under the Austin rules)

- [ ] Every laptop: Grok Build installed and signed in (`grok login`), with `grok inspect --json` run in this repo. It should list `AGENTS.md`, the skills and our rules.
- [ ] xAI console team created, an API key in `.env`, and a balance and rate-limit check.
- [ ] Langfuse Cloud EU project, 4 seats if the plan allows (Hobby allows 2), keys in `.env`, and a custom model price for `grok-4.7`.
- [ ] Daytona, Apify and Mazed accounts and keys in `.env`.
- [ ] One throwaway call per service, made outside the repo (`private/` is gitignored), to learn the API. What we learn goes into `docs/`; no code goes into the product.
- [ ] One test of `grok -p` headless with JSON output, to record its event format.
