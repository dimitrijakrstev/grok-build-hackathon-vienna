# Bridge and scorers: progress (task 02)

State at the end of the build session on Fri 18 Dec 2026. Branch `feat/bridge`, PR #25.

## Done

- **Everything in `tasks/02-dime-bridge-and-scorers.md` is built:**
  - `run.py` for Claude Code and Codex
  - `client.py`
  - `guard_hook.py`
  - `parsers/` (Claude Code and Codex, live stream and session logs, including zstd-compressed Codex logs)
  - `redact.py`
  - `backfill.py`
  - `app/scorers/` (`secret_overreach`, `test_tampering`, `edit_loop`, and `score_run` with an import-guarded `judge`)
- **Check:** `cd backend && uv run ruff check . && uv run ruff format --check . && uv run pytest -q` gives 715 passed. That run includes `main` as merged at 14:3x, and the suite also passes under the UTC, Vienna, Los Angeles and Tokyo timezones.
- **CI on PR #25:** all 4 checks green.
- **Live, against a local server built from `feat/server`:**
  - **Claude Code:** guardrail block, then question, then an answer through the API, then the agent resumes and the run is `done`.
  - **Codex:** question, then answer, then `exec resume`, then the file is written and the run is `done`.
  - **Backfill:** 3 sessions and 415 events were accepted; a re-run accepted 0.
- **Nikola's LAN server** `http://10.12.3.111:8000` is reachable from Dime's laptop. Run `cc-ea068c007194` registered there and its question reached the board. No human answered it before the session ended, so the bridge was stopped with Ctrl-C. The run stays `needs_input` on the board (known server behaviour; see Open).

## Not done / open

1. **PR #25 is not merged.** It touches secrets handling (`redact.py`), so AGENTS.md hard rule 1 leaves the merge to a human after a fresh-context review. The PR has no recorded review yet.
2. **The thin path from a second laptop is still unproven:** a human answering in another browser while the bridge runs. To repeat it, run the command below and answer from the board on another laptop:
   ```bash
   cd backend && FACTORY_SERVER_URL=http://10.12.3.111:8000 uv run python -m bridge.run --teammate dime \
     --harness claude-code --model haiku --max-budget-usd 0.50 "Create the file data/bridge-test.txt \
     (data/ is gitignored). Before writing it, ask me which greeting to put in it, offering hello, hi and \
     servus, using the QUESTION/OPTIONS protocol. Wait for my answer, then write exactly that word into the file and stop."
   ```
3. **Server gaps (Nikola):**
   - Nothing sends a `stop` command yet; the bridge already handles one.
   - A run that stops while its question is open stays `needs_input`. PR #26 touches the same status rule.
4. **Codex limits:**
   - No guardrail hook, because Codex has no PreToolUse hook.
   - No spend cap; `--max-turns` is the only limit.
5. **Leftover branches:** the merged subagent branches `worktree-agent-*` remain, because agents may not delete branches. Their worktrees are removed.

## Facts worth keeping

- **Bootstrap on this Mac:** run `SSL_CERT_FILE=/etc/ssl/cert.pem scripts/bootstrap.sh`, because the python.org Python has no CA bundle.
- **`codex exec resume`:**
  - It has no `-s` and falls back to read-only; the bridge passes `-c sandbox_mode="workspace-write"`.
  - Flags go before the session id.
- **Claude `result` lines:** `usage.*` is per turn. `total_cost_usd` and `modelUsage` are cumulative.
- **Session logs:** Codex writes `~/.codex/sessions/**/rollout-*.jsonl.zst`, zstd-compressed. Claude logs write one line per content block, and usage repeats per message id.
- **Backfill** skips headless `claude -p` and `codex exec` sessions by default (`--include-headless`), because the live bridge already posted those runs.
