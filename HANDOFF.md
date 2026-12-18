# Handoff

Live state only, max 60 lines. Rewritten by `/handoff` at the end of each session. Finished work moves to `HANDOFF-DONE.md`.

## Goal

Win the Grok Build Hackathon Vienna (Fri 18 Dec 2026) with the **Software Factory board** for Imploa AI's "Beyond the Terminal" challenge (primary) and Overall (secondary). Scoring: agent capability 30%, usefulness 25%, use of Grok Build 15%, creativity 15%, demo 15%.

## Now

- Plan locked by `/grill-me` (Q1–Q30) at 13:30: `SPEC.md`, `docs/adr/0001-stack-and-topology.md`, `GLOSSARY.md`, demo script.
- Contract in place: `backend/app/schemas.py` (5 tests pass).
- Teammate start files: `tasks/00-START-HERE.md` + `tasks/01`–`04`.

## Next

1. 13:40: everyone pulls `main`, runs `scripts/bootstrap.sh`, fills `.env`, and pastes their task prompt.
2. Nikola gets the server up on the LAN by 14:00 and posts the IP.
3. 14:30 thin path; 16:00 demo path; 16:45 freeze; 17:00 replay recording; 17:15 video; 17:45 submit.

## Open questions

- Verify the Claude Code and Codex headless flags on real machines (Dime, step 2).
- Whether venue Wi-Fi allows LAN connections between laptops (fallback: cloudflared tunnel).

## Pointers

- Plan: `SPEC.md` · Tasks: `tasks/` · Background: `docs/context/`
- History: `grep -n '^## ' HANDOFF-DONE.md`, then a ranged read.
