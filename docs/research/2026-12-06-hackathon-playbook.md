# Winning agentic hackathons: the short version

Condensed from a deep-research playbook (Opus 5.5, 5 Dec 2026, about 40 public sources: judge write-ups, 2026 winner announcements, Anthropic and OpenAI engineering guides). Only the advice that applies to a **one-day, 6-hour build** is kept. Its timings are converted to our clock (12:00–18:00, see `2026-12-06-event-grok-build-vienna.md`). The full playbook stays outside the repo. Source names are kept here; check them before quoting any number.

## The rules that decide most results

1. **Know the rubric before you choose the idea,** then build the demo so it hits every criterion. Our event has published no criteria yet, so ask on the day (open question in `docs/product/idea.md`).
2. **Pick a problem someone on the team has lived.** Most of 2026's big winners were domain experts: a lawyer, a physician, a vet, a repair technician.
3. **The agent acts; it doesn't chat.** Keep its trace (steps, tool calls, evidence) on screen. Judges trust what they can watch.
4. **Put the model at decision points only.** Deterministic code checks what the model proposes, and a person approves anything that can't be undone.
5. **Write the spec and a 90-second demo script before any code.**
6. **Clock:** a deployed thin path at 25% of the time, the demo path working at 50%, a feature freeze at 75%.
7. **Put one number on stage:** an eval score, time saved, or accuracy on held-out cases.
8. **Keep a replay mode and a backup video.** Say what is live, simulated or replayed.
9. **Go deep on one sponsor integration** and name it on stage. Enter every prize the same build qualifies for.
10. **Open with what it does and for whom.** Rehearse the first 30 seconds until you can say them without thinking.

## What judges reward

- **A working demo is the minimum.** Judgment and scope decide the winner (Semgrep, 2026).
- **Show it working within about 90 seconds,** walking the judge through what the user sees.
- **Keep scope narrow.** A "platform" built in one day reads as poor judgment.
- **Name a known weakness yourself.** It earns trust.
- **Give the project a one-line identity** that judges can repeat when they deliberate.
- **Agent-specific signals:**
  - The agent knows when to stop: it asks for approval, branches on confidence, and escalates instead of guessing.
  - Rules handle the clear cases and the model handles only the ambiguous ones. FlakeWarden reported 90.7% on 150 cases.
  - The sponsor platform is used deeply.
- **What barely moves scores:** polish beyond legibility, stack choice, lines of code, credentials, slide decks. Our event says "No pitch decks. No slideware." outright.
- **Typical agent rubric** (AI Tinkerers, each criterion scored 1–5):
  - working prototype
  - technical complexity and integration
  - innovation
  - real-world impact
  - theme alignment

## Choosing the idea

Score each candidate 1–5 on each row, multiply by the weight and add up. Shift the weights once the rubric is known.

| Criterion | Weight | Test |
|---|---|---|
| Real, specific pain | 3 | Can we name a person who has it today? |
| Visible agent action | 3 | Do judges watch it do the work? |
| 90-second "now possible" moment | 3 | Is there one clear before-and-after? |
| Finishable in 6 h | 3 | Thin path by 13:30, with no flaky third-party dependency? |
| Sponsor fit | 2 | Is Grok or a sponsor tool essential to the result, not decoration? |
| Unfair advantage | 2 | Domain knowledge, data or access other teams lack? |
| Measurable value | 1 | Is there a before-and-after number? |

- **Patterns that won in 2026:**
  - a domain workflow agent with a human gate
  - agents that check agents or code (red-teaming, security probes, verifying reports)
  - phone input (a photo, video or voice note) turned into a finished output
  - simulations built on real data, validated by one number
- **Ideas that usually lose:**
  - "AI chatbot for X"
  - ideas an LLM brainstormed (judges notice; use models to stress-test ideas, not to generate them)
  - platforms or feature lists with no centre
  - value that only shows after days of use
  - multi-agent setups for their own sake, which cost 3–10× the tokens (Anthropic)

## Architecture that demos well

- **Mostly deterministic software, with the model at a few decision points.** Start with a fixed workflow (prompt chaining or routing). Add an orchestrator or autonomous loop only if the task needs it (Anthropic, *Building effective agents*).
- **Gate the irreversible.** The agent proposes and a person confirms.
- **Few tools,** with clear names, no overlapping purposes and compact responses.
- **Make the trace part of the UI.** Langfuse (an event sponsor) can provide this.
- **Evals:** 20–50 cases, code-based graders first. Remember that a 75% success rate per run gives about 42% for three runs in a row. That is why the live demo runs a scripted, tested path.
- **Reliability on stage:**
  - Mock slow calls and pre-fill inputs.
  - Record model responses for the scripted path.
  - Keep a one-key switch to replay mode.
  - Check quotas right before the demo.
  - Assume the venue Wi-Fi will fail.

## Team roles (4 people)

| Role | Owns |
|---|---|
| Captain and presenter | Problem, demo script, the clock, talking to sponsors and judges |
| Agent orchestrator | Repo, task backlog, parallel agent sessions, merges; keeps `main` demo-safe |
| Deep diver | The one hard thing that makes the project special; answers the technical Q&A |
| Demo and design | User flow, seeded data, README, the backup video as soon as the happy path works |

Let agents write the routine code; a person owns the core logic and can explain it.

## Directing coding agents

- **Spec first.** Have the agent interview you until it can write `SPEC.md`, then build in a fresh session.
- **Split work by component, not by role.** Each agent gets its own files and its own git worktree (`claude -w <name>`). Planner, coder and tester chains degrade into a game of telephone.
- **End every task with a pass-or-fail check:** tests, a typecheck, a screenshot, or a reviewer in a fresh context. Ask for evidence.
- **Correct drift early.** After two failed corrections, `/clear` and write one better prompt.
- **One task per session, from a backlog.** One 2026 entrant fed about 20 tasks to a single agent and finished none of them well.
- **Keep risky work on branches.** Re-run the demo path after every merge.

## The 6-hour clock (build 12:00–18:00)

| Time | Milestone |
|---|---|
| before 12:00 | Idea chosen, rubric and sponsor prizes known, keys and credits tested, team locked |
| 12:20 | Idea locked (5%) |
| 12:35 | Spec and 90-second demo script done (10%) |
| 13:30 | Thin path running end to end (25%) |
| 15:00 | Demo path works end to end (50%) |
| 16:30 | Feature freeze (75%); from here on, only fixes and the demo |
| 17:05 | Backup video recorded (85%) |
| 17:40 | Submitted, if there is a submission (95%) |

Teams that lose usually do the reverse and present whatever happens to run at the last minute. A rough split: 60% on the core, 20% on fixes, 20% on the demo.

## Demo (about 3 minutes; trim to the slot)

| Time | Beat |
|---|---|
| 0:00–0:15 | Hook: who has the problem and what it costs them |
| 0:15–0:30 | How they cope today |
| 0:30–2:00 | Live demo: one trigger, the agent working with its trace visible, the "now possible" moment |
| 2:00–2:30 | The hardest technical problem; name the sponsor tech |
| 2:30–3:00 | One number, what breaks first, what comes next |

- **Present in your own voice.**
- **Mark fictional data as fictional.**
- **If something breaks,** switch calmly to replay or the video and keep talking.
- **Q&A:** prepare a one-sentence answer to each of these:
  - Who exactly is it for?
  - What did you build today, and what existed before?
  - What breaks first at scale, and what does one run cost?
  - How do you handle bad data and wrong answers?
  - Why an agent and not a script?
- **README:** an audit can check it against the code, so every claim should link to a file.
  - Put what's distinctive first.
  - Include a component list and a diagram.
  - Give each sponsor its own section.
  - Say what is mocked.
  - Add setup steps.

## Sponsors and prizes

- **List every prize before choosing the idea.** Category prizes ("best use of X") draw fewer entries than the main prize.
- **One deep, essential integration beats five shallow ones.** One architecture can still qualify for several sponsor prizes.
- **Ask sponsor reps what would win,** then listen. One team scrapped six hours of work after asking.
- **Load the agent with official sponsor docs** (docs, skills, MCP servers) to cut down on invented API calls.
- **Prizes people forget:** best demo, people's choice, best product feedback (write up the real friction you hit with their platform).

## Failures to check at each milestone

| Failure | Fix |
|---|---|
| Scope creep: five half-features | One user journey; cut features, not pace |
| Over-scaffolding | Hackathon-grade only; familiar tools |
| Merge hell between parallel agents | One owner per file, worktrees, small frequent merges |
| "Looks done" with nothing verified | A check plus evidence for every task |
| Demo crash (rate limits, Wi-Fi) | Replay mode, cached responses, backup video, a warm-up run |
| Wrapper syndrome: works the same without AI | Show the before-and-after: hours against seconds |
| Starting the pitch with background | Open with what it does and for whom |
| Credits run out | Spend caps, a cheaper model for simple calls, check usage every hour |

## Further reading

1. JetBrains, *How to Win a Hackathon: Notes From the Judging Table* (Jun 2026). What judges reward.
2. Anthropic, *Best practices for Claude Code*. Directing the coding agent.
3. Anthropic, *Building effective agents*. Choosing the simplest architecture.
4. Anthropic, *Demystifying evals for AI agents*. Getting the one number for the stage.
