# 90-second demo script

Owner: Taskov (speaks), Nikola (drives laptop 1), Dime (laptop 2). Every step is labelled on screen: **LIVE**, **VIEW ONLY** or **REPLAY**. Rehearse it cold at 16:45 and 17:30.

**Setup:** laptop 1 on the projector with the Board. Laptop 2 is beside it, on the same board. Dime's Claude Code is running through the bridge on a real task that will ask a question. At least one failure cluster exists from today's backfilled runs.

| Time | On screen | Said |
|---|---|---|
| 0:00–0:12 | The Board: our 4 teammates, their real agents today, cards moving | "Imploa has five developers, each running coding agents in a private terminal. Nobody sees who's doing what, where an agent is stuck, or what keeps going wrong. This is our team, live, building this product today." |
| 0:12–0:30 | A `needs input` card glows on **both** laptops. Laptop 2 clicks a quick reply. The card flips to `in progress`, and the agent continues on laptop 1. | "Dime's agent needs a decision. Anyone can answer from the browser, no terminal needed, and the agent continues on his laptop." |
| 0:30–0:42 | Taskov pins a **sticky note** on a diff line for Dime. The note pops up at the top of Dime's run view. | "Notes go to the developer, pinned exactly where they apply. They never go into the agent's context." |
| 0:42–1:05 | Scorers page: a red cluster, e.g. "agents read `.env` when blocked: 6 runs, 3 devs, $X wasted". Click **Run optimizer**: Grok-4.7's steps stream in, and a `PROBLEM / SOLUTION` proposal appears with a real PR link. | "Every run is scored: three checks in code, two by Grok. Grok found the same failure across three of us, read the traces and our factory definition, and opened a real pull request to fix the factory." |
| 1:05–1:20 | **Approve & Apply** → the PR is merged. Dime's agent tries the same thing and is blocked. Its card shows **prevented**. | "We approve it, it's merged, and the next agent that tries it is stopped, in code, not by asking nicely." |
| 1:20–1:30 | The one number: runs scored today, failures caught, $ found | "N real runs, X failures caught, $Y of wasted agent spend, from one afternoon. The factory fixes itself." |

## Fallbacks

- **Wi-Fi or xAI down:** start the server with `FACTORY_MODE=replay`. Every screen shows REPLAY, and we say so.
- **The bridged agent doesn't ask its question in time:** show an earlier answered question from the run's timeline (LIVE data, already happened) and move on.
- **PR creation fails:** show the proposal diff and say "PR creation failed live"; never pretend.

## Judge Q&A (one line each)

- *What does Grok do that a script can't?* It reads many runs across people, names the root cause, and writes the factory fix. The scripts only flag.
- *Is this real data?* Yes: our own sessions today, redacted on each laptop before sending.
- *Which agents does it support?* Claude Code and Codex are steerable; Antigravity, T3 Code, Grok Build and OpenCode sessions are view only.
- *Security?* Guardrails are enforced in code before the tool call runs; secrets are redacted before leaving the laptop. No auth yet: it's a LAN demo, and the README says so.
- *Cost?* Every Grok call goes through one client with a hard cap; spend is shown live in the sidebar.
