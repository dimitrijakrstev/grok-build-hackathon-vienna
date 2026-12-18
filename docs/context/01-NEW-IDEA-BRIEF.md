# New Idea Brief: Internal Software Factory Dashboard (Miro / Mirror Board)

**Origin:** Direct live pivot from the **Imploa AI** founder on event day (18 Dec 2026) + Zach Lloyd's **Warp Factories** talk (`https://www.youtube.com/watch?v=nKjPBAw_N_0`, full transcript in `02-WARP-FACTORIES-TRANSCRIPT.md`).
**Previous idea (`Clean-Kitchen Delivery Room`):** Archived cleanly in the old repo (`docs/archive/2026-12-18-clean-kitchen-v1/`). Do **not** build the old single-client AlpenHaus ticket-approval app unless the team explicitly chooses to reuse a piece during `/grill-me`.

---

## 1. The Live Problem Straight From Imploa's Founder

- Imploa has **5 developers working constantly with coding agents** on client projects — and **no way to see what other teammates are doing with their agents, or what the agents are really doing**.
- Every engineer runs local interactive agents with their own MCPs, skills, prompts, and habits: nobody can see across the team, audit runs, spot systemic failure patterns, control spend, or improve the company's agent workflow systematically.
- They want a **visual collaboration & analysis board — a Miro-style spatial canvas / live "mirror board" beyond the terminal** — that mirrors what is happening internally across the company's software factory.

---

## 2. The Five Core Pillars (Synthesized From Warp Factories + Our Empirical Research)

1. **Miro-Style Live Mirror Board (Spatial Canvas, Not Another Boring Table):**
   - An interactive pan/zoom visual canvas (e.g., React Flow / Excalidraw / tldraw / custom spatial board) showing the entire company's software factory at a glance:
     - **Factory Workflow Graph (Defined in Code):** `Intake (Slack/Linear/PR)` → `Triage` → `Spec` → `Implement` → `Verify` → `Review` nodes, backed by real version-controlled factory config files in a repo (skills, prompts, models, MCPs, guardrails).
     - **Live Engineer & Agent Nodes:** See every developer on the 5-person team, their active/recent agent runs, plain-English summaries of what each agent is doing right now, live spend/cycle-time/automation metrics, and clickable drill-down into full traces & artifacts.
   - *Judge fit:* **Julian Fella** (Good Fella Studio) penalizes generic shadcn dashboards and raw log dumps; **Markus Nissl** rewards "converse, correct, and explore" spatial explainability; **Andrii Horiachko** (Coordwell) explicitly believes *"an AI figure without evidence is treated as a defect"*.

2. **Factory Defined in Code (Version-Controlled Repo Backing the Board):**
   - Every workflow stage, skill, prompt, MCP, model route, and guardrail lives in real repo files (`factory/` YAML/JSON/Markdown).
   - Because the factory is defined in code, **coding agents can inspect it, score it, and open real PRs to improve it**.

3. **Automated Online Scorers (Deterministic + Grok-4.7 Judge):**
   - Automated scorers inspect every team agent run and surface live red/green health right on the Miro/Mirror Board.
   - **High-signal built-in scorers grounded in our real 686-session cross-team audit** (see `03-RESEARCH-DOSSIER.md`):
     1. *Unearned "Done" / Redundant or Weakened Tests* (matches Zach's exact "redundant tests" example + our #1 Sev-4+ failure mode!).
     2. *Boundary / Secret Overreach* (catching `.env`/credential reads or unauthorized tool use — hits security judges **Dominik Fluch**, **Felix Slama**, and **Will Knottenbelt**!).
     3. *Loop / Cache / Cost Waste* (repeat edits to the same file, runaway token spend, cost per PR).
     4. *Skill / Repo-Rule Adherence* (matches Zach's exact *"read matching repository skills before implementing — failed 37 times"* example!).

4. **Closed Self-Improvement Loop (Grok-4.7 Load-Bearing!):**
   - **Grok-4.7** aggregates failing/low-scoring runs across the company's traces, clusters the root failure pattern (*"Saw failure mode X across 11 runs costing $14.20"*), and **automatically drafts a concrete diff / PR to the `factory/` repo definition** (updating a skill, adding a deterministic guardrail, or changing a workflow edge).
   - On the Miro/Mirror Board, a **Self-Improvement Proposal Node** lights up so the CTO/team can inspect the evidence traces, converse/steer it, and click **Apply PR to Factory** — closing the loop live on stage!

5. **Internal Cost-vs-Quality Benchmarks on Your Own Data (Langfuse Cloud EU):**
   - Click any representative past run on the board → **Add to Benchmark Suite**.
   - Replays real company tasks across model/harness configs (e.g., `grok-4.7` vs. `grok-4.3` vs. reasoning-effort levels) via **Langfuse `run_experiment`** and renders a live **Cost vs. Quality trade-off scatter chart** right on the board so the team sets data-backed model routing instead of guessing from X/Twitter.

---

## 3. Pre-Loaded `/grill-me` Design Tree (To Resolve in Round 1 in the New Repo)

When starting `/grill-me` in the new repo, lock these frontier decisions fast (target 1–2 rounds, <15 minutes total):

1. **Q1 — Primary Canvas UX ("Miro Board" Metaphor):** Interactive React Flow node/edge spatial canvas (pan/zoom factory pipeline + engineer swimlanes + clickable inspector drawers + live sticky-note/comment pins) vs. multi-tab dashboard with embedded graph? (Recommend: **React Flow spatial canvas** as the hero surface — looks instantly iconic to Fella, Nissl, and Imploa's founder!)
2. **Q2 — Data Ingestion (Where Do the Team's Agent Traces Come From?):** Hybrid of (a) **real live ingested runs** (via a lightweight hook/webhook or local agent-session parser + live Grok-4.7 runner triggered directly from the board) PLUS (b) **rich seeded realistic 5-dev Imploa-style dataset** (anonymized/synthetic runs derived from our real 686-session failure patterns, clearly labelled synthetic) so the board looks alive on second 1?
3. **Q3 — Load-Bearing Grok-4.7 Action on Stage (The 90-Second "Now Possible" Moment):** Lock the exact 3 live beats:
   - *Beat 1 (Mirror Visibility):* Pan across the 5-dev Software Factory Mirror Board — see every dev's active agent, workflow stages, spend/DORA metrics, and live red scorer alerts.
   - *Beat 2 (Online Scoring + Self-Improvement PR):* Trigger **Grok-4.7 Factory Optimizer** on a cluster of failing runs (e.g., redundant/weakened tests or ignored repo skills) → Grok-4.7 inspects traces + `factory/` config in real time, drafts a concrete patch/PR to the factory repo, and applies/re-scores it live on the board!
   - *Beat 3 (Own-Data Cost-vs-Quality Benchmark):* Run/show the **Langfuse `run_experiment`** benchmark comparing `grok-4.7` vs. `grok-4.3` (or pre- vs. post-factory-fix) on the company's own tasks → live **Cost vs. Quality chart** ("One Number on Stage").
4. **Q4 — Security / Non-Fakable Proof (For Fluch, Slama, Knottenbelt, Horiachko):** Include at least one **deterministic code scorer** alongside the Grok-4.7 LLM-as-a-judge scorer (e.g., AST test-assertion check + regex secret/credential leak check) so judges see hard mechanical evidence, not just LLM grading LLM!
5. **Q5 — Tech Stack & 2-Process Local Topology:** Next.js (App Router, TypeScript, Tailwind, `@xyflow/react` React Flow, Recharts) on `:3000` + Python 3.12 FastAPI (`uv`) on `:8000` + xAI Responses API (`grok-4.7` / `grok-4.3`) + Langfuse Cloud EU + JSON/git-backed `factory/` repo on disk (zero Postgres/auth yak-shaving) + badged **Replay Mode**.
6. **Q6 — Exact 4-Person Detachable Module Split (Zero File Overlap):**
   - **Nikola M. (Captain & Orchestrator):** Backend API, Grok-4.7 self-improvement loop, live trace ingestion/runner, SSE stream, Replay Mode, merges.
   - **Dime (Technical Lead):** Repo-backed `factory/` definition engine (git diff/branch/PR simulator & applier) + deterministic & LLM online scorers + real session/trace dataset generator.
   - **Taskov (UI & Sales Lead):** Miro-style React Flow spatial Mirror Board UI (`frontend/`), visual polish for Julian Fella & Imploa, live 90-second pitch, 17:15 backup video.
   - **Jakov (Deep Diver — Consultant):** Langfuse Cloud EU `run_experiment` Cost-vs-Quality benchmark engine, empirical failure-mode taxonomy/scorers, judge Q&A sheet, and "one number on stage".
7. **Q7 — Mazed Opportunistic Hook?** Keep Mazed strictly post-15:45 optional (only if core Mirror Board + Self-Improvement Loop + Benchmark are 100% green). Skip Crypto.
