# Handoff

Live state only, max 60 lines. Rewritten by `/handoff` at the end of each session. Finished work moves to `HANDOFF-DONE.md`.

## Goal

Win the Grok Build Hackathon Vienna on **Fri 18 Dec 2026** (build 12:00–18:00, all 4 teammates on site). The topic changed at kickoff, so we restarted in this fresh repo with the same agent setup.

## Now

- Fresh repo created ~12:25 with the setup copied from `nmeskovski/grok-build-hackaton`: skills, guard hook, subagents, CI, pre-commit, `docs/agents/`, event and sponsor research.
- Idea not locked yet. Run one round of `/grill-me` for the new topic, then fill `docs/product/idea.md`, `SPEC.md`, `GLOSSARY.md` and the 90-second demo script.

## Next

1. Lock the idea (`/grill-me`, one round) and write `docs/product/idea.md`.
2. Choose the stack and record it as `docs/adr/0001-*.md`; add its commands to `AGENTS.md`.
3. Split work into one task file per teammate in `tasks/`, one branch + worktree each.
4. Clock: thin path **13:30** → demo path **15:00** → feature freeze **16:30** → backup video **17:05** → submit by **17:30**.

## Open questions

- Exact new topic wording and judging rubric from the organisers.
- Which prep-repo research still applies (sponsor docs are copied in `docs/research/`).

## Pointers

- Prep repo (old idea, specs, tasks): https://github.com/nmeskovski/grok-build-hackaton
- History: `grep -n '^## ' HANDOFF-DONE.md`, then a ranged read.
