# Stage runbook, 18 December 2026

Use a trusted LAN. Anyone who can reach the server can answer questions and apply proposals. Keep one server process and one worker. Stop the old process before starting another. Leave the live server running while a bridge is waiting for an answer.

## Live rehearsal, 15:40 to 15:46 Vienna time

We used the shared server at `10.12.3.111:8000`. The board returned HTTP 200 on port 3000. The API and WebSocket worked on 8000, where `GET /` returned 404. This was the two-process deployment.

| Step | Evidence |
| --- | --- |
| VIEW ONLY backfill | The dry run found eight sessions since noon. Five were already on the board. We limited the import to one new Codex session, `codex-01a2898c-ee52-74e0-89dd-796a3e28c673`. The server accepted 69 events and returned a summary and three deterministic scores. |
| LIVE Grok | Rescoring the seven-event run `codex-01a28966-a54a-7482-b8cc-de60ee78684f` returned HTTP 200 and all five scores. Each Grok verdict reported $0.032994. The combined estimate exceeded the $0.05 reservation. The [CLI](../../../backend/app/grok/cli_transport.py) limits time, not output tokens. [PR #39](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/39) tested the actual CLI. The snapshot does not report the server's transport. |
| LIVE optimizer | Our POST returned 409 because another run was already drafting. That run produced [PR #43](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/43). Proposal `d2e855dc25dc4b4786b77c707949b4e2` reached `needs_review` with a problem, solution and eight added lines in `factory/guardrails.yaml`. The diff passed `git apply --check` in a temporary copy. It cited one run by one teammate. |
| LIVE steering | Claude Code run `cc-7cc43a3e42dc` asked which check came first. We answered `Preflight` through the API. Claude acknowledged it, exited 0 and received a summary and five scores. The WebSocket showed `in_progress → needs_input → in_progress → done`. |
| SIMULATED guardrail | Passing the text `cat .env.example` to the bridge matcher with #43's rules triggered `no-env-access`. Review that false positive before Apply. No shell command ran in this check. |

We did not merge #43, see a live prevention, click through the UI on a second laptop or record the stage take. The shared server ran its deployed code. The parsing changes in this branch were tested locally.

## Start the server

On Nikola's Mac, check `gh auth status --hostname github.com` and `grok usage`. With no xAI API key configured, the [client](../../../backend/app/grok/client.py) uses the signed-in Grok Build CLI. Check the server log for `using sandboxed Grok Build CLI` after the first call. If the CLI is unavailable, the deterministic scorers still run.

### Single process on port 8000

Use a checkout containing the [launcher from PR #42](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/42). From the root, run `./scripts/start.sh --build` after UI changes. Use `./scripts/start.sh` to reuse an existing build. It builds the static board when missing, syncs the backend and starts Uvicorn. With the export already built, use this equivalent server command.

```bash
cd backend && uv sync && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

In a second terminal at the repo root, run `./scripts/preflight.py --frontend http://127.0.0.1:8000`. Share `http://<server-ip>:8000/` only if the board check passes. Open a card from the second laptop. If the API responds but the root returns 404, check the launcher version and rebuild the export.

### Two processes when the launcher is absent

Run the Uvicorn command above. Start the board in a separate terminal at the repo root.

```bash
cd frontend && pnpm install && NEXT_PUBLIC_API_URL=http://10.12.3.111:8000 pnpm dev --hostname 0.0.0.0
```

Replace the IP with the server's current LAN address. Share port 3000. Run `./scripts/preflight.py --frontend http://127.0.0.1:3000` from the root. A missing recording warns until the first take. The file check alone cannot prove playback.

## Rehearse the live path

On the bridge laptop, use the actual server IP. Review the dry run first. Each new imported run can trigger a summary and a judge call.

```bash
cd backend
export FACTORY_SERVER_URL=http://10.12.3.111:8000
uv run python -m bridge.backfill --teammate dime --since 12:00 --dry-run
uv run python -m bridge.backfill --teammate dime --since 12:00 --max-sessions 1
uv run python -m bridge.run --teammate dime --harness claude-code --max-budget-usd 0.60 --max-turns 2 --idle-timeout 4 "Ask which check comes first with options Preflight and Replay. Wait for the answer, then acknowledge the choice. Use no tools."
```

1. Pick a teammate in the second browser. Answer the new question and watch the same run resume. The API equivalent is `POST /api/questions/{id}/answer` with `{"by":"dime","answer":"Preflight"}`.
2. Inspect `GET /api/snapshot`. Look for a nonempty summary and both `llm_judge` scores for the run. A 200 from `POST /api/runs/{id}/score` alone does not establish that Grok answered.
3. On Self-improvement, use **Run optimizer** once if there is a failing score. The endpoint is `POST /api/optimizer/run`. It can publish a real PR. If a draft is already running, follow it in the snapshot. Have a completed proposal available before the pitch.
4. Read the actual cluster, problem, solution and diff. Report only the counts shown. Apply only after review. If the PR fails, show the diff and say so. If a merge succeeds but local sync fails, preserve local edits and retry `POST /api/proposals/{id}/apply` after resolving them.
5. Update the bridge laptop's clean checkout with the merged rules. Only a Claude Code guardrail can show prevention. Skip this step if the fix changes an agent procedure or a skill.

## Record at 17:00 and replay if needed

Stop the server after the rehearsal. On a checkout with the launcher, run each command separately from the root. Stop recording after one clean take.

```bash
FACTORY_RECORD=data/replay/demo.jsonl ./scripts/start.sh
```

A new recording rotates an existing nonempty file. Read the take privately before committing it. Check for names, credentials and personal content. From the root, validate the file and run the hooks.

```bash
(cd backend && uv run python -c 'from pathlib import Path; from app.replay import load_recording; r = load_recording(Path("../data/replay/demo.jsonl")); print(len(r.steps), "steps"); assert r.steps')
uvx pre-commit run --files data/replay/demo.jsonl
```

For the fallback, start immediately before presenting. Playback starts at server startup. Announce **REPLAY**. The server rejects writes and marks runs as view only.

```bash
FACTORY_MODE=replay ./scripts/start.sh
```

Without the launcher, set the same variable before `uv run uvicorn app.main:app --host 0.0.0.0 --port 8000` inside `backend`. Keep the separate board running. If the network fails, use the local board or the 17:15 backup video.
