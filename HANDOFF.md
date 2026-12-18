# Handoff

Live state only, max 60 lines. Rewritten by `/handoff` at the end of each session. Finished work moves to `HANDOFF-DONE.md`.

## Goal

Win the Grok Build Hackathon Vienna (Fri 18 Dec 2026) with the **Software Factory board** for Imploa AI's "Beyond the Terminal" challenge (primary) and Overall (secondary). Scoring: agent capability 30%, usefulness 25%, use of Grok Build 15%, creativity 15%, demo 15%.

## Now (14:20)

- **On `main`:** the server (#3), the Grok layer and `factory/` (#2). 208 tests pass.
- **Server running** from Nikola's main checkout on `:8000`, started by hand, log in `logs/server.log`. That checkout has no `.env` yet, so no Grok calls.
- **In progress:**
  - Dime, task 02: bridge and deterministic scorers. Nothing pushed yet.
  - Dime's second agent, task 05: hardening with GPT-6.3 Astra. It owns the server files until the freeze.
  - Taskov, task 03: UI draft in `web/` on `ui-draft1`, on fictional data, not connected to the server.
  - Jakov, task 04: the live xAI test and a real optimizer run need a `.env`. #2 was squash-merged, so continue on a new branch from `main`.

## Next

1. Nikola runs `tasks/06-nikola-integration.md` in a fresh session: `.env`, LAN check, UI decision, merges, demo path.
2. 14:30 thin path, 16:00 demo path, 16:45 freeze, 17:00 recording, 17:15 video, 17:45 submit.

## Open questions

- **UI:** connect `web/` (Vite), or build `frontend/` (Next.js, as `SPEC.md`, ADR 0001 and CI expect)? Nikola and Taskov decide now.
- Does the venue Wi-Fi let laptops reach each other? Fallback: `cloudflared`, installed on Nikola's laptop.
- Which licence? Dime.

## Not proven yet

- Any live xAI call.
- Opening and merging a factory PR on real GitHub (`backend/app/factory_git.py`).
- Two laptops on one board.

## Suggested skills

`code-review` before merges, `diagnosing-bugs` for demo blockers, `unslop` for the README, `handoff` at the end.

## Pointers

- Plan: `SPEC.md` · Tasks: `tasks/` · Demo: `docs/deliverables/2026-12-18/demo-script.md`
- What each teammate must know about the server: the description of PR #3. About the Grok layer: PR #2.
- History: `grep -n '^## ' HANDOFF-DONE.md`, then a ranged read.
