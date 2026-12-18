# Imploa Factory board (frontend)

Next.js board for `tasks/03-taskov-board-ui.md`. Owner: Taskov.

## Run

```bash
cd frontend
pnpm install
cp .env.example .env.local     # set NEXT_PUBLIC_API_URL=http://<server-ip>:8000
pnpm dev                       # http://localhost:3000
```

Without `NEXT_PUBLIC_API_URL` the board runs on `src/lib/fixtures.ts` and the sidebar profile dot says "Dev fixtures". Set the URL before any demo.

Check: `pnpm tsc --noEmit && pnpm lint && pnpm build`

## Where things are

- `src/lib/useFactory.tsx`: the one store. Opens `/ws`, takes the Snapshot, applies every upsert by id, sends a heartbeat every 10 s and reconnects on drop. All REST calls from SPEC §5 live here.
- `src/lib/contract.ts`: hand-written mirror of `backend/app/schemas.py`. Swap for the generated `api.d.ts` once the server is up.
- `src/lib/fixtures.ts`: dev-only sample data.
- `src/app/`: Board (`/`), Runs, Run detail (`/runs/[id]`), Scorers, Self-improvement, Factory.
- `src/components/`: Shell (sidebar, connection, spend, teammate switcher, presence), TaskCard, QuestionCard, StepList, DiffView, sticky notes.

## Signed-in user

The board has one mock user, Jannek Drexl (CEO), in `src/lib/profile.ts`, until there is auth. The profile menu at the bottom of the sidebar opens Profile, Admin Panel, My Stats, Connections and Sign Out.

## Open with the server (Nikola)

1. **Who acts.** The server accepts answers, follow-ups and notes only `by` one of its four teammates, but the board sends them as `jannek`. Either the server adds Jannek as a teammate, or the board acts as a teammate. Until then, those three actions fail against the real server.
2. **Prevented** is worked out from `blocked` events this browser has loaded. A `Run` field would be more reliable.
3. **Optimizer steps**: the demo script says Grok's steps stream in, but the contract only has the `Proposal` status `drafting`. The board shows a drafting card until the proposal arrives.
