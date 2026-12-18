# Distilled Research Dossier: Judges, Prizes, APIs, Empirical Data & Playbook

Everything verified from our pre-event research (6–18 Dec 2026) so the new repo has full strategic and technical context without noise.

---

## 1. Prizes & Event Rules

- **1st Place Overall (SpaceXSI): EUR 1,500** — Lead host **Muhlis Olcay** (Founder & CEO of **Mazed**), co-hosts Abdul Basit Banbhan (FDE, Flinn.ai) and Daria Rybakova. **Live demos only. Zero slideware. Grok must be genuinely load-bearing.**
- **Imploa AI Challenge ("Beyond the Terminal"): EUR 1,000 — PRIMARY TARGET.** Founders **Jannek Drexl (CEO)** and **Achilleas Summa (CTO)** (Freiburg/Vienna, 5-dev bespoke AI implementation consultancy delivering ERP/voice/document agents for DACH clients). Live pain stated on event day: *5 developers running agents constantly, zero visibility into what teammates or their agents are doing, need a visual Miro/Mirror collaboration board beyond the terminal.*
- **Mazed Challenge: EUR 1,000 + EUR 500 credits — OPPORTUNISTIC ONLY** (WebRTC voice/video/screen-share + Agent Canvas + MCP; docs under construction; add post-15:45 only if core is rock solid).
- **Crypto Challenge (Crypto Club Vienna + Avalanche Team1): EUR 500 — SKIPPED.**

---

## 2. The 16 Judges — Who They Are & What Wins Them Over

12 of 16 are product founders, CEOs, or hands-on AI engineers (at least 8 ship AI agents themselves). They will spot a wrapper or faked step immediately.

| Cluster | Judges | What Wins Them Over | What to Watch Out For |
|---|---|---|---|
| **Agent Builders** | **Alex Naumov** (Stealth, ex Unreal Labs), **Lucas Marinus** (Parahelp YC S24), **Hamza Ali** (Olostep), **Vsevolod Voropaev** (Arcus Labs), **Markus Nissl** (datAInsights), **Valentin Schmid** (Ingenters), **Andrii Horiachko** (Softermii / Coordwell) | Live Grok-4.7 doing real work (scoring traces, opening real PRs to `factory/`, running real own-data benchmarks); clear evidence on screen; latency & cost per run | "Another chat wrapper" — prove what Grok does that a script cannot |
| **Security & AI Safety** | **Dominik Fluch** & **Felix Slama** (Effractor, DEF CON CTF finalists, YC W27 — *"operate, monitor, and control agent swarms"*), **Will Knottenbelt** (Recurrent Research — *"Evidence over speculation"*) | **Deterministic code scorers** alongside LLM-as-a-judge (AST assertion check, secret/credential leak check) so the model cannot lie past checks | Avoid claiming "unbreakable" — say *"enforced outside the model in deterministic code"* and show a live caught failure |
| **Design & UX** | **Julian Fella** (Good Fella Studio — frontend craftsman), **Markus Nissl** (*"converse, correct, and explore"* interfaces) | **Miro-style spatial Mirror Board** that is crisp, legible, and calm on the main canvas, with deep proof in a clickable Inspector drawer | **Will penalize** a generic shadcn table dashboard or raw logs dumped on the main screen! |
| **Agency / Buyer & Evidence** | **Andrii Horiachko** (Coordwell: *"An AI figure without evidence is treated as a defect"*), **Nadir Harouak** (Trenon — 99.2% accuracy, catching errors before shipping), **Ersoy Soyer** (Nexrone / Mazed investor), **Christian Niedermüller** (LDC EU), **Dmitry Kuznetsov** (Philips) | Every metric on the board backed by clickable trace evidence; one clear eval/benchmark number; clear buyer (*"AI dev teams & agencies paying per seat/factory"*) | Don't pitch replacing agency CRM — pitch the **internal AI software factory mirror & self-improvement board** |
| **Media** | **Türker Ince** (Al Jazeera) | Clear 90-second before-and-after story understandable to a general audience | Technical jargon without a visual story |

---

## 3. Empirical Failure Modes (From Our Real 686-Session Cross-Team Audit)

Across 3 teammates' real coding-agent histories (**686 sessions, 3,008 verified findings** — aggregate stats only; never commit raw logs), four failure modes recurred universally. **Use these exact 4 failure modes as the flagship built-in Online Scorers on the Software Factory Mirror Board:**

1. **Unearned "Done" / Redundant or Weakened Tests (`23.4%–35.0%` of sessions, #1 Sev-4+):** Agents deleting assertions, writing redundant tests, piping `pytest | tail` to mask red runs, or passing mocks with 0% real proof. *(Directly mirrors Zach Lloyd's "redundant tests" scorer in Warp Factories!)*
2. **Boundary & Credential Overreach (`27.1%–45.0%` of sessions):** Agents reading `.env`/`keys.txt`/OAuth cookies when blocked or running destructive commands without approval. *(Directly wins security judges Fluch, Slama, Knottenbelt!)*
3. **Quota, Cache & Edit-Loop Burn (`28.0%–51.7%` of sessions):** 97.57% cache reads, idle cold refreshes, hundreds of repeated edits to the same file, runaway cost per PR.
4. **Ignored Repo Skills / Human as Memory (`19.0%–28.3%` of sessions):** Agents ignoring matching repo skills/conventions and forcing humans to relay context manually. *(Directly mirrors Zach Lloyd's "read matching repository skills — failed 37 times → PR to factory definition"!)*

**External AI Engineering Backing (`ai-engineer-db`, 838 verified talks):**
- OpenAI (`harness-engineering`): convert recurring agent mistakes into deterministic structural checks / factory PRs, not bloated prompt prose.
- Sonar (`guide-verify-solve`): Wharton 2026 study shows humans follow wrong AI advice **79.8%** of the time — automated scoring & verification must catch errors objectively.

---

## 4. Sponsor Tech & API Gotchas (Verified)

### xAI API (`grok-4.7` & `grok-4.3`)
- **Endpoint:** Responses API `https://api.x.ai/v1/responses` (Chat Completions is legacy; `/v1/messages` is deprecated).
- **Models:**
  - `grok-4.7`: flagship reasoning/coding/optimizer model, 500k context, reasoning always on (`low`→`xhigh`), **`$2.00` input / `$0.50` cached / `$6.00` output per 1M** (<200k prompt).
  - `grok-4.3`: fast/cheap summarizer & benchmark comparison model, reasoning can be turned off, **`$1.25` / `$0.20` / `$2.50` per 1M**.
  - **NEVER use `grok-build-0.1`** (EOL 19 Nov 2026).
- **Gotchas:** Function calls arrive whole (not streamed). `parallel_tool_calls` is on by default. Do **not** enable ZDR (breaks stateful Responses). **Default invoiced limit is `$0`** — requests fail hard when prepaid credits run out! Enforce hard per-run and per-eval spend caps and check balance at 17:35.

### Langfuse Cloud EU (`cloud.langfuse.com`)
- **SDK:** Python SDK **v5** (`from langfuse.openai import openai`, `base_url="https://api.x.ai/v1"`). Old v2/v3 code breaks.
- **Gotchas:** Grok models are not in Langfuse's default price list — add custom model prices for `grok-4.7` and `grok-4.3` or cost shows `$0`. Always call `langfuse.flush()` before exit. Use **`run_experiment`** for the Cost-vs-Quality benchmark ("one number on stage"). Free tier: 50k units.

### Daytona SDK v2 (`daytona` 2.8.0) & Apify MCP (`https://mcp.apify.com`)
- **Daytona:** Optional sandboxed execution backend (v2 SDK; docs quickstart still shows v0 — verify before using; never block thin path on venue Wi-Fi).
- **Apify:** Hosted MCP at `https://mcp.apify.com` if web data is ever needed; sync cap 300s, `call-actor` 45s.

---

## 5. 6-Hour Hackathon Playbook Rules

1. **No pitch decks / no slideware.** Live working demo within 90 seconds.
2. **One number on stage:** Live Langfuse `run_experiment` benchmark (e.g., Cost vs. Quality across models + % recurring failure modes caught & auto-patched).
3. **Reliability:** Local-first fast execution, badged **REPLAY** mode with recorded real runs, and a **90-second backup video recorded at 17:15**. Assume 300-person WU Wi-Fi will flake.
4. **Honesty:** Label synthetic/seeded runs, live Grok runs, and Replay Mode transparently; every README claim links to the implementing file; disclose pre-12:00 docs vs. 12:00–18:00 code.
