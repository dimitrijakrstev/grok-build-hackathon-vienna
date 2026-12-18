# Task 06: Get the demo path working on `main`, then submit

- **Owner:** Nikola (captain, merges PRs) · **Agent:** a fresh Claude Code session
- **Branch / worktree:** `feat/integration` in `../gbh-integration`, from `origin/main`. Small docs changes get their own branch.
- **Goal:** by 16:00 the 90-second demo script runs on two laptops from `main`. By 17:45 it is recorded and submitted.
- **Files you own:** `README.md`, `SPEC.md`, `HANDOFF*.md`, `tasks/`, `docs/deliverables/`, `data/replay/`, `backend/app/schemas.py`, `docs/adr/0001-stack-and-topology.md`, and `.github/workflows/ci.yml` only for the UI path.
- **Leave alone:** `backend/app/{main,state,ws,replay,factory_git}.py` and `backend/app/routes/`. Dime's Astra agent (task 05) owns them until the freeze. For a demo blocker there, tell Dime, check that no open PR touches the file, then fix it in a small PR.

## State at 14:15

- **`main` (`e889342`)** has the server (#3), the Grok layer and `factory/` (#2). 208 tests pass.
- **The server runs from the main checkout** on port 8000, without `.env`, so there are no Grok calls yet. Log: `logs/server.log`.
- **Still missing:** the bridge with the deterministic scorers (Dime), and a UI connected to the server (Taskov).

## Only a human can do these, first

1. **Create `.env` in the main checkout:** `cp .env.example .env`, then fill in the Langfuse keys, and `XAI_API_KEY` if we ever get one. Our credits don't cover the API, so task 07 is making Grok work without a key. Then restart the server:

   ```bash
   kill $(lsof -tiTCP:8000 -sTCP:LISTEN)
   cd backend && nohup uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 > ../logs/server.log 2>&1 &
   ```

2. **Post the server address:** `http://$(ipconfig getifaddr en0):8000`. The IP changed once today. Have one teammate open `/api/snapshot` from their laptop. If that fails, run `cloudflared tunnel --url http://localhost:8000` (installed). The tunnel is public and the server has no login, so stop it when you're done.
3. **Settle the UI with Taskov now.** This is the biggest risk to the demo. `web/` on `ui-draft1` is a Vite app on fictional data. `SPEC.md`, ADR 0001 and CI expect a Next.js app in `frontend/`. Ask what Taskov has locally, then pick one.
   - **Recommended, if there is no working `frontend/` yet:** keep `web/` and connect it through `web/src/api/store.ts`. That file alone isn't enough: several pages import `seed.ts` and `transcripts.ts` directly, for charts, scorers, transcripts and factory files. Rewire or hide those too.
   - That choice needs a change to `SPEC.md`, the ADR and CI, so that `web/` is checked. CI is a guardrail: the agent may open that PR, but only a human merges it.
   - Nothing from `seed.ts` or `transcripts.ts` can be on screen in the demo. Both are fictional, and the pitch says the data is ours.

## Then, in this order

1. **Merge what is green.** Dime's bridge first, then the UI, then task 05's PRs. Follow hard rule 1 in `AGENTS.md`. Re-run the check after each merge.
2. **Thin path (due 14:30):** a bridged Claude Code run shows in two browsers, its question is answered from laptop 2, and the agent continues.
3. **Backfill:** everyone imports today's sessions, so scorers and clusters have real data. Judge calls stop at $3 per server session, so start with one person's runs.
4. **First real factory fix:** run the optimizer, read the diff, press Apply. This opens and merges a real PR, and it has never run outside tests. Keep the server's checkout on `main` with no uncommitted changes, or the merge won't reach `factory/` on disk and the board will say so.
5. **Prevented:** pull `main` on Dime's laptop, start a bridged run that tries the same thing, and see it blocked.
6. **16:45, freeze:** go through every README claim and link. The `backend/bridge/` links are broken until the bridge lands.
7. **17:00, record:** restart the server with `FACTORY_RECORD=data/replay/demo.jsonl` and run the demo once. Then stop the server and unset the variable: a restart with it set begins a new recording. Read the file for secrets and personal data before you commit it. Test it with `FACTORY_MODE=replay`.
8. **17:15 to 17:45:** backup video (Taskov), check the xAI balance, rehearse, submit.

## Check

```bash
cd backend && uv run ruff check . && uv run ruff format --check . && uv run pytest -q
```

Plus the UI's own typecheck, lint and build, and one walk through `docs/deliverables/2026-12-18/demo-script.md` on two laptops.

## Done when

Every row of the demo script has been seen working on two laptops from `main`, the recording replays, the README claims only what works, and the project is submitted.

## Paste this into your agent

```text
I am Nikola, captain. Read AGENTS.md, HANDOFF.md and tasks/06-nikola-integration.md, then carry out task 06.

Start by fetching and telling me in a few lines: which PRs are open and whether they are ready to merge, whether .env exists in the main checkout (check that the file exists, never read it), whether the server answers on the LAN address, and what state Taskov's UI is in. Then tell me the one thing you need from me first.

You may review and merge PRs to main under hard rule 1 in AGENTS.md. Ask me before anything that spends Grok credit beyond one test call, before starting a public tunnel, and before submitting. Dime's Astra agent (task 05) owns the server files, so report problems there instead of editing them, unless they block the demo.
```
