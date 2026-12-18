# Handoff

Live state only, max 60 lines. Rewritten by `/handoff` at the end of each session. Finished work moves to `HANDOFF-DONE.md`.

## Goal

Win the Grok Build Hackathon Vienna (Fri 18 Dec 2026) with the **Software Factory board** for Imploa AI's "Beyond the Terminal" challenge (primary) and Overall (secondary). Scoring: agent capability 30%, usefulness 25%, use of Grok Build 15%, creativity 15%, demo 15%.

## Now (15:20)

- **On `main`:** the server, the Grok layer and `factory/`, the board UI in `frontend/` (#31), and the bridge with backfill and the deterministic scorers (#32).
- **Grok has not run in the product yet.** Nobody has an xAI API key, and the keys in `.env` are empty. The plan is to call the Grok Build CLI instead, which is installed, signed in and tested by hand on Nikola's laptop.
- **In progress:**
  - Nikola, task 06 (own session): the live server on `:8000`, the README, the demo script and the merges. #33 corrected the script and README; check whether #15, #19 and #24 can be closed.
  - Nikola, task 07 (next fresh session): Grok through the CLI.
  - Dime, task 05: server hardening. Owns the server files until the freeze. Open: #34, and the false positives in `backend/app/scorers/deterministic.py`.
  - Taskov: no open issues. Test the merged board and branch from `main` for fixes.
  - Jakov: `c13f233` and #27 are on `main` through #29, so branch from `main` for new work.

## Next

1. **Task 07 in a fresh session, now.** The prompt is at the end of `tasks/07-nikola-grok-without-api-key.md`. First real summary by 15:40; stop and choose a way out if there is none by 15:50.
2. **Restart the live server on `:8000` from the main checkout.** It has run since 15:03 without reload, so it misses the #32 change to the scorers. Task 06 owns it.
3. Every laptop pulls `main` before it starts a bridge.
4. 16:00 demo path, 16:45 freeze, 17:00 recording, 17:15 video, 17:45 submit.

## Open questions

- Does the venue Wi-Fi let laptops reach each other? Fallback: `cloudflared`, installed on Nikola's laptop.
- Will the xAI staff give us API credits? If so, task 07 isn't needed.

## Not proven yet

- Any Grok call made by the server.
- Opening and merging a factory PR on real GitHub (`backend/app/factory_git.py`).
- Two laptops on one board.

## Known limits

- If the bridge process is killed (closed terminal, power loss) while a question is open, the card stays on "needs input".
- A second run started with the task ID of a card that already has a live run takes over that card (#34).

## Suggested skills

`tdd` and `code-review` for task 07, `diagnosing-bugs` for demo blockers, `unslop` for the README, `handoff` at the end.

## Pointers

- Plan: `SPEC.md` · Tasks: `tasks/` · Demo: `docs/deliverables/2026-12-18/` (script and runbook)
- How the bridge behaves: the descriptions of #25 and #32. The server: #3. The Grok layer: #2 and #29.
- History: `grep -n '^## ' HANDOFF-DONE.md`, then a ranged read.
