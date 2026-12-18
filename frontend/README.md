# Imploa Factory board (frontend)

Next.js board for `tasks/03-taskov-board-ui.md`. Owner: Taskov.

## Run

```bash
cd frontend
pnpm install
cp .env.example .env.local     # set NEXT_PUBLIC_API_URL=http://<server-ip>:8000
pnpm dev                       # http://localhost:3000
```

Without `NEXT_PUBLIC_API_URL` the board talks to port 8000 on the host that served it, so `http://<ip>:3000` reaches `http://<ip>:8000` even after the IP changes. It never falls back to sample data: if the server is down, the sidebar says "Disconnected". For dev without a server, set `NEXT_PUBLIC_API_URL=fixtures` to run on [`src/lib/fixtures.ts`](src/lib/fixtures.ts); the sidebar then says "Dev fixtures". Both rules live in `apiUrl()` and `USING_FIXTURES` in [`src/lib/useFactory.tsx`](src/lib/useFactory.tsx). Behind HTTPS or a tunnel the guess is wrong, so set `NEXT_PUBLIC_API_URL` there.

Check: `pnpm tsc --noEmit && pnpm lint && pnpm build`

## Where things are

- `src/lib/useFactory.tsx`: the one store. Opens `/ws?teammate=<id>` (or `/ws` before a teammate is picked), takes the Snapshot, preloads events for `live_bridge` runs, applies every upsert by id, sends a heartbeat every 10 s and reconnects on drop. All REST calls from SPEC §5 live here.
- `src/lib/contract.ts`: hand-written mirror of `backend/app/schemas.py`. Swap for the generated `api.d.ts` once the server is up.
- `src/lib/fixtures.ts`: dev-only sample data.
- `src/app/`: Board (`/`), Runs, Run detail (`/runs/[id]`), Scorers, Self-improvement, Factory.
- `src/components/`: Shell (sidebar, connection, spend, teammate switcher, presence), TaskCard, QuestionCard, StepList, DiffView, sticky notes.

## Teammate switcher

There is no login (SPEC §3). The teammate switcher in the sidebar footer lists the teammates from the server's `Snapshot` and stores the chosen id in `localStorage`. On first visit no teammate is preselected; answering a question, sending a follow-up or pinning a sticky note asks you to pick one first. Choosing a teammate reconnects `/ws?teammate=<id>` for live presence and sends that id on answers, follow-ups and notes. The footer menu also opens Admin Panel and My Stats.

## Open with the server (Nikola)

1. **Optimizer steps**: the demo script says Grok's steps stream in, but the contract only has the `Proposal` status `drafting`. The board shows a drafting card until the proposal arrives.
