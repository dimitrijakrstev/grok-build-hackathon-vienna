# Handoff

Live state only, max 60 lines. Rewritten by `/handoff` at the end of each session. Finished work moves to `HANDOFF-DONE.md`.

## Goal

Win the Grok Build Hackathon Vienna (Fri 18 Dec 2026) with the **Software Factory board** for Imploa AI's "Beyond the Terminal" challenge (primary) and Overall (secondary). Scoring: agent capability 30%, usefulness 25%, use of Grok Build 15%, creativity 15%, demo 15%.

## Now (15:05)

- **All four parts are on `main`:** server, Grok layer with `factory/`, board UI in `frontend/` (#31), bridge with backfill and deterministic scorers (#32). 796 backend tests pass; mypy is clean.
- **Running on Nikola's laptop:** server `http://10.12.3.111:8000`, restarted after #32, and board `http://10.12.3.111:3000`. Logs: `logs/server.log`, `logs/board.log`.
- **Grok has not run in the product yet.** Nobody has an xAI API key, and the keys in `.env` are empty. Plan: call the Grok Build CLI, which is installed, signed in and tested by hand on Nikola's laptop.
- **In progress:** task 07 (Nikola, fresh session) and task 05 (Dime, server files until the freeze; open: #34 and false positives in `backend/app/scorers/deterministic.py`). Taskov and Jakov have no open issues; branch from `main` for new work.

## Next

1. **Task 07, now.** The prompt is at the end of `tasks/07-nikola-grok-without-api-key.md`. First real summary by 15:40; stop and choose a way out if there is none by 15:50.
2. **Thin path on two laptops (overdue since 14:30).** Everyone pulls `main`. Dime starts a bridged run; someone answers it from another laptop. Pick a teammate in the sidebar first.
3. **Backfill**, one person first: `cd backend && uv run python -m bridge.backfill --teammate <id> --since 12:00 --dry-run`, then without `--dry-run`.
4. The rest of `tasks/06-nikola-integration.md`: first real factory PR, "prevented", 16:45 freeze, 17:00 recording, 17:15 video, 17:45 submit.

## Open questions

- Will the xAI staff give us API credits? If so, task 07 isn't needed.
- Taskov removed the filters on the Runs page, but `SPEC.md` § 3 lists them. Restore them, or change the spec?
- `feat/board-ui` still holds personal details and a photo of Imploa's CEO, and the repo is public. They aren't on `main`. Should Taskov delete that branch?

## Not proven yet

- Any Grok call made by the server.
- Opening and merging a factory PR on real GitHub (`backend/app/factory_git.py`).
- Answering a question from a second physical laptop. Dime's laptop did reach the server.

## Known limits

- The board has the server's address built in. If the IP changes: stop port 3000, then `cd frontend && NEXT_PUBLIC_API_URL=http://<new-ip>:8000 pnpm build && pnpm start`.
- If the bridge process is killed while a question is open, the card stays on "needs input". Dime's old test run `cc-ea068c007194` is in that state.
- A second run started with the task ID of a card that already has a live run takes over that card. A waiting card linked to a backfill run isn't reset (#34).
- Redaction removes secrets, not names, emails or home paths. Read a recording before committing it.

## Suggested skills

`tdd` and `code-review` for task 07, `diagnosing-bugs` for demo blockers, `unslop` for the README, `handoff` at the end.

## Pointers

- Plan: `SPEC.md` · Tasks: `tasks/` · Demo: `docs/deliverables/2026-12-18/` (`demo-script.md`; `runbook.md` has the record and replay commands)
- How the bridge behaves: the descriptions of #25 and #32. The board: #31. The server: #3. The Grok layer: #2 and #29.
- History: `grep -n '^## ' HANDOFF-DONE.md`, then a ranged read.
