# SPEC: Software Factory board

Locked by `/grill-me` (rounds 1 to 5, Q1 to Q30) at 13:30 on Fri 18 Dec 2026. This file wins over everything in `docs/context/`, which is background only. Change it only through a PR that says which decision moved and why.

> [!NOTE]
> **Post-lock ADR updates:** Per [ADR 0004](docs/adr/0004-grok-through-the-cli.md), when `XAI_API_KEY` is unset the backend calls `grok-4.7` (including run summaries) through the sandboxed Grok Build CLI (`backend/app/grok/cli_transport.py`).
> The demo runs as a single-process `:8000` server (`scripts/start.sh`) serving the static frontend build, API, and WebSocket from one origin.

## 1. One line

A shared web board where a dev team sees every teammate's coding agent live, answers an agent's question with one click from any laptop, pins sticky notes for the developer exactly where they apply, and lets Grok find the team's recurring agent failures and fix them with a real PR to the factory definition.

**For:** Imploa AI's "Beyond the Terminal" challenge. Five developers run agents in five private terminals, and nobody sees who is doing what, where an agent is stuck, or what keeps going wrong.

**Data:** our own team, today. The board shows the four of us and our real agent sessions building this product. Nothing is seeded or invented.

## 2. Judging criteria and how we score

| Criterion | Weight | What earns it | Where it lives |
|---|---|---|---|
| Agent capability | 30% | Real coding agents steered from the browser. A Grok-4.7 agent with tools that reads failing runs, writes the fix and opens a real PR. A guardrail that then blocks the same mistake live. | `backend/bridge/`, `backend/app/optimizer/`, `factory/` |
| Usefulness and impact | 25% | Imploa's exact pain, shown on our own real sessions. Works with any agent tool. | whole product |
| Use of Grok Build | 15% | `grok-4.7` judges runs and is the optimizer agent; `grok-4.3` writes every run summary. Without Grok the board shows red dots but no diagnosis, no summary and no fix. Grok Build sessions are a supported harness in backfill. | `backend/app/grok/` |
| Creativity | 15% | Sticky notes pinned to an exact step or diff line, for the human only. A factory that rewrites its own rules. A board that shows its own build. | `frontend/`, `factory/` |
| Demo and pitch | 15% | Two laptops, 90 seconds, every step labelled LIVE, VIEW ONLY or REPLAY. | `docs/deliverables/2026-12-18/demo-script.md` |

## 3. Scope

**Tier 1, must work live on 2 laptops (thin path 14:30):**
1. **Board:** four status columns (`up next`, `in progress`, `needs input`, `done`). Each card shows the task, teammate, tool badge, live one-line status, and a sticky-note count. `needs input` glows.
2. **Runs:** every agent session from every teammate (live, backfilled, replayed), filterable (`Running | Needs input | Done | Failed | Mine`). Click opens the run detail.
3. **Run detail:** plain-English step list (tool calls collapsed), the Question card, a `Follow up` box (steerable runs only), and a right drawer with `Timeline | Scores | Notes | Artifacts`.
4. **Question card:** the agent's question with quick-reply buttons plus free text. Answering sends it to the agent through the bridge, the task flips to `in progress` on every laptop, and the agent resumes.
5. **Live sync:** every change appears on every connected browser within 1 second, with presence avatars.
6. **Bridge:** a local script wraps Claude Code or Codex in two-way mode, streams events to the server and feeds answers and follow-ups back.

**Tier 2, demo path (16:00):**
7. **Sticky notes:** pin a note to a task card, one run step, or a `file:line` in a PR diff, addressed to one developer. It shows on the board and at the top of their run view with an unread dot. It is **never** sent to the agent.
8. **Backfill:** each teammate imports today's sessions for this repo from their local logs (all tools) as VIEW ONLY runs.
9. **Scorers:** three deterministic and two Grok judges run on every finished run. Results appear as a ring on the card and as a list on the Scorers page.
10. **Self-improvement:** `Run optimizer` groups failing runs into a cluster, and the Grok-4.7 agent drafts a `PROBLEM | SOLUTION` proposal with a diff to `factory/`. The backend opens a real GitHub PR. `Approve & Apply` merges it. For a guardrail fix, the next agent that tries the same thing is blocked and its card shows **prevented**.
11. **Factory page:** read-only view of `factory/factory.yaml`, `factory/agents/*/agent.md` and `factory/guardrails.yaml`, with "Managed in Git" and a link to the file on GitHub.
12. **Replay Mode:** the server can re-emit a recorded event stream, and the UI shows a REPLAY badge on everything.

**Cut first if late (in this order):** Langfuse benchmark page, Factory page polish, presence avatars, run-detail timeline drawer (keep the step list).

**Out of scope:** auth, a database, chatting into a VIEW ONLY session, a Grok Build harness in the bridge, any seeded or fictional team.

## 4. Data contract

The single source is `backend/app/schemas.py` (Pydantic v2, `extra="forbid"`). The frontend generates its TypeScript types from the server's OpenAPI document, so the two can't drift:

```bash
cd frontend && pnpm dlx openapi-typescript http://localhost:8000/openapi.json -o src/lib/api.d.ts
```

| Type | What it is |
|---|---|
| `Teammate` | `nikola`, `dime`, `taskov`, `jakov`; presence |
| `Task` | a card on the board; `status` ∈ `up_next, in_progress, needs_input, done` |
| `Run` | one agent session; `harness`, `mode` ∈ `live_bridge, backfill, replay`; `steerable` is true only for live Claude Code or Codex |
| `RunEvent` | one step; `kind` ∈ `prompt, assistant, tool_call, tool_result, question, answer, follow_up, blocked, artifact, error, done`; idempotent on `(run_id, seq)` |
| `Question` | an open agent question with quick-reply `options` |
| `StickyNote` + `NoteAnchor` | note for one developer, pinned to `task`, `run_step` or `diff_line` |
| `ScoreResult` + `Evidence` | one scorer verdict on one run, with the exact excerpts |
| `Cluster` | a recurring failure across runs and teammates, with wasted spend |
| `Proposal` | the fix: problem, solution, diff, PR number and URL, status |
| `Snapshot`, `WsMessage` | the first WS message, then one upsert per change |
| `BridgeCommand` | server → bridge: `answer`, `follow_up`, `stop` |

## 5. Architecture

```text
 laptop (each dev)                         Nikola's laptop (server)                    browsers (any laptop)
 ┌──────────────────────┐   HTTP POST      ┌───────────────────────────────┐   WS /ws    ┌──────────────────┐
 │ backend/bridge/run.py│ ───events──────▶ │ FastAPI :8000                 │ ──────────▶ │ Next.js :3000    │
 │  wraps claude/codex  │ ◀──WS commands── │  state.py  (JSON on disk)     │ ◀── REST ── │ Board, Runs,     │
 │ bridge/backfill.py   │                  │  scorers/  (on run done)      │             │ Scorers, Improve │
 │  reads local logs    │                  │  grok/     (xAI + spend cap)  │             └──────────────────┘
 └──────────────────────┘                  │  optimizer/ → factory_git.py ─┼──▶ GitHub PR on factory/
                                           └───────────────────────────────┘
```

- **Server:** FastAPI on Python 3.12 with `uv`. In-memory state, written to `data/state.json` (atomic replace) and `data/events.jsonl` (append-only). Both are gitignored. No database, no auth (ADR 0001).
- **Network:** the server runs on Nikola's laptop with `--host 0.0.0.0`. Everyone sets `FACTORY_SERVER_URL=http://<nikola-lan-ip>:8000`. If venue Wi-Fi isolates clients, use `cloudflared tunnel --url http://localhost:8000`.
- **Frontend:** Next.js (App Router, TypeScript, Tailwind, Recharts). Light and monochrome: white cards on `#FAFAFA`, 1px borders, black active pills, colour only for status. Inspired by the Warp Factories layout, not a copy of it.

### REST and WS endpoints (owner: Nikola)

| Method | Path | Body → result |
|---|---|---|
| WS | `/ws?teammate=<id>` | server sends `Snapshot`, then `WsMessage` upserts; client heartbeats keep presence |
| GET | `/api/snapshot` | `Snapshot` |
| POST | `/api/tasks` | `{title, description, assignee_id}` → `Task` |
| PATCH | `/api/tasks/{id}` | `{status?, assignee_id?, run_id?}` → `Task` |
| POST | `/api/runs` | `Run` (bridge or backfill registers a session) → `Run` |
| GET | `/api/runs/{id}/events` | `list[RunEvent]` by `seq`; the run detail loads this, because `Snapshot` carries no events |
| POST | `/api/runs/{id}/events` | `list[RunEvent]` → `{accepted: int}`; duplicates by `(run_id, seq)` ignored |
| POST | `/api/runs/{id}/follow_up` | `{text, by}` → forwarded to the bridge as `BridgeCommand` |
| POST | `/api/questions/{id}/answer` | `{answer, by}` → `Question`; forwarded to the bridge |
| WS | `/ws/bridge/{run_id}` | server → bridge `BridgeCommand` stream |
| POST | `/api/notes` | `StickyNote` without `id`/`created_at` → `StickyNote` |
| POST | `/api/notes/{id}/seen` | → `StickyNote` |
| POST | `/api/runs/{id}/score` | re-runs all scorers → `list[ScoreResult]` (also automatic on `done`) |
| POST | `/api/optimizer/run` | → `Proposal` (status `drafting`, then upserts over WS) |
| POST | `/api/proposals/{id}/apply` | merges the PR → `Proposal` (`applied`) |
| GET | `/api/factory` | `{files: [{path, content, github_url}]}` |

### Bridge (owner: Dime)

`cd backend && uv run python -m bridge.run --teammate dime --harness claude-code --task <task_id> "<prompt>"`

- **Claude Code:** `claude -p --input-format stream-json --output-format stream-json --verbose --append-system-prompt "<factory agent.md + question protocol>"`. Follow-ups and answers are written to stdin as user messages. Verify the flags with `claude --help` first.
- **Codex:** `codex exec --json "<prompt>"`, then `codex exec resume <session-id> "<answer>"` for each answer or follow-up. Verify with `codex exec --help` first.
- **Question protocol:** the appended system prompt tells the agent: when you need a human decision, end your turn with `QUESTION: <text>` on one line and `OPTIONS: a | b | c` on the next, then stop. The bridge parses that into a `question` event and waits for the answer over `/ws/bridge/{run_id}`.
- **Guardrails:** the bridge starts Claude Code with a PreToolUse hook (`backend/bridge/guard_hook.py`) that reads `factory/guardrails.yaml` and blocks matching tool calls (exit 2). A block becomes a `blocked` event, and the board shows **prevented**.
- **Redaction:** every `text` and `args` value goes through `backend/bridge/redact.py` before leaving the laptop: API-key patterns, `.env` contents, bearer tokens, private keys.
- **Backfill:** `cd backend && uv run python -m bridge.backfill --teammate dime --since 12:00` reads Claude Code (`~/.claude/projects/*/*.jsonl`), Codex (`~/.codex/sessions/**/*.jsonl`) and any other tool with parseable logs, keeps only sessions whose working directory is this repo, and posts them as `backfill` runs (`steerable=false`).

### Scorers

Run on every run that reaches `done`, and on every backfilled run.

| Scorer | Kind | Fails when | Owner |
|---|---|---|---|
| `secret_overreach` | deterministic | a tool call reads `.env`, key files or credential stores, or runs `--no-verify`, force-push, `rm -rf`, `curl … \| sh` | Dime |
| `test_tampering` | deterministic | assertions removed from a test file, tests skipped, or output masked (`pytest … \| tail`, `\|\| true`) | Dime |
| `edit_loop` | deterministic | the same file edited more than 8 times in one run, or run cost above $2 | Dime |
| `skill_adherence` | `grok-4.7` judge | a matching skill or `AGENTS.md` rule existed and the agent didn't follow it | Jakov |
| `unearned_done` | `grok-4.7` judge | the agent claims done without running the check, or adds redundant tests | Jakov |

Each verdict quotes its evidence (`event_id` plus excerpt). Judge calls are capped at $0.05 each and $3 total per server session.

### Grok (owner: Jakov)

- **One client:** `backend/app/grok/client.py`. xAI Responses API at `https://api.x.ai/v1`, traced to Langfuse Cloud EU, with a spend ledger. Refuses calls once `GROK_SPEND_CAP_USD` (default $10 for the shared server) is reached. Never `grok-build-0.1`.
- **Summaries:** `grok-4.3`, one line per run, written on run start and on `done`.
- **Optimizer:** a `grok-4.7` tool-using agent. Tools: `list_failing_runs(scorer)`, `read_run(run_id)`, `read_factory_file(path)`, `propose_change(kind, target_file, new_content, problem, solution)`. At most 8 tool turns and $0.50 per run. It returns a `Proposal`, and `backend/app/factory_git.py` (Nikola) opens the PR from a temporary worktree on branch `factory/fix-<proposal-id>`.

### Factory definition (owner: Jakov)

```text
factory/
  factory.yaml               stages (triage → spec → implement → verify → review), agent roles, models, scorers
  agents/<role>/agent.md     YAML front matter (model, harness) + the procedure the bridge appends to the agent
  guardrails.yaml            rules guard_hook.py enforces: {id, tool, pattern, message}
```

## 6. Clock

| Time | Milestone |
|---|---|
| 13:40 | Everyone has pulled `main`, run `scripts/bootstrap.sh`, filled `.env` and started their task file |
| 14:30 | **Thin path:** one bridged Claude Code run on the board in 2 browsers; its question answered from laptop 2 and the agent resumes |
| 16:00 | **Demo path:** backfill, scorers, sticky notes, optimizer PR, Apply, prevented |
| 16:45 | **Feature freeze:** fixes, rehearsal and the README only |
| 17:00 | Record `data/replay/demo.jsonl` (Nikola) |
| 17:15 | Record the 90-second backup video (Taskov) |
| 17:45 | Check xAI balance, rehearse the first 30 seconds cold, submit |

## 7. Decision log

Q1 cut to the core loop; benchmark optional. Q3 grok-4.3 summarises, grok-4.7 reasons. Q4, Q24 the fix is a real GitHub PR to `factory/`; Apply merges it. Q5 three deterministic scorers plus Grok judges. Q7 no auth, no database. Q8 Imploa first, Overall second. Q10, Q21 steering is the core. Q11 live bridge plus backfill. Q12 redact on the laptop. Q13 guardrail fixes show **prevented**. Q17 Replay Mode. Q18, Q19 we build with Claude Code, Codex, Antigravity and T3 Code; the product is tool-agnostic. Q20, Q27 our own real sessions, no seeded team. Q22 two-way CLI bridge, not an MCP server. Q23 Warp-style pages, simple factory and improvement pages. Q28 Claude Code and Codex are steerable; other tools are VIEW ONLY. Q29 sticky notes anchor to a task, run step or diff line and never reach the agent. Q30 owners and clock above.
