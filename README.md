# grok-build-hackathon-vienna

Our team's entry for the Grok Build Hackathon Vienna (Fri 18 Dec 2026, 6-hour build). The idea is being locked; see `docs/product/idea.md`.

## Start here

| You want… | Read |
|---|---|
| Where things stand now | `HANDOFF.md` |
| The idea, users, constraints and deadlines | `docs/product/idea.md` |
| Domain vocabulary | `GLOSSARY.md` |
| How agents work in this repo | `AGENTS.md` (every agent; `CLAUDE.md` imports it) and `docs/agents/orchestration.md` |
| Which agent skill to use when | `docs/agents/skills.md` |
| Branch, commit and PR conventions | `docs/agents/git-workflow.md` |

## Setup

```bash
git clone https://github.com/dimitrijakrstev/grok-build-hackathon-vienna && cd grok-build-hackathon-vienna
scripts/bootstrap.sh          # git hooks: gitleaks, Conventional Commits, no commits to main
cp .env.example .env          # then fill in the keys
git switch -c feat/<thing>    # never work on main
```

Every agent reads `AGENTS.md`. Grok Build's terminal UI finds the skills through the `.grok/skills` symlink, and its desktop app reads `.claude/skills/` directly. Claude Code picks up `.claude/settings.json` automatically: permission guardrails, `HANDOFF.md` at session start, the guard hook, and the project skills.

## Hackathon

| | |
|---|---|
| Event facts, schedule, sponsors | `docs/research/2026-12-06-event-grok-build-vienna.md` |
| How to win: clock, judging, demo | `docs/research/2026-12-06-hackathon-playbook.md` |
| Sponsor tech and agent workflow | `docs/research/2026-12-06-sponsors/SYNTHESIS.md` |

## Pre-existing work

Before 12:00 on 18 Dec, only the repo setup existed: agent config, skills, hooks, CI and event research, copied from our prep repo [nmeskovski/grok-build-hackaton](https://github.com/nmeskovski/grok-build-hackaton). All product code is built during the event.

## Layout

```text
.claude/            settings, guard hook, subagents, skills (vendored + pinned in skills.lock)
.grok/skills        symlink to .claude/skills for Grok Build's terminal UI
docs/agents/        agent-facing conventions (skills, git, issue tracker, domain docs)
docs/product/       current idea and open questions
docs/research/      dated, cited research notes
docs/deliverables/  demo script, backup video notes, README for judges
docs/adr/           hard-to-reverse decisions
scripts/            bootstrap, skill sync
```
