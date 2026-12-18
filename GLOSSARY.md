# grok-build-hackathon-vienna glossary

The project's shared language. Rules: `docs/agents/domain.md`.

Product terms get added here as `grill-me` / `grill-with-docs` settles them. Same format for every entry: **Term**, a one-sentence definition, then an `_Avoid_:` line with the synonyms we don't use.

## Language

<!-- Product terms go here once the idea is locked. Example shape:

**Term**:
One sentence on what it is in our product, precise enough that two agents build the same thing.
_Avoid_: synonym, vaguer word, word a judge would misread
-->

## Event

**Thin Path**:
The smallest end-to-end run of the product (input → Grok → visible result), due by 13:30.
_Avoid_: MVP, prototype

**Demo Path**:
The exact flow shown on stage in the 90-second demo script, due working by 15:00.
_Avoid_: happy path, full product

**Feature Freeze**:
16:30. After it, only fixes, the eval run and demo rehearsal; no new features.
_Avoid_: code freeze, soft freeze

**Replay Mode**:
An explicitly badged (`REPLAY`) fallback that replays real recorded run traces from our rehearsal if venue Wi-Fi or xAI rate limits fail on stage.
_Avoid_: silent mock, hardcoded demo

**Handoff Card**:
A short git-evidenced state summary (what's done, what's broken, next step) written whenever a run or session stops, so any human or agent can resume without lost context.
_Avoid_: chat summary, memory dump
