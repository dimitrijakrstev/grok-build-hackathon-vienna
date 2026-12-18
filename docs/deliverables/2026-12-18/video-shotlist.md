# 90-second backup video shot list

Runbook for recording the 90-second backup video in one take at 17:15 on 18 December 2026. Taskov speaks the voiceover while Nikola drives the recording screen on `http://10.12.3.111:8000` and Dime triggers the live bridge actions on laptop 2.

See [`demo-script.md`](demo-script.md) for the live stage timeline and [`runbook.md`](runbook.md) for server startup and preflight commands.

## Pre-recording setup (17:05 to 17:14)

Verify these six items before pressing record.

1. Start the single-process server on Nikola's Mac and run preflight:

   ```bash
   ./scripts/start.sh
   ./scripts/preflight.py --frontend http://127.0.0.1:8000
   ```

2. Confirm the sidebar footer shows a green **Connected** dot and at least two online avatars. Hide browser bookmarks, mute desktop notifications, and set browser zoom to 100% on a 16:9 window.
3. Pick **Taskov** in the sidebar **Pick teammate** menu and open these five tabs in order in the recording browser:
   - **Tab 1.** `http://10.12.3.111:8000/` (**Board**)
   - **Tab 2.** `http://10.12.3.111:8000/runs/detail?id=<live-run-id>` (Dime's live bridged Claude Code run, details drawer open)
   - **Tab 3.** `http://10.12.3.111:8000/scorers` (**Scorers**)
   - **Tab 4.** `http://10.12.3.111:8000/self-improvement` (**Self-improvement**, with a reviewed guardrail proposal ready under **Needs review**)
   - **Tab 5.** `http://10.12.3.111:8000/stats` (**My Stats**)
4. On laptop 2, keep `http://10.12.3.111:8000/` open with teammate picked as **Dime**, and keep a clean repo checkout ready in a terminal with `export FACTORY_SERVER_URL=http://10.12.3.111:8000`.
5. Start Dime's live bridged Claude Code run 30 seconds before recording so its card sits glowing in the **Needs input** column when the clock hits `0:00`:

   ```bash
   cd backend
   uv run python -m bridge.run --teammate dime --harness claude-code --max-budget-usd 0.60 --max-turns 2 --idle-timeout 4 "Ask which check comes first with options Preflight and Replay. Wait for the answer, then acknowledge the choice. Use no tools."
   ```

6. Read the real numbers on Tab 5 (**Runs scored**, **Failures caught**, and **Spend on failing runs**) so Taskov speaks exact on-screen values at `1:20`.

## Shot list (90 seconds)

Keep cursor movement slow and deliberate. Switch tabs with `Cmd+1` through `Cmd+5` to save time.

| Time | Tab and URL | Exact clicks and on-screen action | Mode badge | Voiceover line (1 sentence) |
| --- | --- | --- | --- | --- |
| 0:00 to 0:12 | Tab 1 (`http://10.12.3.111:8000/`) | Hold on **Board** so all four columns (**Up next**, **In progress**, **Needs input**, **Done**), real teammate cards, and the glowing card in **Needs input** are readable. Hover briefly over the sidebar footer showing **Connected** and online teammates. | LIVE and VIEW ONLY | "Five developers run coding agents in five private terminals, and nobody sees what is running, stuck, or failing, so this board shows our four-person team's real sessions live from today." |
| 0:12 to 0:30 | Tab 1 to Tab 2 (`http://10.12.3.111:8000/runs/detail?id=<live-run-id>`) | Click the glowing card in **Needs input** (or press `Cmd+2`) to open the run detail. On the **Question card**, click the **Preflight** quick-reply button, then watch the badge switch from **Needs input** to **Running** as Claude Code resumes and prints its acknowledgement. | LIVE | "Dime's bridged Claude Code agent paused for a decision, so any teammate clicks a quick reply in the browser and the agent resumes directly on his laptop." |
| 0:30 to 0:42 | Tab 2 (`http://10.12.3.111:8000/runs/detail?id=<live-run-id>`) | Hover over the latest step in the step list and click the pin icon. Keep **For** set to **Dime**, type a short note such as `Check preflight exit code before merge`, click **Pin note**, and show the yellow sticky note with its amber unread dot. | LIVE | "We pin a sticky note right onto a run step for Dime, and it stays strictly human-only without ever entering the agent's context." |
| 0:42 to 1:05 | Tab 3 (`http://10.12.3.111:8000/scorers`) then Tab 4 (`http://10.12.3.111:8000/self-improvement`) | Press `Cmd+3` for **Scorers**. Hover on the **Recurring failures** banner and one failing scorer with quoted evidence. Press `Cmd+4` for **Self-improvement**. Show the `grok-4.7` proposal's **Problem**, **Solution**, failing run count, unified diff to `factory/guardrails.yaml`, and **PR #<number>** button. | LIVE | "Every finished run is scored by three code checks and two Grok 4.7 judges, and the Grok 4.7 optimizer reads the failing cluster and opens a real pull request to `factory/`." |
| 1:05 to 1:20 | Tab 4 (`http://10.12.3.111:8000/self-improvement`) then Tab 1 (`http://10.12.3.111:8000/`) | Click **Approve & Apply** on the proposal card and wait for the green **Applied · PR merged** badge. On laptop 2, Dime runs `git pull` and starts a new Claude Code run that tries a tool call matching the merged rule. Press `Cmd+1` for **Board** and click the new run card so the green **Prevented** badge appears on screen. | LIVE | "We click Approve and Apply to squash-merge the pull request on GitHub, and our PreToolUse hook blocks the next Claude Code agent in code before that tool runs." |
| 1:20 to 1:30 | Tab 5 (`http://10.12.3.111:8000/stats`) | Press `Cmd+5` for **My Stats** and hold steady for 8 seconds on the **Team today** tiles (**Runs scored**, **Failures caught**, **Spend on failing runs**, and **Proposals applied**). | LIVE | "Across N real runs today, our board caught X failures and $Y of failing spend, and the factory now prevents them automatically." |

Read only the exact numbers shown on screen for N, X, and Y at `1:20`.

## One-take recovery rules

Follow these three rules if anything lags during the 17:15 recording instead of restarting mid-clip.

1. **If the live Question card is slow to appear.** Click an already-answered live run on `/runs`, point to the green answered **Question card**, and stay on schedule for `0:30`.
2. **If `Approve & Apply` or the live prevented call takes longer than 10 seconds.** Switch to the **Applied** tab on `/self-improvement` to show the merged [PR #43](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/43) badge and state aloud if prevention was verified locally rather than live in that take.
3. **If the recording exceeds 95 seconds.** Cut 3 seconds from the Tab 1 intro and 4 seconds from Tab 3 **Scorers**, keeping the Question answer, sticky note, proposal diff, merge, and **My Stats** frame intact.

## Post-recording export check (17:20 to 17:25)

Verify these four items before uploading the video file.

1. Confirm total duration is at most 90 seconds and audio levels are clear with no microphone clipping.
2. Scrub through the video to confirm no `.env` contents, personal emails, or private browser tabs appear on screen.
3. Verify the video opens cleanly in QuickTime or a browser and matches the claims in [`submission-copy.md`](submission-copy.md).
4. Save the final MP4 in a local folder outside git, never commit large video binaries to the repository, and keep a copy on both Nikola's and Taskov's laptops.
