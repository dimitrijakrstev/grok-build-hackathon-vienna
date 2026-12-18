# 90-second demo script

Owner: Taskov (speaks), Nikola (drives laptop 1), Dime (drives laptop 2). Every screen shows a **LIVE**, **VIEW ONLY**, or **REPLAY** badge. Rehearse cold at 16:45 and 17:30.

For full operator checks see [`runbook.md`](runbook.md). For judge follow-ups see [`judge-qa.md`](judge-qa.md).

## Setup before taking the stage

1. On Nikola's laptop (laptop 1), start the single-process server and run preflight:

   ```bash
   ./scripts/start.sh
   ./scripts/preflight.py --frontend http://127.0.0.1:8000
   ```

2. Open `http://<server-ip>:8000/` on laptop 1 (projector) and laptop 2 (beside it). Pick each laptop's teammate in the sidebar.
3. On laptop 2, run Dime's Claude Code session through the bridge (`FACTORY_SERVER_URL=http://<server-ip>:8000`) on a real task that pauses for a decision. Today's backfilled runs are already scored, and at least one scorer has a failing run.

## Timeline (90 seconds)

| Time | Mode | On screen (`http://<server-ip>:8000/`) | Said |
| --- | --- | --- | --- |
| 0:00 to 0:12 | LIVE and VIEW ONLY | Board (`/`): our four teammates, real runs from today, cards moving across columns. | "Imploa has five developers running coding agents in five private terminals. Nobody sees who is doing what, where an agent is stuck, or what keeps going wrong. This is our team, live, building this product today." |
| 0:12 to 0:30 | LIVE | A `needs input` card glows on both laptops. Laptop 2 clicks a quick reply on the Question card. The card flips to `in progress` and the agent resumes on laptop 1. | "Dime's agent needs a decision. Anyone on the team can answer from the browser, no terminal needed, and the agent continues on his laptop." |
| 0:30 to 0:42 | LIVE | On the run detail (`/runs/detail?id=<run-id>`), Taskov pins a sticky note on a step or diff line for Dime. The unread note appears at the top of Dime's view. | "Sticky notes go to the developer, pinned right where they apply. They never enter the agent's context." |
| 0:42 to 1:05 | LIVE | Scorers (`/scorers`) shows a failing scorer with quoted evidence. On Self-improvement (`/self-improvement`), click **Run optimizer** (or open the drafted proposal): Grok 4.7 shows `PROBLEM`, `SOLUTION`, unified diff, cited runs, and a real GitHub PR link. | "Every run is scored by three checks in code and two Grok 4.7 judges. Grok read the failing runs and our factory files, named the root cause, and opened a real pull request to `factory/`." |
| 1:05 to 1:20 | LIVE | Click **Approve & Apply** to squash-merge the PR. Dime runs `git pull` on laptop 2 so `guard_hook.py` reads the merged `factory/guardrails.yaml`. His Claude Code agent tries the blocked action and its card shows **prevented**. | "We approve it, GitHub merges it, and the next Claude Code agent that tries the same thing is stopped in code before the tool runs." |
| 1:20 to 1:30 | LIVE | My Stats (`/stats`): runs scored, failures caught, and spend on failing runs. | "N real runs, X failures caught, $Y spent on failing runs, from one afternoon. The factory fixes itself." |

Read only the real counts shown on screen for N, X, and Y.

## Exact fallbacks

- **Wi-Fi or xAI is down (Replay Mode).** Stop the live server and start Replay Mode right before presenting. Announce **REPLAY** out loud; every page displays the REPLAY strip and rejects writes:

  ```bash
  FACTORY_MODE=replay ./scripts/start.sh
  ```

  Direct Uvicorn equivalent (when `frontend/out` is already built):

  ```bash
  cd backend && FACTORY_MODE=replay uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
  ```

- **LAN Wi-Fi isolates laptops.** Expose `:8000` with a quick tunnel and open the tunnel URL on laptop 2:

  ```bash
  cloudflared tunnel --url http://localhost:8000
  ```

- **The proposal edits `agent.md` or a skill instead of `guardrails.yaml`.** Show the merged PR and skip the **prevented** step. Only guardrails block a tool call in code.
- **The bridged agent does not ask its question in time.** Open an earlier answered question on `/runs` (real LIVE data from earlier today) and continue to sticky notes.
- **GitHub PR creation fails live.** Show the generated unified diff on `/self-improvement`, state plainly that PR creation failed live, and never pretend it opened.
- **Both LAN and local server fail.** Play the 17:15 backup video.
