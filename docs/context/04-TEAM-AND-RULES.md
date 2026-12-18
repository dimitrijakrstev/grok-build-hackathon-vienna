# Team Roster, Roles & Parallel Build Rules

All 4 teammates are physically present on Fri 18 Dec 2026 (build ends **18:00 CET**).

## 1. Team Strengths & Role Split

| Teammate | Role | Owns |
|---|---|---|
| **Nikola M.** | **Captain & Orchestrator** | `SPEC.md`, backend runtime & Grok-4.7 self-improvement/agent loop, live SSE/ingestion API, parallel task briefs, PR merges, keeping `main` demo-safe, and the clock |
| **Dime** | **Technical Lead** | Core backend engineering: repo-backed `factory/` definition engine (git diff/branch/PR application), deterministic + LLM online scorers, realistic team session trace ingestion/seeding |
| **Taskov** | **UI & Sales Lead** | Miro-style spatial Mirror Board frontend (`frontend/`), visual craft & zero-clutter UX (iterated freely for Imploa + Julian Fella), sponsor scouting, live 90-second pitch, 17:15 backup video |
| **Jakov** | **Deep Diver (Consultant)** | Langfuse Cloud EU `run_experiment` Cost-vs-Quality benchmark engine, empirical failure-mode scorer specs, judge Q&A one-liners, README audit links, and "one number on stage" |

## 2. Parallel Worktree & Task-Brief Contract

Split work by **component/folder**, never by role — **two agents never edit the same file**:

```markdown
# Task NN: <verb> <thing>
- Owner: <Nikola M. | Dime | Taskov | Jakov>
- Goal: <one sentence: observable outcome>
- Branch / worktree: feat/<slug> in ../sf-<slug>
- Files you own: <exact paths>. Touch nothing else.
- Interface: <exact Pydantic/TS schemas, REST/SSE endpoints>
- Check: <one pass/fail command, e.g. uv run pytest ... or cd frontend && pnpm build>
- Done when: check passes and <observable behavior>
- Budget: max <N> turns; hard USD cap on paid xAI calls
```

## 3. Non-Negotiable Engineering Rules

1. **One task = one branch = one worktree.** Never commit directly to `main`. Squash-merge after check passes.
2. **Parse at boundaries.** Define shared Pydantic / TypeScript schemas in `SPEC.md` first so all 4 laptops build in parallel against one contract.
3. **Cap paid calls.** Every Grok loop has hard iteration + USD limits (`grok-4.7` for deep reasoning/PR generation, `grok-4.3` for fast trace summaries/benchmarks; never EOL `grok-build-0.1`).
4. **Honest demo.** Never fake a live run or score; label seeded/synthetic traces, live Grok calls, and badged `REPLAY` mode explicitly.
5. **Finish with evidence.** Report the exact check command and output for every task.
