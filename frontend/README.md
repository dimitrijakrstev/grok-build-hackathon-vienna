# Imploa Factory board (frontend)

Next.js board for `tasks/03-taskov-board-ui.md`. Owner: Taskov.

## Run

```bash
cd frontend
pnpm install
cp .env.example .env.local     # set NEXT_PUBLIC_API_URL=http://<server-ip>:8000
pnpm dev                       # http://localhost:3000
```

Without `NEXT_PUBLIC_API_URL` the board runs on `src/lib/fixtures.ts`, and the avatar tooltip and Admin Panel say "Dev fixtures". Set the URL before any demo. On Windows, `start-dev.bat` installs and starts it.

Check: `pnpm tsc --noEmit && pnpm lint && pnpm build`

## Where things are

- `src/lib/useFactory.tsx`: the one store. Opens `/ws`, takes the Snapshot, applies every upsert by id, sends a heartbeat every 10 s and reconnects on drop. All REST calls from SPEC §5 live here.
- `src/lib/contract.ts`: hand-written mirror of `backend/app/schemas.py`. Swap for the generated `api.d.ts` once the server is up.
- `src/lib/fixtures.ts`: dev-only sample data.
- `src/lib/profile.ts`, `src/lib/useProfile.ts`: the signed-in user (mock Jannek Drexl, CEO) and his editable profile, status and working hours.
- `src/app/`: Board (`/`), Runs, Run detail (`/runs/[id]`), Scorers, Self-improvement, Factory, and the profile menu's Profile, Admin Panel (`/admin`), My Stats (`/stats`), Connections and Sign Out pages.
- `src/components/`: Shell (sidebar, collapse button, profile menu), TaskCard and CardMenu, `useCardDrag` (board drag and drop), QuestionCard, StepList, DiffView, AssigneePicker, sticky notes.

## Status (18 Dec, end of session)

Built and checked (tsc, lint and build pass; every screen clicked through headless on fixtures):

- Board: four columns, needs-input glow, mode, tool, scorer and note badges. New task with a searchable assignee dropdown. Drag a card to another column with a confirm step. Card menu to move or delete, with a warning before deleting.
- Runs list, Run detail (steps, Question card, Follow up, Timeline / Scores / Notes / Artifacts drawer), sticky notes on tasks, steps and diff lines, Scorers, Self-improvement, Factory.
- Sidebar collapses and expands (button above the avatar, remembered per browser). Profile menu with Profile (photo, position, bio, status, working hours), Admin Panel, My Stats (has the demo's closing numbers), Connections and Sign Out.

Not done or not verified:

- **Never run against the merged FastAPI server.** Only against fixtures and a stand-in `/ws`.
- **No PR yet.** `feat/board-ui` is pushed but not reviewed or merged, and CI hasn't run on it.
- Types are hand-written. Generate `src/lib/api.d.ts` from `/openapi.json` and take the fixtures out of the render path.
- Removed on request, to come back in another form: the teammate filter pills on the Board, and the description and status filters on Runs.
- Changes from `tasks/03`: one mock CEO user replaces the teammate switcher; Grok spend and who's online moved from the sidebar footer to the Admin Panel.

## Open with the server (Nikola)

1. **Who acts.** The server accepts answers, follow-ups and notes only `by` one of its four teammates, but the board sends them as `jannek`. Until the server accepts Jannek (or the board acts as a teammate), answering an agent's question fails against the real server. This blocks the demo's key moment.
2. **Deleting tasks.** The board calls `DELETE /api/tasks/{id}`, which the server doesn't have. It shows "The server can't delete tasks yet" until it does, and other browsers would also need a WS message to drop the card.
3. **Profile edits** (photo, position, bio, status, hours) live in each browser's localStorage. Sharing them needs a profile endpoint.
4. **Prevented** is worked out from `blocked` events this browser has loaded. A `Run` field would be more reliable.
5. **Optimizer steps**: the demo script says Grok's steps stream in, but the contract only has the `Proposal` status `drafting`. The board shows a drafting card until the proposal arrives.

## Pushing from Claude sessions

The Claude GitHub App isn't installed on `dimitrijakrstev/grok-build-hackathon-vienna`, so Claude sessions can read the repo but not push. Pushes so far went through a patch and `push-frontend.bat`, run on Taskov's PC with his Git login. Installing the app on the repo removes that step.
