# Project Context: Team Software Factory ("Beyond the Terminal")

## 1. Mission & Strategic Context

We are building a **collaborative, self-improving Team Software Factory** web platform inspired directly by **Warp Factories** (Zach Lloyd, AI Engineer NY 2026) and purpose-built for the **Imploa AI "Beyond the Terminal" Challenge** (Grok Build Hackathon Vienna).

### Who Imploa AI Is (Domain & Customer Reality)

- **Imploa AI GmbH** (Freiburg im Breisgau, `imploa.ai`) is a DACH AI implementation partner for Mittelstand and family businesses (property management, industry, energy, tax, hospitality). They build and operate **GDPR-compliant (`DSGVO-konform`, EU/Frankfurt hosting)** production AI agents for **Voice**, **Email & Document processing**, and **Custom back-office integrations** (ERP/SAP, CRM, shared mailboxes, ticketing).
- **Their Core Pain Point:** Their engineers build client AI modules using local terminal coding agents (**Grok Build, Claude Code, OpenCode**). Because each agent lives in a single developer's private terminal:
  1. Teammates cannot see who is working on what, with which agent, or where an agent is blocked waiting for input.
  2. Client requests, tasks, agent runs, and artifacts are fragmented across separate tools.
  3. Non-terminal steering is impossible — answering an agent's question or dispatching a task requires sitting at that developer's terminal.
  4. There is no centralized visibility, auditability, cost attribution, quality scoring, or systematic way to improve the team's agent prompts/skills across projects.

### Our Product Vision (Imploa Challenge + Warp Software Factory)

Build **one clean, real-time collaborative web workspace** where a team of 2+ engineers and their heterogeneous AI coding agents (Grok Build, Claude Code, OpenCode, etc.) run a client project together **beyond the terminal** — combining:

1. **Live Multi-Human + Multi-Agent Collaboration ("Beyond the Terminal" Core):** Shared client project view, live task board, real-time agent activity stream, one-click non-terminal steering (blocking question cards & follow-ups), live multi-laptop presence, and a lightweight **local Agent Bridge** that connects real terminal coding agents as structured event streams.
2. **Warp-Style Software Factory Architecture (Our Differentiation):** A **Factory-as-Code** repo backing the UI (`factory.yaml` + `agents/*/agent.md`), multi-agent execution trace + swimlane timeline inspector, automated **Online Scorers** (deterministic + LLM-as-a-judge), a **Self-Improvement Proposal Inbox** that clusters recurring failures and opens surgical PRs against the factory definition, and **Own-Data Cost-vs-Quality Benchmarks** for data-backed model routing.

---

## 2. Visual & UX Reference Kit (Warp Factories Screenshots)

Use the 32 cropped UI reference screenshots in:
`C:\Users\velko\Grok-build\grok-build-hackaton\private\warp-software-factory-ui-refs\`
(Full catalog in `README.md` inside that folder.)

### Visual Language to Emulate

- **Aesthetic:** Crisp, monochrome-first light UI (`#FFFFFF` cards on `#FAFAFA`/`#F6F6F6` subtle surface, `1px` light borders, black active pills `#111111`, restrained semantic color accents only for status, agent roles, and charts). Zero generic dark-mode neon bloat or raw terminal log dumps.
- **Persistent 2-Level Left Sidebar** (`01_dashboard_productivity.png`, `16_scorers_list.png`):
  - **Org / Global:** `Inbox` (blocking agent questions), `Runs`, `MCPs & Integrations`, `Secrets`, `Team / Online Presence`.
  - **Active Project / Factory** (e.g., `Hausverwaltung Lindenhof`): `Board` (or `Project`), `Dashboard`, `Agents`, `Scorers`, `Self-improvement` (with unread proposal count badge), `Benchmarks`, `Factory definition`.
  - **Footer:** Live connection/quota dot + logged-in teammate switcher (critical for multi-laptop live collaboration).
- **Key Screen References to Map Directly Into Our UI:**
  - **Dashboards (`01_dashboard_productivity.png`, `02_dashboard_spending.png`):** Segmented pill tabs (`Productivity | Spending | Scorers`), 2×2 KPI grid (`Human interactions per PR`, DORA `Median cycle time`, `PRs opened vs merged`, `Total runs by agent type`), plus `Cost per PR` (`Compute / Platform / Inference`) and `Spend by source`.
  - **Live Runs Feed (`03_runs_org_feed.png`, `04_runs_org_feed_multi_source.png`, `05_runs_my_runs.png`):** Horizontal filter pills (`My runs | Running | Needs input | Complete | Failed | Blocked`), single-line scannable rows with status indicator + child-run count, concise task title, output artifact pills (`PR Created`, `Plan Created`, `1 Video`), source/harness badge (`Grok Build`, `Claude Code`, `OpenCode`, `Slack`, `Linear`, `GitHub`), owner avatar, and relative timestamp.
  - **Run Detail + Swimlane Timeline + Action Menu (`06_run_detail_trace_timeline.png`, `07_run_detail_action_menu.png`, `08_run_detail_automation_trigger.png`):**
    - Center pane: structured plain-English progress & verification updates (not raw ANSI terminal spam), inline collapsible thinking/tool-call blocks (`Worked for 5s >`), inline blocking **Question Card** with quick-reply buttons, and bottom `Follow up` steering composer.
    - Right inspector drawer (`Timeline | Agents | Scores | Artifacts | Metadata`): vertical color-coded multi-agent swimlane Gantt timeline with idle-wait collapse dividers (`Idle for ...`) and green completion checkmarks.
    - Overflow `...` menu: `Show thinking`, `Show tool calls`, `View agent`, `Score run`, `Add to benchmark`.
  - **Agents Topology & Factory-as-Code (`09_agents_overview.png` – `14_factory_code_factory_yaml.png`):**
    - Top GitOps banner: `Managed in Git — Configuration is read-only here. Make changes in <repo> at main:v1. [Open in GitHub]`.
    - Centered Orchestrator (`Foreman`) card connected to a 2-column grid of specialized sub-agents (`triage`, `spec`, `design`, `implementation`, `code-review`), each backed by `agents/<role>/agent.md` (YAML frontmatter for `model`, `harness`, `runner`, `mcpServers` + Markdown procedure prompt) and `factory.yaml`.
  - **Online Scorers (`15_dashboard_scorers.png`, `15b_dashboard_scorers_lower.png`, `16_scorers_list.png`, `17_scorer_detail_redundant_tests.png`, `18_scorer_detail_runs_table.png`):**
    - 2-column pass-rate sparkline cards (`Redundant Tests`, `Skill Adherence`, `Secret/Boundary Overreach`, `Task Completion`), scorer detail view with `All-time scorer cost`, 30-day `Pass rate | Daily cost` toggle, and scored runs table (`Run | Pass/Fail | Score | Classification | Run time | Cost`).
  - **Self-Improvement Loop (`19_self_improvement_inbox.png` – `23_self_improvement_pr_diff.png`):**
    - Top `Approval | Cost` progress bar (`Approved | Rejected | Pending review`), `Run now` + `Configure` CTAs, accordion proposal inbox (`Needs review | Approved`).
    - Expanded proposal card: two-column **`PROBLEM | SOLUTION`** layout with provenance footer (`repo`, target `agent`, `N failed runs` evidence badge, trace link, and **`Open / Apply PR`** diff preview modifying `agent.md`).
  - **Internal Benchmarks (`24_benchmarks_list.png` – `29_benchmark_results_table.png`):**
    - Suite list + run history + `Overall recommendation` hero ring + `Most efficient` / `Lowest cost` callouts + interactive **`Correctness vs Average cost`** scatter plot with hover tooltips + incomplete-score warning banner + expandable per-model table.
  - **Architecture & Lifecycle Mental Model (`30_slide_cloud_software_factory_loop.png`, `31_slide_factories_stack.png`):**
    - Human-in-the-loop lifecycle (`Triage → Spec ↔ Human Review → Implement ↔ Code Review → Verify ↔ Product Review → Ship → Monitor`).
    - 7-layer stack (`00 Factories-as-Code → 01 Data & Context → 02 Compute → 03 Inference → 04 Improvement → 05 Orchestration → 06 Access`), explicitly marking layers `00–03` as **EU / customer-hostable** (aligning directly with Imploa's DSGVO requirement).

---

## 3. Functional Requirements (Prioritized in Two Tiers)

### Tier 1 — Non-Negotiable Core (Imploa AI "Beyond the Terminal" Challenge)

Every item here must work live, smoothly, and across **2+ laptops simultaneously**:

1. **Unified Client Project View:**
   - Displays the client request brief (*Hausverwaltung Lindenhof* tenant email module), live online teammates (presence avatars), task board, and active agents in one cohesive workspace.
2. **Live Task Board (See Who Works on What):**
   - Columns / states: `up next` | `in progress` | `needs input` | `done`.
   - Every task card clearly shows: task title, assigned teammate, assigned coding agent + harness badge (`Grok Build`, `Claude Code`, `OpenCode`), live plain-English status line, and clickable drill-down into the Run Detail drawer/view.
   - **Waiting states must pop visually:** `"Needs input from Sara"` should immediately draw the eye on both the board and the global `Inbox` badge.
3. **Live Agent Panel / Runs View (See Every Agent):**
   - Shows every active/recent agent across the team, its human owner, current task, harness/model, live step progress, cost/duration, and structured event feed.
4. **Zero-Command Steering (Human-in-the-Loop UI):**
   - Any teammate can create a new task, assign it to a person + their agent, send a follow-up instruction, or answer a blocking agent question directly in the UI.
   - **Blocking Question Cards:** When an agent emits a `question` event, render a prominent card with **1-click quick-reply buttons** (e.g., `Write reply draft`, `Forward to caretaker only`) PLUS a custom free-text input. Answering immediately sends an `answer` event back to the agent, flips the task from `needs input` → `in progress`, and streams the agent's continuation live to all connected browsers.
5. **Real-Time Multi-Laptop Collaboration:**
   - WebSockets (or SSE + REST) broadcast every state mutation and presence update instantaneously across 2+ laptops/browsers.
6. **Real Coding Agent Bridge (Not Mock-Only):**
   - Treat every coding agent as a **stream of structured events**, NOT a raw terminal.
   - Provide a small local CLI/Node/Python bridge script that a developer runs on their laptop: it wraps a real coding agent (`grok`, `claude`, `opencode`, or headless/PTY mode), translates stdout/tool events into structured factory events (`status`, `progress`, `question`, `artifact`, `done`), pushes them to the shared server, and pipes UI `answer`/`follow_up` messages straight back into the running agent.
   - Include a realistic **Mock Agent Simulator** mode alongside the real bridge so the full multi-agent demo works reliably even with 1 live agent connected (always label simulated vs. live runs honestly).

### Tier 2 — Software Factory Differentiators (Warp-Inspired, Grok Load-Bearing)

Build these cleanly on top of the Tier 1 event stream so the platform is a **self-improving factory**, not just a Kanban board:

7. **Factory-as-Code Repo View (`factory/`):**
   - Real version-controlled `factory/factory.yaml` + `factory/agents/<role>/agent.md` files on disk/repo powering the `Agents` topology view (`Foreman` + sub-agents) with the `Managed in Git` badge.
8. **Run Detail Trace & Multi-Agent Swimlane Timeline:**
   - Clicking any task/run opens the Warp-style split view: structured agent steps + `Follow up` input on the left, color-coded vertical swimlane `Timeline` + `Scores` + `Artifacts` + `Metadata` on the right, plus `Score run` and `Add to benchmark` actions.
9. **Automated Online Scorers (Deterministic + Grok LLM-as-a-Judge):**
   - Evaluate completed runs automatically using both:
     - **Deterministic checks** (e.g., secret/boundary overreach regex/AST check, missing test/verification check, loop/cost-cap check) — hard non-fakable evidence.
     - **Grok LLM-as-a-judge scorers** (e.g., `Redundant Tests`, `Repo Skill Adherence`, `Spec Compliance`) emitting `Pass/Fail`, numeric score (`0.0–1.0`), outcome classification, and judge cost.
   - Surface live pass-rate sparklines in `Dashboard > Scorers`.
10. **Closed-Loop Self-Improvement Inbox:**
    - Grok analyzes failing/low-scoring runs, clusters a recurring failure mode (with exact failing run IDs & count), and generates a concrete **Proposal Card** (`PROBLEM | SOLUTION`) + a real **surgical unified diff / PR** editing `factory/agents/*/agent.md` or a skill file.
    - Teammates review and click **Approve & Apply to Factory** live in the UI, updating the repo config and visibly improving subsequent runs.
11. **Own-Data Cost-vs-Quality Benchmarks & Spend Dashboard:**
    - `Dashboard > Productivity & Spending` showing `Human interactions per PR`, `Median cycle time`, `Cost per PR`, and `Spend by source`.
    - `Benchmarks` view allowing `Add to benchmark` from past runs and displaying a **Correctness vs. Average Cost** Pareto scatter plot comparing model/config options (e.g., fast/cheap vs. frontier Grok configs) on the team's own tasks.

---

## 4. Seeded Demo Scenario (Imploa Official Brief — Pre-Loaded on First Boot)

Seed the app with Imploa's exact scenario (clearly badging simulated vs. live connected agents):

- **Client / Project:** **Hausverwaltung Lindenhof** (German property management company)
- **Client Request:** *"Build an automated email module: incoming tenant emails are categorized automatically (repair requests, billing, general inquiries), and reply drafts are generated from our internal property knowledge base — GDPR-compliant, hosted in EU."*
- **Teammates Online:** **Lena**, **Tom**, **Sara** (plus live laptop sessions joining in real time).
- **Seeded Tasks & Agents:**
  1. `"Connect the shared mailbox"` — **Lena** · `Grok Build` · Status: **`done`** (Artifacts: `PR #142`, `Tests passed`; Scorer: `Pass 1.0`)
  2. `"Sort incoming tenant emails"` — **Tom** · `Claude Code` · Status: **`in progress`** (Streaming structured progress steps + live timeline)
  3. `"Reply drafts from the knowledge base"` — **Sara** · `OpenCode` · Status: **`needs input`**
     - **Blocking Question Card:** *"Repair requests: write a reply draft, or only forward them to the caretaker?"*
     - **Quick-reply options:** `[Write reply draft]` · `[Forward to caretaker only]` · `[Custom reply...]`
     - *Interaction:* Sara (or any teammate on a second laptop) clicks one button → status flips to `in progress` across all laptops → agent acknowledges and continues.
  4. `"Test with 50 real tenant emails"` — **Lena** · unassigned/queued · Status: **`up next`** (Demo: assign live from UI to a real connected agent via the Agent Bridge).

---

## 5. Core Data Model & Event Schema

Keep the domain schema typed, minimal, and event-driven (every agent is an event stream):

```ts
type TaskStatus = "up_next" | "in_progress" | "needs_input" | "done";
type AgentHarness = "grok-build" | "claude-code" | "opencode" | "warp" | "custom";

interface Project {
  id: string;
  name: string;             // e.g. "Hausverwaltung Lindenhof"
  clientRequest: string;
  repoRef: string;          // e.g. "imploa/lindenhof-factory at main:v1"
  hostingRegion: string;    // e.g. "EU-Central (Frankfurt)"
}

interface Person {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string;
  online: boolean;
}

interface AgentInstance {
  id: string;
  name: string;             // e.g. "Foreman", "Implementation", "OpenCode (Sara)"
  role: "foreman" | "triage" | "spec" | "design" | "implementation" | "code-review";
  harness: AgentHarness;
  model: string;
  ownerId: string;
  mode: "live_bridge" | "simulated";
  status: "idle" | "running" | "needs_input" | "error";
  currentTaskId?: string;
  currentSummary: string;
}

interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assigneeId: string;
  agentId?: string;
  status: TaskStatus;
  artifacts: { type: "pr" | "plan" | "video" | "image" | "diff"; label: string; url?: string }[];
  costUsd: number;
  humanInteractions: number;
  createdAt: string;
  updatedAt: string;
}

type FactoryEventType =
  | "client_request"
  | "task_created"
  | "task_assigned"
  | "status_changed"
  | "agent_update"
  | "question"
  | "answer"
  | "artifact_created"
  | "scorer_result"
  | "improvement_proposed"
  | "improvement_applied";

interface FactoryEvent {
  id: string;
  projectId: string;
  taskId?: string;
  agentId?: string;
  actorId?: string;
  type: FactoryEventType;
  timestamp: string;
  payload: Record<string, unknown>; // For "question": { prompt, quickReplies: string[] }
}

interface ScorerRun {
  id: string;
  scorerName: string;       // e.g. "Redundant Tests", "Skill Adherence", "Secret Overreach"
  kind: "deterministic" | "llm_judge";
  taskId: string;
  result: "pass" | "fail";
  score: number;            // 0.0 - 1.0
  classification: string;
  evidence: string;
  costUsd: number;
  durationSec: number;
}

interface ImprovementProposal {
  id: string;
  title: string;            // e.g. "Read matching repository skills before implementing"
  targetAgentRole: string;
  targetFile: string;       // e.g. "factory/agents/implementation/agent.md"
  problem: string;
  solution: string;
  failedRunIds: string[];
  unifiedDiff: string;
  status: "needs_review" | "approved" | "rejected";
}
```

---

## 6. Recommended Architecture & Incremental Build Plan

### Stack (Fast, Clean, Zero Infrastructure Drag)

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS + Recharts (for Productivity/Spending/Scorer sparklines & Cost-vs-Quality scatter chart).
- **Real-Time Backend:** Lightweight Node/TypeScript (`ws`) OR FastAPI + WebSockets/SSE managing shared in-memory + JSON-persisted state, live presence, and `factory/` Git repo reads/diffs.
- **LLM Engine (Load-Bearing Grok):** xAI API (with hard iteration & spend caps on every loop) powering (a) the real connected agent or task orchestrator, (b) online LLM-as-a-judge scorers, and (c) the Self-Improvement PR generator.
- **Local Agent Bridge:** Single standalone script (`bridge/agent-bridge.ts` or `.py`) spawning a real coding CLI in non-interactive/PTY mode, streaming parsed structured events over WebSocket to the server, and relaying UI quick-replies back to stdin.
- **Resilience:** Include a clearly badged **Replay / Demo-Safe Mode** so a flaky conference Wi-Fi or API hiccup never breaks the live stage demo.

### Strict Build Order (Ship Thin Path First)

1. **Phase 1 — Schema, Seeded State & WebSocket Sync:** Define types, seed *Hausverwaltung Lindenhof*, stand up WebSocket server with live multi-browser presence + mock event emitter.
2. **Phase 2 — Core "Beyond the Terminal" UI (Warp Aesthetic):** Build 2-level sidebar, Project View + Task Board (`up next / in progress / needs input / done`), Live Agent Panel, and Blocking Question Cards with 1-click quick-replies synced live across 2 browsers.
3. **Phase 3 — Real Agent Bridge:** Connect at least 1 real coding agent via the local bridge so assigning a task or clicking a quick-reply in the browser visibly drives a real coding agent and streams live progress + artifacts back to both laptops.
4. **Phase 4 — Warp Software Factory Superpowers:** Add Run Detail split trace + swimlane `Timeline`, `Agents` Factory-as-Code view backed by real `factory/` files, deterministic + Grok online `Scorers`, the `Self-improvement` Proposal Inbox (`PROBLEM | SOLUTION` + live surgical diff apply), and `Dashboard` (`Productivity | Spending | Scorers`) + `Benchmarks` Cost-vs-Quality scatter chart.

---

## 7. Definition of Done — What a Winning Live Demo Shows

1. **Two laptops side by side, one shared project (`Hausverwaltung Lindenhof`), live:** Teammate presence updates, task creation, and status changes appear instantaneously on both screens.
2. **Zero-command steering moment:** OpenCode's blocking question (*"Repair requests: write a reply draft, or only forward them to the caretaker?"*) glows under `Needs input` → one teammate clicks a quick-reply button in the UI → the agent immediately resumes across both laptops.
3. **Real agent connected:** At least one real coding agent runs through the local Agent Bridge, streaming live structured events, swimlane timeline steps, and a real artifact into the shared project.
4. **Closed self-improvement loop (Warp Factory superpower):** Online scorers flag a recurring failure pattern across runs → Grok inspects the traces and `factory/agents/*/agent.md` → opens a concrete `PROBLEM | SOLUTION` proposal with a real diff → clicking **Approve & Apply** updates the factory definition in code, paired with an own-data **Cost-vs-Quality** benchmark chart.
