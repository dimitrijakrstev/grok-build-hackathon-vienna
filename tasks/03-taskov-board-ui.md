# Task 03: Build the board people see and steer from

- **Owner:** Taskov (UI and sales lead, live demo, backup video) · **Agent:** Claude Code
- **Goal:** a calm, crisp web app where anyone sees every teammate's agent live, answers an agent's question in one click, sends follow-ups, pins sticky notes, and reviews and applies Grok's factory proposals, synced across laptops.
- **Branch / worktree:** `feat/board-ui` in `../gbh-board-ui`
- **Files you own:** `frontend/` (everything in it). Touch nothing else.
- **Read first:** `SPEC.md` §§ 2–5, `GLOSSARY.md` (use its words in UI copy), `backend/app/schemas.py`, `docs/context/05-BEYOND-THE-TERMINAL-RESEARCH.md` § 2 (layout inspiration only, don't copy Warp).

## Setup

```bash
pnpm create next-app@latest frontend --ts --tailwind --app --eslint --src-dir --use-pnpm --no-import-alias
cd frontend && pnpm add recharts
# once Nikola's server is up:
pnpm dlx openapi-typescript $NEXT_PUBLIC_API_URL/openapi.json -o src/lib/api.d.ts
```

Before the server is up, build against `src/lib/fixtures.ts`, a few hand-written objects shaped like `schemas.py`. It's dev-only; never render it in the demo.

## Screens (thin path first)

1. **Shell:** left sidebar (`Board`, `Runs`, `Scorers`, `Self-improvement` with an unread count, `Factory`), with a footer showing the connection dot, Grok spend (`Snapshot.grok_spend_usd`), the teammate switcher (stored in `localStorage`, sent as `?teammate=`) and presence avatars. A global REPLAY badge when `Snapshot.mode == "replay"`.
2. **Board (14:30):** four columns. Each card shows title, teammate avatar, harness badge, mode badge (LIVE / VIEW ONLY / REPLAY), the run's one-line `summary`, a note count and a scorer ring. `needs input` cards glow. Create a task and assign it to a teammate.
3. **Run detail (14:30):** a plain-English step list (tool calls collapsed into "Edited 3 files ›"), the **Question card** (quick-reply buttons + free text → `POST /api/questions/{id}/answer`), and a `Follow up` box (steerable runs only; otherwise a "View only, started in <harness>" note). Right drawer: `Timeline | Scores | Notes | Artifacts`.
4. **Sticky notes (15:30):** "Pin note" on a task card, on a run step and on a diff line (proposal diff view). Fields: for whom and the text. Notes show on the board and as a pinned list at the top of that developer's run view, with an unread dot until they press "Seen". Make it clear in the UI that the note goes to the developer, not the agent.
5. **Scorers (15:30):** one card per scorer (pass rate, failing runs), then a run list with pass/fail, classification and evidence excerpts.
6. **Self-improvement (16:00):** `Run optimizer` button; proposals as `PROBLEM | SOLUTION` cards with failing-run evidence badges, a diff preview, the PR link and `Approve & Apply`. A `prevented` badge on runs with a `blocked` event.
7. **Factory (if time):** read-only file viewer for `GET /api/factory` with "Managed in Git" and GitHub links.

## Design rules

White cards on `#FAFAFA`, 1px `#E5E5E5` borders, black active pills, one sans font, colour only for status (amber needs input, green done, red failed). No raw logs on the main screens, no tables on the Board. It must read well on a projector: 15px minimum, high contrast. Every state (empty, loading, disconnected) has a designed look.

## Check

```bash
cd frontend && pnpm tsc --noEmit && pnpm lint && pnpm build
```

## Done when

The check passes, and with two browsers on two laptops: answering a question in one updates both within 1 second, and the agent resumes (with Dime's bridge).

## Paste this into your agent

```text
You are building the Next.js frontend for our hackathon project. Read AGENTS.md, SPEC.md (§2–5), GLOSSARY.md, backend/app/schemas.py and tasks/03-taskov-board-ui.md, then follow tasks/03-taskov-board-ui.md exactly. Work only in frontend/. Use the words in GLOSSARY.md for all UI copy. Start with Setup, then the Shell and Board, then Run detail with the Question card. Until the server is reachable, use a dev-only fixtures file shaped exactly like backend/app/schemas.py; once it's reachable, generate types from its OpenAPI document and delete the fixtures from the render path. One WebSocket client hook (`useFactory`) holds the snapshot and applies upserts by id. Follow the design rules strictly; it's judged on a projector. After each screen run `cd frontend && pnpm tsc --noEmit && pnpm lint && pnpm build` and show me the output. Commit with Conventional Commits (feat(ui): …) on branch feat/board-ui.
```
